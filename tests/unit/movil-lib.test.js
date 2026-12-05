import { describe, expect, it } from 'vitest'
import {
  RGBAFormat, RGBFormat, RedFormat, RGFormat, DepthFormat, UnsignedByteType, HalfFloatType, FloatType,
  UnsignedIntType, LinearFilter, LinearMipmapLinearFilter, NearestMipmapNearestFilter,
} from 'three'
import {
  PERFIL_MOVIL, opcionesDeContexto, condicionesDeRed, usaMipmaps, bytesDeTextura, bytesDeAtributo, estimarVram,
} from '../../tools/rendimiento/movil-lib.mjs'

describe('el perfil de teléfono de la medición (#422, D1)', () => {
  it('es el teléfono del issue con el frenado «mobileSlow4G» de Lighthouse', () => {
    // Arrange / Act / Assert: 390 × 844 a 3× (#422 D1); red y CPU, las de Lighthouse por DevTools
    expect(PERFIL_MOVIL.ventana).toEqual([390, 844])
    expect(PERFIL_MOVIL.dpr).toBe(3)
    expect(PERFIL_MOVIL.cpu).toBe(4)
    expect(PERFIL_MOVIL.red).toEqual({ latenciaMs: 150 * 3.75, bajadaKbps: 1.6 * 1024 * 0.9, subidaKbps: 750 * 0.9 })
    expect(Object.isFrozen(PERFIL_MOVIL)).toBe(true)
    expect(Object.isFrozen(PERFIL_MOVIL.red)).toBe(true)
  })

  it('el lado corto de la ventana hace liviano al sitio (src/calidad.js: < 600)', () => {
    expect(Math.min(...PERFIL_MOVIL.ventana)).toBeLessThan(600)
  })

  it('opcionesDeContexto da un teléfono táctil con --movil y la ventana de escritorio sin él', () => {
    // Arrange / Act
    const movil = opcionesDeContexto(true)
    const escritorio = opcionesDeContexto(false)

    // Assert
    expect(movil).toEqual({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
    expect(escritorio).toEqual({ viewport: { width: 1280, height: 800 } })
  })

  it('condicionesDeRed pasa los kbps a bytes por segundo como Lighthouse (× 1024 / 8)', () => {
    // Arrange / Act
    const c = condicionesDeRed({ latenciaMs: 562.5, bajadaKbps: 1474.56, subidaKbps: 675 })

    // Assert
    expect(c).toEqual({ offline: false, latency: 562.5, downloadThroughput: 1474.56 * 128, uploadThroughput: 675 * 128 })
  })
})

describe('la VRAM estimada', () => {
  // three.js (WebGLTextures.getMipLevels) reserva la cadena entera si `generateMipmaps`, sea cual sea el filtro
  // (CodeRabbit, #553); una textura de framebuffer, en cambio, la reserva por su filtro
  it('usaMipmaps: si los genera, con cualquier filtro', () => {
    expect(usaMipmaps({ generaMipmaps: true, filtroMin: LinearMipmapLinearFilter })).toBe(true)
    expect(usaMipmaps({ generaMipmaps: true, filtroMin: LinearFilter })).toBe(true)
    expect(usaMipmaps({ generaMipmaps: false, filtroMin: LinearMipmapLinearFilter })).toBe(false)
  })

  it('usaMipmaps: una textura de framebuffer que no los genera, solo si su filtro los usa', () => {
    expect(usaMipmaps({ generaMipmaps: false, filtroMin: NearestMipmapNearestFilter, deFramebuffer: true })).toBe(true)
    expect(usaMipmaps({ generaMipmaps: false, filtroMin: LinearFilter, deFramebuffer: true })).toBe(false)
  })

  it('bytesDeTextura: ancho × alto × bytes por texel según formato y tipo', () => {
    // Arrange / Act / Assert
    expect(bytesDeTextura({ ancho: 2048, alto: 1630, formato: RGBAFormat, tipo: UnsignedByteType })).toEqual({ bytes: 2048 * 1630 * 4, supuesta: false })
    expect(bytesDeTextura({ ancho: 100, alto: 10, formato: RedFormat, tipo: HalfFloatType })).toEqual({ bytes: 2000, supuesta: false })
    expect(bytesDeTextura({ ancho: 100, alto: 10, formato: RGFormat, tipo: FloatType })).toEqual({ bytes: 8000, supuesta: false })
    expect(bytesDeTextura({ ancho: 64, alto: 64, formato: DepthFormat, tipo: UnsignedIntType })).toEqual({ bytes: 64 * 64 * 4, supuesta: false })
  })

  it('bytesDeTextura cuenta RGB de 8 bits como 4 bytes y lo marca supuesto (lo que reserve el driver no se ve)', () => {
    expect(bytesDeTextura({ ancho: 10, alto: 10, formato: RGBFormat, tipo: UnsignedByteType })).toEqual({ bytes: 400, supuesta: true })
  })

  it('bytesDeTextura con un formato o tipo que no conoce supone 4 bytes por texel y lo dice', () => {
    expect(bytesDeTextura({ ancho: 10, alto: 10, formato: 9999, tipo: UnsignedByteType })).toEqual({ bytes: 400, supuesta: true })
    expect(bytesDeTextura({ ancho: 10, alto: 10, formato: RGBAFormat, tipo: 9999 })).toEqual({ bytes: 400, supuesta: true })
  })

  it('bytesDeTextura suma cada nivel de la cadena de mipmaps, hasta 1 × 1', () => {
    // Arrange: 4 × 2 → 4×2 + 2×1 + 1×1 = 11 texeles
    const t = { ancho: 4, alto: 2, formato: RGBAFormat, tipo: UnsignedByteType, mipmaps: true }

    // Act / Assert
    expect(bytesDeTextura(t).bytes).toBe(11 * 4)
  })

  it('bytesDeTextura multiplica por las capas (arreglos y texturas 3D)', () => {
    expect(bytesDeTextura({ ancho: 4, alto: 4, profundidad: 3, formato: RGBAFormat, tipo: UnsignedByteType }).bytes).toBe(4 * 4 * 3 * 4)
  })

  it('bytesDeTextura de una textura sin tamaño todavía (imagen sin llegar) es 0', () => {
    expect(bytesDeTextura({ ancho: 0, alto: 0, formato: RGBAFormat, tipo: UnsignedByteType })).toEqual({ bytes: 0, supuesta: false })
  })

  it('bytesDeAtributo usa el tamaño del arreglo; si se soltó al subirlo, supone 4 bytes por elemento', () => {
    expect(bytesDeAtributo({ cuenta: 10, porElemento: 3, bytesPorValor: 2 })).toEqual({ bytes: 60, supuesta: false })
    expect(bytesDeAtributo({ cuenta: 10, porElemento: 3, bytesPorValor: null })).toEqual({ bytes: 120, supuesta: true })
  })

  it('estimarVram suma texturas y geometría en MB y cuenta lo supuesto', () => {
    // Arrange
    const texturas = [
      { ancho: 1024, alto: 1024, formato: RGBAFormat, tipo: UnsignedByteType },
      { ancho: 1024, alto: 512, formato: RGBFormat, tipo: UnsignedByteType },
    ]
    const atributos = [{ cuenta: 262144, porElemento: 4, bytesPorValor: 4 }, { cuenta: 262144, porElemento: 1, bytesPorValor: null }]

    // Act
    const v = estimarVram({ texturas, atributos })

    // Assert: 4 MB + 2 MB de texturas, 4 MB + 1 MB de geometría
    expect(v).toEqual({ texturasMB: 6, geometriaMB: 5, totalMB: 11, texturas: 2, texturasSupuestas: 1, atributos: 2, atributosSupuestos: 1 })
  })
})

describe('ventanaDe', () => {
  it('da la ventana que se emula, como copia', async () => {
    const { ventanaDe } = await import('../../tools/rendimiento/movil-lib.mjs')
    expect(ventanaDe(true)).toEqual([390, 844])
    expect(ventanaDe(false)).toEqual([1280, 800])
    ventanaDe(true).push(1)
    expect(ventanaDe(true)).toEqual([390, 844])
  })
})
