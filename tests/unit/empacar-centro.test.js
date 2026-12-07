import { describe, test, expect } from 'vitest'
import { centroDeCiudad, baldosasDistintas, TIPOS_DEL_PAK, REGISTROS_DEL_PAK } from '../../tools/empacar-centro-lib.mjs'
import { partesDeCiudad } from '../../tools/empacar-lib.mjs'
import { PASOS } from '../../tools/datos-pasos.mjs'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const plano = { ancho: 8000, alto: 8000, metro: 0.5, plaza: [4000, 4000] }
/** Una casa de 10 × 24 m con la esquina en (x, z) metros de la plaza, en píxeles del plano. */
const casa = (x, z) => [x, z, x + 10, z, x + 10, z + 24, x, z + 24].map((m) => m / plano.metro + 4000)
/** Las partes del pak (arreglos tipados) de una ciudad con una casa en cada esquina dada. */
function ciudad(esquinas) {
  const vertices = esquinas.flatMap(([x, z]) => casa(x, z))
  const partes = partesDeCiudad({ vertices, techos: esquinas.map((_, k) => [k * 4, 4, 1, 0, k + 1]), vida: esquinas.map(() => [1, 0]) })
  return Object.fromEntries(Object.entries(partes).map(([n, { datos }]) => [n, datos]))
}
const CERCA = [[20, 20], [31, 20], [-60, -80], [530, 20]] // dos pegadas junto a la plaza, otra del centro y una vecina en el margen
const LEJOS = [[2000, 100], [-1500, -900]]

describe('centroDeCiudad: el pak chico que llega primero (#614, fase 3.2)', () => {
  test('se queda con las casas de las cuatro baldosas de la plaza y las del margen, y deja las lejanas', () => {
    // Act
    const centro = centroDeCiudad(ciudad([...CERCA, ...LEJOS]), plano)

    // Assert
    expect(centro.techos.length / 4).toBe(4)
    expect(centro.vertices.length / 2).toBe(16)
    expect(centro.vida).toHaveLength(4)
  })

  test('los tipos y registros del pak cubren todas las partes que escribe el empaquetado', () => {
    expect(Object.keys(REGISTROS_DEL_PAK).sort()).toEqual(Object.keys(TIPOS_DEL_PAK).sort())
    expect(REGISTROS_DEL_PAK).toMatchObject({ vertices: 8, techos: 16, vida: 4 })
  })
})

describe('baldosasDistintas: la garantía de que el centro sale igual que con la ciudad entera', () => {
  const entera = ciudad([...CERCA, ...LEJOS])

  test('con el recorte bien hecho no hay ninguna baldosa del centro distinta', () => {
    expect(baldosasDistintas(entera, centroDeCiudad(entera, plano), plano)).toEqual([])
  })

  test('si al recorte le falta una casa, dice qué baldosa y qué pase no coinciden', () => {
    // Arrange: el recorte, sin la casa de (-60, -80)
    const incompleto = centroDeCiudad(ciudad([CERCA[0], CERCA[1], CERCA[3], ...LEJOS]), plano)

    // Act
    const distintas = baldosasDistintas(entera, incompleto, plano)

    // Assert
    expect(distintas.length).toBeGreaterThan(0)
    expect(distintas.every((d) => d.startsWith('-1,-1|'))).toBe(true)
  })

  test('si al recorte le falta la vecina pegada, la casa de al lado ya no sale igual', () => {
    // Arrange: sin la casa de (31, 20), pegada a la de (20, 20)
    const sinVecina = centroDeCiudad(ciudad([CERCA[0], CERCA[2], CERCA[3], ...LEJOS]), plano)

    // Act + Assert
    expect(baldosasDistintas(entera, sinVecina, plano).some((d) => d.startsWith('0,0|'))).toBe(true)
  })
})

describe('el paso `empacar-centro` del pipeline', () => {
  const paso = PASOS.find((p) => p.id === 'empacar-centro')

  test('su firma incluye el código que levanta las casas: si cambia, la comprobación se repite', () => {
    for (const modulo of ['src/ciudad.js', 'src/alzado.js', 'src/techos.js', 'src/poligono.js', 'src/coords.js', 'src/hitos/suprimir.js']) expect(paso.codigo).toContain(modulo)
  })

  test('su firma cubre todos los módulos propios que alcanza por imports: la firma no los sigue sola', () => {
    // Arrange: los imports relativos, desde la herramienta, hasta el fondo
    const raiz = fileURLToPath(new URL('../../', import.meta.url))
    const alcanzados = new Set()
    const pendientes = ['tools/empacar-centro.mjs']
    while (pendientes.length) {
      const ruta = pendientes.pop()
      if (alcanzados.has(ruta)) continue
      alcanzados.add(ruta)
      const fuente = readFileSync(path.join(raiz, ruta), 'utf8')
      for (const [, relativa] of fuente.matchAll(/^(?:import|export)\s[^'"]*?from\s+['"](\.{1,2}\/[^'"]+)['"]/gm)) {
        pendientes.push(path.posix.normalize(path.posix.join(path.posix.dirname(ruta), relativa)))
      }
    }

    // Act
    const sinDeclarar = [...alcanzados].filter((ruta) => !paso.codigo.includes(ruta)).sort()

    // Assert
    expect(alcanzados.has('src/alzado.js')).toBe(true) // el recorrido llega al fondo
    expect(sinDeclarar).toEqual([])
  })

  test('todo el código que declara existe', () => {
    expect(paso.codigo.filter((ruta) => !existsSync(new URL(`../../${ruta}`, import.meta.url)))).toEqual([])
  })
})
