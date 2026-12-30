import { expect, test } from 'vitest'
import { Vector3 } from 'three'
import { poseHumana } from '../../../src/graficos/personas/ciclos.js'
import { apoyar } from '../../../src/graficos/personas/apoyo.js'
import { caminar, reparto } from '../../../src/graficos/habitantes.js'

for(const talla of [.93,1.03]) test('punta y talón siguen la ladera sin tocar la pose común '+talla,()=>{
  const piso=(x,z)=>.07*x+.12*z
  const giro=.41,c=Math.cos(giro),s=Math.sin(giro)
  let error=0
  for(let i=0;i<120;i++){
    const pose=caminar(reparto(4)[0],i/30)
    const copia=structuredClone(pose)
    const actor={x:0,y:0,z:0,pose,giro}
    const m=poseHumana(apoyar(actor,talla,piso,1))
    expect(pose).toEqual(copia)
    for(const lado of [-1,1]){
      if(pose.fase*lado>0) continue
      for(const z of [-.075,.179]){
        const p=new Vector3(.09*lado,0,z).applyMatrix4(m[lado<0?5:10]).multiplyScalar(talla)
        const real=piso(c*p.x+s*p.z,c*p.z-s*p.x)
        error=Math.max(error,Math.abs(real-p.y))
      }
    }
  }
  expect(error).toBeLessThan(.005)
})
test('no intenta trepar sobre un muro ni modificar un vuelo en el aire',()=>{
  const pose={paso:.7,fase:1}
  const actor={x:0,y:0,z:0,giro:0,pose}
  expect(apoyar(actor,1,()=>1,1).correcciones).toEqual([0,0])
  expect(apoyar(actor,1,()=>.08,1).correcciones[1]).toBe(0)
  expect(apoyar(actor,1,()=>.08,0).correcciones[0]).toBe(0)
})

test('el apoyo sigue los talones adelantados al bajar al asiento y al levantarse',()=>{
  let error=0
  const piso=(x,z)=>.09*x+.07*z
  for(const giro of [0,Math.PI/2,Math.PI,-Math.PI/2])for(const talla of [.93,1.03]){
    const c=Math.cos(giro),s=Math.sin(giro)
    for(const asiento of [0,.25,.5,.75,1,.75,.5,.25,0]){
      const pose={paso:0,fase:0,asiento,alturaAsiento:.45/talla}
      const m=poseHumana(apoyar({x:0,y:0,z:0,giro,pose},talla,piso,1))
      for(const lado of [-1,1])for(const z of [-.075,.179]){
        const p=new Vector3(.09*lado,0,z).applyMatrix4(m[lado<0?5:10]).multiplyScalar(talla)
        error=Math.max(error,Math.abs(piso(c*p.x+s*p.z,c*p.z-s*p.x)-p.y))
      }
    }
  }
  expect(error).toBeLessThan(.005)
})

test('la pelvis baja lo suficiente para conservar ambos tramos en la zancada',()=>{
  const piso=(x,z)=>.07*x+.12*z
  for(const sentido of [-1,1])for(const paso of [-1,-.5,0,.5,1]){
    const pose={paso,fase:0,peso:.02,caderas:-.135*paso}
    const actor={x:0,y:0,z:0,pose,giro:sentido*.4}
    const matrices=poseHumana(apoyar(actor,1,piso,1))
    expect(poseHumana(apoyar(actor,1,piso,0))).toEqual(poseHumana(pose))
    for(const lado of [-1,1]){
      const base=lado<0?3:8
      const punto=(y,z,h)=>new Vector3(lado*.09,y,z).applyMatrix4(matrices[h])
      const cadera=punto(.87,0,0), rodilla=punto(.45,.013,base), tobillo=punto(.09,0,base+2)
      expect(cadera.distanceTo(rodilla)).toBeCloseTo(Math.hypot(.42,.013),5)
      expect(rodilla.distanceTo(tobillo)).toBeCloseTo(Math.hypot(.36,.013),5)
      expect(rodilla.distanceTo(punto(.45,.013,base+1))).toBeLessThan(.0001)
      expect(tobillo.distanceTo(punto(.09,0,base+1))).toBeLessThan(.0001)
    }
  }
})
