/**
 * Los archivos del ave (los genera tools/guacamayas/generar.py): cuatro mallas (en vuelo y posada, de cerca con cada pluma
 * y de lejos simples), el gris del detalle de las plumas y el color de las cuatro especies.
 */
import {
  BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, LinearMipmapLinearFilter,
  RedFormat, RGBAFormat, Sphere, SRGBColorSpace, Texture, Vector3,
} from 'three'
import { cargarPak } from '../pak.js'

export const MALLAS = Object.freeze(['vuelo0', 'vuelo1', 'posada0', 'posada1'])
const PARTES = { Pos: Int16Array, Nor: Int8Array, Uv: Uint16Array, Hue: Uint8Array, Ind: Uint16Array }
export const TIPOS_DEL_PAK = Object.freeze(Object.fromEntries(MALLAS.flatMap((m) => Object.entries(PARTES).map(([p, Tipo]) => [m + p, Tipo]))))
const DE_TODOS_LADOS = 1e5 // m: la capa decide qué se ve, ave por ave

/** La geometría de una malla para hasta `cuantas` aves; por ave, `aAve` = (fila de sus huesos, especie, opacidad, azar). */
export function geometriaDe(partes, nombre, cuantas) {
  const g = new InstancedBufferGeometry()
  g.setAttribute('aPos', new BufferAttribute(partes[`${nombre}Pos`], 4))
  g.setAttribute('aNor', new BufferAttribute(partes[`${nombre}Nor`], 4))
  g.setAttribute('aUv', new BufferAttribute(partes[`${nombre}Uv`], 2, true))
  g.setAttribute('aHue', new BufferAttribute(partes[`${nombre}Hue`], 4))
  g.setAttribute('aAve', new InstancedBufferAttribute(new Float32Array(cuantas * 4), 4).setUsage(DynamicDrawUsage))
  g.setIndex(new BufferAttribute(partes[`${nombre}Ind`], 1))
  g.instanceCount = 0
  g.boundingSphere = new Sphere(new Vector3(), DE_TODOS_LADOS)
  return g
}

async function cargarTextura(url, { color, anisotropia }) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${url}: ${r.status}`)
  const imagen = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'none' })
  const t = new Texture(imagen)
  t.flipY = false
  t.format = color ? RGBAFormat : RedFormat
  if (color) t.colorSpace = SRGBColorSpace
  t.minFilter = LinearMipmapLinearFilter
  t.anisotropy = anisotropia
  t.needsUpdate = true
  return t
}

/** Baja y arma todo: { geometrias: { vuelo0, vuelo1, posada0, posada1 }, color, detalle }. `cuantas`: cuántas aves caben en cada malla. */
export async function cargarGuacamaya({ cuantas, anisotropia = 4 }) {
  const [partes, color, detalle] = await Promise.all([
    cargarPak(new URL('./guacamaya.pak', import.meta.url).href, TIPOS_DEL_PAK),
    cargarTextura(new URL('./colores.webp', import.meta.url).href, { color: true, anisotropia }),
    cargarTextura(new URL('./detalle.webp', import.meta.url).href, { color: false, anisotropia }),
  ])
  return { color, detalle, geometrias: Object.fromEntries(MALLAS.map((n) => [n, geometriaDe(partes, n, cuantas)])) }
}
