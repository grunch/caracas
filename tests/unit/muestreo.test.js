import { test, expect } from 'vitest'
import { muestrasPara, muestrasComunes } from '../../src/muestreo.js'

const base = { permitidas:[4,2], ancho:1024, alto:640, escala:1, dpr:1, color:true }
test('respeta el soporte común y las restricciones de perfil, tinta y memoria', () => {
  expect(muestrasComunes([2,4,8],[4,2])).toEqual([4,2])
  expect(muestrasPara(base)).toBe(4)
  expect(muestrasPara({...base,liviano:true})).toBe(2)
  expect(muestrasPara({...base,permitidas:[4],liviano:true})).toBe(0)
  for (const cambio of [{color:false},{minimo:true},{software:true},{escala:.65},{ancho:4200,alto:3200},{dpr:2},{pedido:'0'}])
    expect(muestrasPara({...base,...cambio})).toBe(0)
  expect(muestrasPara({...base,software:true,pedido:'4'})).toBe(4)
  expect(muestrasPara({...base,pedido:'2'})).toBe(2)
  expect(muestrasPara({...base,minimo:true,pedido:'4'})).toBe(0)
})

test('un destino incompatible vuelve al acabado sencillo y evita reintentos', async () => {
  const { crearMuestreo } = await import('../../src/muestreo.js')
  const gl = {getInternalformatParameter:()=>[4],getParameter:()=>0,isContextLost:()=>false}
  const m = crearMuestreo(gl, {})
  const destino = { samples:0,dispose(){} }
  const activar = () => m.configurar(destino,800,600,true,1,1)
  activar()
  expect(destino.samples).toBe(4)
  m.comprobar({setRenderTarget(){}},destino)
  activar()
  expect(destino.samples).toBe(0)
})

test('el destino de media precisión se valida incluso sin multimuestreo y puede retroceder', async () => {
  const { crearMuestreo } = await import('../../src/muestreo.js')
  const { HalfFloatType, UnsignedByteType, SRGBColorSpace } = await import('three')
  const gl = {
    getExtension: () => ({}), getInternalformatParameter: () => [4,2],
    FRAMEBUFFER_COMPLETE: 1, checkFramebufferStatus: () => 0, isContextLost: () => false,
    getParameter: () => 0,
  }
  const m = crearMuestreo(gl, { hdr:true, pedido:'0' })
  const destino = { texture:{ type:UnsignedByteType }, samples:0, dispose() {} }
  const activar = () => m.configurar(destino,800,600,true,1,1)
  activar()
  expect(destino.texture.type).toBe(HalfFloatType)
  m.comprobar({setRenderTarget(){}},destino)
  activar()
  expect(destino.texture.type).toBe(UnsignedByteType)
  expect(destino.texture.colorSpace).toBe(SRGBColorSpace)
})

test('el presupuesto incluye el color HDR y la profundidad de todas las muestras', () => {
  expect(muestrasPara({...base, ancho:1200, alto:900, hdr:true})).toBe(2)
})
