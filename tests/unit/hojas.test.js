import { describe, test, expect } from 'vitest'
import { dibujarHojas, nivelesDeHojas, cobertura, LADO_HOJAS, VARIEDADES } from '../../src/graficos/hojas.js'

describe('la lámina de hojas', () => {
  const base = dibujarHojas()

  test('dos variedades de ramillete, siempre iguales, con hojas y con huecos', () => {
    expect([base.ancho, base.alto]).toEqual([LADO_HOJAS * VARIEDADES, LADO_HOJAS])
    expect(dibujarHojas().datos).toEqual(base.datos)
    for (let v = 0; v < VARIEDADES; v++) {
      const llena = cobertura(base, v)
      expect(llena).toBeGreaterThan(0.25)
      expect(llena).toBeLessThan(0.7)
    }
  })

  test('el borde de cada celda queda vacío: ninguna hoja se corta ni pasa a la celda vecina', () => {
    const { datos, ancho, alto } = base
    for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
      const u = x % LADO_HOJAS
      if (y === 0 || y === alto - 1 || u === 0 || u === LADO_HOJAS - 1) expect(datos[(y * ancho + x) * 4 + 3]).toBeLessThan(128)
    }
  })

  test('al alejarse conserva la densidad: cada nivel cubre lo mismo que el primero', () => {
    const niveles = nivelesDeHojas(base)
    expect(niveles.at(-1)).toMatchObject({ width: VARIEDADES, height: 1 })
    for (const { width, height, data } of niveles.filter((n) => n.height >= 8)) {
      for (let v = 0; v < VARIEDADES; v++)
        expect(Math.abs(cobertura({ ancho: width, alto: height, datos: data }, v) - cobertura(base, v))).toBeLessThan(0.07)
    }
  })
})
