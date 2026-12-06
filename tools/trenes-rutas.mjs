#!/usr/bin/env node
/**
 * Las rutas de los trenes (#554, T82.TREN.1): por línea y época, encadena los tramos de vía que ya están en main
 * (src/hitos/datos/ferrocarriles-vias*.js) en una sola polilínea, de la estación al extremo, con el túnel de El
 * Calvario como tramo oculto en línea recta, y escribe src/trenes/rutas.js. No dibuja nada: los datos los usará la
 * capa de trenes (pasos 3 y 4 del issue).
 *
 *   node tools/trenes-rutas.mjs              escribe src/trenes/rutas.js
 *   node tools/trenes-rutas.mjs --comprobar  falla si el archivo no es el que sale de las vías
 *
 * Lógica pura en tools/trenes-rutas-lib.mjs.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { VIAS } from '../src/hitos/datos/ferrocarriles-vias.js'
import { VIAS_1889 } from '../src/hitos/datos/ferrocarriles-vias-1889.js'
import { VIAS_1911 } from '../src/hitos/datos/ferrocarriles-vias-1911.js'
import { METRO } from '../src/hitos/datos/marco.js'
import { MARCAS } from '../src/marcas-datos.js'
import { encadenar, recortar, abscisa } from './trenes-rutas-lib.mjs'

const SALIDA = fileURLToPath(new URL('../src/trenes/rutas.js', import.meta.url))
const GEO = JSON.parse(readFileSync(new URL('../docs/ferrocarriles-georreferencia.json', import.meta.url), 'utf8'))

/**
 * La tolerancia de empalme, en metros. Medida sobre las vías (la imprime `--medir`): el empalme más separado es el de
 * la vía de Catia con el patio de Caño Amarillo en 1936 (2,55 m), y la punta ajena más cercana a un empalme está a
 * 4,03 m (la vía de al lado en el mismo patio). 3 m queda entre las dos, y es el margen con que el test de las vías
 * de 1936 (tests/unit/ferrocarriles-lineas.test.js) ya exige que cada línea empalme con su patio.
 */
export const TOLERANCIA_EMPALME_M = 3

const AÑOS = { 3: 1889, 4: 1911, 5: 1936, 6: 1946 }

/** Las vías de una época, todas: las de los patios y las de fuera. */
export function viasDeEpoca(epoca) {
  const año = epoca >= 5 ? '1936' : String(AÑOS[epoca])
  const patios = Object.values(VIAS).flatMap((porAño) => porAño[año] ?? [])
  const fuera = { 3: VIAS_1889, 4: VIAS_1911 }[epoca]
  return [...patios, ...(fuera ? Object.values(fuera).flat() : [])]
}

const patio = (nombre, año, i) => ({ puntos: VIAS[nombre][año][i], fuente: `ferrocarriles-vias.js · ${nombre} · ${año} · vía ${i}` })
const fuera = (vias, archivo, linea, i) => ({ puntos: vias[linea][i], fuente: `${archivo} · ${linea} · vía ${i}` })
const de89 = (linea, i) => fuera(VIAS_1889, 'ferrocarriles-vias-1889.js', linea, i)
const de11 = (linea, i) => fuera(VIAS_1911, 'ferrocarriles-vias-1911.js', linea, i)
const corte = (pieza, desde, hasta) => ({ ...pieza, puntos: recortar(pieza.puntos, desde, hasta), fuente: `${pieza.fuente} (de ${desde} a ${hasta})` })

const MARCA = Object.fromEntries(MARCAS.filter((m) => ['cano-amarillo', 'palo-grande', 'fc-central', 'estacion-central-1889'].includes(m.id)).map((m) => [m.id, m]))
const TUNEL_1911 = GEO.lineas1911.tunel

const BORDE_1889 = 'donde el plano de Mestre termina el signo de la vía (con la flecha o el rótulo de su destino)'
const BORDE_LECTURA_1936 = 'el plano de 1936 sigue dibujando la vía, pero no se leyó'

/**
 * Las rutas, en orden de la estación al extremo. Cada pieza sale de una vía de main; `estacion` es la marca de la
 * estación (la parada del arranque) y `intermedia`, la de una parada en el camino.
 */
function definiciones() {
  const LG36 = [corte(patio('la-guaira', '1936', 5), [6970, 6525], [7043, 6160]), corte(patio('la-guaira', '1936', 0), [7043, 6160], [7060, 5900]), patio('catia', '1936', 0)]
  const GF36 = [
    patio('la-guaira', '1936', 3),
    { oculto: 'tunel', hasta: VIAS.calvario['1936'][0][0], fuente: 'túnel de El Calvario: el plano de 1936 no dibuja la vía entre el sur del patio de Caño Amarillo y el pie del cerro (docs/ferrocarriles-georreferencia.json, «noSeLeyo»)' },
    patio('calvario', '1936', 0),
    patio('palo-grande', '1936', 1),
  ]
  const CE36 = [patio('central', '1936', 0), patio('sabana-grande', '1936', 0)]
  const fin36LG = { tipo: 'borde', motivo: `al pie de la montaña, al norte de Catia: ${BORDE_LECTURA_1936} (sube en curvas hasta el borde de la hoja)` }
  const fin36GF = { tipo: 'borde', motivo: `al oeste del patio de Palo Grande: ${BORDE_LECTURA_1936} hacia Antímano` }
  return [
    { linea: 'la-guaira', epoca: 3, estacion: 'cano-amarillo', fin: { tipo: 'borde', motivo: `al noroeste, junto al río Caroata: ${BORDE_1889}` },
      piezas: [corte(patio('la-guaira', '1889', 1), [6910, 6450], [6975, 6135]), corte(patio('la-guaira', '1889', 0), [6975, 6135], [6948, 5900]), de89('la-guaira', 0)] },
    { linea: 'la-guaira', epoca: 4, estacion: 'cano-amarillo', fin: { tipo: 'borde', motivo: 'al oeste, por debajo de Agua Salud: el plano de Razetti termina el signo junto al rótulo «F. L. G. C.»' },
      piezas: [corte(patio('la-guaira', '1911', 0), [6995, 6525], [7085, 5900]), de11('la-guaira', 0)] },
    { linea: 'la-guaira', epoca: 5, estacion: 'cano-amarillo', fin: fin36LG, piezas: LG36 },
    { linea: 'la-guaira', epoca: 6, estacion: 'cano-amarillo', fin: fin36LG, piezas: LG36 },
    // en 1889, la marca del edificio de Mestre (#601): la estación de esa época, en el extremo de su vía
    { linea: 'central', epoca: 3, estacion: 'estacion-central-1889', fin: { tipo: 'borde', motivo: `al este, hacia Petare: ${BORDE_1889}` },
      piezas: [patio('central', '1889', 0), de89('central', 0)] },
    { linea: 'central', epoca: 4, estacion: 'fc-central', fin: { tipo: 'borde', motivo: 'al este, hacia Petare: donde el plano de Razetti termina el signo de la vía' },
      piezas: [de11('central', 0)] },
    { linea: 'central', epoca: 5, estacion: 'fc-central', fin: { tipo: 'borde', motivo: 'al este de Sabana Grande: el borde del dibujo del plano de 1936' },
      piezas: CE36 },
    // El plano de 1946, calzado del original, dibuja la vía sobre la de 1936 (docs/rieles-evidencia.md, hallazgo 7)
    { linea: 'central', epoca: 6, estacion: 'fc-central', fin: { tipo: 'borde', motivo: 'al este de Sabana Grande: el borde del dibujo del plano de 1936; el plano de 1946 sigue la vía hasta el borde de la hoja, pero esa punta no se leyó' },
      piezas: CE36 },
    { linea: 'gran-ferrocarril', epoca: 4, estacion: 'cano-amarillo', intermedia: 'palo-grande', fin: { tipo: 'borde', motivo: 'al suroeste de Palo Grande, junto al Matadero: donde el plano de Razetti termina el signo, junto al rótulo «G. F. V.»' },
      piezas: [
        patio('la-guaira', '1911', 1), de11('gran-ferrocarril', 0),
        { oculto: 'tunel', hasta: TUNEL_1911.bocaSur, fuente: 'túnel de El Calvario: en línea recta entre las bocas del plano de 1911 (docs/ferrocarriles-georreferencia.json, «lineas1911.tunel»)' },
        de11('gran-ferrocarril', 1), patio('palo-grande', '1911', 0), de11('gran-ferrocarril', 2),
      ] },
    { linea: 'gran-ferrocarril', epoca: 5, estacion: 'cano-amarillo', intermedia: 'palo-grande', fin: fin36GF, piezas: GF36 },
    { linea: 'gran-ferrocarril', epoca: 6, estacion: 'cano-amarillo', intermedia: 'palo-grande', fin: fin36GF, piezas: GF36 },
  ]
}

/** Las líneas y épocas sin ruta, con su motivo (la tabla «Qué tren corre en cada época» del issue). */
export const FUERA = Object.freeze([
  { linea: 'gran-ferrocarril', epoca: 3, motivo: 'En 1889 la línea va «en obra»: su primer tramo abre en 1890 (docs/rieles-evidencia.md). El plano dibuja la vía, pero no lleva tren.' },
])

const NOMBRES = { 'la-guaira': 'Ferrocarril La Guaira–Caracas', central: 'Ferrocarril Central de Venezuela', 'gran-ferrocarril': 'Gran Ferrocarril de Venezuela' }

/** Las rutas calculadas, con sus paradas y medidas. */
export function calcularRutas() {
  return definiciones().map((d) => {
    const otrasPuntas = viasDeEpoca(d.epoca).flatMap((v) => [v[0], v.at(-1)])
    const ruta = encadenar(d.piezas, { tolerancia: TOLERANCIA_EMPALME_M, metro: METRO, otrasPuntas })
    const parada = (id, tipo) => {
      const s = tipo === 'estacion' ? 0 : abscisa(ruta.puntos, [MARCA[id].x, MARCA[id].y]) * METRO
      return { id, nombre: MARCA[id].nombre, tipo, s: Math.round(s * 10) / 10 }
    }
    const paradas = [parada(d.estacion, 'estacion'), ...(d.intermedia ? [parada(d.intermedia, 'intermedia')] : [])]
    return { id: `${d.linea}-${AÑOS[d.epoca]}`, linea: d.linea, nombre: NOMBRES[d.linea], epoca: d.epoca, año: AÑOS[d.epoca], ...ruta, paradas, fin: d.fin }
  })
}

const CABECERA = `/**
 * Las rutas de los trenes (#554, T82.TREN.1): por línea y época, una sola polilínea ordenada de la estación al extremo,
 * en píxeles del mosaico de 1936, encadenada de las vías que ya están en main (src/hitos/datos/ferrocarriles-vias*.js).
 * Lo escribe tools/trenes-rutas.mjs: no lo edites a mano.
 *
 * - \`puntos\`: la polilínea. Los lados de \`ocultos\` (índices de sus dos puntos) son el túnel de El Calvario, en línea
 *   recta y sin dibujar; los de \`empalmes\` con separación, el lado que une dos vías leídas por separado.
 * - \`paradas\`: la estación (s = 0, el arranque, en el patio) y, en el Gran Ferrocarril desde 1911, Palo Grande;
 *   \`s\` en metros sobre la ruta (la proyección de la marca de la estación).
 * - \`fin\`: el extremo, donde el tren entra y sale de la escena; \`motivo\` dice si es el borde del dibujo o de lo leído.
 * - \`FUERA\`: las líneas y épocas sin tren, con su motivo.
 *
 * No entra en el JS de entrada (tests/unit/trenes-rutas.test.js).
 */
`

/** El texto de src/trenes/rutas.js. */
export function textoDeRutas(rutas = calcularRutas()) {
  // legible: un campo por línea, pero cada lista de puntos en una sola
  const listas = []
  const enUna = (k, v) => (Array.isArray(v) && Array.isArray(v[0]) ? `@@${listas.push(JSON.stringify(v)) - 1}@@` : v)
  const datos = JSON.stringify({ tolerancia: TOLERANCIA_EMPALME_M, rutas, fuera: FUERA }, enUna, 1)
    .replace(/"@@(\d+)@@"/g, (_, i) => listas[i])
  return `${CABECERA}const DATOS = ${datos} // fin de los datos

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/** La tolerancia de empalme con que se encadenaron, en metros. */
export const TOLERANCIA_EMPALME_M = DATOS.tolerancia
/** Las rutas, una por línea y época con tren. */
export const RUTAS = congelar(DATOS.rutas)
/** Las líneas y épocas sin tren, con su motivo. */
export const RUTAS_FUERA = congelar(DATOS.fuera)
`
}

/** La medición que justifica la tolerancia y los largos, para el PR. */
export function medir(rutas = calcularRutas()) {
  const empalmes = rutas.flatMap((r) => r.empalmes.map((e) => ({ ruta: r.id, ...e })))
  return {
    empalmeMasSeparado: empalmes.reduce((a, b) => (b.separacionM > a.separacionM ? b : a)),
    puntaAjenaMasCercana: empalmes.filter((e) => e.otraPuntaM !== null).reduce((a, b) => (b.otraPuntaM < a.otraPuntaM ? b : a)),
    largos: rutas.map((r) => ({ ruta: r.id, largoM: r.largoM, ocultoM: r.ocultos.reduce((s, o) => s + o.largoM, 0), paradas: r.paradas })),
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const texto = textoDeRutas()
  if (process.argv.includes('--medir')) {
    console.log(JSON.stringify(medir(), null, 1))
  } else if (process.argv.includes('--comprobar')) {
    const actual = readFileSync(SALIDA, 'utf8')
    if (actual !== texto) {
      console.error('src/trenes/rutas.js no es el que sale de las vías: corre node tools/trenes-rutas.mjs')
      process.exit(1)
    }
  } else {
    writeFileSync(SALIDA, texto)
    console.log(`escrito ${SALIDA}`)
  }
}
