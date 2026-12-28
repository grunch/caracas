import { crearMaterialCiudad } from '../../src/material.js'
import { describe, expect, it } from 'vitest'
import { DirectionalLight, Vector3 } from 'three'
import { configurarSol, usarLuzFisica } from '../../src/graficos/sol.js'
import { crearMaterialTrenes } from '../../src/trenes/material.js'
import { crearMaterialHitos } from '../../src/hitos/material.js'

describe('luz de la visita', () => {
  it('respeta la selección de perfil y los visores de comparación', () => {
    const elegir = (q, minimo = false) => usarLuzFisica(new URLSearchParams(q), minimo)
    expect(elegir('luz=fisica')).toBe(true)
    expect(elegir('luz=clasica')).toBe(false)
    expect(elegir('luz=fisica', true)).toBe(false)
    for (const extra of ['torre=1','laboratorio=1','graficos=clasico'])
      expect(elegir('luz=fisica&'+extra)).toBe(false)
  })

  it('el sol rasante llega de lado y comparte sus valores con los otros materiales', () => {
    const { U } = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50,50] }, metro: 1, mapa: null })
    const sol = new DirectionalLight()
    const luz = configurarSol(U, sol)
    const dir = U.uSol.value
    const ojo = new Vector3().setFromSphericalCoords(1, Math.PI/2-.6, -.72)
    expect(dir.angleTo(ojo)*180/Math.PI).toBeCloseTo(88.4, 1)
    expect(Math.asin(dir.y)*180/Math.PI).toBeCloseTo(21.7, 1)
    expect(sol.position.clone().normalize().distanceTo(dir)).toBeLessThan(1e-9)
    expect(luz.estado().intensidad).toBe(3.38)
    for (const m of [crearMaterialTrenes(U), crearMaterialHitos({ U })]) {
      expect(m.uniforms.uSol).toBe(U.uSol)
      expect(m.uniforms.uLuzSol.value).toEqual(sol.color.clone().multiplyScalar(3.38))
    }
  })
})
