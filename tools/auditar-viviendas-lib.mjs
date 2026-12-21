// La auditoría de las viviendas por época y zona (T82.G00.2, #821): qué estilo, pisos, vuelo de alero, cubierta, patio
// y paleta tiene cada registro de techo en pie, en cada etapa del pipeline y en el paquete publicado, y en qué etapa
// cambia o se vuelve uniforme cada dato. Lógica pura: lo corre tools/auditar-viviendas.mjs. No corrige nada (G03).
import { historiaEnEpoca, empacarHistoria, desempacarTecho, EPOCAS_HISTORIA } from '../src/ciudad.js'
import { cubiertaDe, CUBIERTA } from '../src/techos.js'
import { esDePatio, ALA, CAMPOS_MARCO, CAMPOS_ALA } from '../src/alas.js'
import { desempacarVida } from '../src/vida.js'
export { TIPOS_DEL_PAK } from './empacar-centro-lib.mjs'

/** Los índices de estilo de tools/geo/estilos.py (ESTILO), en orden. */
export const NOMBRE_DE_ESTILO = Object.freeze(['colonial', 'republicano', 'guzmancista', 'eclectico', 'moderno', 'quinta', 'rancho', 'orillas', 'galpon', 'publico'])
/** Las épocas que muestra la línea de tiempo, con su índice de vida (src/vida.js: 0 = 1578 … 6 = 1946). */
export const EPOCAS_VISIBLES = Object.freeze([1772, 1843, 1889, 1911, 1936, 1946].map((año, k) => Object.freeze({ epoca: k + 1, año })))
/** El centro: hasta donde la centralidad de tools/geo/estilos.py es plena (CENTRO_M[0], metros desde la Plaza Bolívar). */
export const RADIO_CENTRO_M = 350
export const ZONAS = Object.freeze(['centro', 'resto', 'total'])
export const UNIDAD = 'registro de techo en pie en la época: una entrada de «techos» cuya vida cubre la época (una casa ' +
  'puede tener varios registros, uno por tramo de vida); son registros del modelo, no es un censo histórico'
/** Lo que cita #819 del paquete que analizó: 1936, antes de suprimir viviendas por hitos. */
export const REFERENCIA_1936 = Object.freeze({ registros: 16163, pisos: Object.freeze({ 1: 16154, 2: 9 }), estilos: Object.freeze({ colonial: 16163 }), vueloCero: 16163 })
const SIN_TOPE = 255
const NOMBRE_DE_CUBIERTA = Object.fromEntries(Object.entries(CUBIERTA).map(([nombre, v]) => [v, nombre.toLowerCase()]))

/** La posición de la historia que se lee en la época de vida `epoca`: hay seis (1578…1936), así que 1946 lee la de 1936. */
export const posicionDeHistoria = (epoca) => Math.min(epoca, EPOCAS_HISTORIA - 1)

function conAlaDePatio(marcos, alas, techos) {
  const con = new Set()
  if (!marcos || !alas) return con
  const plano = Array.isArray(marcos[0])
  const n = plano ? marcos.length : marcos.length / CAMPOS_MARCO
  for (let k = 0; k < n; k++) {
    const m = plano ? marcos[k] : marcos.subarray(k * CAMPOS_MARCO, (k + 1) * CAMPOS_MARCO)
    const [techo, primera, cuantas] = [m[0], m[9], m[10]]
    if (techo >= techos) continue
    for (let a = primera; a < primera + cuantas; a++) {
      const tipo = Array.isArray(alas[0]) ? alas[a][0] : alas[a * CAMPOS_ALA]
      if (tipo === ALA.PATIO) { con.add(techo); break }
    }
  }
  return con
}

function centro(vertices, inicio, cuantos, plano) {
  let [sx, sy] = [0, 0]
  for (let k = 0; k < cuantos; k++) { sx += vertices[(inicio + k) * 2]; sy += vertices[(inicio + k) * 2 + 1] }
  return { x: (sx / cuantos - plano.plaza[0]) * plano.metro, z: (sy / cuantos - plano.plaza[1]) * plano.metro }
}

/** Los registros de una ciudad JSON del pipeline (las ciudad-*.json y las ciudad.json de retiro<año>). Lo que la etapa no trae queda null. */
export function registrosDeJson(ciudad, plano) {
  const patio = conAlaDePatio(ciudad.marcos, ciudad.alas, ciudad.techos.length)
  return ciudad.techos.map(([inicio, cuantos, pisos, estilo, semilla], i) => {
    const [nace, muere] = ciudad.vida?.[i] ?? [0, 0]
    return {
      ...centro(ciudad.vertices, inicio, cuantos, plano), nace, muere, hueco: 0, semilla, estiloTecho: estilo, pisosTecho: pisos,
      bytes: ciudad.historia ? ciudad.historia[i].concat(ciudad.historia1946?.[i] ?? []) : null, vuelo: ciudad.vuelos ? ciudad.vuelos[i] : null,
      paleta: ciudad.paletas ? ciudad.paletas[i] : null, alaDePatio: patio.has(i),
    }
  })
}

/** Los registros de las partes de un .pak (src/pak.js). `vida`: la que deja la supresión de hitos (con su hueco), si se quiere. */
export function registrosDePak(partes, plano, { vida = partes.vida } = {}) {
  const { vertices, techos, historia, vuelos, paletas } = partes
  const n = techos.length / 4
  const patio = conAlaDePatio(partes.marcos, partes.alas, n)
  return Array.from({ length: n }, (_, i) => {
    const { pisos, estilo } = desempacarTecho(techos[i * 4 + 2])
    return {
      ...centro(vertices, techos[i * 4], techos[i * 4 + 1], plano), ...(vida ? desempacarVida(vida[i]) : { nace: 0, muere: 0, hueco: 0 }),
      semilla: techos[i * 4 + 3], estiloTecho: estilo, pisosTecho: pisos,
      bytes: historia ? Array.from(historia.subarray(i * EPOCAS_HISTORIA, (i + 1) * EPOCAS_HISTORIA)).concat(partes.historia1946?.[i] ?? []) : null,
      vuelo: vuelos ? vuelos[i] : null, paleta: paletas ? paletas[i] : null, alaDePatio: patio.has(i),
    }
  })
}

/** ¿Está el registro en pie en la época? nace ≤ e < muere (0: no muere), fuera de su hueco. */
export const enPie = (r, e) => r.nace <= e && (!r.muere || r.muere > e) && !((r.hueco >> e) & 1)

/** Estilo y pisos en la época como los lee el visor (historiaEnEpoca); sin historia, los del techo. */
export const lectura = (r, e) => (r.bytes ? historiaEnEpoca(empacarHistoria(r.bytes), e) : { estilo: r.estiloTecho, pisos: r.pisosTecho })

const enZona = (r, zona) => {
  if (zona === 'total') return true
  const dentro = Math.hypot(r.x, r.z) <= RADIO_CENTRO_M
  return zona === 'centro' ? dentro : !dentro
}
const sumar = (obj, clave) => { obj[clave] = (obj[clave] ?? 0) + 1 }

/** El recuento de una época y una zona ('centro', 'resto' o 'total'). */
export function contar(registros, e, zona) {
  if (!ZONAS.includes(zona)) throw new Error(`auditoría: zona desconocida «${zona}» (${ZONAS.join(', ')})`)
  const c = { registros: 0, estilos: {}, pisos: {}, vuelo: { cero: 0, conTope: 0, sinTope: 0, sinDato: 0 }, cubiertas: {}, patios: { conAla: 0, levantados: 0 }, paletas: { con: 0, sin: 0, sinDato: 0, distintas: 0, porId: {} } }
  for (const r of registros) {
    if (!enPie(r, e) || !enZona(r, zona)) continue
    const { estilo, pisos } = lectura(r, e)
    const posicion = posicionDeHistoria(e)
    c.registros++
    sumar(c.estilos, NOMBRE_DE_ESTILO[estilo] ?? `estilo ${estilo}`)
    sumar(c.pisos, pisos)
    sumar(c.cubiertas, NOMBRE_DE_CUBIERTA[cubiertaDe(estilo, r.semilla, posicion)])
    if (r.vuelo === null) c.vuelo.sinDato++
    else if (r.vuelo === 0) c.vuelo.cero++
    else if (r.vuelo === SIN_TOPE) c.vuelo.sinTope++
    else c.vuelo.conTope++
    if (r.alaDePatio) {
      c.patios.conAla++
      if ((r.bytes?.length === 7 && r.paleta > 0) || esDePatio(estilo, r.semilla, posicion)) c.patios.levantados++
    }
    if (r.paleta === null) c.paletas.sinDato++
    else if (r.paleta > 0) { c.paletas.con++; sumar(c.paletas.porId, r.paleta) } else c.paletas.sin++
  }
  c.paletas.distintas = Object.keys(c.paletas.porId).length
  return c
}

/** Las seis épocas visibles, cada una con el recuento del centro, del resto y del total. */
export const informePorEpoca = (registros) => EPOCAS_VISIBLES.map(({ epoca, año }) => ({
  epoca, año, ...Object.fromEntries(ZONAS.map((z) => [z, contar(registros, epoca, z)])),
}))

const pct = (n, total) => (total ? `${n} (${((100 * n) / total).toFixed(1).replace('.', ',')} %)` : '0')
const lista = (obj, orden = null) => {
  const claves = Object.keys(obj).filter((k) => obj[k] > 0)
  if (orden) claves.sort((a, b) => orden.indexOf(a) - orden.indexOf(b))
  return claves.map((k) => `${k} ${obj[k]}`).join(' · ') || '—'
}

/** Una tabla Markdown con una fila por época de la zona dada. */
export function tablaDeEpocas(informe, zona) {
  const filas = ['| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |', '|---|---:|---|---|---:|---|---|---:|']
  for (const fila of informe) {
    const c = fila[zona]
    filas.push(`| ${fila.año} | ${c.registros} | ${lista(c.estilos, NOMBRE_DE_ESTILO)} | ${lista(Object.fromEntries(Object.entries(c.pisos).map(([p, n]) => [`${p}p`, n])))} | ` +
      `${pct(c.vuelo.cero, c.registros)} | ${lista(c.cubiertas)} | ${c.patios.conAla} · ${c.patios.levantados} | ${pct(c.paletas.con, c.registros)} (${c.paletas.distintas}) |`)
  }
  return filas.join('\n')
}

const ATRIBUTOS = Object.freeze({
  estilos: { reparto: (c) => c.estilos, hay: (c) => c.registros > 0 },
  pisos: { reparto: (c) => c.pisos, hay: (c) => c.registros > 0 },
  vuelo: { reparto: ({ vuelo: { cero, conTope, sinTope } }) => ({ cero, conTope, sinTope }), hay: (c) => c.vuelo.sinDato < c.registros },
  cubiertas: { reparto: (c) => c.cubiertas, hay: (c) => c.registros > 0 },
  patios: { reparto: (c) => ({ conAla: c.patios.conAla, sinAla: c.registros - c.patios.conAla }), hay: (c) => c.registros > 0 },
  paletas: { reparto: (c) => ({ ...c.paletas.porId, sin: c.paletas.sin }), hay: (c) => c.paletas.con > 0 },
})
const firma = (reparto) => JSON.stringify(Object.entries(reparto).filter(([, n]) => n > 0).sort(([a], [b]) => a.localeCompare(b)))
const UNIFORME = 0.999
/** { clave, parte } del valor que más se repite (parte 1 si no hay registros). */
const dominante = (reparto) => {
  const pares = Object.entries(reparto), t = pares.reduce((s, [, n]) => s + n, 0)
  if (!t) return { clave: null, parte: 1 }
  const [clave, n] = pares.reduce((m, p) => (p[1] > m[1] ? p : m))
  return { clave, parte: n / t }
}

/**
 * Para cada época y dato (del total): `fuente`, la primera etapa que lo trae (la paleta, la primera con una > 0);
 * `cambia`, la primera etapa posterior cuyo reparto difiere del de la etapa anterior; `uniforme`, la primera en que un
 * solo valor cubre el 99,9 % de los registros si en la fuente no lo cubría, o cubría otro valor. null si no pasa. `etapas`: [{ nombre, porEpoca }].
 */
export function perdidas(etapas) {
  return EPOCAS_VISIBLES.map(({ epoca, año }, k) => ({
    epoca, año, ...Object.fromEntries(Object.entries(ATRIBUTOS).map(([nombre, { reparto, hay }]) => {
      const conteos = etapas.map((et) => et.porEpoca[k].total)
      const i = conteos.findIndex(hay)
      if (i < 0) return [nombre, { fuente: null, cambia: null, uniforme: null }]
      let cambia = null, uniforme = null
      const enFuente = dominante(reparto(conteos[i]))
      for (let j = i + 1; j < etapas.length; j++) {
        if (cambia === null && firma(reparto(conteos[j])) !== firma(reparto(conteos[j - 1]))) cambia = etapas[j].nombre
        const aca = dominante(reparto(conteos[j]))
        // uniforme: un solo valor en casi todos, si la fuente era variada o tenía otro valor dominante
        if (uniforme === null && aca.parte >= UNIFORME && (enFuente.parte < UNIFORME || aca.clave !== enFuente.clave)) uniforme = etapas[j].nombre
      }
      return [nombre, { fuente: etapas[i].nombre, cambia, uniforme }]
    })),
  }))
}

/** La tabla Markdown de perdidas(): por época y dato, «cambia / uniforme» (— si no pasa). */
export function tablaDePerdidas(lista) {
  const nombres = Object.keys(ATRIBUTOS)
  const filas = [`| Época | ${nombres.join(' | ')} |`, `|---|${nombres.map(() => '---').join('|')}|`]
  for (const fila of lista) filas.push(`| ${fila.año} | ${nombres.map((n) => `${fila[n].cambia ?? '—'} / ${fila[n].uniforme ?? '—'}`).join(' | ')} |`)
  return filas.join('\n')
}

/**
 * Lo que se lee de una casa (los registros que cumplen `es`) en cada etapa y época: [{ nombre, hecha, epocas: {1…6} }].
 * `hecha` (opcional en cada etapa): la última época que la etapa ya procesó; las heredadas solo se alargan hasta ahí.
 */
export function trazarCasa(etapas, es) {
  return etapas.map(({ nombre, registros, hecha = null }) => {
    const suyos = registros.filter(es)
    const epocas = {}
    for (const { epoca } of EPOCAS_VISIBLES) {
      const vivos = suyos.filter((r) => enPie(r, epoca))
      if (!vivos.length) { epocas[epoca] = { enPie: 0 }; continue }
      const r = vivos[0], { estilo, pisos } = lectura(r, epoca)
      epocas[epoca] = { enPie: vivos.length, estilo: NOMBRE_DE_ESTILO[estilo], pisos, vuelo: r.vuelo, paleta: r.paleta, patio: r.alaDePatio }
    }
    return { nombre, hecha, epocas }
  })
}

/**
 * La primera etapa que lee el `campo` de la época distinto que la primera, la fuente (o en que la casa deja de estar en
 * pie). No se miran las etapas que todavía no procesaron esa época (`hecha` < época).
 */
export function primeraEtapaQuePierde(traza, epoca, campo) {
  const base = traza[0].epocas[epoca]
  if (!base.enPie) return null
  const k = traza.findIndex((t, j) => j > 0 && (t.hecha === null || t.hecha >= epoca) &&
    (!t.epocas[epoca].enPie || t.epocas[epoca][campo] !== base[campo]))
  return k < 0 ? null : traza[k].nombre
}

const restar = (a = {}, b = {}) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, (a[k] ?? 0) - (b[k] ?? 0)]))

/** Lo contado menos lo que cita #819 (REFERENCIA_1936), campo por campo. */
export const diferenciasConReferencia = (conteo, ref = REFERENCIA_1936) => ({
  registros: conteo.registros - ref.registros, pisos: restar(conteo.pisos, ref.pisos), estilos: restar(conteo.estilos, ref.estilos),
  vueloCero: conteo.vuelo.cero - ref.vueloCero,
})

/** Los campos de resumen.json de cada paso de retiro que dicen qué pasó con las casas heredadas. */
export const CAMPOS_DE_RESUMEN = Object.freeze(['casasHeredadas', 'casasNuevas', 'casasSustituidas', 'casasRetiradasPorHito', 'casasRecortadasPorHito',
  'casasRetiradasPorPlaza', 'casasRetiradasPorCuadra', 'casasRetiradasPorCalle', 'casasRetiradasTrasFrente', 'casasRecortadasTrasFrente'])

/** [{ año, resumen }] → tabla Markdown (— donde el paso no informa el campo). */
export function tablaDeResumenes(resumenes) {
  const filas = [`| Paso | ${CAMPOS_DE_RESUMEN.join(' | ')} |`, `|---|${CAMPOS_DE_RESUMEN.map(() => '---:').join('|')}|`]
  for (const { año, resumen } of resumenes) filas.push(`| retiro-${año} | ${CAMPOS_DE_RESUMEN.map((c) => resumen[c] ?? '—').join(' | ')} |`)
  return filas.join('\n')
}

/** Por época, los registros en pie antes y después de la supresión de hitos del visor (del total). */
export const tablaDeSupresion = (antes, despues) => ['| Época | Antes | Después | Suprimidos |', '|---|---:|---:|---:|',
  ...antes.map((a, k) => `| ${a.año} | ${a.total.registros} | ${despues[k].total.registros} | ${a.total.registros - despues[k].total.registros} |`)].join('\n')

/** Las etapas del pipeline que se comparan, en orden, con el paso de tools/datos-pasos.mjs que escribe cada una. */
export const ETAPAS_DEL_PIPELINE = Object.freeze([
  ['vectorizar', '1936/ciudad-1936.json'], ['epocas', 'epocas/ciudad-epocas.json'], ['estilos', 'epocas/ciudad-estilos.json'],
  ['manzanas-1772', 'epocas/ciudad-manzanas.json'], ['manzanas-1843', 'epocas/ciudad-manzanas-1843.json'],
  ['manzanas-1889', 'epocas/ciudad-manzanas-1889.json'], ['mapa-1946', '1946/ciudad-1946.json'],
  ...[1772, 1843, 1889, 1911, 1936, 1946].map((año) => [`retiro-${año}`, `retiro${año}/ciudad.json`]),
  ['diversidad', 'retiro1946/diversidad.json'],
].map(([paso, ruta]) => Object.freeze({ paso, ruta })))

const sino = (v) => (v === null || v === undefined ? 'no se comprobó' : v ? 'sí' : 'no')

/**
 * El informe entero, en Markdown y en JSON. `paquete`: { version, revision, sha, shaManifiesto, registros,
 * suprimidos (los registros con la vida que deja la supresión de hitos del visor), centroIgual }; `etapas`:
 * [{ nombre, porEpoca }] del pipeline (puede faltar); `resumenes`: [{ año, resumen }]; `reempacado`: el sha256 de
 * empacar la última ciudad de retiro (null si no se hizo).
 */
export function armarInforme({ paquete, etapas = [], resumenes = [], reempacado = null }) {
  const antes = informePorEpoca(paquete.registros)
  const despues = informePorEpoca(paquete.suprimidos)
  const de1936 = antes.find((f) => f.año === 1936).total
  // las pérdidas se miden desde «estilos», la primera etapa con la historia por época (antes no hay qué perder)
  const desde = Math.max(0, etapas.findIndex((e) => e.nombre === 'estilos'))
  const lista = etapas.length ? perdidas([...etapas.slice(desde), { nombre: 'ciudad.pak', porEpoca: antes }]) : []
  const md = [
    '# Viviendas por época y zona (T82.G00.2)', '',
    `- Paquete: \`${paquete.version}\` · sha256 de ciudad.pak \`${paquete.sha}\` · coincide con manifiesto.json: ${sino(paquete.shaManifiesto ? paquete.sha === paquete.shaManifiesto : null)}`,
    `- Código: \`${paquete.revision}\``,
    `- Unidad: ${UNIDAD}.`,
    `- Zonas: centro = hasta ${RADIO_CENTRO_M} m de la Plaza Bolívar (centro de la huella); resto = lo demás; total = todo.`,
    '- Estilo y pisos: el byte de la historia que lee el visor en cada época (1946 usa su parte opcional o lee 1936); cubierta: cubiertaDe (src/techos.js); patio «levantado»: con ala de patio y estilo de patio o solar con paleta e historia de siete épocas.',
    `- El pak del centro (ciudad-centro.pak) sale igual a recortar el pak entero: ${sino(paquete.centroIgual)}`,
    ...(reempacado ? [`- Empacar la ciudad con diversidad da el mismo ciudad.pak: ${sino(reempacado === paquete.sha)} (\`${reempacado}\`)`] : []), '',
    '## Paquete, antes de la supresión de hitos del visor', '', '### Total', '', tablaDeEpocas(antes, 'total'), '', '### Centro', '', tablaDeEpocas(antes, 'centro'), '',
    '## Paquete, después de la supresión de hitos del visor (src/hitos/suprimir.js)', '', '### Total', '', tablaDeEpocas(despues, 'total'), '',
    '### Centro', '', tablaDeEpocas(despues, 'centro'), '', '### Registros que suprime el visor', '', tablaDeSupresion(antes, despues), '',
    '## Diferencias con los 16.163 registros de 1936 que cita #819 (antes de suprimir)', '', '```json', JSON.stringify(diferenciasConReferencia(de1936)), '```', '',
    ...(etapas.length ? [`## Primera etapa que cambia / que deja uniforme cada dato (total, desde ${etapas[desde].nombre})`, '',
      'Cada celda: la primera etapa cuyo reparto difiere del de la anterior / la primera en que un valor cubre el 99,9 % de los registros (si en la fuente no lo cubría, o era otro valor). — = no pasa.', '',
      tablaDePerdidas(lista), '',
      '## Cada etapa del pipeline, total', '', 'Una etapa sin «vida» (vectorizar) cuenta todos sus techos en cada época; sin «historia», estilo y pisos salen del techo.', '', ...etapas.flatMap(({ nombre, porEpoca }) => [`### ${nombre}`, '', tablaDeEpocas(porEpoca, 'total'), ''])] : []),
    ...(resumenes.length ? ['## Lo que informa cada paso de retiro (resumen.json)', '', tablaDeResumenes(resumenes), ''] : []),
  ].join('\n')
  const json = { paquete: { version: paquete.version, revision: paquete.revision, sha: paquete.sha, centroIgual: paquete.centroIgual ?? null, reempacado },
    unidad: UNIDAD, radioCentroM: RADIO_CENTRO_M, antes, despues, diferencias1936: diferenciasConReferencia(de1936), perdidas: lista,
    etapas: etapas.map(({ nombre, porEpoca }) => ({ nombre, porEpoca })), resumenes }
  return { md, json }
}
