/**
 * La plaza del mercado de San Jacinto en los años treinta y cuarenta (#639): la estatua de Antonio Leocadio Guzmán de
 * pie sobre su pedestal, los mesones de frutas y flores y las jaulas de los pajareros. Siluetas sacadas de las fotos
 * (las medidas y sus fuentes, en src/hitos/datos/plaza-venezolano-mercado.js).
 *
 * Todo va sobre el suelo dibujado y no sobre el ancla del hito, que queda en el cuadro de antes de 1936, a unos 14 m
 * y más abajo en la cuesta: `sobreElSuelo` pone el pintor sobre una rasante sin largo en su punto (como la losa del
 * pedestal y el lecho de los puentes), a la altura del suelo de la plaza.
 */
import { BoxGeometry, SphereGeometry } from 'three'
import { piezasJaula } from './plaza-venezolano-jaulas.js'
import { TONO, caja, tronco, barra, bulto, cornisa, vano } from './piezas.js'
import { ALTO_SUELO_M } from './datos/trazado-suelo.js'

const FRUTAS = [0x79934c, 0xbc8e39] // paleta interpretativa del estudio; no identifica especies
const CAÑA = 0xcdb98c // las jaulas de caña o de alambre, claras en las fotos de 1933
const CAJON = 0x8a6a45 // los cajones de madera sin pintar

/** El pintor en (a, b) del marco, con el frente (+z local) hacia `mira`, sobre el suelo dibujado de la plaza. */
export const sobreElSuelo = (p, a, b, [da, db] = [0, 1]) => p.mirando(a, ALTO_SUELO_M, b, da, db).rasante([0, 0], [0, 0.01])
/** Lo mismo para un tramo de `largo` m a lo largo de su +x: sigue la recta del suelo entre sus dos puntas. */
export const tramoSobreElSuelo = (p, a, b, [da, db], largo) => p.mirando(a, ALTO_SUELO_M, b, da, db).rasante([0, 0], [largo, 0])

/** Un cuadrado de `lado` como tronco de cuatro caras con las caras hacia los ejes (el radio llega a la esquina). */
const cuadrado = (lado) => lado / Math.SQRT2

/**
 * Figura de pie, de levita, de `alto` metros, mirando hacia +z: un brazo doblado a la cintura con un libro y el otro
 * caído con un papel enrollado (el decreto de 1882 pide *El Venezolano* en una mano y la Constitución en la otra;
 * cuál va en cuál no se determinó).
 */
function figuraDePie(p, { alto, bronce }) {
  const e = p.escalado(alto / 1.9) // dibujada a 1,9 m
  const b = (desde, hasta, radio, radioFin = radio) => barra(e, desde, hasta, { radio, radioFin, color: bronce, lados: 6 })
  for (const s of [-1, 1]) {
    b([s * 0.11, 0, 0.02], [s * 0.12, 0.92, 0], 0.085, 0.11) // las piernas
    bulto(e, [s * 0.11, 0.04, 0.07], [0.07, 0.05, 0.14], { color: bronce, lados: 5 }) // los zapatos
  }
  tronco(e.en(0, 0.5, 0), { radio: 0.27, radioArriba: 0.22, alto: 0.56, lados: 8, color: bronce, flota: true }) // el faldón
  tronco(e.en(0, 1.05, 0), { radio: 0.22, radioArriba: 0.25, alto: 0.38, lados: 8, color: bronce, flota: true }) // el torso
  bulto(e, [0, 1.43, 0], [0.27, 0.09, 0.15], { color: bronce }) // los hombros
  b([0, 1.46, 0], [0, 1.66, 0], 0.06) // el cuello
  bulto(e, [0, 1.77, 0.01], [0.1, 0.13, 0.115], { color: bronce }) // la cabeza, hasta 1,9 m
  // el brazo doblado (el de -x, a la izquierda de quien la mira de frente en la foto) con un libro a la cintura
  b([-0.27, 1.42, 0], [-0.3, 1.12, 0.06], 0.06, 0.055)
  b([-0.3, 1.12, 0.06], [-0.08, 1.08, 0.22], 0.055, 0.045)
  caja(e.en(-0.04, 0.96, 0.25), { ancho: 0.2, alto: 0.26, fondo: 0.04, color: bronce, flota: true })
  // el brazo caído, con un papel enrollado
  b([0.27, 1.42, 0], [0.31, 1.1, 0.02], 0.06, 0.055)
  b([0.31, 1.1, 0.02], [0.3, 0.83, 0.06], 0.055, 0.045)
  barra(e, [0.3, 0.7, 0.1], [0.3, 0.96, 0.03], { radio: 0.035, color: bronce, lados: 5 })
}

/**
 * Estatua de pie sobre pedestal de granito: `gradas` ([lado, alto]… de abajo arriba), `basa` en talud (lado abajo y
 * arriba, alto), `dado` con una placa en cada cara, `cornisa` (alto), `plinto` y la `figura` (alto). El pintor está en
 * el centro, al pie de la grada de abajo; la figura mira hacia +z.
 */
export function estatuaDePie(p, { gradas, basa, dado, cornisa: altoCornisa, plinto, figura, piedra = TONO.PIEDRA_CLARA, granito = TONO.PIEDRA, bronce = TONO.BRONCE }) {
  let h = 0
  for (const [lado, alto] of gradas) {
    caja(p.en(0, h, 0), { ancho: lado, alto, fondo: lado, color: piedra, flota: h > 0 })
    h += alto
  }
  tronco(p.en(0, h, 0), { radio: cuadrado(basa.abajo), radioArriba: cuadrado(basa.arriba), alto: basa.alto, lados: 4, color: granito, flota: true })
  h += basa.alto
  caja(p.en(0, h, 0), { ancho: dado.lado, alto: dado.alto, fondo: dado.lado, color: granito, flota: true })
  // las placas de las inscripciones, en las cuatro caras (el decreto pide inscripciones al frente, a los lados y atrás)
  for (const [da, db] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    vano(p.mirando((da * dado.lado) / 2, h + dado.alto * 0.22, (db * dado.lado) / 2, da, db), { ancho: dado.lado * 0.62, alto: dado.alto * 0.56, arco: false, color: piedra })
  }
  h += dado.alto
  cornisa(p.en(0, h, 0), { largo: dado.lado, ancho: dado.lado, alto: altoCornisa, vuelo: 0.14, color: granito })
  h += altoCornisa
  caja(p.en(0, h, 0), { ancho: plinto.lado, alto: plinto.alto, fondo: plinto.lado, color: granito, flota: true })
  figuraDePie(p.en(0, h + plinto.alto, 0), { alto: figura, bronce })
}

/** Mesón de frutas: un cajón de madera de `largo` (a lo largo de x) con la fruta en montón encima y un cajón al pie. */
export function mesonDeFrutas(p, { largo = 2, ancho = 0.9, alto = 0.8 } = {}) {
  caja(p, { ancho: largo, alto, fondo: ancho, color: TONO.MADERA })
  // Ocho elipsoides en dos hileras, como en Miraflores. 24 triángulos por fruta;
  // quedan fusionados en la malla del hito, sin materiales ni draw calls nuevos.
  for (let i = 0; i < 8; i++) {
    const x = (Math.floor(i / 2) * 0.4 - 0.6) * largo / 2
    const z = (i % 2 - 0.5) * 0.35 * ancho / 0.9
    const g = new SphereGeometry(1, 6, 3).scale(0.17 * largo / 2, 0.13, 0.17 * ancho / 0.9)
    p.geo(g.translate(x, alto + 0.13, z), { color: FRUTAS[i % 2], flota: true })
  }
  caja(p.en(largo * 0.28, 0, ancho * 0.85), { ancho: 0.6, alto: 0.4, fondo: 0.45, color: CAJON })
}

/** Jaulas de pájaros apiladas en el suelo: `pisos` jaulas, cada una algo más chica que la de abajo. */
export function jaula(p, { pisos = 1 } = {}) {
  for (const { centro: [x, y, z], tamano: [ancho, alto, fondo] } of piezasJaula({ pisos })) {
    if (alto > ancho * 2) {
      // Los extremos de los postes quedan contra las tablas: sus tapas internas no se ven.
      const g = new BoxGeometry(ancho, alto, fondo).translate(x, y, z)
      const indices = Array.from(g.index.array)
      g.setIndex([...indices.slice(0, 12), ...indices.slice(24)])
      g.clearGroups()
      p.geo(g, { color: CAÑA, flota: true })
    } else {
      caja(p.en(x, y - alto / 2, z), { ancho, alto, fondo, color: CAÑA, flota: y - alto / 2 > 0.001 })
    }
  }
}

/** La huella a ras de un pedestal: una losa de piedra de `lado` m y `alto` sobre el suelo. */
export function huellaDePedestal(p, { lado, alto, color }) {
  caja(p, { ancho: lado, alto, fondo: lado, color })
}

const MARMOL = 0xe6e1d6
/**
 * La pila de mármol «la India» (Landaeta Rosales: «representando una india, con su carcaj y plumaje»): taza
 * redonda, fuste y la figura encima. Ninguna fuente da sus medidas: van las de una pila de plaza de unos 3 m de
 * diámetro y 3,4 m de alto, una decisión declarada en el hito.
 */
export function pilaIndia(p) {
  tronco(p, { radio: 1.5, alto: 0.6, lados: 12, color: MARMOL }) // la taza
  tronco(p.en(0, 0.6, 0), { radio: 0.3, alto: 1, lados: 8, color: MARMOL }) // el fuste
  tronco(p.en(0, 1.6, 0), { radio: 0.22, radioArriba: 0.16, alto: 1.3, lados: 6, color: MARMOL }) // la figura
  bulto(p, [0, 3.05, 0], [0.14, 0.16, 0.14], { color: MARMOL })
  caja(p.en(0, 3.15, -0.04), { ancho: 0.32, alto: 0.25, fondo: 0.06, color: MARMOL }) // el plumaje
  caja(p.en(0.08, 2.1, -0.2), { ancho: 0.1, alto: 0.6, fondo: 0.1, color: MARMOL }) // el carcaj, a la espalda
}
