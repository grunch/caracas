// Derivados de transporte: los PNG siguen siendo entradas de los generadores offline.
import { readFile, writeFile } from 'node:fs/promises'
import { CAMPOS, convertirCampo } from './campos-webp-lib.mjs'

const campos = {}
for (const nombre of CAMPOS) {
  const origen = `plano/${nombre}.png`
  const rutas = { completo: `plano/${nombre}.webp`, reducido: `plano/${nombre}-2k.webp` }
  const imagenes = await convertirCampo(await readFile(`public/${origen}`))
  for (const nivel of ['completo', 'reducido']) await writeFile(`public/${rutas[nivel]}`, imagenes[nivel])
  campos[origen] = rutas
  console.log(`${origen}: WebP ${imagenes.completo.length} bytes; 2k ${imagenes.reducido.length} bytes`)
}
await writeFile('public/datos/campos.json', JSON.stringify(campos, null, 2) + '\n')
