import { HalfFloatType, UnsignedByteType, LinearSRGBColorSpace, SRGBColorSpace } from 'three'

// El destino de color y su profundidad tienen que admitir la misma cantidad de muestras.
export const muestrasComunes = (color, profundidad) =>
  [4, 2].filter(n => color.includes(n) && profundidad.includes(n))

export function muestrasPara({ pedido, permitidas, hdr, color, minimo, liviano, software, escala, dpr, ancho, alto }) {
  if (!color || minimo || pedido === '0') return 0
  const forzado = pedido === '2' || pedido === '4'
  if (!forzado && (software || escala < 1 || dpr > 1.25)) return 0
  const tope = forzado ? Number(pedido) : liviano ? 2 : 4
  // Por muestra, color (4 u 8 bytes) y profundidad (4). Incluir el incremento del destino resuelto. Límite incremental de 48 MiB.
  return permitidas.find(n => n <= tope && ancho * alto * (hdr ? 4+12*n : 8*n) <= 48 * 1024 ** 2) ?? 0
}

export function crearMuestreo(gl, perfil) {
  const soporta = formato => gl.getInternalformatParameter(gl.RENDERBUFFER, formato, gl.SAMPLES) ?? []
  const profundidad = soporta(gl.DEPTH_COMPONENT24)
  const normal = muestrasComunes(soporta(gl.SRGB8_ALPHA8), profundidad)
  let disponible = perfil.hdr && !perfil.liviano && !perfil.minimo && !!gl.getExtension('EXT_color_buffer_float')
  const flotante = disponible ? muestrasComunes(soporta(gl.RGBA16F), profundidad) : []
  let sinMuestras = false
  let reales = 0, verificar = false
  return {
    configurar(destino, ancho, alto, color, escala, dpr) {
      // Mantener el formato al pasar a tinta. Solo el color admite resolver muestras.
      const hdr = !!disponible && ancho*alto*4 <= 48*1024**2
      const permitidas = sinMuestras ? [] : hdr ? flotante : normal
      const n = muestrasPara({ ...perfil, hdr, permitidas, color, escala, dpr, ancho, alto })
      const cambio = destino.samples !== n || hdr !== (destino.texture?.type === HalfFloatType)
      if (cambio) {
        destino.dispose()
        destino.samples = n
        if (destino.texture) {
          destino.texture.type = hdr ? HalfFloatType : UnsignedByteType
          destino.texture.colorSpace = hdr ? LinearSRGBColorSpace : SRGBColorSpace
        }
        reales = 0
      }
      verificar = (hdr || n > 0) && (cambio || destino.width !== ancho || destino.height !== alto)
    },
    comprobar(renderer, destino) {
      if (!verificar || gl.isContextLost()) return
      verificar = false
      reales = gl.getParameter(gl.SAMPLES)
      if (reales === destino.samples && gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) return
      // No insistir si el controlador ofrece un formato y después no logra resolverlo.
      if (destino.samples) sinMuestras = true
      reales = 0
      renderer.setRenderTarget(null)
      destino.dispose()
      destino.samples = 0
      if (destino.texture?.type === HalfFloatType) {
        disponible = false
        destino.texture.type = UnsignedByteType
        destino.texture.colorSpace = SRGBColorSpace
      }
      renderer.setRenderTarget(destino)
    },
    get reales() { return reales },
  }
}
