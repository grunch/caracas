// Derivados de transporte: los PNG siguen siendo entradas de los generadores offline.
// La variante -2k solo se escribe donde ahorra bytes (#477): donde no, se borra la de una corrida anterior,
// el índice no la ofrece y el nivel liviano usa el WebP completo (src/campos-textura.js).
import { readFile, writeFile, rm } from 'node:fs/promises'
import { CAMPOS, INDICE_DE_CAMPOS, AHORRO_MINIMO, convertirCampo } from './campos-webp-lib.mjs'

const campos = {}
for (const nombre of CAMPOS) {
  const origen = `plano/${nombre}.png`
  const completo = `plano/${nombre}.webp`
  const reducido = `plano/${nombre}-2k.webp`
  const imagenes = await convertirCampo(await readFile(`public/${origen}`))
  await writeFile(`public/${completo}`, imagenes.completo)
  campos[origen] = { completo }
  if (imagenes.reducido) {
    await writeFile(`public/${reducido}`, imagenes.reducido)
    campos[origen].reducido = reducido
  } else {
    await rm(`public/${reducido}`, { force: true }) // ni se publica ni se sirve: no ahorraba nada
  }
  const ahorro = (100 * (1 - imagenes.bytesDelReducido / imagenes.completo.length)).toFixed(1)
  const nota = imagenes.reducido ? `2k ${imagenes.bytesDelReducido} bytes (−${ahorro} %)`
    : `2k descartado: ${imagenes.bytesDelReducido} bytes, ${ahorro} % de ahorro, menos del ${100 * AHORRO_MINIMO} % que se pide`
  console.log(`${origen}: WebP ${imagenes.completo.length} bytes; ${nota}`)
}
await writeFile(INDICE_DE_CAMPOS, JSON.stringify(campos, null, 2) + '\n')
