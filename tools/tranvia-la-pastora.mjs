/**
 * Escribe la clave «generado» de docs/tranvia-la-pastora.json (#274): el largo y los vértices del eje del tranvía de
 * La Pastora (src/hitos/datos/tranvia-la-pastora.js) y lo que pisa de las manzanas de 1936 y 1946.
 *
 * Uso: node tools/tranvia-la-pastora.mjs [carpeta de fuentes/derivados]
 * Lee los informes de manzanas (fuentes/derivados/retiro<año>/manzanas-<año>-informe.json, fuera de git: los genera
 * `npm run datos`). El resto del dossier queda como está.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { EJE_LA_PASTORA } from '../src/hitos/datos/tranvia-la-pastora.js'
import { pisado } from './tranvia-la-pastora-lib.mjs'

const METRO = 0.5 // metros por píxel del mosaico de 1936
const raiz = new URL('..', import.meta.url)
const leer = (ruta) => JSON.parse(readFileSync(new URL(ruta, raiz), 'utf8'))
const DOSSIER = 'docs/tranvia-la-pastora.json'
const DERIVADOS = process.argv[2] ?? fileURLToPath(new URL('fuentes/derivados', raiz))

const largoM = EJE_LA_PASTORA.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - EJE_LA_PASTORA[i][0], p[1] - EJE_LA_PASTORA[i][1]), 0) * METRO
const porEpoca = Object.fromEntries(['1936', '1946'].map((ep) => {
  const { manzanas } = JSON.parse(readFileSync(`${DERIVADOS}/retiro${ep}/manzanas-${ep}-informe.json`, 'utf8'))
  return [ep, pisado(EJE_LA_PASTORA, manzanas, METRO)]
}))
const dossier = leer(DOSSIER)
const generado = { largoM: Math.round(largoM * 10) / 10, vertices: EJE_LA_PASTORA.length, pisado: porEpoca }
writeFileSync(fileURLToPath(new URL(DOSSIER, raiz)), `${JSON.stringify({ ...dossier, generado }, null, 1)}\n`)
console.log(JSON.stringify(generado))
