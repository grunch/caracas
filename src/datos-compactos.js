/**
 * El relieve y los árboles en un formato que el gzip del servidor aprovecha mejor, sin perder nada (#614, fase
 * 3.4). Los arma tools/compactar-datos.mjs a partir de los archivos de siempre, que siguen existiendo (los usan
 * las herramientas); el sitio pide el compacto y, si el release no lo trae, el clásico. Aquí, leerlos: cada uno
 * se expande a los bytes exactos del formato clásico (specs/02), que es lo que entienden src/relieve.js y
 * src/arboles.js. Lógica pura.
 *
 * Los dos guardan números de 16 bits partidos en planos de bytes (todos los bytes bajos, después todos los
 * altos): los altos son casi todos cero y se comprimen a nada.
 *
 * - Relieve: «RLC1», w y h (Uint16 LE) y, por cada altura, lo que se aparta de lo que predicen sus vecinas ya
 *   leídas (izquierda + arriba − arriba a la izquierda: el plano que pasa por las tres), en zigzag.
 * - Árboles: «ARC1», n (Uint32 LE) y ocho planos de n bytes: Δx, Δy (respecto del árbol anterior, en zigzag),
 *   radio y vida. Van ordenados por franjas de FRANJA_ARBOLES_PX de alto y, dentro de cada una, de oeste a este.
 */
export const RUTAS_COMPACTAS = Object.freeze({ 'datos/relieve.bin': 'datos/relieve-compacto.bin', 'datos/arboles.bin': 'datos/arboles-compacto.bin' })
export const MARCA_RELIEVE = 'RLC1'
export const MARCA_ARBOLES = 'ARC1'
export const FRANJA_ARBOLES_PX = 64
const CABECERA = 8
const BYTES_POR_ARBOL = 8

const tieneMarca = (buffer, marca) => buffer.byteLength >= CABECERA && [...marca].every((c, k) => new Uint8Array(buffer, 0, 4)[k] === c.charCodeAt(0))
/** Zigzag de una diferencia de 16 bits (módulo 65536): las chicas, positivas o negativas, quedan chicas. */
export const aZigzag = (d) => { const s = (d << 16) >> 16; return ((s << 1) ^ (s >> 15)) & 0xffff }
const deZigzag = (z) => (z >>> 1) ^ -(z & 1)

/** Lo que predicen las vecinas ya leídas de la altura (x, y): el plano por la izquierda, arriba y arriba-izquierda. */
export function prediccionDeAltura(alturas, w, x, y) {
  const i = y * w + x
  if (x && y) return alturas[i - 1] + alturas[i - w] - alturas[i - w - 1]
  if (x) return alturas[i - 1]
  return y ? alturas[i - w] : 0
}

export function esRelieveCompacto(buffer) {
  if (!tieneMarca(buffer, MARCA_RELIEVE)) return false
  const v = new DataView(buffer)
  return buffer.byteLength === CABECERA + 2 * v.getUint16(4, true) * v.getUint16(6, true)
}

/** El relieve compacto → los bytes del clásico: Uint16 LE [w, h, alturas en dm…]. */
export function expandirRelieve(buffer) {
  if (!esRelieveCompacto(buffer)) throw new Error('relieve compacto: marca o tamaño inválidos')
  const v = new DataView(buffer)
  const w = v.getUint16(4, true), h = v.getUint16(6, true), n = w * h
  const bajos = new Uint8Array(buffer, CABECERA, n), altos = new Uint8Array(buffer, CABECERA + n, n)
  const alturas = new Uint16Array(n)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      alturas[i] = prediccionDeAltura(alturas, w, x, y) + deZigzag(bajos[i] | (altos[i] << 8))
    }
  }
  const salida = new DataView(new ArrayBuffer(4 + 2 * n))
  salida.setUint16(0, w, true)
  salida.setUint16(2, h, true)
  for (let i = 0; i < n; i++) salida.setUint16(4 + 2 * i, alturas[i], true)
  return salida.buffer
}

export function esArbolesCompacto(buffer) {
  return tieneMarca(buffer, MARCA_ARBOLES) && buffer.byteLength === CABECERA + BYTES_POR_ARBOL * new DataView(buffer).getUint32(4, true)
}

/** Los árboles compactos → los bytes del clásico: 4 × Uint16 LE por árbol (x, y, radio, vida), en el orden del compacto. */
export function expandirArboles(buffer) {
  if (!esArbolesCompacto(buffer)) throw new Error('árboles compactos: marca o tamaño inválidos')
  const n = new DataView(buffer).getUint32(4, true)
  const plano = (k) => new Uint8Array(buffer, CABECERA + k * n, n)
  const planos = Array.from({ length: BYTES_POR_ARBOL }, (_, k) => plano(k))
  const de16 = (campo, i) => planos[campo * 2][i] | (planos[campo * 2 + 1][i] << 8)
  const salida = new DataView(new ArrayBuffer(n * BYTES_POR_ARBOL))
  let x = 0, y = 0
  for (let i = 0; i < n; i++) {
    x = (x + deZigzag(de16(0, i))) & 0xffff
    y = (y + deZigzag(de16(1, i))) & 0xffff
    const o = i * BYTES_POR_ARBOL
    salida.setUint16(o, x, true)
    salida.setUint16(o + 2, y, true)
    salida.setUint16(o + 4, de16(2, i), true)
    salida.setUint16(o + 6, de16(3, i), true)
  }
  return salida.buffer
}

/**
 * Los bytes clásicos de un dato: del archivo compacto si el release lo trae y, si no (404, el index.html que
 * sirve Vite por lo que no existe, o el pedido se cayó), del clásico. `pedir(url)` → Response.
 */
export async function pedirCompacto({ pedir, compacta, clasica, es, expandir }) {
  try {
    const r = await pedir(compacta)
    if (r.ok) {
      const buffer = await r.arrayBuffer()
      if (es(buffer)) return expandir(buffer)
    }
  } catch {
    // sin el compacto, el clásico: si la red está caída, el error lo da el pedido que sigue
  }
  return pedirClasico(pedir, clasica)
}

async function pedirClasico(pedir, url) {
  const r = await pedir(url)
  if (!r.ok) throw new Error(`${url}: ${r.status}`)
  if ((r.headers?.get('content-type') ?? '').includes('html')) throw new Error(`${url}: no está (fallback HTML)`)
  return r.arrayBuffer()
}

const COMPACTOS = Object.freeze({
  'datos/relieve.bin': { es: esRelieveCompacto, expandir: expandirRelieve },
  'datos/arboles.bin': { es: esArbolesCompacto, expandir: expandirArboles },
})

/**
 * Los bytes de un dato en su formato clásico: si tiene versión compacta (RUTAS_COMPACTAS), de ella; si no la tiene
 * o el release no la trae, del archivo de siempre. `url`: la ruta clásica; `pedir(url)` → Response.
 */
export function pedirBytes(url, pedir) {
  const compacto = COMPACTOS[url]
  return compacto ? pedirCompacto({ pedir, compacta: RUTAS_COMPACTAS[url], clasica: url, ...compacto }) : pedirClasico(pedir, url)
}
