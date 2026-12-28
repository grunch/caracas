import { describe, test, expect, vi, afterEach } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import {
  muestrasDe, distanciaDe, esPropio, huellasEnMundo, estaTapada, crearTapadas, vigilarTapadas, MUESTRAS, MAXIMO, RADIO_PROPIO_M, MARGEN_HUELLA_M,
} from '../../src/marcas-tapadas.js'
import { cajaDe } from '../../src/marcas.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { crearCoords } from '../../src/coords.js'

const vista = { ancho: 1000, alto: 500 }

/** Una cámara a 100 m al sur del origen, a 10 m de alto, mirando al norte. */
function camaraAlSur() {
  const c = new PerspectiveCamera(35, vista.ancho / vista.alto, 5, 60000)
  c.position.set(0, 10, 100)
  c.lookAt(0, 10, 0)
  c.updateMatrixWorld()
  return c
}
/** La profundidad del búfer (0…1) de algo a `metros` hacia adelante. */
const profundidadA = (metros, { near, far }) => (far - (near * far) / metros) / (far - near)

/** La marca del origen, vista desde esa cámara: a 100 m, en el centro de la pantalla. */
const marca = { id: 'plaza', x: 0, z: 0, hito: 'plaza' }
const candidata = (extra = {}) => ({ id: 'plaza', marca, x: 500, y: 250, lejos: 100, caja: cajaDe({ x: 500, y: 250 }, { ancho: 80, alto: 20 }), ...extra })

describe('las muestras y la distancia', () => {
  test('cinco muestras alrededor del punto y cinco dentro del cartel', () => {
    const c = candidata()
    const m = muestrasDe(c)
    expect(m).toHaveLength(MUESTRAS)
    expect(m.slice(0, 5).every(([x, y]) => Math.hypot(x - 500, y - 250) <= 3)).toBe(true)
    expect(m.slice(5).every(([x, y]) => x > c.caja.x0 && x < c.caja.x1 && y > c.caja.y0 && y < c.caja.y1)).toBe(true)
  })

  test('la profundidad del búfer vuelve a metros, igual que la proyecta three.js', () => {
    const c = camaraAlSur()
    const ndc = new Vector3(0, 10, 40).project(c) // 60 m adelante de la cámara
    expect(distanciaDe((ndc.z + 1) / 2, c)).toBeCloseTo(60, 3)
    expect(distanciaDe(profundidadA(60, c), c)).toBeCloseTo(60, 6)
  })
})

describe('esPropio', () => {
  const huella = [[-40, -40], [40, -40], [40, 40], [-40, 40]]
  test('lo que rodea al punto es el lugar mismo, con o sin hito', () => {
    expect(esPropio(marca, [], RADIO_PROPIO_M - 1, 0)).toBe(true)
    expect(esPropio(marca, [], RADIO_PROPIO_M + 1, 0)).toBe(false)
  })
  test('también toda la huella del hito, con el margen de sus aleros; más allá, no', () => {
    expect(esPropio(marca, [huella], 38, 38)).toBe(true)
    expect(esPropio(marca, [huella], 40 + MARGEN_HUELLA_M - 1, 0)).toBe(true)
    expect(esPropio(marca, [huella], 40 + MARGEN_HUELLA_M + 1, 0)).toBe(false)
  })
  test('las huellas pasan de píxeles del plano a metros, las fijas y las de cada época', () => {
    const coords = crearCoords({ ancho: 1000, alto: 1000, metro: 0.5, plaza: [500, 500] })
    const huellas = huellasEnMundo([
      { id: 'a', suprime: [[[500, 500], [600, 500], [600, 600]]], suprimePorEpoca: [{ nace: 1, muere: 2, poligono: [[400, 500], [500, 500], [500, 400]] }] },
      { id: 'b' },
    ], coords)
    expect(huellas.get('a')).toEqual([[[0, 0], [50, 0], [50, 50]], [[-50, 0], [0, 0], [0, -50]]])
    expect(huellas.get('b')).toEqual([])
  })
})

describe('estaTapada', () => {
  const camara = camaraAlSur()
  const ajeno = () => [0, 60]
  const con = (metros, extra = {}) => estaTapada({
    candidata: candidata(), camara, mundo: ajeno, lee: (i) => profundidadA(typeof metros === 'function' ? metros(i) : metros, camara), ...extra,
  })

  test('una pared delante la tapa; lo que está detrás, o a su misma distancia, no', () => {
    expect(con(40)).toBe(true)
    expect(con(150)).toBe(false)
    expect(con(99)).toBe(false)
  })
  test('el cielo (profundidad 1) no tapa nada', () => {
    expect(con(0, { lee: () => 1 })).toBe(false)
  })
  test('su propio edificio, que siempre queda delante del punto, no la tapa', () => {
    expect(con(80, { mundo: () => [0, 10] })).toBe(false)
    expect(con(70, { mundo: () => [0, 30], huellas: [[[-40, -40], [40, -40], [40, 40], [-40, 40]]] })).toBe(false)
  })
  test('una columna fina que cruza el punto no alcanza', () => {
    expect(con((i) => (i === 0 || i === 3 ? 40 : 150))).toBe(false)
  })
  test('con el punto libre, un cartel que cae casi entero sobre algo más cercano también se apaga', () => {
    expect(con((i) => (i >= 5 && i < 9 ? 40 : 150))).toBe(true)
  })
  test('en el borde de un techo conserva lo que estaba: no parpadea', () => {
    const dosDeCinco = (i) => (i < 2 ? 40 : 150)
    expect(con(dosDeCinco, { estaba: false })).toBe(false)
    expect(con(dosDeCinco, { estaba: true })).toBe(true)
    expect(con(150, { estaba: true })).toBe(false)
  })
})

describe('crearTapadas', () => {
  afterEach(() => vi.restoreAllMocks())

  /** Un renderer que contesta la lectura con la profundidad que diga `metros(muestra)`, cuando se le pide. */
  function preparar({ falla = null, intervalo = 0 } = {}) {
    const camera = camaraAlSur()
    const r = { metros: () => 40, dibujos: 0, esperas: [] }
    const renderer = {
      setRenderTarget: vi.fn(), render: () => { r.dibujos++ },
      readRenderTargetPixelsAsync: (destino, x, y, ancho, alto, bytes) => new Promise((listo, mal) => r.esperas.push(() => {
        if (falla) return mal(falla.motivo)
        const f = new Float32Array(bytes.buffer, bytes.byteOffset, ancho * alto)
        f.forEach((_, i) => { f[i] = profundidadA(r.metros(i), camera) })
        listo(bytes)
      })),
    }
    const alCambiar = vi.fn()
    const tapadas = crearTapadas({ renderer, alCambiar, intervalo })
    const cuadro = { depthTexture: {}, viewport: { z: 1000, w: 500 } }
    const medir = (candidatas = [candidata()], extra = {}) => tapadas.medir({ cuadro, candidatas, camera, vista, ...extra })
    return { r, renderer, tapadas, alCambiar, medir, responder: () => r.esperas.shift()() }
  }

  test('tapa la marca que tiene algo delante, avisa una vez y la destapa cuando queda libre', async () => {
    const { r, tapadas, alCambiar, medir, responder } = preparar()
    let lectura = medir()
    expect(tapadas.tapada('plaza')).toBe(false) // hasta que se sabe, se ve
    expect(tapadas.alDia).toBe(false)
    responder(); await lectura
    expect(tapadas.tapada('plaza')).toBe(true)
    expect(tapadas.lista).toEqual(['plaza'])
    expect(tapadas.alDia).toBe(true)
    expect(alCambiar).toHaveBeenCalledTimes(1)

    lectura = medir(); responder(); await lectura
    expect(alCambiar).toHaveBeenCalledTimes(1) // nada cambió: no pide más cuadros, la vista queda quieta

    r.metros = () => 150
    lectura = medir(); responder(); await lectura
    expect(tapadas.tapada('plaza')).toBe(false)
    expect(alCambiar).toHaveBeenCalledTimes(2)
  })

  test('sabe dónde está lo que tapa: a 90 m, sobre el propio lugar, no cuenta', async () => {
    const { r, tapadas, medir, responder } = preparar()
    r.metros = () => 90 // a 10 m del punto
    const lectura = medir(); responder(); await lectura
    expect(tapadas.tapada('plaza')).toBe(false)
  })

  test('con una lectura en camino no lanza otra: al llegar mide el último cuadro que quedó sin medir', async () => {
    const { r, tapadas, medir, responder } = preparar()
    r.metros = () => 150
    const lectura = medir()
    medir([candidata({ id: 'vieja' })])
    medir([candidata({ id: 'ultima' })])
    expect(r.dibujos).toBe(1)
    responder()
    await vi.waitFor(() => expect(r.esperas).toHaveLength(1))
    expect(r.dibujos).toBe(2)
    expect(tapadas.alDia).toBe(false)
    r.metros = () => 40
    responder(); await lectura
    await vi.waitFor(() => expect(tapadas.alDia).toBe(true))
    expect(tapadas.lista).toEqual(['ultima'])
  })

  test('mientras la vista se mueve lee cada tanto y no en todos los cuadros; al quedar quieta, lee el último', async () => {
    vi.useFakeTimers()
    try {
      // Arrange
      const { r, tapadas, alCambiar, medir, responder } = preparar({ intervalo: 100 })
      r.metros = () => 150
      // Act: veinte cuadros en 200 ms, y después nada
      for (let i = 0; i < 20; i++) {
        medir([candidata({ id: `cuadro-${i}` })])
        if (r.esperas.length) responder()
        await vi.advanceTimersByTimeAsync(10)
      }
      expect(r.dibujos).toBeLessThanOrEqual(3)
      r.metros = () => 40
      await vi.advanceTimersByTimeAsync(100)
      if (r.esperas.length) responder()
      await vi.advanceTimersByTimeAsync(200)
      // Assert
      expect(tapadas.lista).toEqual(['cuadro-19'])
      expect(alCambiar).toHaveBeenCalledTimes(1)
      expect(tapadas.alDia).toBe(true)
    } finally { vi.useRealTimers() }
  })

  test('con una GPU que tarda varios cuadros en contestar, la vista quieta deja de pedir cuadros', async () => {
    // Arrange: como el bucle de src/main.js, cada aviso pide dos cuadros, y se dibujan antes de cada respuesta
    const { r, tapadas, alCambiar, medir, responder } = preparar()
    let pendientes = 2
    let cuadros = 0
    alCambiar.mockImplementation(() => { pendientes = 2 })
    // Act
    for (let vuelta = 0; vuelta < 20; vuelta++) {
      for (; pendientes > 0; pendientes--) { cuadros++; medir() }
      if (r.esperas.length) responder()
      await new Promise((listo) => setTimeout(listo))
    }
    // Assert: los dos primeros y los dos de la marca que se tapó
    expect(tapadas.lista).toEqual(['plaza'])
    expect(cuadros).toBe(4)
    expect(tapadas.alDia).toBe(true)
  })

  test('en una lectura caben todas las marcas de los datos: ninguna queda sin medir', () => {
    expect(MARCAS.length).toBeLessThanOrEqual(MAXIMO)
  })

  test('sin profundidad que leer, o sin marcas, no dibuja nada', async () => {
    const { r, medir } = preparar()
    await medir([])
    await medir([candidata()], { cuadro: null })
    expect(r.dibujos).toBe(0)
  })

  test('si la lectura falla avisa, vuelve a mostrar todas y no insiste', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { r, tapadas, medir, responder } = preparar({ falla: { motivo: new Error('sin contexto') } })
    const lectura = medir(); responder(); await lectura
    expect(aviso).toHaveBeenCalledWith('marcas tapadas: sin contexto')
    expect(tapadas.lista).toEqual([])
    await medir()
    expect(r.dibujos).toBe(1)
  })

  test('con el contexto perdido three.js rechaza sin motivo: también se atiende', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { alCambiar, medir, responder } = preparar({ falla: { motivo: undefined } })
    const lectura = medir(); responder()
    await expect(lectura).resolves.toBeUndefined()
    expect(aviso).toHaveBeenCalledTimes(1)
    expect(alCambiar).toHaveBeenCalledTimes(1)
  })
})

describe('vigilarTapadas', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })
  const coords = crearCoords({ ancho: 1000, alto: 1000, metro: 0.5, plaza: [500, 500] })

  function preparar(hitos, prendida = true) {
    vi.stubGlobal('innerWidth', vista.ancho)
    vi.stubGlobal('innerHeight', vista.alto)
    const renderer = { setRenderTarget() {}, render: vi.fn(), readRenderTargetPixelsAsync: () => new Promise(() => {}) }
    const capa = { prendida, candidatas: [candidata()], ponerTapada: vi.fn() }
    const pedirCuadro = vi.fn()
    const vigia = vigilarTapadas(capa, hitos, coords, renderer, pedirCuadro)
    const cuadro = () => vigia.cuadro({ depthTexture: {}, viewport: { z: 1000, w: 500 } }, camaraAlSur())
    return { renderer, capa, pedirCuadro, vigia, cuadro }
  }

  test('empieza a medir cuando llegan las huellas, y entonces le dice a la capa con qué preguntar', async () => {
    const { renderer, capa, pedirCuadro, vigia, cuadro } = preparar(Promise.resolve([{ id: 'plaza' }]))
    cuadro() // todavía no llegaron: no falla ni mide
    expect(renderer.render).not.toHaveBeenCalled()
    await vigia.listo
    expect(capa.ponerTapada.mock.calls[0][0]('plaza')).toBe(false)
    expect(pedirCuadro).toHaveBeenCalledWith(2)
    cuadro()
    expect(renderer.render).toHaveBeenCalledTimes(1)
  })

  test('con los nombres apagados no mide', async () => {
    const { renderer, vigia, cuadro } = preparar(Promise.resolve([]), false)
    await vigia.listo
    cuadro()
    expect(renderer.render).not.toHaveBeenCalled()
  })

  test('si las huellas no llegan avisa, y los carteles se ven todos', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { capa, vigia, cuadro } = preparar(Promise.reject(new Error('sin red')))
    await vigia.listo
    cuadro()
    expect(aviso).toHaveBeenCalledWith('marcas tapadas: sin red')
    expect(capa.ponerTapada).not.toHaveBeenCalled()
  })
})
