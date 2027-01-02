import { describe, test, expect, vi } from 'vitest'
import { LinearMipmapLinearFilter } from 'three'
import { BORDE_HOJAS, dibujarHojas, nivelesDeHojas, cobertura, LADO_HOJAS, PIE_DEL_GAJO, texturaDeHojas, VARIEDADES } from '../../src/graficos/hojas.js'

describe('la lámina de hojas', () => {
  const base = dibujarHojas()
  /** Las columnas con hoja en una franja de la celda, entre las alturas `y0` e `y1` (−1…1). */
  function franja(v, y0, y1) {
    const { datos, ancho } = base, columnas = [], fila = (y) => Math.round(((y + 1) / 2) * LADO_HOJAS)
    for (let y = fila(y0); y < fila(y1); y++) for (let x = 0; x < LADO_HOJAS; x++) if (datos[(y * ancho + v * LADO_HOJAS + x) * 4 + 3] >= 128) columnas.push((2 * x) / LADO_HOJAS - 1)
    return columnas
  }

  test('dos variedades de gajo, siempre iguales, con hojas y con huecos', () => {
    expect([base.ancho, base.alto]).toEqual([LADO_HOJAS * VARIEDADES, LADO_HOJAS])
    expect(dibujarHojas().datos).toEqual(base.datos)
    for (let v = 0; v < VARIEDADES; v++) {
      const llena = cobertura(base, v)
      expect(llena).toBeGreaterThan(0.25)
      expect(llena).toBeLessThan(0.45) // más llena, de lejos la copa se empasta
    }
  })

  test('cada gajo entra por abajo con una sola ramita y se abre hacia la punta', () => {
    for (let v = 0; v < VARIEDADES; v++) {
      const pie = franja(v, PIE_DEL_GAJO, PIE_DEL_GAJO + 0.04), abierto = franja(v, -0.3, 0.3)
      expect(pie.some((x) => Math.abs(x) < 0.03)).toBe(true)
      expect(pie.length).toBeLessThan(0.1 * franja(v, -0.02, 0.02).length)
      expect(Math.min(...abierto)).toBeLessThan(-0.6)
      expect(Math.max(...abierto)).toBeGreaterThan(0.6)
      expect(franja(v, 0.6, 0.85).length).toBeGreaterThan(50)
    }
  })

  test('fuera de BORDE_HOJAS no hay hoja: recortar ahí la lámina no corta ninguna ni trae la de la celda vecina', () => {
    const { datos, ancho, alto } = base
    const afuera = (i) => Math.abs((2 * (i + 0.5)) / LADO_HOJAS - 1) > BORDE_HOJAS
    let mayor = 0
    for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) if (afuera(y) || afuera(x % LADO_HOJAS)) mayor = Math.max(mayor, datos[(y * ancho + x) * 4 + 3])
    expect(mayor).toBeLessThan(128) // 128 es el filo
    expect(BORDE_HOJAS).toBeLessThan(0.95)
  })

  test('al alejarse conserva la densidad: cada nivel cubre lo mismo que el primero', () => {
    const niveles = nivelesDeHojas(base)
    expect(niveles.at(-1)).toMatchObject({ width: VARIEDADES, height: 1 })
    for (const { width, height, data } of niveles) for (let v = 0; v < VARIEDADES; v++) {
      const cubre = cobertura({ ancho: width, alto: height, datos: data }, v), meta = cobertura(base, v)
      expect(cubre).toBeGreaterThanOrEqual(meta) // no pierde hojas ni en el último
      if (height >= 8) expect(cubre - meta).toBeLessThan(0.07)
    }
  })

  test('llega a la GPU con sus propios niveles y se arma cediendo el hilo', async () => {
    const ceder = vi.spyOn(globalThis, 'setTimeout')
    const lamina = await texturaDeHojas()
    expect(ceder.mock.calls.length).toBeGreaterThanOrEqual(3)
    ceder.mockRestore()
    expect(lamina.version).toBeGreaterThan(0) // needsUpdate: sin él three.js no la sube y no se ve ninguna hoja
    expect(lamina.image).toMatchObject({ width: LADO_HOJAS * VARIEDADES, height: LADO_HOJAS })
    expect(lamina.mipmaps.map((n) => n.height)).toEqual([256, 128, 64, 32, 16, 8, 4, 2, 1])
    expect(lamina.minFilter).toBe(LinearMipmapLinearFilter)
  })
})
