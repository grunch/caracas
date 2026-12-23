import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  PARAMETROS, añoPuesto, comprobarRotulo, epocasDeLaBotonera, esperar, indiceDeAño, planoEsperado, añosACapturar,
  ponerEpoca,
} from '../e2e/capturas-epocas-lib.mjs'

// #493: el guion de capturas por época tomaba el año del botón y elegía la época por su lugar en la botonera.
// Con 1578 oculto, el botón 0 es 1772 y la captura «1843» mostraba 1772; 1946 no se capturaba nunca.

// la botonera como la arma src/epocas.js con desde = PRIMERA_EPOCA = 1: 1578 no tiene botón
const BOTONERA = [
  { indice: '1', año: '1772' }, { indice: '2', año: '1843' }, { indice: '3', año: '1889' },
  { indice: '4', año: '1911' }, { indice: '5', año: '1936' }, { indice: '6', año: '1946' },
]

describe('la época se elige por su año, no por el lugar del botón', () => {
  test('cada año va al índice de época que trae su botón, con 1578 oculto', () => {
    // Arrange
    const epocas = epocasDeLaBotonera(BOTONERA)

    // Act
    const indices = [1772, 1843, 1889, 1911, 1936, 1946].map((a) => indiceDeAño(epocas, a))

    // Assert
    expect(indices).toEqual([1, 2, 3, 4, 5, 6])
  })

  test('se capturan todas las épocas con botón, 1946 incluida', () => {
    expect(añosACapturar(epocasDeLaBotonera(BOTONERA))).toEqual([1772, 1843, 1889, 1911, 1936, 1946])
  })

  test('se pueden pedir solo algunos años, y un año sin botón es un error que lo nombra', () => {
    const epocas = epocasDeLaBotonera(BOTONERA)
    expect(añosACapturar(epocas, '1946,1889')).toEqual([1889, 1946])
    expect(() => añosACapturar(epocas, '1889,1578')).toThrow(/1578/)
  })

  test('un año que no está en la botonera no se cambia por otro', () => {
    expect(() => indiceDeAño(epocasDeLaBotonera(BOTONERA), 1578)).toThrow(/1578.*1772, 1843/)
  })

  test('una botonera sin índice o sin año no se adivina', () => {
    expect(() => epocasDeLaBotonera([{ indice: '', año: '1772' }])).toThrow(/índice/)
    expect(() => epocasDeLaBotonera([{ indice: '1', año: '▶' }])).toThrow(/año/)
    expect(() => epocasDeLaBotonera([])).toThrow(/botonera/)
  })
})

describe('el año que el sitio dice tener puesto', () => {
  const sitio = (cambios = {}) => ({ actual: 3, uEpocaA: 3, botonEncendido: '1889', botones: BOTONERA, ...cambios })

  test('es el año del botón encendido cuando la línea de tiempo y el shader coinciden', () => {
    expect(añoPuesto(sitio())).toBe(1889)
  })

  test('si el shader todavía está en otra época, no hay año puesto y lo dice', () => {
    expect(() => añoPuesto(sitio({ uEpocaA: 1 }))).toThrow(/uEpocaA = 1.*1772.*1889/)
  })

  test('si el botón encendido no es el de la época elegida, lo dice', () => {
    expect(() => añoPuesto(sitio({ botonEncendido: '1843' }))).toThrow(/botón encendido.*1843.*1889/)
  })

  test('una época a medio camino de la ola no cuenta como puesta', () => {
    expect(() => añoPuesto(sitio({ uEpocaA: 2.5 }))).toThrow(/uEpocaA = 2.5/)
  })
})

describe('el rótulo de la captura contra el año puesto', () => {
  test('pasa cuando coinciden', () => {
    expect(() => comprobarRotulo(1889, 1889)).not.toThrow()
  })

  test('falla con los dos años cuando el archivo diría otra época (el defecto del #493)', () => {
    expect(() => comprobarRotulo(1843, 1772)).toThrow(/1843.*1772/)
  })
})

describe('el plano que tiene que llegar antes de capturar', () => {
  const PLANOS = [1772, 1843, 1889, 1911, 1946].map((año) => ({ año }))

  test('cada época con plano calzado espera el suyo', () => {
    expect(planoEsperado(1889, PLANOS)).toBe('plano/1889/')
    expect(planoEsperado(1946, PLANOS)).toBe('plano/1946/')
  })

  test('1936 no tiene plano propio: se espera la ranura vacía', () => {
    expect(planoEsperado(1936, PLANOS)).toBeNull()
  })

  test('los planos de época se piden en la URL (sin ?planos el sitio no los carga y la espera no llega)', () => {
    expect(new URLSearchParams(PARAMETROS).has('planos')).toBe(true)
    expect(new URLSearchParams(PARAMETROS).has('capture')).toBe(true)
  })
})

describe('una espera que no llega dice cuál era', () => {
  test('el error nombra la condición y el tiempo', async () => {
    // Arrange: una página falsa cuyo waitForFunction se pasa de tiempo como el de Playwright
    const pagina = { waitForFunction: async () => { throw new Error('page.waitForFunction: Timeout 50ms exceeded.') } }

    // Act + Assert
    await expect(esperar(pagina, 'el plano de 1889 en uPlanoA', () => false, null, { timeout: 50 }))
      .rejects.toThrow(/no llegó: el plano de 1889 en uPlanoA \(50 ms\)/)
  })

  test('cuando llega, devuelve lo que devolvió la página', async () => {
    const pagina = { waitForFunction: async (fn, arg, opciones) => ({ fn, arg, opciones }) }
    const r = await esperar(pagina, 'algo', () => true, 7, { timeout: 10 })
    expect(r.arg).toBe(7)
    expect(r.opciones.timeout).toBe(10)
  })
})

describe('ponerEpoca', () => {
  afterEach(() => vi.unstubAllGlobals())

  /** Una página que corre la condición aquí mismo, una vez, contra un sitio de mentira. */
  function paginaCon({ epoca, aviso }) {
    const elegir = vi.fn()
    vi.stubGlobal('window', { lab: { lineaDeTiempo: { elegir }, ciudad: { U: { uEpocaA: { value: epoca } } } } })
    vi.stubGlobal('document', { querySelector: () => ({ textContent: aviso }) })
    const waitForFunction = async (fn, arg) => { if (!fn(arg)) throw new Error('Timeout') }
    return { elegir, pagina: { evaluate: async (fn, arg) => fn(arg), waitForFunction } }
  }
  const EPOCAS_1946 = [{ indice: 6, año: 1946 }]

  test('elige la época y devuelve su índice cuando el shader la tiene', async () => {
    const { pagina, elegir } = paginaCon({ epoca: 6, aviso: 'La ciudad hacia 1946' })

    expect(await ponerEpoca(pagina, 1946, EPOCAS_1946)).toBe(6)
    expect(elegir).toHaveBeenCalledWith(6)
  })

  test('si el sitio desistió y volvió a la época anterior, falla con su aviso y no agota el plazo', async () => {
    const { pagina } = paginaCon({ epoca: 1, aviso: 'No se pudo cargar esta vista. Puedes volver a elegirla para reintentar.' })

    await expect(ponerEpoca(pagina, 1946, EPOCAS_1946)).rejects.toThrow(/volvió a la época anterior: No se pudo cargar/)
  })

  test('el fallo dice qué plazo venció, con lo que el sitio escribió en la consola', async () => {
    // Arrange: el visor avisa por consola mientras se espera la época
    const { pagina } = paginaCon({ epoca: 1, aviso: 'No se pudo cargar esta vista. Puedes volver a elegirla para reintentar.' })
    const oyentes = new Set()
    const evaluar = pagina.evaluate
    const conConsola = {
      ...pagina,
      on: (_, f) => oyentes.add(f),
      off: (_, f) => oyentes.delete(f),
      evaluate: async (...a) => {
        await evaluar(...a)
        for (const f of oyentes) for (const t of ['época: 1946 no respondió en 20000 ms', 'otro aviso']) f({ text: () => t })
      },
    }

    // Act
    const fallo = await ponerEpoca(conConsola, 1946, EPOCAS_1946).catch((e) => e)

    // Assert
    expect(fallo.message).toContain('época: 1946 no respondió en 20000 ms')
    expect(fallo.message).not.toContain('otro aviso')
    expect(oyentes.size).toBe(0)
  })
})
