#!/usr/bin/env node
// public/datos/arboles.bin y relieve.bin → arboles-compacto.bin y relieve-compacto.bin (src/datos-compactos.js,
// #614 fase 3.4): los mismos datos, sin pérdida, en un formato que el gzip del servidor aprovecha mejor. Antes de
// escribir cada uno comprueba que al expandirlo vuelve el original. El relieve se genera fuera del pipeline
// (tools/geo/relieve.py): si no está, se avisa y se sigue con los árboles.
// Uso (desde la raíz del checkout con los datos): node tools/compactar-datos.mjs [carpeta = public/datos]
import { readFile, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import path from 'node:path'
import { compactarArboles, compactarRelieve } from './compactar-datos-lib.mjs'
import { expandirArboles, expandirRelieve } from '../src/datos-compactos.js'

const carpeta = process.argv[2] ?? 'public/datos'
const aBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
const iguales = (a, b) => a.length === b.length && a.every((v, k) => v === b[k])
const registros = (bytes) => Array.from({ length: bytes.length / 8 }, (_, k) => Buffer.from(bytes.subarray(k * 8, k * 8 + 8)).toString('hex')).sort()
const kB = (bytes) => `${(gzipSync(bytes, { level: 9 }).length / 1024).toFixed(0)} kB con gzip`

async function compactar(nombre, salida, { compactar: hacer, expandir, mismos, opcional = false }) {
  const original = await readFile(path.join(carpeta, nombre)).catch((e) => { if (opcional && e.code === 'ENOENT') return null; throw e })
  if (!original) return console.warn(`compactar-datos: no está ${nombre}; ${salida} no se escribe`)
  const compacto = hacer(original)
  if (!mismos(new Uint8Array(expandir(aBuffer(compacto))), new Uint8Array(original))) throw new Error(`compactar-datos: ${salida} no vuelve a ${nombre} al expandirlo`)
  await writeFile(path.join(carpeta, salida), compacto)
  console.log(`${nombre}: ${kB(original)} → ${salida}: ${kB(compacto)}`)
}

await compactar('arboles.bin', 'arboles-compacto.bin', { compactar: compactarArboles, expandir: expandirArboles, mismos: (a, b) => iguales(registros(a), registros(b)) })
await compactar('relieve.bin', 'relieve-compacto.bin', { compactar: compactarRelieve, expandir: expandirRelieve, mismos: iguales, opcional: true })
