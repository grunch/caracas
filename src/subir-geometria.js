/**
 * Subir una geometría a la GPU sin que se vea (src/casas.js, src/hitos/malla.js): three.js sube una geometría
 * la primera vez que la dibuja, y las que no se ven al abrir se subirían todas juntas al cambiar de época o de
 * vista, con un tirón. Esto la dibuja aparte, un solo triángulo en un destino de 1 × 1, mientras nadie pide cuadros.
 */
import { Camera, Mesh, MeshBasicMaterial, Scene, WebGLRenderTarget } from 'three'

/** Devuelve `subir(renderer, geometria)`, que sube la geometría entera (atributos e índices) y deja todo como estaba. */
export function crearSubidor() {
  const sonda = new Mesh(undefined, new MeshBasicMaterial())
  sonda.frustumCulled = false
  const escena = new Scene().add(sonda)
  const camara = new Camera()
  let destino = null
  return function subir(renderer, geometria) {
    destino ??= new WebGLRenderTarget(1, 1)
    sonda.geometry = geometria
    const anterior = renderer.getRenderTarget()
    geometria.setDrawRange(0, 3) // alcanza con un triángulo: lo que se sube son los atributos enteros
    try {
      renderer.setRenderTarget(destino)
      renderer.render(escena, camara)
    } finally {
      geometria.setDrawRange(0, Infinity)
      renderer.setRenderTarget(anterior)
    }
  }
}
