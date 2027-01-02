/**
 * Las mallas del tranvía de 1911, hechas en Blender (tools/tranvia): `cerca.pak` y `media.pak`. El coche va en dos: lo que
 * es igual por los dos extremos y lo que se invierte al cambiar de sentido (la pértiga, los respaldos y la gente).
 */
import { BufferAttribute, BufferGeometry } from 'three'
import { cargarPak } from '../../pak.js'
import { NUMEROS } from './datos.js'

export const MALLAS = Object.freeze(['Coche', 'Frente'])
export const PASO_POS = 1 / 4000 // m por unidad (tools/tranvia/empacar.py)
export const PARTES = { Pos: Int16Array, Nor: Int8Array, Col: Uint8Array, Ind: Uint32Array }
export const TIPOS = Object.freeze(Object.fromEntries([...MALLAS, ...NUMEROS.map((n) => `N${n}`)]
  .flatMap((m) => Object.entries(PARTES).map(([parte, Tipo]) => [m + parte, Tipo]))))

/** `aPos`: posición, y en la cuarta el cielo que ve y el eje sobre el que gira; `aNor`: normal × 127 y brillo; `aCol`: sRGB. */
export function geometriaDe(partes, malla) {
  const g = new BufferGeometry()
  g.setAttribute('aPos', new BufferAttribute(partes[`${malla}Pos`], 4))
  g.setAttribute('aNor', new BufferAttribute(partes[`${malla}Nor`], 4))
  g.setAttribute('aCol', new BufferAttribute(partes[`${malla}Col`], 4, true))
  g.setIndex(new BufferAttribute(partes[`${malla}Ind`], 1))
  return g
}

/** Baja un nivel, 'cerca' o 'media': { malla: geometría }, con los números solo de cerca. */
export async function cargarNivel(nivel) {
  const url = nivel === 'cerca' ? new URL('./cerca.pak', import.meta.url) : new URL('./media.pak', import.meta.url)
  const partes = await cargarPak(url.href, TIPOS)
  const cuales = [...MALLAS, ...(nivel === 'cerca' ? NUMEROS.map((n) => `N${n}`) : [])]
  return Object.fromEntries(cuales.map((m) => [m, geometriaDe(partes, m)]))
}
