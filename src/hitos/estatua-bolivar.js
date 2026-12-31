/**
 * El monumento a Bolívar visto de lejos: el pedestal en piezas simples y la estatua en unos mil cuatrocientos triángulos. Va con los
 * demás hitos; de cerca lo reemplaza src/estatua/ (specs/19-estatua-bolivar.md). Las medidas son las de tools/estatua/medidas.py,
 * tomadas de fotos, y ocupa el mismo lugar que la versión detallada.
 */
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute } from 'three'
import { INDICES, POSICIONES } from './estatua-bolivar-malla.js'

const METROS = 2.4 // por unidad del modelo
const PIE = -0.312 // el pie de las gradas, en unidades
const DADO = Object.freeze({ ancho: 0.3425, largo: 0.5, radio: 0.2734, centro: 0.446 })
const PLINTO = Object.freeze({ ancho: 0.2701, largo: 0.4482, radio: 0.199, centro: 0.5314 })
/** De abajo arriba: planta, cuánto vuela sobre ella y entre qué alturas. */
const CUERPOS = Object.freeze([
  [DADO, 0.0993, -0.04, 0.2634], [DADO, 0.045, 0.2634, 0.3312], [DADO, 0, 0.3312, 1.0686],
  [DADO, 0.0502, 1.0686, 1.1166], [DADO, 0.1, 1.1166, 1.1674], [DADO, 0.1542, 1.1674, 1.2179], [PLINTO, 0, 1.2179, 1.3275],
])
/** Medio ancho, medio largo, pie y borde de cada grada. */
const GRADAS = Object.freeze([[0.996, 1.456, -0.45, -0.185], [0.7135, 1.1468, -0.2, -0.0339]])
const LADOS = 12

function estatua() {
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(POSICIONES.map((c) => c / 100), 3))
  g.setIndex(INDICES)
  g.computeVertexNormals()
  return g
}

/** `box` y `mesh` son los del estudio de la plaza; `m`, sus materiales. Piso y = 0 en el pie de las gradas. */
export function siluetaMonumento({ box, mesh, g, m }) {
  const alto = (z) => (z - PIE) * METROS
  const cuerpo = (ancho, largo, abajo, arriba, material) =>
    box(g, 0, (alto(abajo) + alto(arriba)) / 2, 0, 2 * ancho * METROS, alto(arriba) - alto(abajo), 2 * largo * METROS, material)
  for (const [ancho, largo, abajo, arriba] of GRADAS) cuerpo(ancho, largo, abajo, arriba, m.granitoClaro)
  for (const [planta, vuelo, abajo, arriba] of CUERPOS) {
    const material = planta === PLINTO ? m.bronceOscuro : m.granitoNegro
    cuerpo(planta.ancho + vuelo, planta.largo + vuelo, abajo, arriba, material)
    const r = (planta.radio + vuelo) * METROS
    for (const lado of [-1, 1]) mesh(g, new CylinderGeometry(r, r, alto(arriba) - alto(abajo), LADOS), material, 0, (alto(abajo) + alto(arriba)) / 2, lado * planta.centro * METROS)
  }
  // la placa del frente y el escudo de atrás, apenas salidos del tambor
  const r = (DADO.radio + 0.015) * METROS
  for (const lado of [1, -1]) {
    const abre = lado > 0 ? 1.75 : 1.05, desde = lado > 0 ? -abre / 2 : Math.PI - abre / 2
    mesh(g, new CylinderGeometry(r, r, 0.38 * METROS, 6, 1, true, desde, abre), m.bronceOscuro, 0, alto(0.72), lado * DADO.centro * METROS)
  }
  mesh(g, estatua(), m.bronceOscuro)
}
