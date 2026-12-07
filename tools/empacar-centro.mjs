#!/usr/bin/env node
// public/datos/ciudad.pak → public/datos/ciudad-centro.pak: las casas de las cuatro baldosas de la plaza y sus
// vecinas, lo primero que levanta el sitio (src/ciudad-centro.js, #614 fase 3.2). Antes de escribirlo comprueba
// que esas baldosas salen idénticas a las del pak entero; si no, falla sin escribir nada.
// Uso (desde la raíz del checkout con los datos): node tools/empacar-centro.mjs [ciudad.pak] [ciudad-centro.pak]
import { readFile, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { decodificarPak } from '../src/pak.js'
import { codificarPak } from './pak.mjs'
import { centroDeCiudad, baldosasDistintas, TIPOS_DEL_PAK, REGISTROS_DEL_PAK } from './empacar-centro-lib.mjs'

const [entrada = 'public/datos/ciudad.pak', salida = 'public/datos/ciudad-centro.pak'] = process.argv.slice(2)
const { plano } = JSON.parse(await readFile('public/datos/ciudad.json', 'utf8'))
const crudo = gunzipSync(await readFile(entrada))
const entera = decodificarPak(crudo.buffer.slice(crudo.byteOffset, crudo.byteOffset + crudo.byteLength), TIPOS_DEL_PAK)
const centro = centroDeCiudad(entera, plano)
const distintas = baldosasDistintas(entera, centro, plano)
if (distintas.length) {
  console.error(`empacar-centro: ${distintas.length} mallas del centro no salen iguales que con el pak entero (${distintas.join(', ')}): el margen del recorte no alcanza (MARGEN_CENTRO_M, src/ciudad-centro.js)`)
  process.exit(1)
}
const pak = codificarPak(Object.fromEntries(Object.entries(centro).map(([nombre, datos]) => [nombre, { datos, registro: REGISTROS_DEL_PAK[nombre] }])))
await writeFile(salida, pak)
console.log(`${centro.techos.length / 4} techos de ${entera.techos.length / 4} en el centro, ${(pak.length / 1024).toFixed(0)} kB (el pak entero: ${((await readFile(entrada)).length / 1024).toFixed(0)} kB) → ${salida}`)
