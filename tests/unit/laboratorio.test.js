import { describe, expect, it } from 'vitest'
import { HemisphereLight, DirectionalLight, PerspectiveCamera } from 'three'
import { CAMARAS } from '../../tools/capturas-referencia-lib.mjs'
import { crearMuestra, encuadrar } from '../../src/graficos/muestra.js'

describe('muestra del laboratorio', () => {
  it.each(Object.keys(CAMARAS))('repite el encuadre %s tras alternar vistas', (nombre) => {
    const camara = new PerspectiveCamera(35, 1.6, 5, 60000)
    const vista = () => [camara.fov, ...camara.position, ...camara.quaternion]
    encuadrar(camara, nombre)
    const original = vista()
    encuadrar(camara, 'aerea')
    encuadrar(camara, nombre)
    expect(vista()).toEqual(original)
    if (nombre === 'a-pie') {
      expect(camara.position.y).toBe(1.6)
      expect(camara.fov).toBe(60)
    } else expect(Math.asin(camara.getWorldDirection(camara.position.clone()).y)).toBeCloseTo(-CAMARAS[nombre].pitch)
  })

  it('aísla cada tratamiento, replica el color de tejas y libera las piezas', () => {
    const sol = new DirectionalLight()
    const cielo = new HemisphereLight()
    const crear = semilla => crearMuestra({ sol, cielo, semilla, perfil: 'completo' })
    const muestra = crear(3)
    const { escena, aplicar, liberar } = muestra
    const colores = () => Array.from(escena.getObjectByName('Tejas').instanceColor.array)
    const pared = escena.getObjectByName('Friso')
    aplicar({ tejas: true })
    expect(pared.material.map).toBeNull()
    const tonos = colores()
    aplicar({ friso: true })
    expect(pared.material.map).toBeTruthy()
    expect(colores()).not.toEqual(tonos)
    aplicar({ luz: true })
    expect(pared.material.map).toBeNull()
    expect(sol.castShadow).toBe(false)
    for (const semilla of [3, 4]) {
      const otra = crear(semilla)
      otra.aplicar({ tejas: true })
      expect(Array.from(otra.escena.getObjectByName('Tejas').instanceColor.array).every((c, i) => c === tonos[i])).toBe(semilla === 3)
      otra.liberar()
    }
    liberar()
    expect(escena.children).toHaveLength(0)
  })
})
