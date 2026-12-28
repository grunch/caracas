import { describe, expect, it } from 'vitest'
import { vistaPlaza, accionPlaza } from '../../src/vista-plaza.js'

describe('encuadre de la plaza', () => {
  it('respeta la composición de referencia y deja aire a los lados en vertical', () => {
    expect(vistaPlaza(1440,900,60,70)).toEqual({ x:7, z:-13, dist:310, yaw:-.72, pitch:.60 })
    expect(vistaPlaza(390,844,180,120).dist).toBeGreaterThan(600)
    expect(vistaPlaza(844,390,130,58).dist).toBeGreaterThan(310)
    expect(Number.isFinite(vistaPlaza(0,0,0,0).dist)).toBe(true)
  })
  it('distingue el mercado del jardín y permite regresar al valle', () => {
    expect(accionPlaza(2,false)).toBe('Explorar el mercado')
    expect(accionPlaza(3,false)).toBe('Explorar la Plaza Bolívar')
    expect(accionPlaza(6,true)).toBe('Ver crecer la ciudad')
  })
})
