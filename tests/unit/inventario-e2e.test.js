import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import {
  sinComentarios,
  extraerPruebas,
  inventariar,
  resumen,
} from '../../tools/ci/inventario-e2e.mjs'

// #672, fase 3: qué pruebas E2E necesitan navegador y cuáles solo comprueban lógica pura. Los specs de ejemplo
// están en tests/unit/fixtures/inventario-e2e/ (fuera de tests/e2e: Playwright no los corre).
const DIR = 'tests/unit/fixtures/inventario-e2e'
const leer = (nombre) => ({ ruta: `${DIR}/${nombre}`, fuente: readFileSync(`${DIR}/${nombre}`, 'utf8') })
const FIXTURES = ['mixta.spec.js', 'navegador.spec.js', 'pura.spec.js'].map(leer)
const prueba = (inv, titulo) => inv.pruebas.find((p) => p.titulo === titulo)

describe('sinComentarios', () => {
  test('borra comentarios sin tocar cadenas, plantillas ni regex, y conserva los saltos de línea', () => {
    // Arrange
    const fuente = "const a = '// no' // sí\n/* bloque\n */ const r = /\\/*x/ ; const t = `/* ${'//'} */`"
    // Act
    const limpio = sinComentarios(fuente)
    // Assert
    expect(limpio).toContain("'// no'")
    expect(limpio).not.toContain('sí')
    expect(limpio).not.toContain('bloque')
    expect(limpio).toContain('/\\/*x/')
    expect(limpio).toContain("`/* ${'//'} */`")
    expect(limpio.split('\n')).toHaveLength(3)
  })
})

describe('extraerPruebas', () => {
  test('encuentra test, test.skip y test.fixme, también dentro de describe, con su línea', () => {
    const pruebas = extraerPruebas(leer('navegador.spec.js').fuente)
    expect(pruebas.map((p) => [p.titulo, p.linea, p.modo])).toEqual([
      ['tocar una marca abre la ficha', 5, 'normal'],
      ['captura del valle', 13, 'skip'],
      ['el lienzo pinta algo', 19, 'normal'],
      ['sin errores al cargar', 30, 'normal'],
    ])
  })

  test('no confunde test() dentro de una plantilla, regex.test(), test.skip(condición) ni ganchos', () => {
    const pruebas = extraerPruebas(leer('mixta.spec.js').fuente)
    expect(pruebas.map((p) => [p.titulo, p.linea, p.modo])).toEqual([
      ['cambia la época y cuenta las casas', 24, 'normal'],
      ['pendiente', 35, 'fixme'],
    ])
  })

  test('el cuerpo de cada prueba termina en su paréntesis, aunque haya regex con paréntesis sin cerrar', () => {
    const [primera] = extraerPruebas(leer('mixta.spec.js').fuente)
    expect(primera.cuerpo).toContain('MITAD > 1')
    expect(primera.cuerpo).not.toContain('pendiente')
  })
})

describe('inventariar', () => {
  const inv = inventariar(FIXTURES, { [`${DIR}/navegador.spec.js`]: 40, [`${DIR}/pura.spec.js`]: 10 })

  test('una prueba sin página que llama funciones de src es lógica pura', () => {
    const p = prueba(inv, 'decodifica el paquete sin abrir la página')
    expect(p.senales.usaPagina).toBe(false)
    expect(p.senales.funcionesNode).toEqual(['decodificarPak'])
    expect(p.grupo).toBe('b')
  })

  test('evaluar window.lab y comprobar valores, sin DOM ni WebGL, es lógica pura', () => {
    const p = prueba(inv, 'la ficha de 1772 se llama Plaza Mayor')
    expect(p.senales.lab).toEqual(['fichas', 'marcasDelMapa', 'ready'])
    expect(p.senales.evaluate).toBe(3)
    expect(p.senales.asercionesValor).toBe(2)
    expect(p.senales.asercionesNavegador).toBe(0)
    expect(p.grupo).toBe('b')
  })

  test('clic, DOM y esperas fijas necesitan navegador', () => {
    const p = prueba(inv, 'tocar una marca abre la ficha')
    expect(p.senales).toMatchObject({ interaccion: true, dom: true, waitForTimeout: 2, msEsperados: 2000 })
    expect(p.grupo).toBe('a')
    expect(p.motivos).toEqual(expect.arrayContaining(['interacción', 'DOM']))
  })

  test('una captura necesita navegador aunque la prueba esté saltada', () => {
    const p = prueba(inv, 'captura del valle')
    expect(p.senales.capturas).toBe(true)
    expect(p.modo).toBe('skip')
    expect(p.grupo).toBe('a')
  })

  test('leer píxeles de WebGL y comprobar un valor es mixta', () => {
    const p = prueba(inv, 'el lienzo pinta algo')
    expect(p.senales.webgl).toBe(true)
    expect(p.grupo).toBe('c')
  })

  test('esperar un pedido de red necesita navegador', () => {
    const p = prueba(inv, 'sin errores al cargar')
    expect(p.senales).toMatchObject({ red: true, erroresDePagina: true })
    expect(p.grupo).toBe('a')
  })

  test('sigue los ayudantes locales y el beforeEach: el render y la espera del ayudante cuentan', () => {
    const p = prueba(inv, 'cambia la época y cuenta las casas')
    expect(p.senales.ayudantes).toEqual(['esperar', 'plantilla', 'ver'])
    expect(p.senales.externos).toEqual(['hayDato'])
    expect(p.senales).toMatchObject({ webgl: true, intercepta: true, skipCondicional: true, waitForTimeout: 1 })
    expect(p.senales.lab).toEqual(['casas', 'ciudad', 'pedirCuadro'])
    expect(p.senales.asercionesValor).toBe(3)
    expect(p.grupo).toBe('c')
  })

  test('una prueba sin señales de lógica cae en navegador', () => {
    expect(prueba(inv, 'pendiente').grupo).toBe('a')
  })

  test('cuenta por archivo y en total, sin contar waitForTimeout de los comentarios', () => {
    expect(inv.archivos[`${DIR}/mixta.spec.js`]).toMatchObject({ pruebas: 2, a: 1, b: 0, c: 1, waitForTimeout: 1 })
    expect(inv.archivos[`${DIR}/navegador.spec.js`]).toMatchObject({
      pruebas: 4, a: 3, b: 0, c: 1, waitForTimeout: 2, segundos: 40,
    })
    expect(inv.archivos[`${DIR}/mixta.spec.js`].segundos).toBeNull()
    expect(inv.totales).toEqual({ archivos: 3, pruebas: 8, a: 4, b: 2, c: 2, waitForTimeout: 3 })
  })

  test('las candidatas son las del grupo b, primero las de archivos más lentos por prueba', () => {
    expect(inv.candidatas.map((p) => p.titulo)).toEqual([
      'decodifica el paquete sin abrir la página',
      'la ficha de 1772 se llama Plaza Mayor',
    ])
    expect(inv.candidatas[0].segundosEstimados).toBe(5)
  })

  test('es determinista: el orden de entrada no cambia la salida', () => {
    const otra = inventariar([...FIXTURES].reverse(), { [`${DIR}/navegador.spec.js`]: 40, [`${DIR}/pura.spec.js`]: 10 })
    expect(JSON.stringify(otra)).toBe(JSON.stringify(inv))
  })

  test('el resumen da los totales y una línea por archivo', () => {
    const texto = resumen(inv)
    expect(texto).toContain('8 pruebas en 3 archivos')
    expect(texto).toMatch(/a \(navegador\): 4.*b \(lógica pura\): 2.*c \(mixtas\): 2/s)
    expect(texto).toMatch(/navegador\.spec\.js +4 +3 +0 +1 +2/)
  })
})

describe('la línea de comandos', () => {
  test('escribe el JSON y muestra el resumen de los specs que recibe', () => {
    const salida = execFileSync(process.execPath, ['tools/ci/inventario-e2e.mjs', '--dir', DIR, '--json', '-'], {
      encoding: 'utf8',
    })
    const inv = JSON.parse(salida)
    expect(inv.totales.pruebas).toBe(8)
    const texto = execFileSync(process.execPath, ['tools/ci/inventario-e2e.mjs', '--dir', DIR], { encoding: 'utf8' })
    expect(texto).toContain('8 pruebas en 3 archivos')
  })
})
