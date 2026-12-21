import { it, expect, vi } from 'vitest'
import { ShaderLib } from 'three'
import { crearMaterialCiudad } from '../../src/material.js'
import { crearFachadas, piezasTorre } from '../../src/graficos/torre-fachadas.js'

vi.mock('../../src/graficos/torre-trazado.js', () => ({
  trazarTorre: () => ({ poligono: [[0, 0], [20, 0], [20, 20], [0, 20]], centro: [10, 10] }),
  frentesTorre: paquete => paquete.frentes,
}))
const frente = {
  ancla: [10, 10], origen: [0, 0], eje: [1, 0], normal: [0, -1], desde: 0, hasta: 20,
  largo: 20, altoPiso: 4.6, pisos: 2, semilla: 123, vida: [1, 2],
}
const crearCiudad = () => crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })

it('acota acabados por ancla, conserva samplers y restaura el programa', () => {
  const ciudad = crearCiudad(), { material, U } = ciudad
  const compilar = material.onBeforeCompile, clave = material.customProgramCacheKey
  const capa = crearFachadas({ ciudad, U })
  const nativo = { ...ShaderLib.lambert, uniforms: {} }, piloto = { ...ShaderLib.lambert, uniforms: {} }
  compilar(nativo)
  material.onBeforeCompile(piloto)
  expect(piloto.vertexShader).toContain('enTorre(ancla)')
  expect(piloto.fragmentShader).toContain('uColor == 1.0')
  expect(piloto.fragmentShader.match(/uniform sampler/g)).toEqual(nativo.fragmentShader.match(/uniform sampler/g))
  for (const referencia of ['frisoTorre', 'arcillaTorre', 'maderaTorre', 'hierroTorre']) {
    expect(piloto.fragmentShader.split(referencia).length).toBeGreaterThanOrEqual(3)
  }
  expect(material.customProgramCacheKey()).toContain('torre')
  capa.finalizar()
  for (const epoca of [1, 0, 5, 4]) {
    capa.actualizar({ epoca, distancia: 20, materiales: true, volumen: false })
    expect(piloto.uniforms.uAcabadoTorre.value).toBe([1, 5].includes(epoca) ? 1 : 0)
    expect(capa.grupo.children).toHaveLength(0)
  }
  capa.liberar()
  expect(material.onBeforeCompile).toBe(compilar)
  expect(material.customProgramCacheKey).toBe(clave)
  material.dispose()
})

it('reutiliza una losa por vano alto, respeta límites de frente y escala los vanos bajos', () => {
  const p = piezasTorre(frente)
  expect(p).toEqual(piezasTorre(frente))
  expect(p.filter(c => c.tipo === 'losa').map(c => c.x)).toEqual([2, 6, 10, 14, 18])
  const bajos = piezasTorre({ ...frente, pisos: 1, altoPiso: 3.5, desde: 4, hasta: 12 })
  expect(bajos.filter(c => c.tipo === 'reja')).toHaveLength(10)
  expect(bajos.some(c => c.tipo === 'losa')).toBe(false)
  expect(bajos.filter(c => c.tipo === 'repisa').map(c => c.x)).toEqual([6, 10])
  expect(bajos.every(c => c.x - c.w / 2 >= 4 && c.x + c.w / 2 <= 12 && c.y + c.h / 2 <= 3.51)).toBe(true)
})

it.each([true, false])('ajusta niveles, sombra compartida y liberación en liviano=%s', liviano => {
  const ciudad = crearCiudad(), capa = crearFachadas({ ciudad, U: ciudad.U, liviano })
  const vista = { epoca: 1, distancia: 10, materiales: true, volumen: true }
  capa.agregar({ frentes: [frente] })
  capa.finalizar()
  expect(capa.actualizar(vista)).toBe(true)
  expect(capa.actualizar({ ...vista, materiales: false })).toBe(false)
  const mallas = capa.grupo.children
  expect(mallas.filter(m => m.visible)).toHaveLength(liviano ? 1 : 2)
  const [m] = mallas
  expect(m.castShadow).toBe(true)
  expect(m.geometry.instanceCount).toBeGreaterThan(0)
  expect(m.material.vertexShader).toBe(m.customDepthMaterial.vertexShader)
  expect(m.material.vertexShader).toContain('sueloEn(aAncla.xy)')
  expect(m.material.vertexShader).toContain('sueloEn(pieza.xz)')
  const soltar = vi.spyOn(m.geometry, 'dispose')
  capa.actualizar({ ...vista, distancia: 500 })
  expect(mallas.some(m => m.visible)).toBe(false)
  capa.actualizar({ ...vista, epoca: 5 })
  expect(mallas.some(m => m.visible)).toBe(false)
  capa.liberar()
  expect(soltar).toHaveBeenCalledOnce()
  expect(capa.grupo.children).toHaveLength(0)
  ciudad.material.dispose()
})
