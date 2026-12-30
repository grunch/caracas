// node tests/e2e/comparar-escala.mjs carpeta-directa carpeta-inversa
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { compararEscala } from '../../tools/escala-lib.mjs'
import { compararPixeles } from '../../tools/capturas-referencia-lib.mjs'

const carpetas = process.argv.slice(2)
assert.equal(carpetas.length, 2, 'Indica las dos carpetas de captura')
const [a,b] = await Promise.all(carpetas.map(async dir => JSON.parse(await readFile(join(dir, 'tomas.json'), 'utf8'))))
assert.notEqual(a.inverso, b.inverso, 'Hay que invertir el orden de la segunda pasada')
assert.deepEqual(compararEscala(a.tomas, b.tomas), [])
for (const { archivo } of a.tomas) {
  const [antes, despues] = await Promise.all(carpetas.map(dir => sharp(join(dir, archivo)).ensureAlpha().raw().toBuffer()))
  const { fraccion, maxDiferencia } = compararPixeles(antes, despues, { tolerancia: 3 })
  console.log(archivo, (100 * fraccion).toFixed(3) + '%', maxDiferencia)
  if (fraccion > .01) process.exitCode = 1
}
