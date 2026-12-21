// El pak del centro de la ciudad (src/ciudad-centro.js): el recorte y la comprobación de que sus baldosas salen
// iguales que con el pak entero. Lo usa tools/empacar-centro.mjs.
import { recortarCiudad } from './muestra-lib.mjs'
import { cajaDelCentro, esDelCentro } from '../src/ciudad-centro.js'
import { partesDeCiudad } from '../src/ciudad-partes.js'
import { PRIMERA_EPOCA } from '../src/epocas.js'

/** Las partes de ciudad.pak y el tipo con que se leen (src/pak.js), y los bytes de cada registro (tools/pak.mjs). */
export const TIPOS_DEL_PAK = Object.freeze({ vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array, historia1946: Uint8Array, marcos: Float32Array, alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array })
export const REGISTROS_DEL_PAK = Object.freeze({ vertices: 8, techos: 16, vida: 4, historia: 6, historia1946: 1, marcos: 44, alas: 20, vuelos: 1, paletas: 1 })

/** Las partes del pak (arreglos tipados) con solo las casas del centro y las vecinas que miran. */
export const centroDeCiudad = (partes, plano) => recortarCiudad(partes, cajaDelCentro(plano))

/** Las mallas del centro que salen de unas partes del pak: «id|pase» → { paquete, tramos }. */
function mallasDelCentro(datos, plano, primera) {
  const mallas = new Map()
  for (const { baldosa } of partesDeCiudad({ datos, plano, primera })) {
    if (baldosa && esDelCentro(baldosa.id)) mallas.set(`${baldosa.id}|${baldosa.pase}`, baldosa)
  }
  return mallas
}

const mismosNumeros = (a, b) => a.length === b.length && a.every((v, k) => v === b[k])

function mismaMalla(a, b) {
  if (!a || !b || JSON.stringify(a.tramos) !== JSON.stringify(b.tramos)) return false
  if (!mismosNumeros(a.paquete.indices, b.paquete.indices)) return false
  return Object.entries(a.paquete.atributos).every(([nombre, valores]) => mismosNumeros(valores, b.paquete.atributos[nombre]))
}

/**
 * Las mallas del centro («id|pase») que NO salen iguales levantando el recorte que levantando la ciudad entera:
 * vacío si el recorte sirve. El sitio muestra las del recorte y descarta las del pak entero cuando llegan
 * (src/main.js), así que tienen que ser las mismas, número por número.
 */
export function baldosasDistintas(entera, centro, plano, primera = PRIMERA_EPOCA) {
  const deLaEntera = mallasDelCentro(entera, plano, primera)
  const delCentro = mallasDelCentro(centro, plano, primera)
  const claves = new Set([...deLaEntera.keys(), ...delCentro.keys()])
  return [...claves].filter((clave) => !mismaMalla(deLaEntera.get(clave), delCentro.get(clave))).sort()
}
