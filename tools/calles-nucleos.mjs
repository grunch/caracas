#!/usr/bin/env node
// Publica los ejes de las calles del plano de 1936 en public/datos/calles-1936.json (issue #442). El núcleo de
// calzada es lo que queda a la mitad de NUCLEO_DE_CALZADA_M o menos de uno de esos ejes, que es lo que el
// generador usa para partir las manzanas heredadas (specs/13, R13; tools/solar-hitos.mjs::nucleosDeCalzada).
// Sin este archivo la guardia de continuidad de R13 (tests/e2e/continuidad-r13.js) no tiene con qué comprobar ese
// mecanismo, y lo medía contra datos/calles.bin, que son las calles de OpenStreetMap de HOY (tools/geo/hoy.py),
// o sea otra ciudad. Por qué ejes y no los polígonos de la unión: tools/calles-nucleos-lib.mjs lo explica medido.
// Uso: node tools/calles-nucleos.mjs [tramos.json] [mosaico.json] [salida]
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { NUCLEO_DE_CALZADA_M } from './solar-hitos.mjs'
import { datosDeNucleos, ejesPublicables, fuenteRelativa, tramosDe1936 } from './calles-nucleos-lib.mjs'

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

const datos = datosDeNucleos({
  ejes: ejesPublicables(de1936),
  nucleoM: NUCLEO_DE_CALZADA_M,
  metro,
  fuente: fuenteRelativa(path.resolve(rutaTramos), RAIZ),
  tramosSha256: createHash('sha256').update(crudo).digest('hex'),
})
writeFileSync(salida, JSON.stringify(datos))
console.log(`${salida}: ${datos.tramos} tramos de 1936 con ${datos.puntos} puntos, núcleo de ${datos.nucleo_m} m`)
