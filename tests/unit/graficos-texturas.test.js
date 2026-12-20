import { describe, expect, it, vi } from 'vitest'
import { crearGestorTexturas, regionAtlas } from '../../src/graficos/texturas.js'
import { materialPara } from '../../src/graficos/materiales.js'

const vacio = { texturas: 0, referencias: 0, pendientes: 0, bytesGPU: 0 }
const imagen = { width: 768, height: 512 }
const textura = () => ({ image: { ...imagen, close: vi.fn() }, dispose: vi.fn() })

describe('atlas de detalle', () => {
  it('cada material tiene una celda distinta con medio texel de margen para el filtro lineal', () => {
    const ids = ['friso', 'teja', 'madera', 'pavimento', 'follaje']
    const celdas = ids.map(id => regionAtlas(materialPara(id).id, imagen))
    expect(new Set(celdas.map(String)).size).toBe(ids.length)
    for (const [x, y, u, v] of celdas) {
      expect((u - x) * imagen.width).toBeCloseTo(255)
      expect((v - y) * imagen.height).toBeCloseTo(255)
      expect(Math.min(x, y)).toBeGreaterThan(0)
      expect(Math.max(u, v)).toBeLessThan(1)
    }
    expect(regionAtlas('friso', imagen)).toEqual([0.5 / 768, 0.5 / 512, 255.5 / 768, 255.5 / 512])
    expect(regionAtlas('base', imagen)).toBeNull()
    expect(regionAtlas('friso', { width: 30, height: 21 })).toBeNull()
  })

  it('en mínimo, lejos o sin recurso conserva la superficie base sin pedir nada', async () => {
    const cargar = vi.fn()
    const gestor = crearGestorTexturas({ cargar })
    for (const uso of [gestor.adquirir('a', { cerca: false }), gestor.adquirir('a', { perfil: 'minimo' }), gestor.adquirir('')]) {
      expect(await uso.lista).toBeNull()
      uso.liberar()
    }
    expect(cargar).not.toHaveBeenCalled()
    expect(gestor.estado()).toEqual(vacio)
  })

  it('comparte un pedido y la textura terminada hasta que sale el último consumidor', async () => {
    const t = textura()
    const cargar = vi.fn(async () => t)
    const gestor = crearGestorTexturas({ cargar })
    const a = gestor.adquirir('a')
    const b = gestor.adquirir('a')
    expect(gestor.estado()).toEqual({ ...vacio, referencias: 2, pendientes: 1 })
    a.liberar()
    a.liberar()
    expect(await a.lista).toBeNull()
    expect(await b.lista).toBe(t)
    const c = gestor.adquirir('a')
    expect(await c.lista).toBe(t)
    expect(cargar).toHaveBeenCalledTimes(1)
    expect(cargar.mock.calls[0][1].aborted).toBe(false)
    expect(gestor.estado()).toEqual({ texturas: 1, referencias: 2, pendientes: 0, bytesGPU: 768 * 512 * 4 })
    b.liberar()
    expect(t.dispose).not.toHaveBeenCalled()
    c.liberar()
    expect(t.image.close).toHaveBeenCalledTimes(1)
    expect(t.dispose).toHaveBeenCalledTimes(1)
    expect(gestor.estado()).toEqual(vacio)
  })

  it('separa dos resoluciones y no las duplica al procesar claves iguales', async () => {
    const grande = textura()
    const chica = textura()
    chica.image.width /= 2
    chica.image.height /= 2
    const gestor = crearGestorTexturas({ cargar: async url => url === 'grande' ? grande : chica })
    const a = gestor.adquirir('grande')
    const b = gestor.adquirir('chica', { perfil: 'liviano' })
    expect(await a.lista).toBe(grande)
    expect(await b.lista).toBe(chica)
    expect(gestor.estado()).toEqual({ texturas: 2, referencias: 2, pendientes: 0, bytesGPU: (768 * 512 + 384 * 256) * 4 })
    a.liberar()
    expect(gestor.estado().bytesGPU).toBe(384 * 256 * 4)
    b.liberar()
    expect(gestor.estado()).toEqual(vacio)
  })

  it('corta incluso si el decodificador sigue ocupado y descarta la respuesta previa a una reentrada', async () => {
    const antigua = textura()
    const nueva = textura()
    const pedido = Promise.withResolvers()
    const cargar = vi.fn().mockReturnValueOnce(pedido.promise).mockResolvedValueOnce(nueva)
    const gestor = crearGestorTexturas({ cargar })
    const a = gestor.adquirir('a')
    a.liberar()
    expect(cargar.mock.calls[0][1].aborted).toBe(true)
    expect(await a.lista).toBeNull()
    expect(gestor.estado()).toEqual(vacio)
    const b = gestor.adquirir('a')
    pedido.resolve(antigua)
    expect(await b.lista).toBe(nueva)
    expect(antigua.image.close).toHaveBeenCalledTimes(1)
    expect(antigua.dispose).toHaveBeenCalledTimes(1)
    expect(nueva.dispose).not.toHaveBeenCalled()
    b.liberar()
    expect(gestor.estado()).toEqual(vacio)
  })

  it('un fallo permite reintentar y la referencia antigua no borra la nueva', async () => {
    const t = textura()
    const cargar = vi.fn().mockRejectedValueOnce(new Error('404')).mockResolvedValueOnce(t)
    const gestor = crearGestorTexturas({ cargar })
    const a = gestor.adquirir('a')
    const b = gestor.adquirir('a')
    expect(await Promise.all([a.lista, b.lista])).toEqual([null, null])
    expect(gestor.estado()).toEqual(vacio)
    const c = gestor.adquirir('a', { perfil: 'liviano' })
    a.liberar()
    b.liberar()
    expect(await c.lista).toBe(t)
    expect(gestor.estado().referencias).toBe(1)
    c.liberar()
    expect(gestor.estado()).toEqual(vacio)
  })

  it('el cargador real rechaza errores HTTP y mapas mal distribuidos antes de subirlos', async () => {
    const mala = { width: 8, height: 1, close: vi.fn() }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('', { status: 404 })).mockResolvedValueOnce(new Response('png')))
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(mala))
    try {
      const gestor = crearGestorTexturas()
      expect(await gestor.adquirir('ausente').lista).toBeNull()
      expect(await gestor.adquirir('invalido').lista).toBeNull()
      expect(createImageBitmap).toHaveBeenCalledTimes(1)
      expect(mala.close).toHaveBeenCalledTimes(1)
      expect(gestor.estado()).toEqual(vacio)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
