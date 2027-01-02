/**
 * Las mallas del tranvía de caballos de 1889, hechas en Blender (tools/tranvia/hornear_1889.py). El coche va en dos, como
 * el eléctrico (malla.js). El tiro es una sola: los dos caballos, su arnés, la lanza y las riendas; cada vértice sigue a
 * uno o dos huesos, y `Huesos` trae cuánto gira y se corre cada uno en cada cuadro del paso.
 */
import { BufferAttribute, DataTexture, FloatType, NearestFilter, RGBAFormat } from 'three'
import { cargarPak } from '../../pak.js'
import { CUADROS, HUESOS, LETREROS, UNIDAD_HUESO } from './datos-1889.js'
import { MALLAS, PARTES, geometriaDe } from './malla.js'

const LETRAS = LETREROS.map((n) => `N${n}`)
export const TIPOS_1889 = Object.freeze({
  ...Object.fromEntries([...MALLAS, 'Tiro', ...LETRAS].flatMap((m) => Object.entries(PARTES).map(([parte, Tipo]) => [m + parte, Tipo]))),
  TiroHue: Uint8Array,
  Huesos: Int16Array,
})

/** `aHue`: los dos huesos, el peso del segundo (0…255) y por dónde va el paso de su caballo (0…255). */
export function geometriaDelTiro(partes) {
  return geometriaDe(partes, 'Tiro').setAttribute('aHue', new BufferAttribute(partes.TiroHue, 4))
}

/** El ciclo del paso: una fila por cuadro y un texel por hueso, (giro, corrimiento adelante, corrimiento arriba). */
export function texturaDeHuesos(tabla) {
  const datos = new Float32Array(HUESOS * CUADROS * 4)
  for (let k = 0; k < HUESOS * CUADROS; k++) for (let c = 0; c < 3; c++) datos[4 * k + c] = tabla[3 * k + c] / UNIDAD_HUESO
  const t = new DataTexture(datos, HUESOS, CUADROS, RGBAFormat, FloatType)
  Object.assign(t, { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false, needsUpdate: true })
  return t
}

/** Baja un nivel, 'cerca' o 'media': { malla: geometría } y, en el tiro, su tabla de huesos. */
export async function cargarNivel1889(nivel) {
  const url = nivel === 'cerca' ? new URL('./caballos-cerca.pak', import.meta.url) : new URL('./caballos-media.pak', import.meta.url)
  const partes = await cargarPak(url.href, TIPOS_1889)
  const cuales = [...MALLAS, ...(nivel === 'cerca' ? LETRAS : [])]
  const tiro = geometriaDelTiro(partes)
  tiro.userData.huesos = partes.Huesos
  return { ...Object.fromEntries(cuales.map((m) => [m, geometriaDe(partes, m)])), Tiro: tiro }
}
