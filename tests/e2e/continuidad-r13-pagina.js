// La continuidad con la R13 (tests/e2e/continuidad-r13.js) medida contra el sitio que corre: baja los campos de
// distancia a las manzanas que sirve (datos/suelo-manzanas*.json y su imagen) y los cruza con el pak.
import sharp from 'sharp'
import { AÑOS_DE_EPOCA } from '../../src/fichas.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { CAMPOS_MARCO } from '../../src/alas.js'
import { calzadaServida, campoSinCorrer, corridaHaciaLaCalle, muertesSinR13, recintosDe } from './continuidad-r13.js'
import { unidadesDeClaros } from '../../tools/claros-viales.mjs'
import { cuadrasDeEpoca } from '../../tools/cuadras-1936-lib.mjs'
import referenciaDeCuadras from '../../tools/geo/referencias/1936-cuadras.json' with { type: 'json' }

const INDICES = ['suelo-manzanas-modernas', 'suelo-manzanas']
// Desde 1936 las calles de ese plano parten las manzanas heredadas y se llevan las casas que quedan sobre la franja
// (#423). La calzada se le da a la guardia solo desde esa época: antes no, para que ese mecanismo no excuse nada.
const DESDE_LAS_CALLES_DE_1936 = 1936
// Y en 1936 la fila vieja de una heredada cede ante la casa nueva de un frente del plano (#574): se recorta o se
// retira. Los frentes solo existen en esa época (tools/geo/manzanas_modernas.py::agregar_frentes), así que en las
// demás las casas que nacen no se le dan a la guardia: no excusan nada.
const LA_DE_LOS_FRENTES = 1936

/**
 * El núcleo de calzada de 1936 que sirve el sitio: `[]` antes de esa época, `null` si este release no lo trae.
 * Hasta el #442 esto bajaba `datos/calles.bin`, que son los ejes de las calles de OpenStreetMap de HOY
 * (`tools/geo/hoy.py`, sin filtrar por época): otra ciudad. Ahora baja lo que el generador calcula de los tramos
 * con `en1936` del plano, que es el mismo dato con el que mata las casas.
 */
async function calzadaDe(request, año) {
  if (año < DESDE_LAS_CALLES_DE_1936) return []
  const r = await request.get('/datos/calles-1936.json')
  return calzadaServida({ ok: r.ok(), tipo: r.headers()['content-type'] ?? '', texto: await r.text() })
}

/** El campo de distancia a las manzanas de un año: { campo, canal }, un canal de una de las dos imágenes del sitio. */
async function campoDe(request, año) {
  for (const nombre of INDICES) {
    const r = await request.get(`/datos/${nombre}.json`)
    // Vite responde 200 con index.html a lo que no existe: hay que mirar el tipo de contenido
    if (!r.ok() || !(r.headers()['content-type'] ?? '').includes('json')) continue
    const meta = await r.json()
    if (!meta.canales.includes(año)) continue
    const imagen = await request.get(`/${meta.imagen}`)
    const { data, info } = await sharp(await imagen.body()).raw().toBuffer({ resolveWithObject: true })
    if (info.width !== meta.ancho || info.height !== meta.alto) throw new Error(`${meta.imagen}: mide ${info.width} × ${info.height} y su índice dice ${meta.ancho} × ${meta.alto}`)
    const canal = meta.canales.indexOf(año)
    const campo = { caja: meta.caja, ancho: meta.ancho, alto: meta.alto, canales: info.channels, datos: data }
    return { campo: campoSinCorrer(campo, meta, canal), canal }
  }
  throw new Error(`El sitio no sirve el campo de manzanas de ${año}`)
}

const vivaEn = (v, e) => v % 8 <= e && (!(v >> 3) || e < v >> 3)

/**
 * Las casas del pak ({ vertices, techos, vida, marcos }) en pie en la época e − 1 que faltan en la e sin que la R13 lo
 * explique: [{ casa, motivo }]. Los campos solo se bajan si alguna casa murió. `request` es un APIRequestContext de
 * Playwright (`page.request`, o el fixture `request` en una prueba que no abre página): solo se usa para pedir datos.
 */
export async function muertesSinR13En(request, { vertices, techos, vida, marcos }, e) {
  const huella = (i) => Array.from({ length: techos[i * 4 + 1] }, (_, k) => [0, 1].map((c) => vertices[2 * (techos[i * 4] + k) + c]))
  const muertas = Array.from(vida).flatMap((v, i) => (vivaEn(v, e - 1) && !vivaEn(v, e) ? [{ casa: i, huella: huella(i) }] : []))
  if (!muertas.length) return []
  const conFrentes = AÑOS_DE_EPOCA[e] === LA_DE_LOS_FRENTES
  // la dirección de la fachada de cada casa con marco (campos 3 y 4 de su fila), para correrla hacia la calle
  const fachadas = new Map()
  for (let k = 0; conFrentes && marcos && k < marcos.length; k += CAMPOS_MARCO) fachadas.set(marcos[k], [marcos[k + 3], marcos[k + 4]])
  return muertesSinR13({
    muertas: muertas.map((m) => (fachadas.has(m.casa) ? { ...m, corrida: corridaHaciaLaCalle(m.huella, fachadas.get(m.casa)) } : m)),
    nuevas: conFrentes ? Array.from(vida).flatMap((v, i) => (v % 8 === e ? [huella(i)] : [])) : [],
    antes: await campoDe(request, AÑOS_DE_EPOCA[e - 1]),
    ahora: await campoDe(request, AÑOS_DE_EPOCA[e]),
    recintos: recintosDe(hitosConPlanta(), e),
    calzada: await calzadaDe(request, AÑOS_DE_EPOCA[e]),
    // las cuadras que el plano de la época parte en unidades propias (#639): las mismas que lee el generador
    cuadras: cuadrasDeEpoca(referenciaDeCuadras.cuadras, e).map((c) => c.zona),
    // las calles y caminos del plano que abren una manzana heredada: los mismos que lee el generador
    claros: unidadesDeClaros(e).map((c) => c.poligono),
  })
}
