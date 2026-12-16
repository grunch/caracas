import { describe, test, expect } from 'vitest'
import { PerspectiveCamera, Scene } from 'three'
import { crearAcabado } from '../../src/acabado.js'
import { alcanceDeSombras } from '../../src/luz.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { VERTICE_ACABADO, FRAGMENTO_ACABADO } from '../../src/shader/acabado.js'

const ANCHO = 900, ALTO = 600, PIXELES = 2

/** Un renderer de mentira: un lienzo de 900 × 600 píxeles a 2 píxeles por punto; anota a qué destino se dibuja. */
function rendererDePrueba() {
  const pasadas = []
  let destino = null
  return {
    pasadas,
    setRenderTarget(t) { destino = t },
    clear() {},
    getPixelRatio: () => PIXELES,
    getDrawingBufferSize: (v) => v.set(ANCHO, ALTO),
    render() { pasadas.push(destino) },
  }
}

function armar({ contorno = true, grano = true, distanciaDeFoco } = {}) {
  const { U } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza: [500, 500] }, metro: 0.5, mapa: null })
  const camera = new PerspectiveCamera(35, ANCHO / ALTO, 1, 20000)
  const renderer = rendererDePrueba()
  const acabado = crearAcabado({
    renderer, scene: new Scene(), camera, U, limite: { x0: -5000, z0: -5000, x1: 5000, z1: 5000 },
    ajustes: { sombras: 0, contorno, grano, paresContacto: 4 }, vista: () => ({ dist: 1000, y: 0 }), distanciaDeFoco,
  })
  return { acabado, U, camera, renderer }
}

const radPorPixel = (camera, alto) => (2 * Math.tan((camera.fov * Math.PI) / 360)) / alto

describe('la resolución adaptable no recrea las texturas del cuadro (#614, fase 4.1)', () => {
  test('a escala 1 el cuadro ocupa el destino entero, como siempre', () => {
    // Arrange
    const { acabado, U, camera } = armar()

    // Act
    acabado.dibujar()

    // Assert
    const { destino, material: { uniforms: u } } = acabado.lienzo
    expect([destino.width, destino.height]).toEqual([ANCHO, ALTO])
    expect(destino.viewport.toArray()).toEqual([0, 0, ANCHO, ALTO])
    expect(u.uEscala.value.toArray()).toEqual([1, 1])
    expect(u.uTexel.value.toArray()).toEqual([1 / ANCHO, 1 / ALTO])
    expect(u.uCamara.value.z).toBeCloseTo(radPorPixel(camera, ALTO), 12)
    expect(u.uCamara.value.w).toBe(PIXELES)
    expect(U.uVista.value.z).toBe(PIXELES)
    expect(acabado.estado.escala).toBe(1)
  })

  test('a media escala el destino no cambia de tamaño: se dibuja en una esquina y la pasada final lee solo esa parte', () => {
    // Arrange
    const { acabado, U, camera } = armar()
    acabado.dibujar()
    const { destino } = acabado.lienzo
    let recreaciones = 0
    const setSize = destino.setSize.bind(destino)
    destino.setSize = (...a) => { recreaciones++; setSize(...a) }

    // Act
    const aplicada = acabado.escalar(0.5)
    acabado.dibujar()

    // Assert
    const u = acabado.lienzo.material.uniforms
    expect(aplicada).toBe(true)
    expect(recreaciones).toBe(0)
    expect([destino.width, destino.height]).toEqual([ANCHO, ALTO])
    expect(destino.viewport.toArray()).toEqual([0, 0, ANCHO / 2, ALTO / 2])
    expect(destino.scissor.toArray()).toEqual([0, 0, ANCHO / 2, ALTO / 2])
    expect(destino.scissorTest).toBe(true)
    expect(u.uEscala.value.toArray()).toEqual([0.5, 0.5])
    // un texel sigue siendo un píxel del destino, y el borde de lo dibujado queda medio texel adentro
    expect(u.uTexel.value.toArray()).toEqual([1 / ANCHO, 1 / ALTO])
    expect(u.uBorde.value.x).toBeCloseTo(0.5 - 0.5 / ANCHO, 12)
    expect(u.uBorde.value.y).toBeCloseTo(0.5 - 0.5 / ALTO, 12)
    // lo que depende de los píxeles (el ancho de la línea, el suavizado de las sombras) usa los que de verdad se dibujan
    expect(u.uCamara.value.z).toBeCloseTo(radPorPixel(camera, ALTO / 2), 12)
    expect(u.uCamara.value.w).toBe(PIXELES / 2)
    expect(U.uVista.value.y).toBeCloseTo(radPorPixel(camera, ALTO / 2), 12)
    expect(U.uVista.value.z).toBe(PIXELES / 2)
    // el grano del papel va en la pantalla, que no cambió: sigue con los píxeles del lienzo
    expect(u.uAjustes.value.z).toBe(PIXELES)
    expect(u.uAjustes.value.w).toBe(1000) // metros al punto de mira, independientes de la resolución
    expect(acabado.lienzo.material.defines.PARES_CONTACTO).toBe(4)
    expect(acabado.estado.escala).toBe(0.5)
  })

  test('al volver a escala 1 tampoco se recrea nada', () => {
    const { acabado } = armar()
    acabado.dibujar()
    const { destino } = acabado.lienzo
    let recreaciones = 0
    destino.setSize = () => { recreaciones++ }
    for (const s of [0.75, 0.5, 1, 0.625, 1]) { acabado.escalar(s); acabado.dibujar() }
    expect(recreaciones).toBe(0)
    expect(destino.viewport.toArray()).toEqual([0, 0, ANCHO, ALTO])
  })

  test('la parte dibujada mide un número entero de píxeles, al menos uno', () => {
    const { acabado } = armar()
    acabado.escalar(0.3333)
    acabado.dibujar()
    const { destino, material: { uniforms: u } } = acabado.lienzo
    expect(destino.viewport.z).toBe(Math.round(ANCHO * 0.3333))
    expect(destino.viewport.w).toBe(Math.round(ALTO * 0.3333))
    expect(u.uEscala.value.x).toBe(destino.viewport.z / ANCHO)
    acabado.escalar(0)
    acabado.dibujar()
    expect(destino.viewport.z).toBeGreaterThanOrEqual(1)
  })

  test('sin la pasada de acabado no hay destino que reusar: escalar dice que no, y quien llama cambia los píxeles del lienzo', () => {
    const { acabado } = armar({ contorno: false, grano: false })
    expect(acabado.lienzo).toBeNull()
    expect(acabado.escalar(0.5)).toBe(false)
    expect(acabado.estado.escala).toBe(1)
  })

  test('la pasada final lee la parte dibujada y no se sale de su borde', () => {
    expect(VERTICE_ACABADO).toContain('uniform vec2 uEscala;')
    expect(VERTICE_ACABADO).toContain('vUv = (position.xy * 0.5 + 0.5) * uEscala;')
    expect(FRAGMENTO_ACABADO).toContain('uniform vec2 uBorde;')
    expect(FRAGMENTO_ACABADO).toContain('float cruda(vec2 uv) { return texture2D(tProf, min(uv, uBorde)).r; }')
    expect(FRAGMENTO_ACABADO).toContain('vec4 escena = texture2D(tColor, min(vUv, uBorde));')
    // ningún vecino se lee sin pasar por el borde
    expect(FRAGMENTO_ACABADO).not.toMatch(/texture2D\(tColor, vUv [+-]/)
    // el id del techo (el alfa) no se interpola: el del píxel y los de sus vecinos se leen en el centro de su texel
    expect(FRAGMENTO_ACABADO).toContain('min((floor(uv / uTexel) + 0.5) * uTexel, uBorde)).a;')
    expect(FRAGMENTO_ACABADO).toContain('contorno(d, z, idEn(vUv))')
    expect(FRAGMENTO_ACABADO).not.toContain('escena.a')
    // el grano, en píxeles de CSS de la pantalla
    expect(FRAGMENTO_ACABADO).toContain('vec2 p = gl_FragCoord.xy / max(uAjustes.z, 1.0);')
  })
})

describe('la bruma mide desde lo que mira el modo activo, no desde el mapa en pausa (#796)', () => {
  test('a pie, en coche o en avión la bruma usa la distancia del recorrido y las sombras siguen con la del mapa', () => {
    // Arrange: el mapa quedó a 1000 m; el caminante mira desde el suelo (0 m)
    let distancia = 0
    const { acabado, U } = armar({ distanciaDeFoco: () => distancia })

    // Act
    acabado.dibujar()
    const aPie = acabado.lienzo.material.uniforms.uAjustes.value.w
    distancia = 350 // en avión, su altura
    acabado.dibujar()
    const enAvion = acabado.lienzo.material.uniforms.uAjustes.value.w

    // Assert
    expect(aPie).toBe(0)
    expect(enAvion).toBe(350)
    expect(U.uVista.value.x).toBe(alcanceDeSombras(1000))
  })

  test('sin distanciaDeFoco, la bruma usa la distancia del mapa', () => {
    const { acabado } = armar()
    acabado.dibujar()
    expect(acabado.lienzo.material.uniforms.uAjustes.value.w).toBe(1000)
  })
})
