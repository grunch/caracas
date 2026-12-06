import { describe, test, expect } from 'vitest'
import { crearMaterialCiudad } from '../../src/material.js'

/** El fragmento del material de la ciudad, con el parche de color aplicado. */
function fragmento() {
  const { material } = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })
  const s = {
    uniforms: {},
    vertexShader: '#include <common>\nvoid main() {\n#include <beginnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>\n}',
    fragmentShader: '#include <common>\nvoid main() {\n#include <color_fragment>\n}',
  }
  material.onBeforeCompile(s)
  return s.fragmentShader.slice(s.fragmentShader.lastIndexOf('void main() {'))
}

/** El cuerpo de la rama `if (necesitaHoja) { … }`, con sus llaves balanceadas. */
function ramaDeLaHoja(codigo) {
  const desde = codigo.indexOf('if (necesitaHoja) {')
  if (desde < 0) return null
  let [nivel, i] = [0, codigo.indexOf('{', desde)]
  for (; i < codigo.length; i++) {
    if (codigo[i] === '{') nivel++
    if (codigo[i] === '}' && --nivel === 0) break
  }
  return { antes: codigo.slice(0, desde), dentro: codigo.slice(desde, i + 1), despues: codigo.slice(i + 1) }
}

// lo que lee texturas del suelo: paredes y techos no lo usan (#614, fase 1.4; B3 del #422)
const LECTURAS_DEL_SUELO = ['planoEn(uvPlano)', 'urbanoEn(uvPlano', 'texture2D(uSuelo', 'texture(uSuelo', 'rotuloEn(uv)', 'calleEn(uvPlano', 'verdeEn(uvPlano', 'verdeModernoEn(uvPlano', 'sueloColor(', 'papelDeEpoca(']

describe('las lecturas del suelo, solo donde hay suelo', () => {
  test('hay una rama para lo que necesita la hoja: el suelo, o la casa acostada antes de la ola en tinta', () => {
    // Act
    const codigo = fragmento()

    // Assert
    expect(codigo).toContain('bool necesitaHoja = esSuelo > 0.5 || (acostada > 0.0 && uColor < 1.0);')
    expect(ramaDeLaHoja(codigo)).not.toBeNull()
  })

  test('cada lectura del suelo está dentro de esa rama, y ninguna fuera', () => {
    const { antes, dentro, despues } = ramaDeLaHoja(fragmento())
    for (const lectura of LECTURAS_DEL_SUELO) {
      expect(dentro, lectura).toContain(lectura)
      expect(antes, `${lectura} antes de la rama`).not.toContain(lectura)
      expect(despues, `${lectura} después de la rama`).not.toContain(lectura)
    }
  })

  test('lo de hoy (H) se lee solo sobre el suelo', () => {
    expect(fragmento()).toContain('if (esSuelo > 0.5) diffuseColor.rgb = hoyEn(uvPlano, diffuseColor.rgb);')
  })

  test('la decisión sale de varyings planos y de un uniform: es la misma en todo el triángulo, y las derivadas de las texturas quedan definidas', () => {
    const { material } = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })
    const s = { uniforms: {}, vertexShader: '#include <common>\nvoid main() {\n#include <beginnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>\n}', fragmentShader: '#include <common>\nvoid main() {\n#include <color_fragment>\n}' }
    material.onBeforeCompile(s)
    expect(s.fragmentShader).toMatch(/flat varying[^;]*\bvInfo\b/)
    expect(s.fragmentShader).toMatch(/flat varying float vAlzada/)
  })

  test('la fachada y el techo siguen fuera de la rama: no dependen del suelo', () => {
    const { antes } = ramaDeLaHoja(fragmento())
    expect(antes).toContain('fachadaEn(')
    expect(antes).toContain('techoEn(')
  })
})
