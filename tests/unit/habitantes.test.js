import { puestos } from '../../src/hitos/datos/plaza-bolivar.js'
import { expect, test } from 'vitest'
import { reparto, caminar, crearHabitantes } from '../../src/graficos/habitantes.js'
import { Group, PerspectiveCamera } from 'three'
import { crearCoords } from '../../src/coords.js'

test('los pasillos están libres de mesas, pedestal, parterres y vías',()=>{
  for(let e=1;e<=6;e++){
    const actores=reparto(e)
    expect(actores.some(a=>a.tipo==='motor')).toBe(e>=4)
    expect(actores.some(a=>a.estacion)).toBe(e>=3)
    for(const a of actores)for(let t=0;t<=80;t+=.5){
      const {x,z}=caminar(a,t)
      if(a.estacion) {
        expect(z).toBeGreaterThan(4.7)
        expect(Math.abs(x)).toBeLessThan(22)
      } else if(e<=2) expect(puestos.every(p=>Math.abs(x-p.x)>2||Math.abs(z-p.z)>.92)).toBe(true)
      else expect(Math.min(Math.abs(x),Math.abs(z))<5 && Math.max(Math.abs(x),Math.abs(z))>9).toBe(true)
    }
  }
})
test('la caminata es continua, con descanso y velocidad humana',()=>{
 const a=reparto(1).find(a=>a.largo>0)
 let reposo=0, movimiento=0
 for(let t=0;t<80;t+=.1){
   const p=caminar(a,t),q=caminar(a,t+.1)
   const d=Math.hypot(q.x-p.x,q.z-p.z)
   expect(d).toBeLessThan(.16)
   if(d<.001)reposo++
   else movimiento++
 }
 expect(Math.min(reposo,movimiento)).toBeGreaterThan(20)
})
test('sin cuadros de animación en reposo, con movimiento reducido, pestaña oculta o cámara lejana',()=>{
 const grupo=new Group(), coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
 const camera=new PerspectiveCamera(60,1,.1,1000)
 camera.position.set(0,3,25); camera.updateMatrixWorld()
 let cuadros=0
 const h=crearHabitantes(grupo,{coords,pedirCuadro:()=>cuadros++,params:new URLSearchParams()})
 const ver=(t,op={})=>h.actualizar(camera,1,()=>0,{t,visible:true,reducido:false,...op})
 ver(0,{reducido:true})
 ver(1,{visible:false})
 expect(cuadros).toBe(0)
 ver(2)
 expect(cuadros).toBe(1)
 ver(60)
 expect(cuadros).toBe(1)
 camera.position.y=800
 camera.updateMatrixWorld()
 ver(61)
 expect(cuadros).toBe(1)
 expect(grupo.children.every(m=>!m.visible)).toBe(true)
 h.liberar()
 expect(grupo.children).toHaveLength(0)
})
