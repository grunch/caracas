/**
 * Lo puro del servidor de la medición (tools/rendimiento/servir.mjs, #614 fase 0.4): qué tipo tiene cada
 * archivo, cuáles viajan con gzip y qué archivo corresponde a un pedido. La regla de compresión es la de
 * GitHub Pages, que es donde vive el sitio: comprobado el 06-12-2026 en caracas.city, `datos/ciudad.pak`,
 * `datos/relieve.bin` y `datos/arboles.bin` (application/octet-stream), el HTML y el JSON llegan con
 * `content-encoding: gzip`, y `plano/chico.webp` no. `vite preview` no comprime nada: con él la medición
 * contaba 0,9 MB de más al abrir.
 */
import { extname, resolve, sep } from 'node:path'

const TIPOS = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
})
const BINARIO = 'application/octet-stream'
/** Los que ya van comprimidos por su formato: gzip no les saca nada y Pages no los toca. */
const YA_COMPRIMIDOS = /^(?:image\/(?!svg)|font\/|video\/|audio\/)/

/** El `content-type` de un archivo por su extensión; lo desconocido (`.pak`, `.bin`) es un binario cualquiera. */
export const tipoDe = (ruta) => TIPOS[extname(ruta).toLowerCase()] ?? BINARIO

/** ¿Viaja con gzip un archivo de este tipo? Todo menos lo que su formato ya comprime. */
export const seComprime = (tipo) => !YA_COMPRIMIDOS.test(tipo)

/** ¿El pedido admite gzip? (`Accept-Encoding`; sin la cabecera, no). */
export const aceptaGzip = (cabecera) => /(?:^|,)\s*gzip\s*(?:;|,|$)/i.test(cabecera ?? '')

/**
 * El archivo que pide una URL, dentro de `raiz`: sin la consulta, decodificado, y `index.html` para una
 * carpeta. Devuelve null si la ruta está mal codificada o se sale de `raiz` (con `..`, también codificados).
 */
export function archivoPedido(raiz, url) {
  let ruta
  try {
    ruta = decodeURIComponent(url.split(/[?#]/)[0])
  } catch {
    return null
  }
  if (ruta.includes('\0')) return null
  const base = resolve(raiz)
  const archivo = resolve(base, `.${ruta.endsWith('/') ? `${ruta}index.html` : ruta}`)
  return archivo === base || archivo.startsWith(base + sep) ? archivo : null
}
