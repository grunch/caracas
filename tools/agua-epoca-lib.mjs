// El agua de una época para el suelo del sitio (#977): de los polígonos de su referencia
// (tools/geo/referencias/1772-cauces.json, px del plano base) al canal que acompaña al campo de calles
// (tools/calles-epoca.mjs): cuánto de cada texel es agua, como el rojo de la máscara de 1936 (uSuelo). La ribera es
// esa misma agua en un nivel grueso del mipmap, también como en la de 1936. Lógica pura, sin efectos.

/** Líneas por texel con que se mide la cobertura (a lo ancho es exacta). */
const LINEAS_POR_TEXEL = 4

/** Escalones de la cobertura en la imagen: en la orilla no se distinguen de 255 y ahorran un tercio del canal. */
const ESCALONES = 16

const esCoordenada = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)

/** Los cuerpos de agua de la referencia, validados: [[contorno, ...huecos], …]. No toca `ref`. */
export function cuerposDeAgua(ref) {
  for (const campo of ['caja', 'lecho', 'agua_1936']) if (!Array.isArray(ref?.[campo])) throw new Error(`referencia de cauces: falta ${campo}`)
  const cuerpos = [...ref.lecho, ...ref.agua_1936]
  if (!cuerpos.every((c) => c.length > 0 && c.every((a) => a.length >= 3 && a.every(esCoordenada)))) {
    throw new Error('referencia de cauces: hay un anillo de menos de tres puntos o una coordenada que no es un par de números')
  }
  return cuerpos
}

/** La caja que cubre las dos (px del plano). */
export const unirCajas = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]

/** Suma a la fila de texeles lo que cubre el tramo [a, b) (en texeles), por `peso`. */
function sumarTramo(cobertura, fila, ancho, a, b, peso) {
  const [desde, hasta] = [Math.max(0, a), Math.min(ancho, b)]
  for (let i = Math.floor(desde); i < hasta; i++) {
    cobertura[fila * ancho + i] += peso * (Math.min(hasta, i + 1) - Math.max(desde, i))
  }
}

/** Cuánto de cada texel (0 … 1) es agua. Par-impar por cuerpo (sus huecos quedan secos); los cuerpos se suman. */
export function coberturaDeAgua(cuerpos, [x0, y0, x1, y1], ancho, alto) {
  const cobertura = new Float32Array(ancho * alto)
  const aTexel = ([x, y]) => [((x - x0) * ancho) / (x1 - x0), ((y - y0) * alto * LINEAS_POR_TEXEL) / (y1 - y0)]
  for (const anillos of cuerpos) {
    const cortes = new Map()
    for (const anillo of anillos) {
      const p = anillo.map(aTexel)
      p.forEach(([ax, ay], k) => {
        const [bx, by] = p[(k + 1) % p.length]
        const [arriba, abajo] = ay < by ? [ay, by] : [by, ay]
        for (let l = Math.max(0, Math.ceil(arriba - 0.5)); l + 0.5 < abajo && l < alto * LINEAS_POR_TEXEL; l++) {
          if (!cortes.has(l)) cortes.set(l, [])
          cortes.get(l).push(ax + ((l + 0.5 - ay) * (bx - ax)) / (by - ay))
        }
      })
    }
    for (const [l, xs] of cortes) {
      xs.sort((a, b) => a - b)
      for (let k = 0; k + 1 < xs.length; k += 2) {
        sumarTramo(cobertura, Math.floor(l / LINEAS_POR_TEXEL), ancho, xs[k], xs[k + 1], 1 / LINEAS_POR_TEXEL)
      }
    }
  }
  return cobertura.map((v) => Math.min(1, v))
}

/** El canal de calles y el del agua en una imagen de tres: R distancia al eje · G agua · B sin uso. */
export function intercalar(calles, agua) {
  const datos = new Uint8Array(calles.length * 3)
  for (let i = 0; i < calles.length; i++) {
    datos[i * 3] = calles[i]
    datos[i * 3 + 1] = Math.round((255 * Math.round(ESCALONES * agua[i])) / ESCALONES)
  }
  return datos
}
