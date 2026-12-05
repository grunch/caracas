import { describe, test, expect } from 'vitest'
import { trenTocado, distanciaASegmento, RADIO_TOQUE_PX, MEDIO_ALTO_M } from '../../src/trenes/tocar.js'

// Qué tren se tocó (#554, T82.TREN.5): en pantalla, el vehículo más cercano al toque, como un segmento de su largo,
// con un mínimo de radio para que un tren lejano (unos píxeles) también se pueda tocar.

// una cámara de juguete: mira desde arriba, 1 m = 1 px, y lo que tiene z < -1000 queda detrás
const proyectar = (x, y, z) => ({ x, y: z, delante: z > -1000 })
const vehiculo = (x, z, extra = {}) => ({ x, y: 0, z, rumbo: 0, largoM: 10, dibujado: true, ...extra })
const tren = (ruta, vehiculos, extra = {}) => ({ ruta, linea: ruta.split('-')[0], enVista: true, vehiculos, ...extra })

describe('distanciaASegmento', () => {
  test('dentro del segmento, la perpendicular; fuera, la punta más cercana; un punto, la distancia al punto', () => {
    expect(distanciaASegmento({ x: 5, y: 3 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(3)
    expect(distanciaASegmento({ x: 13, y: 4 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(5)
    expect(distanciaASegmento({ x: 3, y: 4 }, { x: 0, y: 0 }, { x: 0, y: 0 })).toBe(5)
  })
})

describe('trenTocado', () => {
  test('toca el tren cuyo vehículo pasa más cerca del toque, a lo largo de su largo', () => {
    // Arrange: un tren a lo largo de x (de 0 a 30) y otro más abajo
    const trenes = [tren('a-1', [vehiculo(5, 0), vehiculo(16, 0), vehiculo(27, 0)]), tren('b-1', [vehiculo(5, 40)])]
    // Act + Assert: el extremo del primer coche (x = 9) también cuenta, no solo su centro
    expect(trenTocado(trenes, { x: 9, y: 2 }, proyectar)).toMatchObject({ ruta: 'a-1', linea: 'a', vehiculo: 0 })
    expect(trenTocado(trenes, { x: 30, y: -3 }, proyectar)).toMatchObject({ ruta: 'a-1', vehiculo: 2 })
    expect(trenTocado(trenes, { x: 6, y: 36 }, proyectar)).toMatchObject({ ruta: 'b-1' })
  })

  test('el rumbo orienta el segmento: un coche a lo largo de z se toca arriba y abajo de su centro', () => {
    const trenes = [tren('a-1', [vehiculo(0, 0, { rumbo: Math.PI / 2 })])]
    expect(trenTocado(trenes, { x: 0, y: 4.9 }, proyectar, 0.5)).toMatchObject({ ruta: 'a-1' })
    expect(trenTocado(trenes, { x: 4.9, y: 0 }, proyectar, 0.5)).toBe(null)
  })

  test('lejos de todo no toca nada; el radio mínimo es el de la constante', () => {
    const trenes = [tren('a-1', [vehiculo(0, 0)])]
    expect(trenTocado(trenes, { x: 0, y: RADIO_TOQUE_PX + 0.5 }, proyectar)).toBe(null)
    expect(trenTocado(trenes, { x: 0, y: RADIO_TOQUE_PX - 0.5 }, proyectar)).toMatchObject({ ruta: 'a-1' })
  })

  test('no toca lo que no se ve: fuera de vista, sin dibujar (túnel, borde, la ola sin pasar) o detrás de la cámara', () => {
    const toque = { x: 0, y: 0 }
    expect(trenTocado([tren('a-1', [vehiculo(0, 0)], { enVista: false })], toque, proyectar)).toBe(null)
    expect(trenTocado([tren('a-1', [vehiculo(0, 0, { dibujado: false })])], toque, proyectar)).toBe(null)
    expect(trenTocado([tren('a-1', [vehiculo(0, -2000)])], { x: 0, y: -2000 }, proyectar)).toBe(null)
  })

  test('el segmento va a media altura de la caja, no sobre los rieles: en una vista oblicua el toque cae en el coche', () => {
    // una cámara de costado: la altura sube en pantalla (y = −altura·10), así que el riel y la caja quedan lejos
    const deCostado = (x, y) => ({ x, y: -y * 10, delante: true })
    const trenes = [tren('a-1', [vehiculo(0, 0)])]
    expect(trenTocado(trenes, { x: 0, y: -MEDIO_ALTO_M * 10 }, deCostado)).toMatchObject({ ruta: 'a-1' })
    // sobre los rieles (y = 0) el toque queda a 18 px de la caja: fuera del radio
    expect(trenTocado(trenes, { x: 0, y: 0 }, deCostado)).toBe(null)
  })

  test('sin trenes, null', () => {
    expect(trenTocado([], { x: 0, y: 0 }, proyectar)).toBe(null)
  })
})
