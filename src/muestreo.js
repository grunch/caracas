// El destino sRGB y su profundidad tienen que admitir la misma cantidad de muestras.
export const muestrasComunes = (color, profundidad) =>
  [4, 2].filter(n => color.includes(n) && profundidad.includes(n))

export function muestrasPara({ pedido, permitidas, color, minimo, liviano, software, escala, dpr, ancho, alto }) {
  if (!color || minimo || pedido === '0') return 0
  const forzado = pedido === '2' || pedido === '4'
  if (!forzado && (software || escala < 1 || dpr > 1.25)) return 0
  const tope = forzado ? Number(pedido) : liviano ? 2 : 4
  // Por muestra, cuatro bytes de color y cuatro de profundidad. Límite incremental de 48 MiB.
  return permitidas.find(n => n <= tope && ancho * alto * 8 * n <= 48 * 1024 ** 2) ?? 0
}

export function crearMuestreo(gl, perfil) {
  const soporta = formato => gl.getInternalformatParameter(gl.RENDERBUFFER, formato, gl.SAMPLES) ?? []
  let permitidas = muestrasComunes(soporta(gl.SRGB8_ALPHA8), soporta(gl.DEPTH_COMPONENT24))
  let reales = 0, verificar = false
  return {
    configurar(destino, ancho, alto, color, escala, dpr) {
      const n = muestrasPara({ ...perfil, permitidas, color, escala, dpr, ancho, alto })
      if (destino.samples !== n) {
        destino.dispose()
        destino.samples = n
        reales = 0
      }
      verificar = n > 0 && (!reales || destino.width !== ancho || destino.height !== alto)
    },
    comprobar(renderer, destino) {
      if (!verificar || gl.isContextLost()) return
      verificar = false
      reales = gl.getParameter(gl.SAMPLES)
      if (reales === destino.samples && gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) return
      // No insistir si el controlador ofrece un formato y después no logra resolverlo.
      permitidas = []
      reales = 0
      renderer.setRenderTarget(null)
      destino.dispose()
      destino.samples = 0
      renderer.setRenderTarget(destino)
    },
    get reales() { return reales },
  }
}
