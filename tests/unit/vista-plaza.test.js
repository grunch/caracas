import { describe, expect, it, vi } from 'vitest'
import { vistaPlaza, accionPlaza, visitaPlaza } from '../../src/vista-plaza.js'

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

it('redirige el vuelo al girar el teléfono sin saltar ni deshacer un cambio de destino', () => {
  const eventos = {}
  const panel = {
    addEventListener: (tipo, f) => { eventos[tipo] = f },
    getBoundingClientRect: () => ({ bottom: 50, top: 580 }),
  }
  const cam = {
    destino: { yaw: 0, pitch: .8 },
    volarA: vi.fn(v => { cam.destino = v; cam.volando = true }),
    jump: vi.fn(),
  }
  try {
    vi.stubGlobal('innerWidth',1024)
    vi.stubGlobal('innerHeight',640)
    vi.stubGlobal('document',{ getElementById: () => panel, body: { classList: { toggle() {}, contains: () => false } } })
    vi.stubGlobal('addEventListener',panel.addEventListener)
    vi.stubGlobal('ResizeObserver',class { observe() {} })
    visitaPlaza({cam, camera:{updateProjectionMatrix() {}}, levantar() {}, alCambiar() {}, sinAnimar:{matches:false}})
    eventos.click()
    vi.stubGlobal('innerWidth',360)
    eventos.resize()
    expect(cam.volarA).toHaveBeenCalledTimes(2)
    expect(cam.destino.dist).toBeGreaterThan(500)
    expect(cam.jump).not.toHaveBeenCalled()
    cam.destino = { ...cam.destino, x: 55 }
    vi.stubGlobal('innerWidth',600)
    eventos.resize()
    expect(cam.volarA).toHaveBeenCalledTimes(2)
  } finally {
    vi.unstubAllGlobals()
  }
})
