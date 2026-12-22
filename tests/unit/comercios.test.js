import { test, expect } from 'vitest'
import { carpinteria } from '../../src/graficos/carpinteria.js'
import { mobiliario, puestos, zonas } from '../../src/graficos/comercios.js'
import { crearCoords } from '../../src/coords.js'

const coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
const f={desde:0,hasta:12,largo:12,altoPiso:4,pisos:2,estilo:4,semilla:5}
test('los escaparates sólo acompañan al vano comercial del generador, sin cerrar el paso',()=>{
 const p=carpinteria(f).filter(c=>c.vano===3)
 expect(p.some(c=>c.tipo==='mercancía'&&c.fino)).toBe(true)
 expect(p.some(c=>c.tipo==='toldo')).toBe(true)
 for(const c of p) {
  expect(c.piso).toBe(0)
  if(c.y-c.h/2<2.4) expect(c.z+c.d/2).toBeLessThanOrEqual(.2)
 }
 for(const otro of [{estilo:0},{patio:true},{medianera:true}])
   expect(carpinteria({...f,...otro}).some(c=>c.vano===3)).toBe(false)
})
test('las mesas dejan libre el eje central y se retiran antes de la plaza ajardinada',()=>{
 expect(puestos.length).toBe(48)
 expect(puestos.every(({x,z})=>Math.abs(x)>=6.6 && Math.abs(z)<=24)).toBe(true)
 for(const epoca of [1,2,3,4,5,6]) {
  const datos=mobiliario(coords,zonas[0],epoca)
  expect(datos.indices.length).toBeGreaterThan(0)
  expect(datos.posiciones.every(Number.isFinite)).toBe(true)
  expect(datos.vidas[0]).toBe(epoca<3?1:3)
  expect(datos.vidas[1]).toBe(epoca<3?3:0)
 }
})
test('el tendido documentado sólo aparece junto a La Pastora en los dos últimos cortes',()=>{
 const zona=zonas[1]
 expect(zona.nace).toBe(5)
 expect(mobiliario(coords,zona,4).indices.length).toBe(0)
 expect(mobiliario(coords,zona,5).indices.length).toBeGreaterThan(0)
})
