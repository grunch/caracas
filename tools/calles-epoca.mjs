#!/usr/bin/env node
// Uso: node tools/calles-epoca.mjs <año> <referencia de calles.json> <mosaico.json>
//   → public/plano/calles-<año>.png (campo de distancia) y public/datos/calles-<año>.json (dónde va y de dónde sale)
// Si la época tiene cauces propios (tools/geo/referencias/<año>-cauces.json), la imagen lleva también su agua
// (tools/agua-epoca-lib.mjs): R calles · G agua. Si no, un solo canal.
// Ver tools/calles-epoca-lib.mjs. Las referencias se leen como JSON, sin evaluar nada.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { tramosDibujables, cajaDeCalles, campoDeDistancia, metaCalles } from './calles-epoca-lib.mjs'
import { cuerposDeAgua, coberturaDeAgua, intercalar, unirCajas } from './agua-epoca-lib.mjs'

const [año, rutaRef, rutaMosaico] = process.argv.slice(2)
if (!/^\d{4}$/.test(año ?? '') || !rutaRef || !rutaMosaico) {
  console.error('uso: node tools/calles-epoca.mjs <año> <referencia de calles.json> <mosaico.json>')
  process.exit(1)
}
const RAIZ = path.resolve(import.meta.dirname, '..')
const PUBLICO = path.join(RAIZ, 'public')
const RUTA_CAUCES = `tools/geo/referencias/${año}-cauces.json`
try {
  const ref = JSON.parse(await readFile(rutaRef, 'utf8'))
  const { metro } = JSON.parse(await readFile(rutaMosaico, 'utf8'))
  if (!(metro > 0)) throw new Error(`${rutaMosaico}: falta metro`)
  const tramos = tramosDibujables(ref)
  const rutaCauces = path.join(RAIZ, RUTA_CAUCES)
  const cauces = existsSync(rutaCauces) ? JSON.parse(await readFile(rutaCauces, 'utf8')) : null
  if (cauces && cauces.huella_calce !== ref.huella_calce) throw new Error(`${RUTA_CAUCES}: es de otro calce que las calles`)
  const cuerpos = cauces ? cuerposDeAgua(cauces) : null
  const caja = cauces ? unirCajas(cajaDeCalles(tramos, metro), cauces.caja) : cajaDeCalles(tramos, metro)
  const campo = campoDeDistancia(tramos, caja, { metro })
  const meta = metaCalles({ año: Number(año), ref, tramos, caja, campo, agua: cauces ? RUTA_CAUCES : null })
  const agua = cuerpos && coberturaDeAgua(cuerpos, caja, campo.ancho, campo.alto)
  const datos = agua ? intercalar(campo.datos, agua) : campo.datos
  const png = await sharp(Buffer.from(datos), { raw: { width: campo.ancho, height: campo.alto, channels: agua ? 3 : 1 } })
    .png({ compressionLevel: 9 }).toBuffer()
  await mkdir(path.join(PUBLICO, 'plano'), { recursive: true })
  await mkdir(path.join(PUBLICO, 'datos'), { recursive: true })
  await writeFile(path.join(PUBLICO, meta.imagen), png)
  await writeFile(path.join(PUBLICO, 'datos', `calles-${año}.json`), `${JSON.stringify(meta, null, 2)}\n`)
  console.log(`  ${meta.imagen}: ${campo.ancho}×${campo.alto}, ${tramos.length} tramos${cuerpos ? `, ${cuerpos.length} cuerpos de agua` : ''}`)
} catch (e) {
  console.error(`error: ${e.message}`)
  process.exit(1)
}
