import {test,expect} from 'vitest'
import { reparto,caminar } from '../../../src/graficos/habitantes.js'
import { crearEsperas } from '../../../src/graficos/personas/espera.js'
import { crearCoords } from '../../../src/coords.js'
import { rutasConTranvia } from '../../../src/tranvias-mov/servicio.js'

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
    const trenes={epoca:e,trenes:[{linea:'la-guaira',fase:'estacion'}]}
    const p=caminar(actor,5)
    expect(esperas.atencion(actor,p,e,trenes)).toBe(p)
    const a=reparto(e)[13],pose=caminar(a,5)
    expect(esperas.atencion(a,pose,e,null)).toBe(pose)
    const mirando=esperas.atencion(a,pose,e,trenes)
    expect(mirando.mirada).not.toEqual(pose.mirada)
    expect([mirando.x,mirando.z]).toEqual([pose.x,pose.z])
    expect(esperas.atencion(a,pose,e,{...trenes,epoca:e-1})).toBe(pose)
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
