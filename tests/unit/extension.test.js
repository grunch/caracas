import { expect, test } from 'vitest'
import { corteEn, armonizar } from '../../src/graficos/extension.js'
import { crearMaterialHitos } from '../../src/hitos/material.js'
import { crearMaterialCiudad } from '../../src/material.js'

test.each([[1,6],[6,1],[2,4]])('solo se retira el detalle alcanzado por la ola %i a %i',(de,a)=>{
  const corte=ola=>corteEn([de,a],1000,60,ola,260)
  expect(corte(900)).toBe(de)
  expect(corte(950)).toBe(-1)
  expect(corte(1300)).toBe(-1)
  expect(corte(1320)).toBe(a)
  expect(corteEn([a,a],0,30,0,260)).toBe(a)
})
test('la cal de los hitos se aplica al tono con luz, dejando intactos los trazos',()=>{
  const {U}=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  const m=crearMaterialHitos({U})
  const tinta=m.fragmentShader.split('float oscuro')[1]
  armonizar(m)
  expect(m.fragmentShader).toContain('tono = patinaDeCal')
  expect(m.fragmentShader.split('float oscuro')[1]).toBe(tinta)
})
