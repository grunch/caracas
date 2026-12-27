import { DataTexture, Vector2 } from 'three'
import { areaConSigno, recortarConvexo } from '../poligono.js'
import { DIST_MAX_M, BANDA_CALLE_M } from './medidas-suelo.js'

// El campo de distancia guarda un año en cada canal. −6 m es la mitad
// de la banda de calle, lejos de los dos bordes donde reaparece el verde.
const CALLE = Math.round(255 * (.5 - BANDA_CALLE_M / (4 * DIST_MAX_M)))

export function limpiarCeldas({ data, width, height }, huella, { nace, muere }, primera) {
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const celda = [[x,y], [x+1,y], [x+1,y+1], [x,y+1]]
    if (Math.abs(areaConSigno(recortarConvexo(huella, celda))) < 1e-6) continue
    for (let c = 0; c < 3; c++) {
      const e = primera + c
      if (e >= nace && (!muere || e < muere)) data[4 * (width*y+x) + c] = CALLE
    }
  }
}

/** Corrige solo los pocos texeles de cada patio del paquete antiguo. Evita
 * duplicar en memoria el campo entero (hasta 4666 × 3715) y tocar el shader. */
export function limpiarSueloCunas(renderer, textura, rect, plano, patios, primera) {
  const imagen = textura.image
  // Three reduce la imagen al subirla sin cambiar textura.image. Reproducir
  // el redondeo de WebGLTextures.resizeImage en ambos ejes antes de proyectar.
  const anchoOriginal = imagen.naturalWidth || imagen.width
  const altoOriginal = imagen.naturalHeight || imagen.height
  const escala = Math.min(1, renderer.capabilities.maxTextureSize / Math.max(anchoOriginal, altoOriginal))
  const ancho = Math.floor(anchoOriginal * escala), alto = Math.floor(altoOriginal * escala)
  const x0 = rect.x * plano.ancho, y0 = rect.y * plano.alto
  const sx = ancho / (rect.z * plano.ancho - x0)
  const sy = alto / (rect.w * plano.alto - y0)
  const lienzo = document.createElement('canvas')
  for (const patio of patios) {
    const puntos = patio.sinArboles[0].map(([x, y]) => [
      (x - x0) * sx, (y - y0) * sy,
    ])
    const xs = puntos.map(p => p[0]), ys = puntos.map(p => p[1])
    const x = Math.max(0, Math.floor(Math.min(...xs))), y = Math.max(0, Math.floor(Math.min(...ys)))
    const w = Math.min(ancho, Math.ceil(Math.max(...xs))) - x
    const h = Math.min(alto, Math.ceil(Math.max(...ys))) - y
    if (w <= 0 || h <= 0) continue
    lienzo.width = w
    lienzo.height = h
    // Forzar la lectura por CPU puede cambiar la interpolación de los canales
    // que queremos conservar. Usar el mismo muestreo que al subir la textura.
    const ctx = lienzo.getContext('2d', { willReadFrequently: false })
    // El lienzo pequeño recorta la imagen con la misma escala y origen que Three.
    ctx.drawImage(imagen, -x, -y, ancho, alto)
    const recorte = ctx.getImageData(0, 0, w, h)
    limpiarCeldas(recorte, puntos.map(([u,v]) => [u-x,v-y]), patio, primera)
    const parte = new DataTexture(new Uint8Array(recorte.data.buffer), w, h)
    // El origen de la imagen está arriba y el de la textura de WebGL, abajo.
    renderer.copyTextureToTexture(parte, textura, null, new Vector2(x, alto - y - h))
    parte.dispose()
  }
}
