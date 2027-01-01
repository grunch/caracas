import { DataUtils, Frustum, Matrix4 } from 'three'
import { TALUD_M } from '../relieve.js'

// El shader interpola la textura half-float, la mezcla con cada plano y
// levanta el resultado desde cero. Incluir el talud exterior de las terrazas.
export function limitesVerticales(U) {
  let min = 0, max = 0
  const datos = U.tRelieve.value.image.data
  for (let i = 0; i < datos.length; i++) {
    const y = DataUtils.fromHalfFloat(datos[i])
    min = Math.min(min, y)
    max = Math.max(max, y)
  }
  U.uTerrazaMedida.value.forEach(({ x, y, z, w }, i) => {
    if (!w) return
    const p = U.uTerrazaPendiente.value[i]
    const margen = (x + TALUD_M) * Math.abs(p.x) + (y + TALUD_M) * Math.abs(p.y)
    min = Math.min(min, z - margen)
    max = Math.max(max, z + margen)
  })
  const escala = U.uExageracion.value
  return [Math.min(min * escala, max * escala) - 1, Math.max(min * escala, max * escala) + 1]
}

// Dentro de cada franja recorrer bloques cortos. Los triángulos de
// dos filas contiguas pueden así reutilizar los vértices ya transformados.
const LADO = 8
export function instalarRecorteSuelo(malla, U) {
  const g = malla.geometry
  const { widthSegments: nx, heightSegments: nz } = g.parameters
  const indices = g.index.array, original = indices.slice()
  const posicion = g.attributes.position
  const franjas = []
  g.computeBoundingBox()
  // Sin la prueba de esfera de Three, el orden de dibujo la pediría por
  // primera vez después de soltar las posiciones en la subida a WebGL.
  g.computeBoundingSphere()
  let k = 0
  for (let z = 0; z < nz; z += LADO) {
    const fin = Math.min(z + LADO, nz)
    const caja = g.boundingBox.clone()
    caja.min.z = posicion.getZ(z * (nx + 1))
    caja.max.z = posicion.getZ(fin * (nx + 1))
    const inicio = k
    for (let x = 0; x < nx; x += LADO) {
      const ancho = 6 * Math.min(LADO, nx - x)
      for (let j = z; j < fin; j++) {
        const desde = 6 * (j * nx + x)
        indices.set(original.subarray(desde, desde + ancho), k)
        k += ancho
      }
    }
    franjas.push({ caja, inicio, fin: k })
  }

  // PlaneGeometry ya está en coordenadas del mundo. La esfera de Three
  // solo conoce la hoja plana. Reemplazarla por las cajas con relieve.
  malla.frustumCulled = false
  const vista = new Frustum(), matriz = new Matrix4()
  let textura, escala
  malla.onBeforeRender = (_renderer, _scene, camera) => {
    if (textura !== U.tRelieve.value || escala !== U.uExageracion.value) {
      textura = U.tRelieve.value
      escala = U.uExageracion.value
      const [min, max] = limitesVerticales(U)
      for (const { caja } of franjas) {
        caja.min.y = min
        caja.max.y = max
      }
    }
    vista.setFromProjectionMatrix(matriz.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    let desde = k, hasta = 0
    for (const f of franjas) {
      if (!vista.intersectsBox(f.caja)) continue
      desde = Math.min(desde, f.inicio)
      hasta = f.fin
    }
    // Un solo dibujo y los mismos índices, también al volver al valle.
    g.setDrawRange(desde, Math.max(0, hasta - desde))
  }
}
