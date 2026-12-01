#!/usr/bin/env node
// Publica los núcleos de calzada de las calles del plano de 1936 en public/datos/calles-1936.json (issue #442).
// Sin este archivo la guardia de continuidad de R13 (tests/e2e/continuidad-r13.js) no tiene con qué comprobar el
// tercer mecanismo del generador —las calles de 1936 que parten una manzana heredada— y lo medía contra
// datos/calles.bin, que son las calles de OpenStreetMap de HOY (tools/geo/hoy.py), o sea otra ciudad.
// Uso: node tools/calles-nucleos.mjs [tramos.json] [mosaico.json] [salida]
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { NUCLEO_DE_CALZADA_M, nucleosDeCalzada } from './solar-hitos.mjs'
import { datosDeNucleos, fuenteRelativa, piezasPublicables, tramosDe1936 } from './calles-nucleos-lib.mjs'

const RAIZ = path.resolve(import.meta.dirname, '..')

const D = 'fuentes/derivados/1936'
const [rutaTramos = `${D}/tramos.json`, rutaMosaico = `${D}/mosaico.json`, salida = 'public/datos/calles-1936.json'] = process.argv.slice(2)

const crudo = readFileSync(rutaTramos)
const { tramos } = JSON.parse(crudo.toString('utf8'))
const { metro } = JSON.parse(readFileSync(rutaMosaico, 'utf8'))
const de1936 = tramosDe1936(tramos)
if (!de1936.length) {
  console.error(`${rutaTramos}: ningún tramo con «en1936»; sin eso la guardia de R13 no puede medir el tercer mecanismo`)
  process.exit(2)
}

const piezas = piezasPublicables(nucleosDeCalzada(de1936, metro))
const datos = datosDeNucleos({
  piezas,
  tramos: de1936.length,
  nucleoM: NUCLEO_DE_CALZADA_M,
  metro,
  fuente: fuenteRelativa(path.resolve(rutaTramos), RAIZ),
  tramosSha256: createHash('sha256').update(crudo).digest('hex'),
})
writeFileSync(salida, JSON.stringify(datos))
console.log(`${salida}: ${datos.piezas_total} piezas y ${datos.vertices} vértices de ${datos.tramos} tramos de 1936`)
