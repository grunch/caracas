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

test('el reposo conserva las matrices hasta que cambia la pose, el apoyo o la visibilidad',()=>{
 const grupo=new Group(), coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
 const camara=new PerspectiveCamera(60,1,.1,1000)
 camara.position.set(0,3,25)
 const U={uOla:{value:9000},uAnchoOla:{value:30}}
 const h=crearHabitantes(grupo,{coords,U,pedirCuadro:()=>{},params:new URLSearchParams()})
 const ver=(t,y=0,e=1)=>{
   camara.updateMatrixWorld()
   h.actualizar(camara,e,()=>y,{t,visible:true,reducido:false})
   return grupo.children.reduce((v,m)=>v+m.instanceMatrix.version,0)
 }
 const inicio=ver(0)
 expect(inicio).toBeGreaterThan(0)
 const paso=ver(1)
 expect(paso).toBeGreaterThan(inicio)
 expect(ver(20)).toBe(paso)
 expect(ver(21)).toBe(paso)
 const elevado=ver(22,1)
 expect(elevado).toBeGreaterThan(paso)
 camara.rotation.y=Math.PI
 ver(23,1)
 expect(grupo.children.some(m=>m.visible)).toBe(false)
 camara.rotation.y=0
 expect(ver(24,1)).toBeGreaterThan(elevado)
 U.uOla.value=0
 ver(25)
 expect(grupo.children.some(m=>m.visible)).toBe(false)
 U.uOla.value=9000
 ver(26,0,2)
 expect(grupo.children.some(m=>m.visible)).toBe(true)
 h.liberar()
})

test('el reloj de captura reproduce la postura aunque cambien los tiempos de carga', () => {
  const grupo = new Group()
  const coords = crearCoords({ ancho: 18600, alto: 14800, metro: .5, plaza: [8968.2, 6839] })
  const camara = new PerspectiveCamera(60, 1, .1, 1000)
  camara.position.set(0, 3, 25)
  camara.updateMatrixWorld()
  const h = crearHabitantes(grupo, { coords, pedirCuadro() {}, params: new URLSearchParams('quieto') })
  function muestra(segundos, t) {
    h.fijarTiempo(segundos)
    h.actualizar(camara, 4, () => 0, { t, visible: true, reducido: true })
    return h.actores()
  }
  const inicial = muestra(0, 1)
  expect(inicial.length).toBeGreaterThan(0)
  expect(muestra(1, 1.5)).not.toEqual(inicial)
  expect(muestra(0, 15)).toEqual(inicial)
  expect(() => h.fijarTiempo(NaN)).toThrow()
  expect(() => h.fijarTiempo(-1)).toThrow()
  h.liberar()
})
