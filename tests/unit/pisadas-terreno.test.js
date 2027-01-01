import { expect, test } from 'vitest'
import { evaluarPisada } from '../e2e/pisadas-terreno.mjs'

function serie(){
  return Array.from({length:121},(_,i)=>({
    t:(i-30)/24,
    pies:[-1,1].map(s=>({x:2+s*.09,y:.06,z:5,apoyo:s<0?i<70||i>=85:i<85||i>=90})),
  }))
}

test('la deriva se mide desde que el pie se planta hasta que se levanta',()=>{
  const muestras=serie()
  for(let i=70;i<muestras.length;i++) muestras[i].pies[0].x+=.12
  expect(evaluarPisada(muestras).deriva.m).toBe(0)
  for(let i=0;i<70;i++) muestras[i].pies[0].z+=i*.0005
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
