import { gunzipSync } from 'node:zlib'
import { decodificarPak } from '../../src/pak.js'

/**
 * ¿Está servido un dato pesado (fuera de git)? El servidor de Vite responde 200 con index.html para lo
 * que no existe (fallback de SPA), así que no alcanza con `ok`: hay que mirar el tipo de contenido.
 */
export function hayDato(page, url, tipo) {
  return page.evaluate(async ([u, t]) => {
    const r = await fetch(u)
    return r.ok && (r.headers.get('content-type') ?? '').includes(t)
  }, [url, tipo])
}

/**
 * Los bytes de un dato servido, pedidos desde Node con un APIRequestContext de Playwright (el fixture `request`, o
 * `page.request`): así una prueba que solo hace cuentas sobre los datos no abre el visor. `null` si el sitio no lo
 * sirve; sin `tipo`, cuenta como no servido el index.html con que Vite responde a lo que no existe.
 */
export async function bytesServidos(request, url, tipo) {
  const r = await request.get(url)
  const tipoServido = r.headers()['content-type'] ?? ''
  const servido = r.ok() && (tipo ? tipoServido.includes(tipo) : !tipoServido.includes('html'))
  return servido ? r.body() : null
}

/**
 * La caja de la muestra del CI ([x0, y0, x1, y1], px del escaneo base; `tools/muestra.mjs`) si el sitio sirve la
 * muestra, o `null` con los datos completos, cuyo manifiesto no trae `caja`.
 */
export async function cajaDeLaMuestra(request) {
  const r = await request.get('/datos/manifiesto.json')
  if (!r.ok() || !(r.headers()['content-type'] ?? '').includes('json')) return null
  return (await r.json()).caja ?? null
}

/** ¿Queda el punto [x, y] (px) fuera de los datos servidos? Solo puede pasar con la muestra, que es un recorte. */
export const fueraDeLaMuestra = (caja, [x, y]) => !!caja && (x < caja[0] || x > caja[2] || y < caja[1] || y > caja[3])

/** Las partes de `datos/ciudad.pak` que lee la supresión de techos de los hitos (`suprimirTechos`, src/hitos/suprimir.js). */
export const TIPOS_CASAS = { vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array, marcos: Float32Array, alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array }

/** Un .pak servido, decodificado en Node como lo hace `cargarPak` en el navegador (gzip o crudo); `null` si no está. */
export async function paqueteServido(request, url, tipos) {
  const bytes = await bytesServidos(request, url)
  if (!bytes) return null
  const b = bytes[0] === 31 && bytes[1] === 139 ? gunzipSync(bytes) : bytes
  return decodificarPak(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), tipos, () => {})
}
