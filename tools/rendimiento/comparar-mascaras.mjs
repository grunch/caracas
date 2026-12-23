// node tools/rendimiento/comparar-mascaras.mjs <derivados/1936> [directorio de ensayo]
// Las salidas opcionales son para comparar en local. No modifica el pipeline de datos.
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import sharp from 'sharp'
import { generarMascara, codificarMascara, conPatios } from '../suelo-lib.mjs'

const nombres = ['agua', 'vegetacion', 'edificado', 'manzana', 'patio']
function eje(i, n, total) {
  const q = Math.max(0, Math.min(n - 1, (i + 0.5) * n / total - 0.5))
  const a = Math.floor(q)
  return [a, Math.min(a + 1, n - 1), q - a]
}

// La textura guarda cuatro campos independientes. El alfa no es opacidad.
// El quinto indicador (manzana sin verde ni edificio) aproxima el interior de los patios.
export function comparar(base, otra) {
  const errores = nombres.map(() => ({ positivos: 0, perdidos: 0, añadidos: 0, errorMedio: 0 }))
  const columnas = Array.from({ length: base.width }, (_, i) => eje(i, otra.width, base.width))
  const a = [], b = [], v = otra.data
  for (let y = 0; y < base.height; ++y) {
    const [y0, y1, fy] = eje(y, otra.height, base.height)
    for (let x = 0; x < base.width; ++x) {
      const [x0, x1, fx] = columnas[x]
      for (let c = 0; c < 4; ++c) {
        const arriba = 4 * y0 * otra.width + c
        const abajo = 4 * y1 * otra.width + c
        const p = v[arriba + x0 * 4] * (1 - fx) + v[arriba + x1 * 4] * fx
        const q = v[abajo + x0 * 4] * (1 - fx) + v[abajo + x1 * 4] * fx
        a[c] = base.data[4 * (y * base.width + x) + c]
        b[c] = Math.round(p * (1 - fy) + q * fy)
      }
      a[4] = Math.max(0, a[3] - a[2] - a[1])
      b[4] = Math.max(0, b[3] - b[2] - b[1])
      for (let c = 0; c < errores.length; c++) {
        const e = errores[c]
        if (a[c] >= 128) {
          e.positivos++
          if (b[c] < 128) e.perdidos++
        } else if (b[c] >= 128) e.añadidos++
        e.errorMedio += Math.abs(a[c] - b[c])
      }
    }
  }
  for (const e of errores) e.errorMedio /= base.width * base.height
  return Object.fromEntries(nombres.map((nombre, i) => [nombre, errores[i]]))
}

export async function ensayo(clases, patios, lado = 2048) {
  const original = { ...clases, datos: conPatios(clases.datos, patios) }
  const base = await generarMascara(original, lado)
  const otra = await generarMascara(original, lado / 2)
  return { normal: await codificarMascara(base), chica: await codificarMascara(otra), canales: comparar(base, otra) }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [raiz, salida] = process.argv.slice(2)
  const canal = ruta => sharp(resolve(raiz, ruta), { limitInputPixels: false }).extractChannel(0).raw().toBuffer({ resolveWithObject: true })
  const { data, info } = await canal('segmentacion/mosaico/clases-costura.png')
  const patios = await canal('patios-de-casas.png')
  if (info.width !== patios.info.width || info.height !== patios.info.height) throw Error('Los patios no coinciden con el mosaico')
  const { normal, chica, canales } = await ensayo({ datos: data, ancho: info.width, alto: info.height }, patios.data)
  const coincide = normal.equals(await readFile('public/plano/suelo-2k.webp'))
  console.log(JSON.stringify({ coincide, bytes2048: normal.length, bytes1024: chica.length, canales }, null, 2))
  if (salida) {
    await writeFile(resolve(salida, 'ensayo-2048.webp'), normal)
    await writeFile(resolve(salida, 'ensayo-1024.webp'), chica)
  }
}
