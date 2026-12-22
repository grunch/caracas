import { expect, test } from 'vitest'
import { crearMaterialCiudad } from '../../src/material.js'
import { nivelSuperficies } from '../../src/graficos.js'

test.each([
  ['', false, false, 2], ['liviano', false, true, 1], ['minimo', true, true, 0],
  ['graficos=clasico', false, false, 0], ['graficos=experimental', false, false, 2],
  ['torre=1&graficos=experimental', false, false, 0], ['laboratorio=1', false, false, 0],
  ['detallecasas=0', false, false, 2], ['graficos=inexistente', false, false, 0],
])('compila el perfil de superficies de "%s"', (consulta, minimo, liviano, esperado) => {
  const superficies = nivelSuperficies(new URLSearchParams(consulta), { minimo, liviano })
  expect(superficies).toBe(esperado)
  const { material } = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50,50] }, metro: 1, mapa: null, superficies })
  expect(material.defines.SUPERFICIES).toBe(esperado)
})
