import {describe,it,expect} from 'vitest'
import {BufferGeometry,BufferAttribute,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {crearLienzo} from '../../src/hitos/lienzo.js'
import {jaula} from '../../src/hitos/objetos-plaza-mercado.js'
import {plazaVenezolano} from '../../src/hitos/datos/plaza-venezolano.js'

describe('integración del estudio Plaza El Venezolano',()=>{
 it('la jaula tiene barrotes y un interior abierto, dentro de su huella anterior',()=>{
  const lienzo=crearLienzo(),p=lienzo.hito({origen:{x:0,z:0},nace:5})
  jaula(p,{pisos:1})
  const {posiciones,indices}=lienzo.datos()
  const geometria=new BufferGeometry()
  geometria.setAttribute('position',new BufferAttribute(posiciones,3))
  geometria.setIndex(new BufferAttribute(indices,1))
  const material=new MeshBasicMaterial(),malla=new Mesh(geometria,material)
  // Un rayo horizontal atraviesa el interior; el bloque cerrado anterior lo detenía.
  const rayo=new Raycaster(new Vector3(0,.25,1),new Vector3(0,0,-1))
  expect(rayo.intersectObject(malla)).toHaveLength(0)
  geometria.dispose();material.dispose()
  for(let i=0;i<posiciones.length;i+=3){expect(Math.abs(posiciones[i])).toBeLessThanOrEqual(.251);expect(Math.abs(posiciones[i+2])).toBeLessThanOrEqual(.181)}
  expect(lienzo.triangulos).toBeLessThan(300)
 })
 it('la plaza tiene pavimento mineral desde 1911 y el pasaje de 1889 conserva tierra',()=>{
  const modernos=plazaVenezolano.partes.filter(p=>p.tipo==='suelo'&&p.nace===4)
  expect(modernos.length).toBe(1)
  expect(modernos[0].color).toBe(0xcbc3b0)
  expect(plazaVenezolano.partes.some(p=>p.tipo==='suelo'&&p.nace===3&&p.color===0xb39a72)).toBe(true)
 })
})
