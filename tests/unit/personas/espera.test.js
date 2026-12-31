import {test,expect} from 'vitest'
import { reparto,caminar } from '../../../src/graficos/habitantes.js'
import { crearEsperas } from '../../../src/graficos/personas/espera.js'
import { crearCoords } from '../../../src/coords.js'
import { rutasConTranvia } from '../../../src/tranvias-mov/servicio.js'

import { MARCO_LA_GUAIRA } from '../../../src/hitos/datos/estaciones.js'
import { rutasConTren } from '../../../src/trenes/servicio.js'
import { planDeViaje, estadoEn } from '../../../src/trenes/movimiento.js'

const coords=crearCoords({metro:.5,plaza:[8964,6834],ancho:16000,alto:10000})
test('solo se espera donde hay servicio y a un lado de la vía',()=>{
  const esperas=crearEsperas(coords)
  for(const e of [1,2,3,4,5,6]){
    const rutas=rutasConTranvia(e)
    const paradas=esperas.paradas(e)
    expect(paradas.length).toBe(rutas.length)
    expect(Boolean(paradas.length)).toBe(e===3||e===4)
    for(const p of paradas){
      expect(esperas.seguro(p,e)).toBe(false)
      expect(esperas.seguro({x:p.x+30,z:p.z+40},e)).toBeTypeOf('boolean')
    }
  }
})
test('la galería admite 33 m de paseo y la pareja mira el servicio sin invadir la vía',()=>{
  const esperas=crearEsperas(coords)
  for(const e of [3,4,5,6]){
    const actor=reparto(e)[12]
    expect(actor.largo).toBe(33)
    const plan=planDeViaje(rutasConTren(e).find(r=>r.linea==='la-guaira'))
    const f=plan.fases.find(v=>v.fase==='estacion')
    const loco=estadoEn(plan,f.t0+f.duracion/2).vehiculos[0]
    const posicion=coords.aMundo(loco.x,loco.y)
    const trenes={epoca:e,trenes:[{linea:'la-guaira',fase:'estacion',vehiculos:[posicion]}]}
    const p=caminar(actor,5)
    expect(esperas.atencion(actor,p,e,trenes)).toBe(p)
    const {x,y,eje}=MARCO_LA_GUAIRA
    const centro=coords.aMundo(x,y)
    const angulo=Math.atan2(eje[1],eje[0]), c=Math.cos(angulo), s=Math.sin(angulo)
    for(const a of reparto(e).slice(13,15)){
      const pose=caminar(a,5)
      expect(esperas.atencion(a,pose,e,null)).toBe(pose)
      const mirando=esperas.atencion(a,pose,e,trenes)
      const dx=posicion.x-(centro.x+c*a.x-s*a.z)
      const dz=posicion.z-(centro.z+s*a.x+c*a.z)
      const error=v=>Math.acos(Math.cos(v.giro-angulo+v.mirada-Math.atan2(dx,dz)))
      expect(error(mirando)).toBeLessThan(error(pose))
      expect(error(mirando)).toBeLessThan(.01)
      expect(Math.abs(mirando.mirada)).toBeLessThanOrEqual(.55)
      expect([mirando.x,mirando.z]).toEqual([pose.x,pose.z])
      expect(esperas.atencion(a,pose,e,{...trenes,epoca:e-1})).toBe(pose)
    }
  }
})

test('los accesos a las paradas nunca invaden las vías y se retiran ante una rejilla bloqueada',()=>{
  const esperas=crearEsperas(coords)
  for(const e of [3,4,5,6,3]){
    const gente=esperas.viajeros(e,{libre:()=>true})
    expect(gente.length>0).toBe(e<=4)
    for(const a of gente)for(let i=0;i<=40;i++){
      expect(esperas.seguro(caminar(a,i*.3),e)).toBe(true)
    }
    expect(esperas.viajeros(e,{libre:()=>false})).toEqual([])
  }
})

test('la espera usa la pausa del ciclo real para mirar al tranvía detenido',()=>{
  const esperas=crearEsperas(coords)
  const [a]=esperas.viajeros(4,{libre:()=>true})
  const servicio={epoca:4,tranvias:[{ruta:a.parada,fase:'estacion'}]}
  const marcha=caminar(a,0,.8)
  expect(esperas.atencion(a,marcha,4,null,servicio)).toBe(marcha)
  const espera=caminar(a,0,a.largo/(1.08+.07*(a.k%5))+.8)
  const pose=esperas.atencion(a,espera,4,null,servicio)
  expect(pose.mirada).toBeCloseTo(-a.lado*.55)
  expect(pose.hombros).toBeCloseTo(-a.lado*.17)
  expect(esperas.atencion(a,espera,4,null,{...servicio,epoca:3})).toBe(espera)
})

test('los viajeros miran hacia el riel en las pausas de ida y vuelta',()=>{
  const esperas=crearEsperas(coords)
  for(const e of [3,4])for(const a of esperas.viajeros(e,{libre:()=>true})){
    const servicio={epoca:e,tranvias:[{ruta:a.parada,fase:'estacion'}]}
    const duracion=a.largo/(1.08+.07*(a.k%5))
    for(const inicio of [0,duracion+2.5]){
      const espera=caminar(a,0,inicio+duracion+.8)
      const p=esperas.atencion(a,espera,e,null,servicio)
      expect(-a.lado*Math.sin(p.giro+p.mirada-a.giro)).toBeGreaterThan(.4)
    }
  }
})
