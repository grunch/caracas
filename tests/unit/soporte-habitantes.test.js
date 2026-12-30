import { expect, test } from 'vitest'
import { Group, PerspectiveCamera } from 'three'
import { crearCoords } from '../../src/coords.js'
import { crearHabitantes } from '../../src/graficos/habitantes.js'
import { plazaBolivar } from '../../src/hitos/datos/plaza-bolivar.js'
import { MARCO_LA_GUAIRA } from '../../src/hitos/datos/estaciones.js'
import { SOBRE_PISO_M } from '../../src/pisos-andar.js'

const coords = crearCoords({ ancho: 18600, alto: 14800, metro: .5, plaza: [8968.2, 6839] })
function escena(marco) {
  const { x,z } = coords.aMundo(marco.x, marco.y)
  const camera = new PerspectiveCamera(70, 1.5, .1, 500)
  camera.position.set(x, 10, z + 38)
  camera.lookAt(x, 0, z)
  camera.updateMatrixWorld()
  const h = crearHabitantes(new Group(), { coords, pedirCuadro() {}, params: new URLSearchParams('quieto') })
  return (e,pisos) => {
    h.actualizar(camera, e, () => 2, { pisos, t: 1, visible: true, reducido: true })
    return h.actores()
  }
}

test('una terraza más alta gana en su año, también sin el modo a pie', () => {
  const ver = escena(plazaBolivar)
  const piso = { marco: plazaBolivar, nace: 4, muere: 5, apoyo: 'ancla', alto: .8,
    poligonos: [[[-43,-41],[43,-41],[43,41],[-43,41]]] }
  const pisos = [piso]
  for (const e of [3,4,5,4]) {
    const actor = ver(e, pisos).find(a => a.id === 0)
    expect(actor.y).toBeCloseTo(2 + SOBRE_PISO_M + (e === 4 ? .8 : .25), 6)
  }
  expect(ver(4, []).find(a => a.id === 0).y).toBeCloseTo(2 + SOBRE_PISO_M + .25, 6)
})

test('sin plataforma dibujada se pisa la calle de la estación sin sumar el levante de un hito', () => {
  const personas = escena(MARCO_LA_GUAIRA)(4, []).filter(a => a.lugar === 'estacion' && a.tipo === 'persona')
  expect(personas.length).toBeGreaterThan(0)
  for (const persona of personas) expect(persona.y).toBeCloseTo(2, 6)
})
