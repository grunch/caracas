/**
 * Galería sobre postes o columnas, adosada a un cuerpo (#563, #564): la fila de apoyos en el borde de afuera, el
 * techo de un agua que baja desde el muro y, si se pide, un piso alto cerrado encima de los apoyos (el corredor
 * alto de la estación del Ferrocarril Central, que la postal de 1915 muestra sobre las columnas).
 *
 * El pintor está en el centro de la galería, a ras del suelo: x a lo largo del frente y +z hacia afuera (el muro
 * queda en z = −fondo / 2).
 */
import { TONO, caja, columna, tejado } from './piezas.js'

const ALTO_LOSA_M = 0.3 // el entrepiso que cargan las columnas cuando hay piso alto
const ALERO_M = 0.3

/**
 * Dónde van los `n` apoyos a lo largo de un frente de `largo` metros: el primero y el último en las puntas
 * (corridos lo que mide el apoyo) y los demás repartidos parejos. Devuelve la x de cada uno.
 */
export function apoyosDeGaleria(largo, n, medio = 0) {
  if (!(Number.isInteger(n) && n >= 2)) throw new Error(`galería: hacen falta al menos dos apoyos (vino ${n})`)
  if (!(largo > 2 * medio)) throw new Error(`galería: el frente (${largo} m) no cabe los apoyos`)
  const util = largo - 2 * medio
  return Array.from({ length: n }, (_, i) => -util / 2 + (i * util) / (n - 1))
}

/**
 * `alto`: hasta donde llegan los apoyos (el borde bajo del techo, o el entrepiso si hay `piso`); `subida`: lo que
 * sube el techo de un agua hasta el muro; `piso`: el alto del piso cerrado sobre los apoyos (0, sin piso).
 */
export function galeria(p, {
  largo, fondo, alto, apoyos, subida = 0.8, piso = 0, radio = 0.12,
  color = TONO.CAL, colorApoyos = TONO.MADERA, teja = TONO.ZINC,
}) {
  for (const x of apoyosDeGaleria(largo, apoyos, radio * 1.4)) {
    columna(p.en(x, 0, fondo / 2 - radio * 1.4), { radio, alto, color: colorApoyos })
  }
  let arriba = alto
  if (piso > 0) {
    caja(p.en(0, alto, 0), { ancho: largo, alto: ALTO_LOSA_M, fondo, color, flota: true })
    caja(p.en(0, alto + ALTO_LOSA_M, 0), { ancho: largo, alto: piso, fondo, color, flota: true })
    arriba = alto + ALTO_LOSA_M + piso
  }
  // el agua sube hacia el muro (−z): el tejado de un agua es alto en −z y bajo en +z. Sin piso alto apoya en los
  // capiteles: baja lo que sube el agua entre el alero y el borde de adentro del capitel, para que no quede luz
  const semi = fondo / 2 + ALERO_M
  const adentro = fondo / 2 - radio * 2.8
  const baja = piso > 0 ? 0 : (subida * (semi - adentro)) / (2 * semi)
  tejado(p.en(0, arriba - baja, 0), { largo, ancho: fondo, alto: subida, tipo: 'una', alero: ALERO_M, color: teja, hastial: color })
}
