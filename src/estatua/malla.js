/**
 * Las mallas de la estatua de Bolívar (las genera tools/estatua): `cerca.pak` con su relieve fino (`normales.webp`) y
 * `media.pak`. Cada una trae la estatua y el pedestal con sus piezas.
 */
import { BufferAttribute, BufferGeometry, LinearMipmapLinearFilter, RGBAFormat, Sphere, Texture, Vector3 } from 'three'
import { cargarPak } from '../pak.js'

export const PIEZAS = Object.freeze(['Estatua', 'Pedestal'])
export const PASO_POS = 1 / 4000 // m por unidad (tools/estatua/empacar.py)
const PARTES = { Pos: Int16Array, Nor: Int8Array, Ind: Uint16Array, Uv: Uint16Array }
export const TIPOS = Object.freeze(Object.fromEntries(PIEZAS.flatMap((p) => Object.entries(PARTES).map(([parte, Tipo]) => [p + parte, Tipo]))))
const CAJA = new Sphere(new Vector3(0, 4, 0), 6) // el monumento entero, en su marco

/** `aPos`: posición y cuánto cielo ve; `aNor`: normal × 127 y material; `aUv`: solo donde hay relieve horneado. */
export function geometriaDe(partes, pieza) {
  const g = new BufferGeometry()
  g.setAttribute('aPos', new BufferAttribute(partes[`${pieza}Pos`], 4))
  g.setAttribute('aNor', new BufferAttribute(partes[`${pieza}Nor`], 4))
  if (partes[`${pieza}Uv`]) g.setAttribute('aUv', new BufferAttribute(partes[`${pieza}Uv`], 2, true))
  g.setIndex(new BufferAttribute(partes[`${pieza}Ind`], 1))
  g.boundingSphere = CAJA.clone()
  return g
}

async function cargarNormales(anisotropia) {
  const r = await fetch(new URL('./normales.webp', import.meta.url).href)
  if (!r.ok) throw new Error(`normales de la estatua: ${r.status}`)
  const t = new Texture(await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'none' }))
  t.flipY = false
  t.format = RGBAFormat
  t.minFilter = LinearMipmapLinearFilter
  t.anisotropy = anisotropia
  t.needsUpdate = true
  return t
}

/** Baja un nivel, 'cerca' o 'media': { geometrias: { Estatua, Pedestal }, normales }. */
export async function cargarNivel(nivel, { anisotropia = 4 } = {}) {
  const deCerca = nivel === 'cerca'
  const url = deCerca ? new URL('./cerca.pak', import.meta.url) : new URL('./media.pak', import.meta.url)
  const [partes, normales] = await Promise.all([cargarPak(url.href, TIPOS), deCerca ? cargarNormales(anisotropia) : null])
  return { geometrias: Object.fromEntries(PIEZAS.map((p) => [p, geometriaDe(partes, p)])), normales }
}
