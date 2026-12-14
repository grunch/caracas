// Ensayo local para #663. Uso: node tools/rendimiento/medir-zonas.mjs public/datos
import { readFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { LADO_BALDOSA_M } from '../../src/baldosas.js'
import { MARGEN_CENTRO_M } from '../../src/ciudad-centro.js'
import { partesDeCiudad } from '../../src/ciudad-partes.js'
import { PRIMERA_EPOCA } from '../../src/epocas.js'
import { decodificarPak } from '../../src/pak.js'
import { REGISTROS_DEL_PAK, TIPOS_DEL_PAK } from '../empacar-centro-lib.mjs'
import { recortarCiudad } from '../muestra-lib.mjs'
import { codificarPak } from '../pak.mjs'

// La zona 0,0 coincide con las cuatro baldosas del paquete del centro.
export function cajasDeZonas({ ancho, alto, metro, plaza }, ladoM = 2 * LADO_BALDOSA_M, margenM = MARGEN_CENTRO_M) {
  const lado = ladoM / metro
  const margen = margenM / metro
  const [ox, oy] = plaza.map(n => n - lado / 2)
  const zonas = []
  for (let j = Math.floor(-oy / lado); oy + j * lado < alto; j++) {
    for (let i = Math.floor(-ox / lado); ox + i * lado < ancho; i++) {
      const x = ox + i * lado, y = oy + j * lado
      const nucleo = [Math.max(0, x), Math.max(0, y), Math.min(ancho, x + lado), Math.min(alto, y + lado)]
      const conMargen = [Math.max(0, x - margen), Math.max(0, y - margen),
        Math.min(ancho, x + lado + margen), Math.min(alto, y + lado + margen)]
      zonas.push({ id: i + ',' + j, nucleo, conMargen })
    }
  }
  return zonas
}

function leerPak(comprimido) {
  const bytes = gunzipSync(comprimido)
  return decodificarPak(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), TIPOS_DEL_PAK)
}

// Compara los índices, atributos y tramos de vida de ambos pases de cada baldosa.
function huellas(datos, plano, soloBaldosas) {
  const resultado = new Map()
  for (const { baldosa } of partesDeCiudad({ datos, plano, primera: PRIMERA_EPOCA, soloBaldosas })) {
    if (!baldosa) continue
    const { id, pase, tramos, paquete } = baldosa
    const hash = createHash('sha256').update(JSON.stringify(tramos)).update(paquete.indices)
    for (const [nombre, atributo] of Object.entries(paquete.atributos)) hash.update(nombre).update(atributo)
    resultado.set(id + '|' + pase, hash.digest('hex'))
  }
  return resultado
}

function medir(directorio, verificar) {
  const { plano } = JSON.parse(readFileSync(join(directorio, 'ciudad.json')))
  const entero = readFileSync(join(directorio, 'ciudad.pak'))
  const inicio = performance.now()
  const ciudad = leerPak(entero)
  const msEntero = performance.now() - inicio
  const referencia = verificar ? huellas(ciudad, plano, null) : new Map()
  const observadas = new Map()
  const zonas = []
  let msZonas = 0, techosConMargen = 0, techosNucleos = 0
  for (const { id, nucleo, conMargen } of cajasDeZonas(plano)) {
    const propietarios = recortarCiudad(ciudad, nucleo).techos.length / 4
    if (!propietarios) continue
    techosNucleos += propietarios
    const partes = recortarCiudad(ciudad, conMargen)
    const filas = Object.entries(partes).map(([nombre, datos]) => [nombre, { datos, registro: REGISTROS_DEL_PAK[nombre] }])
    const pak = codificarPak(Object.fromEntries(filas))
    const t = performance.now()
    const copia = leerPak(pak)
    msZonas += performance.now() - t
    if (verificar) {
      const [i, j] = id.split(',').map(Number)
      const baldosas = [-1, 0].flatMap(dx => [-1, 0].map(dy => [2 * i + dx, 2 * j + dy].join(',')))
      for (const [clave, hash] of huellas(copia, plano, baldosas)) observadas.set(clave, hash)
    }
    techosConMargen += copia.techos.length / 4
    zonas.push({ id, nucleo, bytes: pak.length, sha256: createHash('sha256').update(pak).digest('hex') })
  }
  if (techosNucleos !== ciudad.techos.length / 4) throw new Error('El índice deja techos sin zona')
  const indice = JSON.stringify({ version: 1, margenM: MARGEN_CENTRO_M, zonas })
  return {
    ...(verificar && {
      mallasComprobadas: referencia.size,
      distintas: [...new Set([...referencia.keys(), ...observadas.keys()])].filter(k => referencia.get(k) !== observadas.get(k)),
    }),
    zonas: zonas.length, techosNucleos, techosConMargen, bytesEntero: entero.length,
    bytesIndiceSinComprimir: Buffer.byteLength(indice), bytesCentro: zonas.find(z => z.id === '0,0')?.bytes,
    bytesZonas: zonas.reduce((s, z) => s + z.bytes, 0), msEntero: Math.round(msEntero), msZonas: Math.round(msZonas),
    sha256Entero: createHash('sha256').update(entero).digest('hex'),
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  console.log(JSON.stringify(medir(process.argv.slice(2).find(arg => !arg.startsWith('--')) ?? 'public/datos', process.argv.includes('--verificar-mallas')), null, 2))
