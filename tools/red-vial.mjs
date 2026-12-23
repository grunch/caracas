#!/usr/bin/env node
import { importarEjes, auditarExtremos } from './red-vial-1936.mjs'
import { callesDeJesurun } from './red-vial-plaza-1843.mjs'
import { transporte } from './red-vial-corredores.mjs'
// Herramienta offline: no toca public/, reservas, casas ni la red moderna del sitio.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ANIOS_RED, fuenteDeFicha, importarReferencias, proyeccionesIndebidas, redDeEpoca, unirRegistros, validarRedVial, VERSION_RED, SISTEMA_RED } from './red-vial-lib.mjs'
import { importarPuentes } from './red-vial-puentes.mjs'
import { catalogoEnMarkdown } from './red-vial-posterior.mjs'

const raiz = fileURLToPath(new URL('../', import.meta.url))
const leer = async (ruta) => JSON.parse(await readFile(resolve(raiz, ruta), 'utf8'))

/** El plano del catálogo que acredita cada corte. El de 1946 son fotos de ese año en una hoja catalogada [1950?]. */
export const PLANOS_DE_LA_RED = Object.freeze({
  1772: 'fuentes/mapas/1772-pares-agi-exato-mapa/ficha.json',
  1843: 'fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler/ficha.json',
  1889: 'fuentes/mapas/1889-bnf-mestre/ficha.json',
  1911: 'fuentes/mapas/1911-princeton-plano-de-caracas-razetti/ficha.json',
  1936: 'fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1/ficha.json',
  1946: 'fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn/ficha.json',
})
const VIALIDAD_POSTERIOR = 'tools/geo/referencias/vialidad-posterior-1946.json'
const DOC_POSTERIOR = 'docs/vialidad-posterior-1946.md'
const MARCA_DEL_CATALOGO = '<!-- catálogo: lo que sigue se genera con `node tools/red-vial.mjs catalogo`; no editar a mano -->'

/** El documento del catálogo: el encabezado escrito a mano (hasta la marca) más lo generado desde el JSON. */
export async function documentoDelCatalogo() {
  const actual = await readFile(resolve(raiz, DOC_POSTERIOR), 'utf8')
  const corte = actual.indexOf(MARCA_DEL_CATALOGO)
  if (corte < 0) throw new Error(`${DOC_POSTERIOR}: falta la marca del catálogo`)
  const encabezado = actual.slice(0, corte + MARCA_DEL_CATALOGO.length)
  return { actual, generado: catalogoEnMarkdown(await leer(VIALIDAD_POSTERIOR), encabezado) }
}

/** Las fuentes `plano<año>`, con la fecha del documento y la que representa tomadas de la ficha de cada mapa. */
export async function fuentesDePlanos() {
  const fuentes = {}
  for (const [anio, ruta] of Object.entries(PLANOS_DE_LA_RED)) fuentes[`plano${anio}`] = fuenteDeFicha(await leer(ruta), { anios: [Number(anio)], ruta })
  const ruta = 'fuentes/mapas/1936-archiveorg-caracas-dcn-hoja2/ficha.json'
  fuentes.plano1936b = fuenteDeFicha(await leer(ruta), { anios: [1936], ruta })
  return fuentes
}

export async function registroDelProyecto({ nucleos = null } = {}) {
  const fuentes = await fuentesDePlanos()
  const calles = importarReferencias(await leer('tools/geo/referencias/1772-calles-1936.json'), await leer('tools/geo/calles-historicas.json'), fuentes)
  const puentes = importarPuentes(await leer('docs/puentes-guaire-calce.json'), fuentes)
  const modernos = await leer(VIALIDAD_POSTERIOR)
  const posteriores = validarRedVial({ version: VERSION_RED, sistema: SISTEMA_RED, fuentes: modernos.fuentes, tramos: modernos.tramos })
  const atlas = await leer('docs/evidencias/caminos-avenidas.json')
  const red = unirRegistros(calles, callesDeJesurun(fuentes), puentes, posteriores, transporte(fuentes, atlas))
  // El catálogo ya identifica esta carretera por su apertura. La obra pertenece al mismo tramo.
  const vieja = red.tramos.find(t => t.id === 'moderno:carretera-vieja-la-guaira')
  const obra = atlas.tramos.find(t => t.id === 'camino:carretera-la-guaira')
  vieja.etapas = obra.etapas
  red.fuentes['atlas-varg'] = atlas.fuentes.varg
  vieja.cronologia.push({...obra.cronologia.find(c => c.tipo === 'obra' && c.fecha), fuentes:['atlas-varg']})
  return nucleos ? unirRegistros(red, importarEjes(nucleos, fuentes)) : validarRedVial(red)
}

const fila = (r) => ({
  año: r.año, tramos: r.tramos.length, inferidos: r.inferidos.length, 'sin medir': r.sinMedir.length, pendientes: r.pendientes.length,
  ausentes: r.ausentes.length, proyectos: r.proyectos.length, obras: r.obras.length, contradicciones: r.contradicciones.length,
})

export async function ejecutar(args) {
  const conEjes = args.at(-1) === '--ejes-1936'
  if (conEjes) args = args.slice(0, -1)
  const [accion, salida] = args
  if ((accion === 'catalogo' && conEjes) || !['auditar', 'exportar', 'catalogo'].includes(accion) || args.length > 2 || (accion === 'exportar' && !salida)) throw new Error('uso: node tools/red-vial.mjs auditar [--ejes-1936] | exportar <directorio> [--ejes-1936] | catalogo')
  if (accion === 'catalogo') {
    const { generado } = await documentoDelCatalogo()
    await writeFile(resolve(raiz, DOC_POSTERIOR), generado)
    return []
  }
  const nucleos = conEjes ? await leer('public/datos/calles-1936.json') : null
  const red = await registroDelProyecto({ nucleos })
  const faltas = proyeccionesIndebidas(red)
  if (faltas.length) throw new Error(`Tramos proyectados antes de su apertura: ${faltas.map((f) => `${f.tramo} en ${f.año}`).join(', ')}`)
  const resultados = ANIOS_RED.map((a) => redDeEpoca(red, a))
  const revision = conEjes ? auditarExtremos(nucleos) : null
  if (revision) {
    const { nudosCompartidos, anillos, contactos, libres } = revision
    console.log('1936', { nudosCompartidos, anillos: anillos.length, contactos: contactos.length, libres: libres.length })
  }
  if (accion === 'exportar') {
    const destino = resolve(salida), publico = resolve(raiz, 'public')
    if (destino === publico || destino.startsWith(publico + '/')) throw new Error('Exportar primero fuera de public/: revisar cobertura antes de publicar')
    await mkdir(destino, { recursive: true })
    if (revision) await writeFile(join(destino, 'extremos-1936.json'), JSON.stringify(revision, null, 2) + '\n')
    for (const r of resultados) await writeFile(join(destino, `red-${r.año}.json`), JSON.stringify(r, null, 2) + '\n')
  }
  const resumen = resultados.map(fila)
  console.table(resumen)
  for (const r of resultados) for (const c of r.contradicciones) console.log(`contradicción pendiente · ${r.año} · ${c.tramo}: ${c.asunto}`)
  return resumen
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  ejecutar(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = 1 })
}
