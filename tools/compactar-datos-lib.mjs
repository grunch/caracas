// Los datos compactos (src/datos-compactos.js, que los lee): relieve.bin y arboles.bin → sus versiones compactas,
// sin pérdida. Lo usa tools/compactar-datos.mjs.
import { MARCA_RELIEVE, MARCA_ARBOLES, FRANJA_ARBOLES_PX, aZigzag, prediccionDeAltura } from '../src/datos-compactos.js'

const CABECERA = 8
const BYTES_POR_ARBOL = 8

function conMarca(marca, largo) {
  const salida = new Uint8Array(CABECERA + largo)
  for (let k = 0; k < 4; k++) salida[k] = marca.charCodeAt(k)
  return salida
}

/** relieve.bin (Uint16 LE: w, h, alturas en dm) → relieve-compacto.bin. */
export function compactarRelieve(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const w = bytes.byteLength >= 4 ? v.getUint16(0, true) : 0, h = bytes.byteLength >= 4 ? v.getUint16(2, true) : 0
  const n = w * h
  if (!n || bytes.byteLength !== 4 + 2 * n) throw new Error(`relieve: ${bytes.byteLength} bytes no son un relieve de ${w}×${h}`)
  const alturas = new Uint16Array(n)
  for (let i = 0; i < n; i++) alturas[i] = v.getUint16(4 + 2 * i, true)
  const salida = conMarca(MARCA_RELIEVE, 2 * n)
  const cabecera = new DataView(salida.buffer)
  cabecera.setUint16(4, w, true)
  cabecera.setUint16(6, h, true)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const z = aZigzag(alturas[i] - prediccionDeAltura(alturas, w, x, y))
      salida[CABECERA + i] = z & 255
      salida[CABECERA + n + i] = z >> 8
    }
  }
  return salida
}

/** arboles.bin (4 × Uint16 LE por árbol: x, y, radio, vida) → arboles-compacto.bin, ordenados por franjas. */
export function compactarArboles(bytes) {
  if (bytes.byteLength % BYTES_POR_ARBOL !== 0) throw new Error(`árboles: ${bytes.byteLength} bytes no es múltiplo de ${BYTES_POR_ARBOL}`)
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const n = bytes.byteLength / BYTES_POR_ARBOL
  const arboles = Array.from({ length: n }, (_, k) => [0, 2, 4, 6].map((o) => v.getUint16(k * BYTES_POR_ARBOL + o, true)))
  const franja = ([, y]) => Math.floor(y / FRANJA_ARBOLES_PX)
  const ordenados = [...arboles].sort((a, b) => franja(a) - franja(b) || a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3])
  const salida = conMarca(MARCA_ARBOLES, n * BYTES_POR_ARBOL)
  new DataView(salida.buffer).setUint32(4, n, true)
  let x = 0, y = 0
  ordenados.forEach(([ax, ay, radio, vida], i) => {
    const campos = [aZigzag(ax - x), aZigzag(ay - y), radio, vida]
    campos.forEach((valor, campo) => {
      salida[CABECERA + campo * 2 * n + i] = valor & 255
      salida[CABECERA + (campo * 2 + 1) * n + i] = valor >> 8
    })
    x = ax
    y = ay
  })
  return salida
}

/**
 * Las salidas del paso `compactar-datos` (tools/datos-pasos.mjs) según lo que hay: `relieve.bin` se genera fuera
 * del pipeline, y sin él el relieve compacto no se escribe, así que tampoco se declara (el manifiesto no puede
 * exigir un archivo que no existe). `existe(ruta)`: ¿está ese archivo?
 */
export const salidasDeCompactar = (salidas, existe) => salidas.filter((s) => !s.endsWith('/relieve-compacto.bin') || existe('public/datos/relieve.bin'))
