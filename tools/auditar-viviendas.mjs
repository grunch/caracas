#!/usr/bin/env node
// La auditoría de las viviendas por época y zona (T82.G00.2, #821). Solo lee: no escribe datos ni corrige nada.
// Uso: node tools/auditar-viviendas.mjs --version <datos-AAAA-MM-DD-commit> [--datos public/datos]
//        [--derivados fuentes/derivados] [--json salida.json] [--md salida.md]
// Sin --derivados audita solo el paquete; con él, también cada etapa del pipeline y los resumen.json de retiro.
import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import path from 'node:path'
import { decodificarPak } from '../src/pak.js'
import { suprimirTechos, zonasDeSupresion } from '../src/hitos/suprimir.js'
import { HITOS_CON_HUELLAS } from '../src/hitos/huellas.js'
import { centroDeCiudad } from './empacar-centro-lib.mjs'
import { partesDeCiudad } from './empacar-lib.mjs'
import { codificarPak } from './pak.mjs'
import { TIPOS_DEL_PAK, ETAPAS_DEL_PIPELINE, registrosDePak, registrosDeJson, informePorEpoca, armarInforme } from './auditar-viviendas-lib.mjs'

const { values: a } = parseArgs({ options: { version: { type: 'string' }, datos: { type: 'string', default: 'public/datos' },
  derivados: { type: 'string' }, json: { type: 'string' }, md: { type: 'string' } } })
if (!a.version) throw new Error('uso: node tools/auditar-viviendas.mjs --version datos-AAAA-MM-DD-<commit> [--datos …] [--derivados …] [--json …] [--md …]')
const leerJson = (ruta) => JSON.parse(readFileSync(ruta, 'utf8'))
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
const leerPak = (ruta) => decodificarPak(Uint8Array.from(gunzipSync(readFileSync(ruta))).buffer, TIPOS_DEL_PAK, () => {})
const mismos = (x, y) => Object.keys(TIPOS_DEL_PAK).every((k) => (x[k]?.length ?? -1) === (y[k]?.length ?? -1) && (x[k] ?? []).every((v, i) => Object.is(v, y[k][i])))

const { plano } = leerJson(path.join(a.datos, 'ciudad.json'))
const rutaPak = path.join(a.datos, 'ciudad.pak'), crudo = readFileSync(rutaPak)
const partes = leerPak(rutaPak)
const rutaCentro = path.join(a.datos, 'ciudad-centro.pak')
const manifiesto = existsSync(path.join(a.datos, 'manifiesto.json')) ? leerJson(path.join(a.datos, 'manifiesto.json')) : null
const paquete = {
  version: a.version, revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), sha: sha(crudo),
  shaManifiesto: manifiesto?.archivos?.['public/datos/ciudad.pak'] ?? null,
  registros: registrosDePak(partes, plano),
  suprimidos: registrosDePak(partes, plano, { vida: suprimirTechos(partes, zonasDeSupresion(HITOS_CON_HUELLAS)) }),
  centroIgual: existsSync(rutaCentro) ? mismos(centroDeCiudad(partes, plano), leerPak(rutaCentro)) : null,
}
const etapas = [], resumenes = []
let reempacado = null
if (a.derivados) {
  for (const { paso, ruta } of ETAPAS_DEL_PIPELINE) {
    const archivo = path.join(a.derivados, ruta)
    if (!existsSync(archivo)) { console.error(`(falta ${archivo}: se salta ${paso})`); continue }
    const ciudad = leerJson(archivo)
    etapas.push({ nombre: paso, porEpoca: informePorEpoca(registrosDeJson(ciudad, plano)) })
    if (paso === 'retiro-1946') reempacado = sha(codificarPak(partesDeCiudad(ciudad)))
  }
  for (const año of [1772, 1843, 1889, 1911, 1936, 1946]) {
    const archivo = path.join(a.derivados, `retiro${año}`, 'resumen.json')
    if (existsSync(archivo)) resumenes.push({ año, resumen: leerJson(archivo) })
  }
}
const { md, json } = armarInforme({ paquete, etapas, resumenes, reempacado })
if (a.json) writeFileSync(a.json, JSON.stringify(json, null, 1) + '\n')
if (a.md) writeFileSync(a.md, md + '\n')
console.log(md)
