import {describe,it,expect} from 'vitest'
import {plazaBolivar} from '../../src/hitos/datos/plaza-bolivar.js'
import {construirHitos} from '../../src/hitos/construir.js'
import {MAT} from '../../src/hitos/lienzo.js'
const coords={metro:.5,aMundo:(x,y)=>({x:(x-plazaBolivar.x)*.5,z:(y-plazaBolivar.y)*.5})}
const visibles=(e)=>plazaBolivar.partes.filter(p=>(p.nace??1)<=e&&(!(p.muere??0)||e<p.muere))
describe('Plaza Bolívar de Miraflores integrada',()=>{
 it('reemplaza las piezas antiguas, mantiene huella y suprime árboles genéricos',()=>{
  expect(plazaBolivar.transitable).toBe(true)
  expect(plazaBolivar.terraza).toEqual({ancho:86,fondo:82})
  expect(plazaBolivar.sinArboles).toEqual(plazaBolivar.planta)
  expect(plazaBolivar.partes.every(p=>p.tipo==='plaza-bolivar')).toBe(true)
 })
 it('mercado hasta 1843; un único monumento y un único suelo en cada época posterior',()=>{
  for(const e of [1,2])expect(visibles(e).map(p=>p.capa).sort()).toEqual(['mercado','suelo'])
  for(const e of [3,4,5,6])expect(visibles(e).map(p=>p.capa).sort()).toEqual(['arbolado','jardin','suelo'])
  expect(visibles(5)).toEqual(visibles(6))
 })
 it('geometría finita, vidas discretas y materiales del lienzo compartido',()=>{
  const d=construirHitos([plazaBolivar],coords)
  expect(d.posiciones.every(Number.isFinite)).toBe(true)
  expect(d.normales.every(Number.isFinite)).toBe(true)
  expect(d.indices.length/3).toBeLessThan(85000)
  const mats=new Set();for(let i=0;i<d.hitos.length;i+=4)mats.add(d.hitos[i+2])
  expect(mats.has(MAT.LISO)).toBe(true)
  expect(d.vidas.every((v,i)=>i%2||Number.isInteger(v)&&v>=1)).toBe(true)
  // Nada invade la calle fuera del recuadro (eje girado del damero).
  const [ux,uz]=plazaBolivar.eje,n=Math.hypot(ux,uz)
  let ancho=0,fondo=0;for(let i=0;i<d.posiciones.length;i+=3){const x=d.posiciones[i],z=d.posiciones[i+2];ancho=Math.max(ancho,Math.abs((x*ux+z*uz)/n));fondo=Math.max(fondo,Math.abs((-x*uz+z*ux)/n))}
  expect(ancho).toBeLessThanOrEqual(43.01);expect(fondo).toBeLessThanOrEqual(41.01)
 })
})
describe('galerías del mercado',()=>{
 it('las traseras son ciegas: los muros de las crujías se tocan, sin rendijas entre ellos',async()=>{
  const {crearPlazaBolivar}=await import('../../src/hitos/plaza-bolivar-modelo.js')
  for(const anio of [1772,1843]){
   const {capas}=crearPlazaBolivar({anio,nivelDetalle:'ciudad'})
   for(const lado of capas.arquitectura.children){
    const muros=lado.children.filter(o=>o.geometry?.type==='BoxGeometry'&&o.geometry.parameters.height===4.6&&o.geometry.parameters.depth===.45)
    expect(muros).toHaveLength(12)
    for(const signo of [-1,1]){
     const tramo=muros.filter(o=>Math.sign(o.position.x)===signo).sort((a,b)=>a.position.x-b.position.x)
     for(let k=1;k<tramo.length;k++){
      const hueco=Math.abs(tramo[k].position.x-tramo[k-1].position.x)-(tramo[k].geometry.parameters.width+tramo[k-1].geometry.parameters.width)/2
      expect(hueco).toBeLessThanOrEqual(1e-9)
     }
    }
   }
  }
 })
})
