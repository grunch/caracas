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
test('una ventana con resolución adaptable distingue las escalas y conserva los tiempos',()=>{
  const v=crearVentanas()
  for(let i=0;i<30;i++)v.cuadro(i*100,{...visita,escala:1})
  const mezcla=v.cuadro(3000,{...visita,escala:.75,nitida:false})
  expect(mezcla.escala).toBeNull()
  expect(mezcla.escalas).toEqual({'1':29,'0.75':1})
  expect(mezcla.nitida).toBe(false)
  expect(mezcla.p90).toBe(100)
  for(let i=31;i<=60;i++)v.cuadro(i*100,{...visita,escala:1})
  expect(v.estado().ultima).toMatchObject({escala:1,escalas:{'1':30}})
  expect(mezcla.escalas).toEqual({'1':29,'0.75':1})
  v.cuadro(6100,{...visita,escala:.75})
  v.cuadro(6200,{...visita,visible:false})
  for(let i=63;i<=93;i++)v.cuadro(i*100,{...visita,escala:1})
  expect(v.estado().ultima.escalas).toEqual({'1':30})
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

test('redibujar la cámara inmóvil con el panel de medición sigue siendo reposo',async()=>{
  const { detectarMovimiento }=await import('../../src/graficos/automatico.js')
  const { PerspectiveCamera }=await import('three')
  const camara=new PerspectiveCamera()
  const cambia=detectarMovimiento()
  const v=crearVentanas()
  for(let i=0;i<300;i++)v.cuadro(i*16,{...visita,movimiento:cambia(camara)})
  expect(v.estado().ultima).toBeNull()
  expect(v.estado().descartes.reposo).toBe(300)
  camara.position.x+=.03
  expect(cambia(camara)).toBe(true)
  expect(cambia(camara)).toBe(false)
  camara.rotateY(.01)
  expect(cambia(camara)).toBe(true)
  camara.zoom+=.1
  expect(cambia(camara)).toBe(true)
})
