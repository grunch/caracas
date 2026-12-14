// node tools/medir-corredores.mjs [directorio de datos]
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { decodificarPak } from '../src/pak.js'
import { crearCoords } from '../src/coords.js'
import { choca } from '../src/a-pie.js'
import { rejillaComoElVisor } from './choca-a-pie-lib.mjs'
import { salidas } from '../src/corredores.js'

const args = process.argv.slice(2)
const ruta = args.find(a => a !== '--json') ?? 'public/datos'
const informe = []
const pak = gunzipSync(readFileSync(ruta + '/ciudad.pak'))
const datos = decodificarPak(
  Uint8Array.from(pak).buffer,
  {
    vertices: Float32Array,
    techos: Uint32Array,
    vida: Uint32Array,
    historia: Uint8Array,
    marcos: Float32Array,
    alas: Float32Array,
  },
  () => {},
)
const { aMundo } = crearCoords(JSON.parse(readFileSync(ruta + '/ciudad.json')).plano)
for (const epoca of [4, 5, 6]) {
  const rejilla = rejillaComoElVisor(datos, epoca, aMundo)
  for (const [id, , año, ancho, puntos] of salidas) {
    if ((epoca === 4) !== (año === 1911)) continue
    const choques = [0, 0, 0]
    const conflictos = []
    let muestras = 0
    for (let i = 1; i < puntos.length; i++) {
      const [a, b] = puntos[i - 1],
        dx = puntos[i][0] - a,
        dy = puntos[i][1] - b,
        d = Math.hypot(dx, dy)
      if (!d) continue
      const n = Math.ceil(d / 4)
      for (let j = 0; j <= n; j++, muestras++)
        for (const k of [-1, 0, 1]) {
          const px = a + (dx * j) / n - (k * ancho * dy) / d
          const py = b + (dy * j) / n + (k * ancho * dx) / d
          const { x, z } = aMundo(px, py)
          if (choca(rejilla, x, z)) {
            choques[k + 1]++
            if (args.includes('--json')) conflictos.push({ segmento: i, lado: k, px: Math.round(px), py: Math.round(py) })
          }
        }
    }
    if (id !== 'vega' && choques.some(Boolean)) process.exitCode = 1
    const fila = { epoca, id, muestras, choques }
    if (args.includes('--json')) informe.push({ ...fila, conflictos })
    else console.log(fila)
  }
}
if (args.includes('--json')) console.log(JSON.stringify(informe))
