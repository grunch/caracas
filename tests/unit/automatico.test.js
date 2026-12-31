import { test, expect } from 'vitest'
import { crearVentanas } from '../../src/graficos/automatico.js'

const visita={estable:true,visible:true,movimiento:true,listo:true,nitida:true}
test.each([30,60,120])('ventana de 3 s a %i Hz',hz=>{
  const v=crearVentanas()
  let informe
  for(let i=0;i<=hz*3+1;i++) informe=v.cuadro(i*1000/hz,visita)??informe
  expect(informe.p90).toBeCloseTo(1000/hz)
  expect(informe.hz).toBe(hz)
  expect(informe.cantidad).toBeGreaterThanOrEqual(3*hz)
})
test('separar arranque, pestaña oculta, transición, reposo y pausa de la carga sostenida',()=>{
  const v=crearVentanas()
  for(const k of ['listo','visible','estable','movimiento']) v.cuadro(0,{...visita,[k]:false})
  v.cuadro(5,visita)
  v.cuadro(4000,visita)
  expect(v.estado().descartes).toEqual({carga:1,oculta:1,transicion:1,reposo:1,pausa:1})
  expect(v.estado().tirones).toBe(1)
  expect(v.estado().ultima).toBeNull()
})
