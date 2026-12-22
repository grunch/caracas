/**
 * La uv de un faldón en metros, para las tejas que dibuja el lienzo (MAT.TEJA, src/hitos/material.js): u a lo largo
 * del alero y v pendiente abajo, sacadas de la normal de cada vértice. Con ella un modelo no necesita barras 3D de
 * teja, que de lejos miden menos que un píxel y quedan en puntos y rayas (#980).
 * En una cara horizontal no hay pendiente: u va por el eje x local (el largo de la pieza) y v por el z.
 */
import { BufferAttribute, Vector3 } from 'three'

const ARRIBA = new Vector3(0, 1, 0), EJE_X = new Vector3(1, 0, 0)
const SIN_PENDIENTE = 1e-4

/** Le pone la uv en metros a una geometría con normales. La devuelve. */
export function uvDeTejado(geometria) {
  const { position, normal } = geometria.attributes
  const uv = new Float32Array(position.count * 2)
  const p = new Vector3(), n = new Vector3(), alero = new Vector3(), bajada = new Vector3()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i)
    n.fromBufferAttribute(normal, i)
    alero.crossVectors(ARRIBA, n)
    if (alero.lengthSq() < SIN_PENDIENTE) alero.copy(EJE_X)
    alero.normalize()
    bajada.crossVectors(alero, n)
    uv[i * 2] = p.dot(alero)
    uv[i * 2 + 1] = p.dot(bajada)
  }
  geometria.setAttribute('uv', new BufferAttribute(uv, 2))
  return geometria
}

/** Marca una malla sin escala como tejado, con su uv (`userData.mat`: lo lee quien la lleva al lienzo). La devuelve. */
export function comoTejado(malla) {
  uvDeTejado(malla.geometry)
  malla.userData.mat = 'teja'
  return malla
}
