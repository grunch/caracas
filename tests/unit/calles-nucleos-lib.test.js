import { describe, it, expect } from 'vitest'
import { DECIMALES, datosDeNucleos, fuenteRelativa, piezasPublicables, tramosDe1936, verticesDe } from '../../tools/calles-nucleos-lib.mjs'

/**
 * El filtro de los tramos es la parte frágil de todo esto, así que va con casos literales: los que tiene que
 * tomar y los que tiene que dejar fuera. `en1936` lo pone tools/geo/calles_nuevas.py por cada tramo de la red de
 * hoy que el plano de 1936 dibuja; de los 8.583 tramos, 2.447 lo tienen (medido el 1-12-2026).
 */
describe('los tramos que forman la calzada de 1936', () => {
  const linea = [[0, 0], [10, 0]]

  it('toma los que el plano de 1936 dibuja y tienen al menos dos puntos', () => {
    const tramos = [
      { tramo: 'a', en1936: true, linea },
      { tramo: 'b', en1936: false, linea },                 // una calle posterior a 1936: fuera
      { tramo: 'c', en1936: true, linea: [[5, 5]] },         // un solo punto: no es una polilínea
      { tramo: 'd', en1936: true, linea: [] },
      { tramo: 'e', en1936: true },                          // sin línea
      { tramo: 'f', en1936: undefined, linea },              // sin declarar: fuera, como el generador
    ]
    expect(tramosDe1936(tramos).map((t) => t.tramo)).toEqual(['a'])
  })

  it('no toca la lista que recibe', () => {
    const tramos = Object.freeze([Object.freeze({ tramo: 'a', en1936: true, linea })])
    expect(tramosDe1936(tramos)).toHaveLength(1)
    expect(tramos).toHaveLength(1)
  })
})

describe('las piezas publicables', () => {
  const pieza = {
    poligono: [[1.23456, 2.98765], [3, 4], [5, 6]],
    huecos: [[[1.111111, 2.222222], [3, 4], [5, 6]]],
  }

  it('redondea los vértices del anillo y de los huecos, sin moverlos más de medio centímetro', () => {
    const [salida] = piezasPublicables([pieza])
    expect(salida.poligono[0]).toEqual([1.23, 2.99])
    expect(salida.huecos[0][0]).toEqual([1.11, 2.22])
    // un píxel del plano es 0,5 m: DECIMALES decimales de píxel son 5 mm
    expect(DECIMALES).toBe(2)
    expect(Math.abs(salida.poligono[0][1] - pieza.poligono[0][1]) * 0.5).toBeLessThan(0.005)
  })

  it('una pieza sin huecos sale con la lista vacía, no con undefined', () => {
    expect(piezasPublicables([{ poligono: [[0, 0], [1, 0], [1, 1]] }])).toEqual([{ poligono: [[0, 0], [1, 0], [1, 1]], huecos: [] }])
  })

  it('no toca lo que recibe', () => {
    const congelada = { poligono: Object.freeze([Object.freeze([1.239, 0])]), huecos: Object.freeze([]) }
    expect(piezasPublicables([congelada])[0].poligono).toEqual([[1.24, 0]])
    expect(congelada.poligono[0]).toEqual([1.239, 0])
  })

  it('cuenta los vértices de los anillos y de los huecos', () => {
    expect(verticesDe(piezasPublicables([pieza]))).toBe(6)
    expect(verticesDe([])).toBe(0)
  })
})

describe('el archivo que se publica', () => {
  const piezas = piezasPublicables([{ poligono: [[0, 0], [1, 0], [1, 1]] }])
  const datos = datosDeNucleos({ piezas, tramos: 2447, nucleoM: 4, metro: 0.5, fuente: 'fuentes/derivados/1936/tramos.json', tramosSha256: 'abc123' })

  it('lleva su procedencia, para que un release viejo se reconozca en vez de pasar por bueno', () => {
    expect(datos.año).toBe(1936)
    expect(datos.nucleo_m).toBe(4)
    expect(datos.m_por_px).toBe(0.5)
    expect(datos.tramos).toBe(2447)
    expect(datos.fuente).toBe('fuentes/derivados/1936/tramos.json')
    expect(datos.tramos_sha256).toBe('abc123')
  })

  it('cuenta las piezas y los vértices, y dice de dónde salen', () => {
    expect([datos.piezas_total, datos.vertices]).toEqual([1, 3])
    expect(datos.nota).toMatch(/en1936/)
    expect(datos.nota).toMatch(/2\.447|2447/)
    expect(datos.piezas).toEqual(piezas)
  })
})

describe('la ruta de la fuente que se publica', () => {
  it('es relativa a la raíz: el archivo se publica y no lleva la ruta de la máquina', () => {
    expect(fuenteRelativa('/casa/alguien/dev/caracas/fuentes/derivados/1936/tramos.json', '/casa/alguien/dev/caracas'))
      .toBe('fuentes/derivados/1936/tramos.json')
    // una barra final en la raíz no cambia nada
    expect(fuenteRelativa('/r/fuentes/x.json', '/r/')).toBe('fuentes/x.json')
  })

  it('una ruta de otro checkout se recorta en fuentes/, para no publicar un nombre de usuario', () => {
    expect(fuenteRelativa('/casa/otro/otro-clon/fuentes/derivados/1936/tramos.json', '/casa/alguien/dev/caracas'))
      .toBe('fuentes/derivados/1936/tramos.json')
  })

  it('una ruta que ya es relativa se deja como está', () => {
    expect(fuenteRelativa('fuentes/derivados/1936/tramos.json', '/casa/alguien/dev/caracas'))
      .toBe('fuentes/derivados/1936/tramos.json')
  })
})
