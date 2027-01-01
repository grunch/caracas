import { Texture, TextureLoader } from 'three'

// WebGL ignora UNPACK_FLIP_Y en un ImageBitmap. Invertir al decodificar
// el archivo, fuera del cuadro donde se sube el plano a la GPU.
export async function decodificarPlano(url, señal, {
  pedir = fetch, leer = globalThis.createImageBitmap,
  respaldo = (ruta) => new TextureLoader().loadAsync(ruta),
} = {}) {
  if (!leer && !señal) return respaldo(url)
  const respuesta = await pedir(url, { signal: señal })
  if (!respuesta.ok) throw new Error(`${url}: ${respuesta.status}`)
  const blob = await respuesta.blob()
  let imagen
  if (leer) {
    try {
      imagen = await leer(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none' })
    } catch {
      // Hay navegadores que rechazan las opciones.
    }
  }
  if (señal?.aborted) {
    imagen?.close()
    throw señal.reason
  }
  if (!imagen) {
    // El plano de época se identifica por image.src. Las teselas
    // cancelables usan la misma URL temporal que en la ruta anterior.
    if (!señal) return respaldo(url)
    const ruta = URL.createObjectURL(blob)
    try {
      return await respaldo(ruta)
    } finally {
      URL.revokeObjectURL(ruta)
    }
  }
  // Las capturas y el diagnóstico del visor consultan image.src.
  imagen.src = url
  const textura = new Texture(imagen)
  textura.flipY = false
  textura.needsUpdate = true
  function cerrar() {
    textura.removeEventListener('dispose', cerrar)
    imagen.close()
  }
  textura.addEventListener('dispose', cerrar)
  return textura
}
