import { describe, test, expect } from 'vitest'
import { HITOS } from '../../src/hitos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { plazasDeEpoca } from '../../tools/suelo-manzanas-lib.mjs'
import { marcasDelMapa, tieneGeometria } from './escena-sin-navegador.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const ID = 'plaza-19-de-abril'
// lo leído en los planos (docs/plaza-19-de-abril-georreferencia.json)
const MARCA_PX = [6870, 10280]
const MONUMENTO_1911_PX = [6955, 10250]

const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
const marca = marcas.find((m) => m.id === ID)

describe('la Plaza 19 de Abril de El Paraíso está en el mapa (#395)', () => {
  test('no lleva hito: ningún plano da una planta que se pueda dibujar', () => {
    expect(HITOS.some((h) => h.id === ID)).toBe(false)
    expect(marca.hito).toBeFalsy()
    expect(marca.dudas).toMatch(/Sin hito/)
    expect(marca.dudas).toMatch(/monumento/)
  })

  test('la marca nace en 1911 y sigue en 1936 y 1946, con el nombre del plano de Razetti', () => {
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect([marca.px, marca.py]).toEqual(MARCA_PX)
    expect(marca.nace).toBe(4)
    for (const epoca of [1, 2, 3]) expect(vivaEn(marca, epoca), `época ${epoca}`).toBe(false)
    for (const epoca of [4, 5, 6]) expect(vivaEn(marca, epoca), `época ${epoca}`).toBe(true)
    expect(nombreEn(marca, 4).nombre).toBe('Plaza 19 de Abril')
    expect(nombreEn(marca, 6).nombre).toBe('Plaza 19 de Abril')
  })

  test('la marca no cae sobre el monumento de 1911: va en el arbolado de la cuña de 1936', () => {
    const lejos = Math.hypot(MARCA_PX[0] - MONUMENTO_1911_PX[0], MARCA_PX[1] - MONUMENTO_1911_PX[1]) * PLANO.metro
    expect(lejos).toBeGreaterThan(20)
    expect(lejos).toBeLessThan(80)
  })

  test('cuenta como plaza para el suelo generado desde 1911 y no antes', () => {
    const esPlaza = (e) => plazasDeEpoca(MARCAS, HITOS, e).some((p) => p.id === ID)
    expect([1, 2, 3, 4, 5, 6].map(esPlaza)).toEqual([false, false, false, true, true, true])
  })

  test('la marca cita los tres planos y la fuente escrita', () => {
    expect(marca.fuente).toMatch(/Razetti de 1911/)
    expect(marca.fuente).toMatch(/C Plaza 19 de Abril/)
    expect(marca.fuente).toMatch(/plano DCN de 1936/)
    expect(marca.fuente).toMatch(/iamvenezuela\.org\/2023\/07\/plaza-madariaga/)
    expect(marca.fuente).toMatch(/10\.410 m²/)
  })
})

describe('la ficha cuenta lo que dibuja cada plano y lo que no se dibuja', () => {
  const ficha = FICHAS[ID]
  const texto = (epoca) => contenidoDeFicha({ marca, ficha, epoca }).parrafos[0].texto

  test('tiene un párrafo por época desde 1911', () => {
    expect(ficha.textos.map(([desde]) => desde)).toEqual([4, 5, 6])
  })

  test('1911 trae la fecha, el autor del monumento y por qué no se levanta nada', () => {
    expect(texto(4)).toMatch(/edificada en 1910/)
    expect(texto(4)).toMatch(/Emilio Gariboldi/)
    expect(texto(4)).toMatch(/Milán/)
    expect(texto(4)).toMatch(/«C Plaza 19 de Abril»/)
    expect(texto(4)).toMatch(/no se levanta nada/)
  })

  // el Catálogo del Patrimonio Cultural es la fuente oficial de la descripción: supera a IAM Venezuela, que hasta
  // ahora era la única, y es la que prueba que ni el catálogo oficial publica medidas del monumento
  test('1911 cita la descripción oficial del Catálogo del Patrimonio Cultural', () => {
    expect(texto(4)).toMatch(/Catálogo del Patrimonio Cultural Venezolano/)
    expect(texto(4)).toMatch(/tres figuras humanas de cuerpo entero, de pie y en movimiento/)
    expect(texto(4)).toMatch(/pedestal de mármol en forma de pilastra/)
    expect(texto(4)).toMatch(/relieves en bronce que representan la batalla/)
    // el catálogo no publica medidas, pero IAM Venezuela sí da 10 m: el texto no puede decir que «ninguna
    // fuente» las publica, porque sus propias dudas citan esas. Distingue sin corroborar de sin publicar.
    expect(texto(4)).toMatch(/no publica ninguna/)
    expect(texto(4)).toMatch(/no los corrobora nadie/)
    expect(texto(4)).not.toMatch(/ninguna fuente[^.]*publica las medidas/)
  })

  test('1936 y 1946 dicen qué dibuja cada plano y que el mapa no levanta nada propio', () => {
    expect(texto(5)).toMatch(/sin rótulo/)
    expect(texto(5)).toMatch(/árboles/)
    expect(texto(5)).toMatch(/no levanta nada propio/)
    expect(texto(6)).toMatch(/1946/)
    expect(texto(6)).toMatch(/Madariaga/)
  })

  test('las dudas declaran lo que no se resolvió y la confusión con Capuchinos', () => {
    expect(ficha.dudas).toMatch(/Sin hito ni monumento/)
    expect(ficha.dudas).toMatch(/10\.410 m²/)
    expect(ficha.dudas).toMatch(/Capuchinos/)
    expect(ficha.hoy).toMatch(/Madariaga/)
  })

  test('las dudas dicen que ni el catálogo oficial da medidas, y registran las dos versiones de Salias', () => {
    expect(ficha.dudas).toMatch(/lo describe pieza por pieza pero no publica ninguna/)
    expect(ficha.dudas).toMatch(/«Vicente Salías».*«Francisco Salias»/)
    expect(ficha.dudas).toMatch(/Nadie fecha ni explica cuándo pasó a llamarse Madariaga/)
  })
})

// Lo que comprobaba tests/e2e/plaza-19-de-abril.spec.js («la marca nace en 1911, no tiene hito y vive hasta 1946»)
// leyendo window.lab, sin navegador (#672, fase 3; docs/inventario-e2e-672.md § Migraciones)
describe('la marca, como la ve el visor', () => {
  test('window.lab.marcasDelMapa tiene una sola marca, sin hito, que nace en 1911 y no muere', () => {
    expect(marcasDelMapa(ID)).toEqual([[ID, null, 4, 0]])
  })

  test('no suma geometría: ningún hito con ese id llega a una malla de hitos', () => {
    expect(tieneGeometria(ID)).toBe(false)
  })
})
