import { test, expect } from 'vitest'
import { Vector3 } from 'three'
import { poseHumana, muestra, acciones, ciclo } from '../../../src/graficos/personas/ciclos.js'
import { caminar,reparto } from '../../../src/graficos/habitantes.js'

for(const accion of acciones) test('ciclo cerrado y sin escalón temporal en '+accion,()=>{
  const tabla=ciclo(accion)
  expect(tabla.length).toBe(24)
  for(const t of [0,.05,.5,.99,1,1.5]) {
    const a=muestra(tabla,t)
    expect(a.length).toBe(13)
    for(const m of a) {
      expect(m.elements.every(Number.isFinite)).toBe(true)
      expect(m.determinant()).toBeGreaterThan(.2)
    }
  }
  expect(muestra(tabla,1)).toEqual(muestra(tabla,0))
})
test('los dos zapatos respetan el giro, la altura y la posición de la figura simple',()=>{
  const a=reparto(4)[0]
  let error=0
  for(let i=0;i<600;i++) {
    const p=caminar(a,i/30), m=poseHumana(p)
    for(const s of [-1,1]) {
      const fin=new Vector3(.09*s,0,.055).applyMatrix4(m[s<0?5:10])
      const pie=p.pies?.[s<0?0:1]
      const esperado=new Vector3(pie?.x??s*.09,pie?.alza??.085*Math.max(0,s*p.fase),pie?.z??.055+s*.29*p.paso)
      error=Math.max(error,fin.distanceTo(esperado))
    }
  }
  expect(error).toBeLessThan(.001)
})

test('durante una parada cambia el peso y la mirada de cada vecino sin alterar el suelo',async()=>{
  const { posturaDeEspera }=await import('../../../src/graficos/personas/ciclos.js')
  const a=reparto(4)[0]
  const t=a.largo/1.08-8
  const pose={...caminar(a,t+.8),reposo:1}
  const copia=structuredClone(pose)
  const primero=posturaDeEspera(pose,0,t+.8)
  const segundo=posturaDeEspera(pose,1,t+.8)
  expect(primero.peso).not.toEqual(segundo.peso)
  expect(primero.inclinacion).not.toEqual(segundo.inclinacion)
  expect(primero.mirada).not.toEqual(segundo.mirada)
  expect(Math.abs(primero.peso)).toBeLessThan(.045)
  expect(pose).toEqual(copia)
  for(const indice of [5,10]){
    expect(poseHumana(primero)[indice]).toEqual(poseHumana(pose)[indice])
    expect(poseHumana(segundo)[indice]).toEqual(poseHumana(pose)[indice])
  }
  expect(posturaDeEspera({...pose,asiento:1},0,t).peso).toBe(pose.peso)
  expect(posturaDeEspera({...pose,paso:.85,fase:.2},0,t).peso).toBe(pose.peso)
})

test('la pose abreviada de espera produce matrices finitas aunque falten los giros',async()=>{
  const ciclos=await import('../../../src/graficos/personas/ciclos.js')
  const matrices=ciclos.poseHumana(ciclos.posturaDeEspera({reposo:1},4,2))
  expect(matrices.every(m=>m.elements.every(Number.isFinite))).toBe(true)
})

test('la mezcla mantiene la fase a 24, 30 y 60 fps, con pausa y avance irregular', () => {
  const lento = ciclo('paseo'), rapido = ciclo('rapido')
  for (const fps of [24, 30, 60]) {
    let t = 0
    for (let i = 0; i < fps; i++) {
      t += [1, 0, 2, 1][i % 4] / fps
      const a = muestra(lento, t), b = muestra(rapido, t)
      const mezcla = muestra(lento, t, rapido, .5)
      for (const h of [2, 5, 7, 10, 12]) {
        const punto = m => new Vector3(.09, .4, .1).applyMatrix4(m[h])
        expect(punto(mezcla).distanceTo(punto(a).lerp(punto(b), .5))).toBeLessThan(1e-6)
      }
    }
  }
  expect(muestra(lento, .5, rapido, 1)).toEqual(muestra(rapido, .5))
  expect(muestra(lento, .5, rapido, 0)).toEqual(muestra(lento, .5))
})
