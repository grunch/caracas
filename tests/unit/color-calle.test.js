import { describe, expect, it } from 'vitest'
import { Color } from 'three'
import { CIELO } from '../../src/cielo.js'
import { GLSL_FACHADA } from '../../src/shader/fachada.js'
import { crearPlazaBolivar } from '../../src/hitos/plaza-bolivar-modelo.js'
import { CARPINTERIA, paletaDeCalle } from '../../src/color-calle.js'

describe('color a escala del peatón', () => {
  it('un tono por casa, con más madera natural al principio y más postigos pintados después', () => {
    const cuenta = inicial => Array.from({ length: 100 }, (_, i) =>
      paletaDeCalle((i + .5) / 100, inicial)).filter(c => c === CARPINTERIA.cedro).length
    expect(cuenta(true)).toBeGreaterThan(cuenta(false))
    for (const inicial of [true, false]) {
      const casas = Array.from({ length: 100 }, (_, i) => paletaDeCalle(i / 100, inicial))
      expect(new Set(casas)).toEqual(new Set(Object.values(CARPINTERIA)))
      expect(casas).toEqual(casas.map((_, i) => paletaDeCalle(i / 100, inicial)))
    }
  })
  it('los tres tonos llegan en luz lineal al shader de los vanos', () => {
    for (const tono of Object.values(CARPINTERIA)) {
      const lineal = new Color(tono).toArray().map(c => c.toFixed(4)).join(',')
      expect(GLSL_FACHADA).toContain('vec3(' + lineal + ')')
    }
    expect(GLSL_FACHADA).toContain('madera(semilla, estilo)')
  })
  it('la parte alta del cielo gana azul, el papel se conserva', () => {
    const { r, b } = new Color(CIELO.color.cenit)
    expect(b - r).toBeGreaterThan(.66)
    expect(CIELO.tinta.cenit).toBe(0xeadcb9)
  })
  it('las lonas claras y ocres se alternan con acentos fríos en el mercado', async () => {
    const { capas } = crearPlazaBolivar({ anio: 1772, nivelDetalle: 'ciudad' })
    const lonas = capas.mercado.children.filter(m => m.geometry.parameters?.width === 4.6)
    const colores = new Set(lonas.map(m => m.material.color.getHex()))
    expect(colores.size).toBeGreaterThanOrEqual(3)
    expect(lonas.some(({ material: { color: c } }) => c.g > c.r)).toBe(true)
    const { puestos } = await import('../../src/hitos/datos/plaza-bolivar.js')
    const luminanciaTinta = ({ r, g, b }) => .3 * r + .5 * g + .2 * b
    puestos.forEach(({ row, col }, i) => {
      const material = lonas[2 * i].material
      expect(material).toBe(lonas[2 * i + 1].material)
      const valor = luminanciaTinta(material.color)
      if ((row + col) % 3) expect(valor).toBeGreaterThan(.42)
      else expect(valor).toBeCloseTo(luminanciaTinta(new Color(0xba8759)), 2)
    })
  })
})

it('el relleno frío se restringe a las fachadas en color antes de mezclar con tinta', async () => {
  const { crearMaterialCiudad } = await import('../../src/material.js')
  const { ShaderLib } = await import('three')
  const s = { ...ShaderLib.lambert, uniforms: {} }
  const { material } = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })
  material.onBeforeCompile(s)
  expect(s.fragmentShader).toMatch(/if\s*\(piso < 0\.5 && vTecho < 0\.5\)\s*\{[^}]+conSol \*= mix\([^}]+\}\s*outgoingLight = mix\(conRaya, conSol, uColor\)/)
  material.dispose()
})
