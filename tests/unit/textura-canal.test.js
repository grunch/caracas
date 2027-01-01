import { describe, test, expect } from 'vitest'
import { Texture, RedFormat, RGBAFormat, Scene, PerspectiveCamera, UnsignedByteType, UnsignedShortType } from 'three'
import { deUnCanal } from '../../src/textura-canal.js'
import { crearAcabado, TIPO_DE_PROFUNDIDAD_DE_SOMBRA } from '../../src/acabado.js'
import { crearMaterialCiudad } from '../../src/material.js'

describe('deUnCanal: una máscara que el shader lee solo en rojo (#614, fase 2.4)', () => {
  test('la textura se sube con un solo canal: la cuarta parte de la memoria', () => {
    // Arrange
    const t = new Texture()
    expect(t.format).toBe(RGBAFormat)

    // Act
    const misma = deUnCanal(t)

    // Assert
    expect(misma).toBe(t)
    expect(t.format).toBe(RedFormat)
  })

  test('no toca nada más: filtros, mipmaps y espacio de color quedan como venían', () => {
    const t = new Texture()
    const antes = { min: t.minFilter, mag: t.magFilter, mip: t.generateMipmaps, color: t.colorSpace }
    deUnCanal(t)
    expect({ min: t.minFilter, mag: t.magFilter, mip: t.generateMipmaps, color: t.colorSpace }).toEqual(antes)
  })
})

describe('el mapa de sombras', () => {
  function prepararMapa() {
    // Arrange
    const { U } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [500, 500] }, metro: 0.5, mapa: null })
    const camera = new PerspectiveCamera()
    const renderer = {
      setRenderTarget() {}, clear() {}, render() {}, getSize: (v) => v.set(100, 100), getPixelRatio: () => 1, setClearColor() {}, getClearColor: (c) => c, getClearAlpha: () => 1,
      capabilities: { isWebGL2: true }, info: { render: {} }, shadowMap: {},
    }

    // Act
    const acabado = crearAcabado({ renderer, scene: new Scene(), camera, U, limite: { x0: -1, z0: -1, x1: 1, z1: 1 }, ajustes: { sombras: 512, contorno: false, grano: false }, vista: () => ({ dist: 100, y: 0 }) })

    return { mapa: acabado.mapaDeSombras, U }
  }

  test('el color auxiliar ocupa un byte por texel y el shader sigue leyendo la profundidad', () => {
    const { mapa, U } = prepararMapa()
    expect(mapa.texture.format).toBe(RedFormat)
    expect(mapa.texture.type).toBe(UnsignedByteType)
    expect(mapa.texture.generateMipmaps).toBe(false)
    expect(U.tSombra.value).toBe(mapa.depthTexture)
  })

  test('guarda la profundidad en 16 bits: la mitad de la memoria que con 32', () => {
    const { mapa } = prepararMapa()
    expect(TIPO_DE_PROFUNDIDAD_DE_SOMBRA).toBe(UnsignedShortType)
    expect(mapa.depthTexture.type).toBe(UnsignedShortType)
  })
})
