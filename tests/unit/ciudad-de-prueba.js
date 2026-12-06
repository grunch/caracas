/** La ciudad de prueba de los tests del reparto y de la supresión en los workers (src/ciudad-reparto.js, src/ciudad-partes.js). */
import { empacarTecho } from '../../src/ciudad.js'
import { crearCoords } from '../../src/coords.js'
import { ALA, CALLE, CAMPOS_ALA } from '../../src/alas.js'

export const plano = { ancho: 8000, alto: 8000, metro: 0.5, plaza: [4000, 4000] }
export const coords = crearCoords(plano)
export const aPixel = (x, z) => [x / plano.metro + plano.plaza[0], z / plano.metro + plano.plaza[1]]

/** Un sorteo fijo (para que la ciudad de prueba sea siempre la misma). */
function sorteo(semilla) {
  let s = semilla >>> 0
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32 }
}

/**
 * Una ciudad de prueba con cuadras pegadas a los bordes de las baldosas (x = 0, x = 512, z = 0, z = 512 m): filas
 * de casas medianeras, unas de patio con su marco y sus alas, otras simples; con historia, vuelos, paletas, casas
 * que mueren y nacen tarde. Las del borde miran a su vecina del otro lado para decidir dónde vuela el alero.
 */
export function ciudadDePrueba() {
  const azar = sorteo(422)
  const vertices = [], techos = [], vida = [], historia = [], vuelos = [], paletas = [], marcos = [], alas = []
  const casa = (x0, z0, ancho, fondo) => {
    const t = techos.length / 4
    // una huella con un diente, para que la simplificación tenga algo que hacer
    const puntos = [[x0, z0], [x0 + ancho / 2, z0 - 0.2], [x0 + ancho, z0], [x0 + ancho, z0 + fondo], [x0, z0 + fondo]]
    techos.push(vertices.length / 2, puntos.length, empacarTecho({ pisos: 1 + Math.floor(azar() * 2), estilo: Math.floor(azar() * 5) }), Math.floor(azar() * 60000))
    for (const [x, z] of puntos) vertices.push(...aPixel(x, z))
    const nace = Math.floor(azar() * 3), muere = azar() < 0.2 ? nace + 2 : 0
    vida.push(nace + 8 * muere)
    for (let e = 0; e < 6; e++) historia.push(Math.floor(azar() * 5) + 16 * (1 + Math.floor(azar() * 2)))
    vuelos.push(azar() < 0.3 ? 40 : 255)
    paletas.push(Math.floor(azar() * 3))
    if (azar() < 0.5) {
      // de patio: frente, lateral y patio, en el marco de la cuadra (en píxeles, como los trae el pak)
      const [ox, oy] = aPixel(x0, z0)
      const [a, f] = [ancho / plano.metro, fondo / plano.metro]
      const primera = alas.length / CAMPOS_ALA
      alas.push(ALA.FRENTE, 0, 0, a, 8, ALA.LATERAL_IZQ, 0, 8, 6, f, ALA.PATIO, 6, 8, a, f)
      marcos.push(t, ox, oy, 1, 0, a, f, azar() < 0.3 ? CALLE.DER : 0, 14, primera, 3)
    }
  }
  for (const [cx, cz] of [[0, 0], [512, 0], [0, 512], [-512, 0], [512, 512]]) {
    // dos filas de casas espalda con espalda que cruzan el borde vertical de la baldosa, y una que cruza el horizontal
    for (const fila of [-25, 0]) {
      let x = cx - 40
      while (x < cx + 40) { const ancho = 7 + azar() * 6; casa(x, cz + fila, ancho, 25); x += ancho }
    }
    for (let z = cz - 30; z < cz + 30; z += 9) casa(cx + 45, z, 18, 9)
  }
  // una casa sola, lejos, y una sin huella (dos vértices)
  casa(1400, 1400, 10, 20)
  techos.push(vertices.length / 2, 2, empacarTecho({ pisos: 1, estilo: 0 }), 9)
  vertices.push(...aPixel(-900, 0), ...aPixel(-890, 0))
  vida.push(1); historia.push(16, 16, 16, 16, 16, 16); vuelos.push(255); paletas.push(0)
  return {
    vertices: new Float32Array(vertices), techos: new Uint32Array(techos), vida: new Uint32Array(vida),
    historia: new Uint8Array(historia), vuelos: new Uint8Array(vuelos), paletas: new Uint8Array(paletas),
    marcos: new Float32Array(marcos), alas: new Float32Array(alas),
  }
}
