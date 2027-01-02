import {test,expect,vi} from 'vitest'
import {hornear,irradiancia} from '../../src/graficos/hornear-mercado.js'
import {crearRebote} from '../../src/graficos/rebote-mercado.js'

test('la lona reduce la bóveda sobre la tierra y devuelve luz cálida solo debajo',()=>{
  const sin=irradiancia(-6.6,0,.2,false)
  const con=irradiancia(-6.6,0,.2,true)
  expect(con[0]).toBeLessThan(sin[0]-.3)
  expect(con[3]).toBeGreaterThan(sin[3])
  expect(irradiancia(-6.6,0,4,true)[0]).toBeGreaterThan(con[0])
  expect(irradiancia(0,0,1,true)[0]).toBeGreaterThan(con[0])
  expect(irradiancia(-6.6,1,1,true)[2]).toBeGreaterThan(.5)
})
test('el horneado interrumpido no entrega una textura incompleta',async()=>{
  let activo=true
  expect(await hornear(true,()=>activo,()=>{activo=false})).toBeNull()
})
test('una visita vieja no reactiva los toldos y la retirada libera su textura',async()=>{
  const cola=[], pedir=vi.fn()
  const luz=crearRebote({aMundo:()=>({x:0,z:0})},pedir,()=>new Promise(r=>cola.push(r)))
  const visita={epoca:2,estable:true,color:true,hoy:false}
  luz.cuadro(visita,true)
  luz.cuadro({...visita,epoca:4},true)
  cola.shift()(new Uint8Array(4))
  await Promise.resolve()
  expect(luz.uniforms.tRebote.value).toBeNull()
  luz.cuadro(visita,true)
  cola.shift()(new Uint8Array(4))
  await Promise.resolve()
  const mapa=luz.uniforms.tRebote.value
  expect(mapa.isData3DTexture).toBe(true)
  const liberar=vi.spyOn(mapa,'dispose')
  luz.cuadro(visita,false)
  expect(liberar).toHaveBeenCalledOnce()
  expect(luz.uniforms.tRebote.value).toBeNull()
  expect(luz.uniforms.uConRebote.value).toBe(0)
})

test('el rebote de los puestos llega a la ropa sin volver a iluminar el sol',async()=>{
  const {sombraDelPaseo}=await import('../../src/graficos/figuras.js')
  const {ShaderLib}=await import('three')
  const s={...ShaderLib.standard,uniforms:{}}
  const rebote=crearRebote({aMundo:()=>({x:0,z:0})},()=>{})
  sombraDelPaseo(s,{tSombra:{},uDetalleZona:{},rebote})
  expect(s.uniforms.tRebote).toBe(rebote.uniforms.tRebote)
  expect(s.fragmentShader).toContain('reflectedLight.indirectDiffuse *= rebotePlaza(')
})

test('las dos caras de una lona consultan niveles distintos del volumen',async()=>{
  const {reboteMercado}=await import('../../src/graficos/rebote-mercado.js')
  const {MAT}=await import('../../src/hitos/lienzo.js')
  const datos=await hornear(true,()=>true,()=>{})
  // Centro de la celda bajo el puesto de columna −3 y fila 0.
  const muestra=k=>datos.slice(k,k+4)
  const paso=88*88*4, i=(44*88+24)*4
  const bajo=muestra(i+paso),encima=muestra(i+2*paso)
  expect(encima[0]-bajo[0]).toBeGreaterThan(100)
  expect(bajo[3]-encima[3]).toBeGreaterThan(70)
  expect(reboteMercado).toContain('if(es('+MAT.TOLDO+'.0))capa=n.y>0.?5./6.:.5;')
  expect(reboteMercado).toContain('texture(tRebote,vec3(.5+p/88.,capa))')
})
