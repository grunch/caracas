import { PlaneGeometry } from 'three'
import { MAT } from './lienzo.js'
import { TONO, caja, cuerpo, vano } from './piezas.js'

/**
 * Las piezas comunes de los complejos industriales (mataderos, cervecería): naves de una planta con techo a
 * dos aguas y ventanas altas, patios de tierra y portones. Lo que los planos dan es la huella; las alturas,
 * las cubiertas y los vanos son una lectura del tipo industrial de la época, no un levantamiento.
 */

const ALTO_NAVE_M = 6
const PASO_VENTANA_M = 6.4   // ritmo de las ventanas altas sobre el muro largo de una nave
const ALTO_ANTEPECHO_M = 2.9 // las ventanas de una nave industrial arrancan por encima de la vista

/**
 * Una nave centrada en (a, b) del marco del hito. `largo` corre por el eje del hito salvo que `giro` lo
 * cruce; `ventanas` pone el ritmo de vanos altos en los dos muros largos.
 */
export function nave(p, {
  a = 0, b = 0, giro = 0, largo, ancho, alto = ALTO_NAVE_M, techo = 'dos',
  altoTecho = Math.min(ancho * 0.28, 4), color = TONO.CAL, teja = TONO.TEJA_VIEJA, ventanas = true,
}) {
  const q = p.en(a, 0, b, giro)
  cuerpo(q, { largo, ancho, alto, techo, altoTecho, color, teja })
  if (!ventanas) return
  const cuantas = Math.max(1, Math.floor((largo - 4) / PASO_VENTANA_M))
  for (let i = 0; i < cuantas; i++) {
    const x = (-(cuantas - 1) / 2 + i) * PASO_VENTANA_M
    for (const s of [-1, 1]) {
      vano(q.mirando(x, ALTO_ANTEPECHO_M, (s * ancho) / 2 + s * 0.04, 0, s), { ancho: 1.7, alto: 2.1, arco: false })
    }
  }
}

/** El patio de un recinto: suelo de tierra pisada que sigue el relieve, sin nada encima. */
export function patioDeTierra(p, { a = 0, b = 0, ancho, fondo }) {
  p.en(a, 0, b).sobreTerreno().geo(
    new PlaneGeometry(ancho, fondo).rotateX(-Math.PI / 2).translate(0, 0.05, 0),
    { color: TONO.TIERRA, mat: MAT.TIERRA, flota: true },
  )
}

/** Un portón de carros en un muro: jambas y dintel, con el hueco mirando hacia `mira`. */
export function porton(p, { a = 0, b = 0, mira = [0, -1], ancho = 5, alto = 4.4 }) {
  const q = p.mirando(a, 0, b, mira[0], mira[1])
  for (const s of [-1, 1]) caja(q.en((s * (ancho + 1)) / 2, 0, 0), { ancho: 1, fondo: 1.2, alto: alto + 0.6, color: TONO.PIEDRA_CLARA })
  caja(q.en(0, alto, 0), { ancho: ancho + 2, fondo: 1.2, alto: 0.6, color: TONO.PIEDRA_CLARA })
  vano(q.en(0, 0, 0.62), { ancho, alto, arco: false })
}

// --- Matadero viejo de San Martín (#361) -------------------------------------------------------------
// Anillo de crujías alrededor de un patio, como lo dibuja Mestre en 1889: lados este y oeste completos,
// lado sur con un saliente al patio y lado norte con un solo cuerpo suelto. En 1911 Razetti ya lo pinta
// cerrado por el norte. Medidas del recinto en src/hitos/datos/industria.js.
const SM = { ancho: 126, fondo: 124, ala: 14, alaNorte: 13 }

/** El matadero de San Martín en su etapa `anio` (1889 abierto por el norte, 1911 cerrado). */
export function mataderoSanMartin(p, { anio = 1889 } = {}) {
  const ladoA = (SM.ancho - SM.ala) / 2
  const ladoB = (SM.fondo - SM.ala) / 2
  const entreAlas = SM.ancho - 2 * SM.ala
  const bNorte = -(SM.fondo - SM.alaNorte) / 2
  for (const s of [-1, 1]) nave(p, { a: s * ladoA, giro: -Math.PI / 2, largo: SM.fondo, ancho: SM.ala })
  nave(p, { b: ladoB, largo: entreAlas, ancho: SM.ala })
  nave(p, { a: -8, b: ladoB - SM.ala / 2 - 4, largo: 40, ancho: 8, alto: 4.6, ventanas: false })
  if (anio < 1911) {
    nave(p, { a: -1, b: bNorte, largo: 46, ancho: SM.alaNorte })
  } else {
    nave(p, { b: bNorte, largo: entreAlas, ancho: SM.alaNorte })
    porton(p, { b: bNorte - SM.alaNorte / 2, mira: [0, -1] })
  }
  // el patio va al final: sigue el relieve, y el primer vértice del hito tiene que ser una pieza anclada en su origen
  patioDeTierra(p, { b: -0.5, ancho: entreAlas, fondo: SM.fondo - SM.ala - SM.alaNorte })
}

// --- Matadero Público de El Empedrado (#362) --------------------------------------------------------
// Los seis cuerpos rojos de Razetti (src/hitos/datos/industria.js), como naves de una planta: las dos grandes
// con cumbrera a lo largo, el cuerpo en L como dos naves y los tres chicos como casetas más bajas.

/** El matadero de El Empedrado en 1911: `cuerpos` es CUERPOS_EMPEDRADO ([a, b, largo, ancho] en metros). */
export function mataderoEmpedrado(p, { cuerpos }) {
  const { naveLarga, pataL, pieL, cuerpoNorte, cuerpoSur, caseta } = cuerpos
  const naveDe = ([a, b, largo, ancho], extra = {}) => nave(p, { a, b, largo, ancho, ...extra })
  naveDe(naveLarga, { alto: 7 })
  // la pata de la L corre perpendicular al eje: se gira para que la cumbrera siga su lado largo
  nave(p, { a: pataL[0], b: pataL[1], giro: -Math.PI / 2, largo: pataL[3], ancho: pataL[2], alto: 7 })
  naveDe(pieL)
  for (const chico of [cuerpoNorte, cuerpoSur]) naveDe(chico, { alto: 4.5, ventanas: false })
  naveDe(caseta, { alto: 3.5, ventanas: false })
  porton(p, { a: naveLarga[0], b: naveLarga[1] + naveLarga[3] / 2, mira: [0, 1] })
}

// --- Cervecería Nacional (#363) ------------------------------------------------------------------------
/** La cervecería en 1911: un cuerpo de `frente` × `fondo` m con el portón hacia la avenida Este (b < 0). */
export function cerveceriaNacional(p, { frente, fondo }) {
  nave(p, { giro: -Math.PI / 2, largo: fondo, ancho: frente, alto: 8 })
  porton(p, { b: -fondo / 2, mira: [0, -1] })
}
