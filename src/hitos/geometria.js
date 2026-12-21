import { BufferGeometry, BufferAttribute } from 'three'

export function geometriaHitos({ posiciones, normales, colores, hitos, vidas, anclas, uvs, indices }) {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(posiciones, 3))
  g.setAttribute('normal', new BufferAttribute(normales, 3))
  g.setAttribute('aColor', new BufferAttribute(colores, 3))
  g.setAttribute('aHito', new BufferAttribute(hitos, 4))
  g.setAttribute('aVida', new BufferAttribute(vidas, 2))
  g.setAttribute('aAncla', new BufferAttribute(anclas, 4))
  g.setAttribute('aUv', new BufferAttribute(uvs, 2))
  g.setIndex(new BufferAttribute(indices, 1))
  g.computeBoundingSphere()
  return g
}
