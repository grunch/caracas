/**
 * Dónde puede posarse una guacamaya en las casas: la cumbrera de algunas de teja y lo alto de algunos frentes, en el borde del
 * alero o sobre el pretil (desde la calle, el faldón tapa la cumbrera). Corre en el worker que levanta las casas
 * (src/ciudad-partes.js), porque la página suelta esos arreglos apenas los sube a la GPU: por cada baldosa viaja una lista
 * corta de números, que la página lee con leerPerchas (src/guacamayas/perchas.js). Qué casas, lo decide la semilla de cada
 * una: siempre las mismas.
 */
import { posicionDeVertice } from '../posicion-compacta.js'
import { anclaDeVertice } from '../ancla.js'
import { CUBIERTA } from '../techos.js'

const EN_LA_CUMBRE_M = 0.02 // aTecho.y: cuánto baja el vértice desde la cumbrera
const LARGO_MINIMO_M = 2
const DESNIVEL_M = 0.35 // un frente que sube más que esto de punta a punta es un hastial
const MISMA_CASA_M = 1 // de un vértice a otro, el ancla de una casa baila un par de centímetros (src/ancla.js)
const UNA_DE_CADA = Object.freeze({ cumbreras: 0.16, frentes: 0.12 }) // qué parte de las casas tiene percha

const azar = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) }
const SIN_FRENTE = [0, 0, 0, 0, 0]

/** La línea más larga de lo más alto del triángulo de techo que empieza en indices[j]: { a, b, largo } o null. */
function cumbreraEn(paquete, j) {
  const { atributos: { aTecho }, indices } = paquete
  let mejor = null
  for (let k = 0; k < 3; k++) {
    const p = indices[j + k], q = indices[j + (k + 1) % 3]
    if (aTecho[p * 3 + 1] > EN_LA_CUMBRE_M || aTecho[q * 3 + 1] > EN_LA_CUMBRE_M) continue
    const a = posicionDeVertice(paquete, p), b = posicionDeVertice(paquete, q), largo = Math.hypot(a[0] - b[0], a[2] - b[2])
    if (largo > (mejor?.largo ?? 0)) mejor = { a, b, largo, frente: SIN_FRENTE }
  }
  return mejor
}

/**
 * Lo alto de la pared a la que pertenece el triángulo, si da a la calle: { a, b, largo, frente: [nx, nz, vuelo, caída, pretil] }.
 * Lo escribe `muro` (src/alzado.js): los dos pies y arriba los dos altos, el del segundo pie primero; y en aTecho, lo que sube
 * con el pretil y, si da a la calle, 1 + la caída del alero en milímetros + su vuelo como fracción.
 */
function frenteEn(paquete, j) {
  const { atributos: { aTecho, normal }, indices } = paquete
  const v = indices[j], uso = aTecho[v * 3 + 2]
  if (uso < 1 || (indices[j + 1] !== v + 1 && indices[j + 2] !== v + 1)) return null
  const a = posicionDeVertice(paquete, v + 3), b = posicionDeVertice(paquete, v + 2)
  const dx = b[0] - a[0], dz = b[2] - a[2], largo = Math.hypot(dx, dz)
  if (largo < LARGO_MINIMO_M || Math.abs(a[1] - b[1]) > DESNIVEL_M) return null
  const lado = Math.sign(dz * normal[v * 3] - dx * normal[v * 3 + 2]) || 1
  return { a, b, largo, frente: [(lado * dz) / largo, (-lado * dx) / largo, uso - Math.floor(uso), (Math.floor(uso) - 1) / 1000, aTecho[v * 3 + 1]] }
}

/** Las perchas de una baldosa, la más larga de cada clase por casa elegida: de cada una, los CAMPOS_PERCHA números de leerPerchas. */
export function perchasDeCasas(paquete, { cumbreras, frentes } = UNA_DE_CADA) {
  const { atributos: { aInfo, aVida, aHistoria }, indices } = paquete
  const porCasa = new Map()
  for (let j = 0; j < indices.length; j += 3) {
    const v = indices[j], semilla = aInfo[v * 4 + 1], cubierta = (aInfo[v * 4 + 2] >> 4) & 15
    const linea = cubierta === CUBIERTA.TEJA ? azar(semilla) < cumbreras && cumbreraEn(paquete, j)
      : cubierta === CUBIERTA.PARED && azar(semilla + 0.5) < frentes && frenteEn(paquete, j)
    if (!linea || linea.largo < LARGO_MINIMO_M) continue
    const [x, z] = anclaDeVertice(paquete, v), esOtra = (casa) => casa && Math.hypot(casa.x - x, casa.z - z) > MISMA_CASA_M
    let clave = `${cubierta}|${semilla}|${aVida[v * 2]}|${aVida[v * 2 + 1]}`
    while (esOtra(porCasa.get(clave))) clave += '+' // la semilla es de 16 bits: dos casas de la baldosa pueden tener la misma
    if (linea.largo <= (porCasa.get(clave)?.largo ?? 0)) continue
    porCasa.set(clave, { x, z, largo: linea.largo, fila: [...linea.a, ...linea.b, x, z, aVida[v * 2], aVida[v * 2 + 1], semilla,
      aInfo[v * 4 + 3], aHistoria?.[v * 2] ?? 0, aHistoria?.[v * 2 + 1] ?? 0, ...linea.frente] })
  }
  return Float64Array.from([...porCasa.values()].flatMap(({ fila }) => fila))
}
