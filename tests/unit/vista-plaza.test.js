import { afterEach, describe, expect, it, vi } from 'vitest'
import { vistaPlaza, accionPlaza, visitaPlaza } from '../../src/vista-plaza.js'
import { vistaDeHoja, VISTA_CENTRO } from '../../src/arranque.js'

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

describe('el regreso al valle y la altura de los botones', () => {
  /** Monta el control con un DOM mínimo y la cámara mirando `destino`. */
  function montar(destino) {
    const eventos = {}
    const observados = []
    const estilos = {}
    const panel = {
      addEventListener: (tipo, f) => { eventos[tipo] = f },
      getBoundingClientRect: () => ({ bottom: 50, top: 580 }),
      offsetHeight: 148,
    }
    const cam = { destino, volarA: vi.fn((v) => { cam.destino = v }), jump: vi.fn() }
    vi.stubGlobal('innerWidth', 360)
    vi.stubGlobal('innerHeight', 740)
    vi.stubGlobal('document', {
      getElementById: () => panel,
      body: { classList: { toggle() {}, contains: () => false }, style: { setProperty: (k, v) => { estilos[k] = v } } },
    })
    vi.stubGlobal('addEventListener', () => {})
    vi.stubGlobal('ResizeObserver', class { constructor(f) { observados.push(f) } observe() {} })
    const alCambiar = vi.fn()
    visitaPlaza({ cam, camera: { updateProjectionMatrix() {} }, levantar() {}, alCambiar, sinAnimar: { matches: false } })
    return { cam, estilos, alCambiar, tocar: () => eventos.click(), avisar: () => observados.forEach((f) => f()) }
  }
  afterEach(() => vi.unstubAllGlobals())

  it('si se entra a la plaza antes del vuelo de entrada, vuelve al valle y no a la hoja vista desde arriba', () => {
    const { cam, tocar, alCambiar } = montar(vistaDeHoja({ x0: -3000, z0: -2500, ancho: 6000, alto: 5000 }))
    tocar()
    tocar()
    expect(alCambiar.mock.calls).toEqual([[true], [false]])
    expect(cam.destino).toEqual(VISTA_CENTRO)
  })

  it('conserva la orientación que la persona había elegido', () => {
    const { cam, tocar } = montar({ ...VISTA_CENTRO, yaw: 1.1, pitch: 0.9 })
    tocar()
    tocar()
    expect(cam.destino).toEqual({ ...VISTA_CENTRO, yaw: 1.1, pitch: 0.9 })
  })

  it('publica la altura de los botones, para que la leyenda quede encima en cualquier ancho', () => {
    const { estilos, avisar } = montar({ ...VISTA_CENTRO })
    avisar()
    expect(estilos['--alto-botones']).toBe('148px')
  })
})
