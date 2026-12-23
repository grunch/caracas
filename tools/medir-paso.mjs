// node tools/medir-paso.mjs public/datos electrico:paloGrande [otros ids de la red]
// Diagnóstico en planta. Una coincidencia en un túnel, puente o patio no prueba una obstrucción.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { crearCoords } from '../src/coords.js'
import { decodificarPak } from '../src/pak.js'
import { choca } from '../src/a-pie.js'
import { rejillaComoElVisor } from './choca-a-pie-lib.mjs'
import { TIPOS_DEL_PAK } from './empacar-centro-lib.mjs'
import { ANIOS_RED } from './red-vial-lib.mjs'
import { registroDelProyecto } from './red-vial.mjs'

// Punto medio de intervalos de hasta 25 cm. Los desplazamientos, en metros,
// se miden con signo sobre la normal a cada segmento. El primero es el eje.
export function medirPaso(puntos, metro, obstaculo, offsets = [0]) {
  if (!(metro > 0 && Number.isFinite(metro)) || offsets[0] !== 0) throw Error('Escala o eje incorrecto')
  let metros = 0, primero = null
  const ocupados = offsets.map(() => 0)
  for (let i = 1; i < puntos.length; i++) {
    const [a,b] = puntos[i-1], dx = puntos[i][0]-a, dy = puntos[i][1]-b
    const longitud = Math.hypot(dx, dy) * metro
    if (!Number.isFinite(longitud)) throw Error('Segmento inválido')
    if (!longitud) continue
    metros += longitud
    const n = Math.ceil(longitud / .25)
    for (let j = 0; j < n; j++) {
      const t = (j+.5)/n, x = a+dx*t, y = b+dy*t
      for (let k = 0; k < offsets.length; k++) {
        const f = offsets[k]/longitud
        if (!obstaculo(x-dy*f, y+dx*f)) continue
        ocupados[k] += longitud/n
        if (k === 0) primero ??= [x,y]
      }
    }
  }
  if (!metros) throw Error('Eje sin longitud')
  return { metros, ocupados, primero }
}

// La muestra del CI no contiene las casas fuera del centro. Una consulta
// allí devolvería cero choques incluso ante una calle completamente ocupada.
export function seleccionarTramos(tramos, ids, manifiesto) {
  if (manifiesto?.caja) throw Error('Se requieren datos completos, no la muestra del centro')
  const medibles = t => t.etapas.filter(e =>
    e.estado === 'existente' && e.medible !== false && e.puntos?.length >= 2)
  const todos = ids.length === 1 && ids[0] === '--todos'
  const elegidos = todos ? tramos : ids.map(id => {
    const tramo = tramos.find(t => t.id === id)
    if (!tramo) throw Error('Tramo desconocido: '+id)
    return tramo
  })
  return elegidos.flatMap(t => {
    const etapas = medibles(t)
    if (etapas.length) return [{ ...t, etapas }]
    if (!todos) throw Error('Tramo sin eje medible: '+t.id)
    return []
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [ruta, ...ids] = process.argv.slice(2)
  if (!ids.length) throw Error('Uso: node tools/medir-paso.mjs public/datos --todos | id [id…]')
  const { tramos } = await registroDelProyecto()
  const indice = resolve(ruta, 'manifiesto.json')
  const seleccion = seleccionarTramos(tramos, ids, existsSync(indice) ? JSON.parse(readFileSync(indice)) : null)
  const { aMundo, metro } = crearCoords(JSON.parse(readFileSync(resolve(ruta, 'ciudad.json'))).plano)
  const b = gunzipSync(readFileSync(resolve(ruta, 'ciudad.pak')))
  const datos = decodificarPak(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength), TIPOS_DEL_PAK)
  const filas = []
  for (const [i,anio] of ANIOS_RED.entries()) {
    let rejilla
    for (const { id, etapas } of seleccion) {
      const etapa = etapas.find(e => e.anio === anio)
      if (!etapa) continue
      rejilla ??= rejillaComoElVisor(datos,i+1,aMundo)
      // Trocha y cabeza de src/hitos/datos/tranvias.js. Solo la red eléctrica del DCN.
      const offsets = id.startsWith('electrico:') ? [0, -.5685, .5685] : [0]
      const r = medirPaso(etapa.puntos, metro, (px,py) => {
        const { x,z } = aMundo(px,py)
        return choca(rejilla,x,z)
      }, offsets)
      filas.push({ id, anio, offsets, ...r })
    }
  }
  console.log(JSON.stringify(filas, null, 2))
}
