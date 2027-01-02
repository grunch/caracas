import {test,expect} from 'vitest'
import {ruta,sonda,escenas} from '../../tools/piloto-v14.mjs'
import {reflejo} from '../../src/graficos/reflejo.js'

test('la visita sale al sol, hace una pausa y vuelve al encuadre del mercado',()=>{
  expect(ruta(0)).toEqual(escenas.mercado.vista)
  expect(ruta(20)).toEqual(ruta(0))
  expect(ruta(7)).toEqual(ruta(9))
  expect(ruta(7)).not.toEqual(ruta(0))
  for(let i=1;i<=600;i++){
    const a=ruta((i-1)/30), b=ruta(i/30)
    expect(Math.hypot(a.x-b.x,a.z-b.z)).toBeLessThan(.07)
  }
})
test('solo se instrumentan las superficies físicas del visor de prueba',()=>{
  expect(sonda('void main() {}')).toBe('void main() {}')
  const fuente=sonda(reflejo)
  expect(fuente).toContain('uniform int uVistaPiloto')
  expect(fuente).toContain('return difusa + brillos*uReflejos')
  expect(sonda(fuente)).toEqual(fuente)
})

test('una descarga pendiente o un lote vacío no certifican la presencia de peatones',async()=>{
  const {figurasListas}=await import('../../tools/piloto-v14.mjs')
  const visibles=[{name:'Habitantes 0',count:8},{name:'Paseantes 1',count:0}]
  const lab={scene:{traverseVisible:fn=>visibles.forEach(fn)}}
  expect(figurasListas({nombre:'mercado',lab})).toBe(false)
  expect(figurasListas({nombre:'valle',lab})).toBe(true)
  visibles[1].count=2
  for(const nombre of ['mercado','torre','banco'])expect(figurasListas({nombre,lab})).toBe(true)
})

test('se exige el volumen de luz solo en la comparación que lo activa',async()=>{
  const {figurasListas}=await import('../../tools/piloto-v14.mjs')
  const uConRebote={value:0}
  const lab={scene:{traverseVisible:f=>f({name:'Paseantes 1',count:1})},ciudad:{U:{rebote:{uniforms:{uConRebote}}}}}
  const toma={lab,nombre:'mercado',rebote:true}
  expect(figurasListas(toma)).toBe(false)
  expect(figurasListas({...toma,rebote:false})).toBe(true)
  uConRebote.value=1
  expect(figurasListas(toma)).toBe(true)
})

test('el mercado espera el montaje de los puestos cuando se piden',async()=>{
  const {figurasListas}=await import('../../tools/piloto-v14.mjs')
  const uPuestos={value:0}
  const lab={scene:{traverseVisible:f=>f({name:'Paseantes 1',count:2})},ciudad:{U:{uPuestos}}}
  const toma={lab,nombre:'mercado',puestos:true}
  expect(figurasListas(toma)).toBe(false)
  expect(figurasListas({...toma,puestos:false})).toBe(true)
  uPuestos.value=1
  expect(figurasListas(toma)).toBe(true)
})
