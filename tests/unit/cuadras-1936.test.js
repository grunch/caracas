import { describe, test, expect } from 'vitest'
import { cuadrasDeEpoca, sustituidasPorCuadras, FRACCION_DENTRO } from '../../tools/cuadras-1936-lib.mjs'
import { integrarManzanasEpoca } from '../../tools/manzanas-1843-lib.mjs'
import REFERENCIA from '../../tools/geo/referencias/1936-cuadras.json' with { type: 'json' }

const cuadrado = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
const CUADRA = { id: 'prueba', epoca: 5, zona: cuadrado(0, 0, 100, 100), unidades: [] }

describe('las cuadras que el plano de 1936 parte en unidades (#639)', () => {
  test('solo cuentan en su época: después la heredan', () => {
    // Arrange
    const cuadras = [CUADRA, { ...CUADRA, id: 'otra', epoca: 6 }]

    // Act
    const [en1911, en1936, en1946] = [4, 5, 6].map((e) => cuadrasDeEpoca(cuadras, e).map((c) => c.id))

    // Assert
    expect([en1911, en1936, en1946]).toEqual([[], ['prueba'], ['otra']])
  })

  test('quita la heredada que tiene al menos la mitad dentro de la zona y deja las demás', () => {
    // Arrange
    const adentro = { id: 'adentro', poligono: cuadrado(10, 10, 90, 90) }
    const mitad = { id: 'mitad', poligono: cuadrado(50, 10, 150, 30) } // justo la mitad
    const vecina = { id: 'vecina', poligono: cuadrado(60, 10, 160, 30) } // el 40 %: la del calce de al lado
    const lejos = { id: 'lejos', poligono: cuadrado(200, 200, 300, 300) }

    // Act
    const { quedan, sustituidas } = sustituidasPorCuadras([adentro, mitad, vecina, lejos], [CUADRA])

    // Assert
    expect(FRACCION_DENTRO).toBe(0.5)
    expect(quedan.map((m) => m.id)).toEqual(['vecina', 'lejos'])
    expect(sustituidas.map((m) => [m.id, m.cuadra])).toEqual([['adentro', 'prueba'], ['mitad', 'prueba']])
  })

  test('mide el límite retirado, no el cuadro, y lleva la geometría para matar sus casas y sus árboles', () => {
    // Arrange: el cuadro cae casi todo fuera, pero lo que queda en pie (el límite) está dentro
    const m = { id: 'corrida', poligono: cuadrado(-200, 0, 100, 100), limite: cuadrado(20, 20, 80, 80), huecos: [], areaM2: 900, arboles: [{ x: 50, y: 50 }] }

    // Act
    const { sustituidas: [s] } = sustituidasPorCuadras([m], [CUADRA])

    // Assert
    expect(s).toEqual({ id: 'corrida', cuadra: 'prueba', poligono: m.poligono, limite: m.limite, huecos: [], areaM2: 900 })
  })

  test('sin cuadras en la época no toca nada', () => {
    // Arrange
    const manzanas = [{ id: 'a', poligono: cuadrado(10, 10, 90, 90) }]

    // Act
    const r = sustituidasPorCuadras(manzanas, [])

    // Assert
    expect(r.quedan).toBe(manzanas)
    expect(r.sustituidas).toEqual([])
  })

  test('una zona que no es convexa se rechaza: el recorte que mide la fracción es el de un polígono convexo', () => {
    const concava = { ...CUADRA, zona: [[0, 0], [100, 0], [50, 50], [100, 100], [0, 100]] }
    expect(() => sustituidasPorCuadras([], [concava])).toThrow(/convexa/)
  })

  describe('la referencia de 1936', () => {
    test('cada cuadra trae su época, su zona convexa, sus unidades con lectura y su evidencia', () => {
      for (const c of REFERENCIA.cuadras) {
        // 1936, o antes si el plano de esa época dibuja la cuadra igual (San Jacinto en 1911, #639)
        expect([4, 5]).toContain(c.epoca)
        expect(c.evidencia).toMatch(/plano DCN de 1936/)
        expect(() => sustituidasPorCuadras([], [c])).not.toThrow()
        expect(c.unidades.length).toBeGreaterThan(0)
        for (const u of c.unidades) {
          expect(u.id).toMatch(/^[a-z0-9-]+$/)
          expect(u.lectura).toBeTruthy()
          expect(u.poligono.length).toBeGreaterThanOrEqual(4)
        }
      }
    })

    test('San Jacinto: la zona es la cara de los ejes de 1936 y se lleva la manzana heredada de 1772 y la tira del frente del mercado', () => {
      // Arrange: las dos heredadas de retiro-1911 en los datos de main de 2026-12-06 (sus límites, redondeados)
      const [cuadra] = REFERENCIA.cuadras.filter((c) => c.id === 'san-jacinto')
      const heredada = { id: 'V1772-37528-0-0', poligono: [[9274, 7271], [9322, 7057], [9532, 7104], [9485, 7317]] }
      const tira = { id: 'V1772-39407-0-0', poligono: [[9544, 7091], [9433, 7067], [9435, 7055], [9547, 7079]] }
      const vecinaOeste = { id: 'V1772-37336-0-0', poligono: [[9270, 7034], [9229, 7258], [9019, 7218], [9061, 6995]] }
      const vecinaNorte = { id: 'U1772-0210', poligono: [[9311, 7005], [9354, 6815], [9599, 6857], [9553, 7060]] }

      // Act
      const { quedan, sustituidas } = sustituidasPorCuadras([heredada, tira, vecinaOeste, vecinaNorte], [cuadra])

      // Assert
      expect(sustituidas.map((m) => m.id)).toEqual(['V1772-37528-0-0', 'V1772-39407-0-0'])
      expect(quedan.map((m) => m.id)).toEqual(['V1772-37336-0-0', 'U1772-0210'])
    })
  })
})

describe('las casas de una heredada sustituida por la cuadra del plano (#639)', () => {
  const cuadro = (x, y, l) => [[x, y], [x + l, y], [x + l, y + l], [x, y + l]]
  // dos casas generadas en 1889 que 1936 hereda: una dentro de la manzana sustituida y otra lejos
  const datos = () => ({
    vertices: [...cuadro(10, 10, 20).flat(), ...cuadro(300, 0, 20).flat()],
    techos: [[0, 4, 1, 0, 1], [4, 4, 1, 0, 2]], vida: [[3, 5], [3, 5]],
    historia: [1, 2].map(() => Array(6).fill(16)), paletas: [5, 5], vuelos: [0, 0], marcos: [], alas: [],
  })

  test('mueren en la época de la cuadra y se cuentan aparte de las que retira un hito', () => {
    // Arrange
    const d = datos()
    const antes = structuredClone(d)
    const sustituida = { id: 'vieja', cuadra: 'prueba', poligono: cuadro(0, 0, 100), huecos: [] }

    // Act
    const { ciudad, informe } = integrarManzanasEpoca(d, [], 5, { cuadras: [sustituida] })

    // Assert
    expect(d).toEqual(antes)
    expect(ciudad.vida).toEqual([[3, 5], [3, 6]])
    expect([informe.casasRetiradasPorCuadra, informe.casasRetiradasPorHito, informe.casasHeredadas]).toEqual([1, 0, 1])
  })
})
