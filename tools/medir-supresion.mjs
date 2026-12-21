// node tools/medir-supresion.mjs public/datos /ruta/al/checkout/base
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { HITOS } from '../src/hitos/datos/index.js'
import { decodificarPak } from '../src/pak.js'
import { zonasDeSupresion, suprimirTechos } from '../src/hitos/suprimir.js'

const [datos, base] = process.argv.slice(2)
const anterior = await import(
  pathToFileURL(resolve(base, 'src/hitos/suprimir.js'))
)
const zonas = zonasDeSupresion(HITOS)
for (const archivo of ['ciudad-centro.pak', 'ciudad.pak']) {
  const bytes = gunzipSync(readFileSync(resolve(datos, archivo)))
  const ciudad = decodificarPak(
    Uint8Array.from(bytes).buffer,
    {
      vertices: Float32Array,
      techos: Uint32Array,
      vida: Uint32Array,
      historia: Uint8Array, historia1946: Uint8Array, paletas: Uint8Array,
      marcos: Float32Array,
      alas: Float32Array,
    },
    () => {},
  )
  const referencia = anterior.suprimirTechos(ciudad, zonas)
  const tiempos = [[], []]
  for (let i = 0; i <= 9; i++)
    for (const k of [i % 2, 1 - (i % 2)]) {
      const t = performance.now()
      const vida = (k ? suprimirTechos : anterior.suprimirTechos)(ciudad, zonas)
      if (i) tiempos[k].push(Math.round(performance.now() - t))
      assert.deepEqual(vida, referencia)
    }
  console.log(
    archivo,
    referencia.length,
    zonas.length,
    tiempos.map((a) => a.sort((x, y) => x - y)),
  )
}
