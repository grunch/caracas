import { expect, test } from 'vitest'
import { evaluarPisada, tiempos } from '../e2e/pisadas-terreno.mjs'

function serie(){
  return tiempos.map(t=>({
    t,
    pies:[-1,1].map(s=>({x:2+s*.09,y:.06,z:5,apoyo:s<0?t<1.65||t>=2:t<2||t>=2.25})),
  }))
}

test('la deriva se mide desde que el pie se planta hasta que se levanta',()=>{
  const muestras=serie()
  for(const m of muestras)if(m.t>=1.65)m.pies[0].x+=.12
  expect(evaluarPisada(muestras).deriva.m).toBe(0)
  for(const m of muestras)if(m.t<1.65)m.pies[0].z+=(m.t+1.25)*.012
  const {deriva}=evaluarPisada(muestras)
  expect(deriva.pie).toBe('izquierdo')
  expect(deriva.m).toBeCloseTo(.0345)
})

test.each([0,2.5])('la discontinuidad al parar o arrancar incluye la altura del piso en %s',t=>{
  const muestras=serie()
  for(const m of muestras)if(m.t>t)m.pies[1].y+=.021
  const {salto,deriva}=evaluarPisada(muestras)
  expect(salto.pie).toBe('derecho')
  expect(salto.m).toBeCloseTo(.021)
  expect(deriva.m).toBe(0)
})

test('una serie incompleta o sin pivote no certifica el giro',()=>{
  const muestras=serie()
  expect(()=>evaluarPisada(muestras.slice(0,60))).toThrow()
  for(const m of muestras)m.pies[0].apoyo=true
  expect(()=>evaluarPisada(muestras)).toThrow()
})

test('el giro conserva un pie apoyado en todo momento',()=>{
  const muestras=serie()
  muestras.find(m=>m.t===2).pies[0].apoyo=false
  expect(()=>evaluarPisada(muestras)).toThrow(/sin apoyo/)
})

test.each([0,2.5])('detecta un salto de un solo instante justo en %s',t=>{
  const muestras=serie()
  muestras.find(m=>m.t===t).pies[0].y+=.025
  const {salto}=evaluarPisada(muestras)
  expect(salto.m).toBeCloseTo(.025,6)
  expect(salto.pie).toBe('izquierdo')
  expect(salto.t).toBe(t)
})
