import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { crearRegistroDeRed, instalarMarcas, marcasConBytes, resumirCorridas, tablaDeCorridas } from '../../tools/rendimiento/marcas-lib.mjs'

const pedir = (red, id, url, t, pared = 1000 + t) => red.alPedir({ requestId: id, request: { url }, timestamp: t, wallTime: pared })

describe('el registro de red de la medición (#663)', () => {
  it('lista cada pedido con lo que ya viajó, y con el total exacto cuando termina', () => {
    // Arrange
    const red = crearRegistroDeRed()
    pedir(red, 'a', 'http://x/a.js', 1)
    pedir(red, 'b', 'http://x/b.pak', 2)
    pedir(red, 'c', 'http://x/c.webp', 3)

    // Act: `a` termina (el total trae las cabeceras), `b` sigue en curso y de `c` no llegó nada
    red.alRecibir({ requestId: 'a', timestamp: 1.5, encodedDataLength: 90 })
    red.alTerminar({ requestId: 'a', timestamp: 1.6, encodedDataLength: 100 })
    red.alRecibir({ requestId: 'b', timestamp: 2.5, encodedDataLength: 40 })
    red.alRecibir({ requestId: 'b', timestamp: 2.9, encodedDataLength: 60 })

    // Assert
    expect(red.lista()).toEqual([{ url: 'http://x/a.js', bytes: 100 }, { url: 'http://x/b.pak', bytes: 100 }, { url: 'http://x/c.webp', bytes: undefined }])
  })

  it('cuenta los bytes que habían viajado hasta un instante, sin lo que llegó después', () => {
    // Arrange
    const red = crearRegistroDeRed()
    pedir(red, 'a', 'http://x/a.js', 1)
    red.alRecibir({ requestId: 'a', timestamp: 1.5, encodedDataLength: 90 })
    red.alTerminar({ requestId: 'a', timestamp: 1.6, encodedDataLength: 100 })
    pedir(red, 'b', 'http://x/b.pak', 2)
    red.alRecibir({ requestId: 'b', timestamp: 2.5, encodedDataLength: 40 })
    red.alRecibir({ requestId: 'b', timestamp: 2.9, encodedDataLength: 60 })
    red.alTerminar({ requestId: 'b', timestamp: 3, encodedDataLength: 120 })

    // Act / Assert: antes de terminar se suman los trozos; después vale el total
    expect(red.hasta(0.5)).toEqual({ bytes: 0, pedidos: 0 })
    expect(red.hasta(1.55)).toEqual({ bytes: 90, pedidos: 1 })
    expect(red.hasta(2.6)).toEqual({ bytes: 140, pedidos: 2 })
    expect(red.hasta(3)).toEqual({ bytes: 220, pedidos: 2 })
  })

  it('dice qué viajó dentro de una ventana y cuáles pedidos empezaron en ella', () => {
    // Arrange: `a` venía de antes y sigue bajando; `b` empieza dentro de la ventana
    const red = crearRegistroDeRed()
    pedir(red, 'a', 'http://x/ciudad.pak', 1)
    red.alRecibir({ requestId: 'a', timestamp: 1.5, encodedDataLength: 50 })
    red.alRecibir({ requestId: 'a', timestamp: 5.5, encodedDataLength: 70 })
    pedir(red, 'b', 'http://x/plano/1946/crece.webp', 5.2)
    red.alTerminar({ requestId: 'b', timestamp: 5.8, encodedDataLength: 30 })

    // Act
    const ventana = red.entre(5, 6, 'http://x/')

    // Assert
    expect(ventana).toEqual({ bytes: 100, pedidos: 1, mayores: [{ url: 'plano/1946/crece.webp', bytes: 30 }] })
  })

  it('pasa del reloj de pared de la página al reloj de la red con el primer pedido', () => {
    // Arrange
    const red = crearRegistroDeRed()
    expect(red.aRelojDeRed(1_005_000)).toBeNull() // sin pedidos no hay con qué
    pedir(red, 'a', 'http://x/', 7, 1000)

    // Act / Assert: 1005 s de pared son 5 s después del pedido
    expect(red.aRelojDeRed(1_005_000)).toBeCloseTo(12)
  })

  it('vaciar olvida los pedidos (la segunda visita empieza de cero)', () => {
    const red = crearRegistroDeRed()
    pedir(red, 'a', 'http://x/a.js', 1)
    red.vaciar()
    expect(red.lista()).toEqual([])
  })
})

describe('las marcas con sus bytes (#663)', () => {
  it('fecha cada marca desde el inicio de la medición y le pone lo que había viajado', () => {
    // Arrange: la página nació (timeOrigin) 20 ms después de t0; el primer pedido salió en ese instante
    const red = crearRegistroDeRed()
    pedir(red, 'a', 'http://x/', 50, 10.02)
    red.alTerminar({ requestId: 'a', timestamp: 50.1, encodedDataLength: 500 })
    pedir(red, 'b', 'http://x/plano/primero.webp', 50.2, 10.22)
    red.alTerminar({ requestId: 'b', timestamp: 50.4, encodedDataLength: 1500 })

    // Act
    const marcas = marcasConBytes({ ms: { primerPlano: 300.4, centroListo: 900 }, origenMs: 10_020, t0: 10_000, red })

    // Assert
    expect(marcas).toEqual({
      primerPlano: { ms: 320, bytes: 500, pedidos: 1 },
      centroListo: { ms: 920, bytes: 2000, pedidos: 2 },
    })
  })
})

/** Una página de mentira: un reloj, cuadros que se piden y un `lab` con lo que mira el instrumento. */
function paginaFalsa() {
  let ahora = 0
  const pedidosDeCuadro = [], mensajes = [], oyentes = {}
  const lab = {
    renderer: { info: { render: { frame: 0 } } }, cam: {}, casasListas: false,
    camera: { matrixWorld: { elements: [0, 0, 0] } },
    planoBase: { puesto: -1 },
    casas: { baldosas: [] },
  }
  const intro = { visible: false }
  const entorno = {
    performance: { now: () => ahora },
    requestAnimationFrame: (f) => pedidosDeCuadro.push(f),
    MessageChannel: class {
      constructor() {
        this.port1 = {}
        this.port2 = { postMessage: () => mensajes.push(() => this.port1.onmessage?.()) }
      }
    },
    addEventListener: (tipo, f) => { oyentes[tipo] = f },
    document: { querySelector: () => (intro.visible ? {} : null) },
    lab,
  }
  const baldosa = (id, visible = true) => {
    const b = { id, pase: 0, subida: false, malla: { visible } }
    b.malla.onAfterRender = () => { b.subida = true }
    lab.casas.baldosas.push(b)
    return b
  }
  /** Un cuadro del navegador en `ms`: los callbacks pedidos, el dibujo del sitio (si `dibuja`) y los mensajes. */
  const cuadro = (ms, dibuja = true) => {
    ahora = ms
    for (const f of pedidosDeCuadro.splice(0)) f(ms)
    if (dibuja) {
      lab.renderer.info.render.frame++
      for (const b of lab.casas.baldosas) if (b.malla.visible) b.malla.onAfterRender()
    }
    for (const f of mensajes.splice(0)) f()
  }
  const evento = (tipo, timeStamp, tagName = 'CANVAS') => oyentes[tipo]?.({ timeStamp, target: { tagName } })
  return { entorno, lab, intro, baldosa, cuadro, evento, cuantosPedidos: () => pedidosDeCuadro.length }
}

describe('el instrumento que marca el arranque en la página (#663)', () => {
  it('viaja a la página por su texto: no usa nada de afuera', () => {
    // Arrange: como la recibe Playwright (addInitScript la manda con toString)
    const aislada = new Function(`return (${instalarMarcas.toString()})`)()
    const { entorno, lab, cuadro } = paginaFalsa()

    // Act
    aislada({ centro: [] }, entorno)
    lab.planoBase.puesto = 0
    cuadro(10); cuadro(20)

    // Assert
    expect(entorno.__marcas.ms.primerPlano).toBe(20)
  })

  it('el primer plano pintado es el primer cuadro dibujado con el plano ya puesto, sin esperar a lab.ready', () => {
    // Arrange
    const { entorno, lab, cuadro } = paginaFalsa()
    entorno.lab = undefined
    instalarMarcas({ centro: ['0,0'] }, entorno)

    // Act: cuadros sin `lab`, después con la cuadrícula provisoria, y por fin con el plano
    cuadro(10, false)
    entorno.lab = lab
    cuadro(20)
    expect(entorno.__marcas.ms.primerPlano).toBeUndefined()
    lab.planoBase.puesto = 0
    cuadro(30) // se ve que está puesto; este cuadro pudo dibujarse antes de que llegara
    cuadro(40)

    // Assert
    expect(entorno.__marcas.ms).toEqual({ primerPlano: 40 })
    expect(lab.ready).toBeUndefined()
  })

  it('si el plano ya estaba dibujado y la vista quedó quieta, igual lo marca', () => {
    const { entorno, lab, cuadro } = paginaFalsa()
    lab.planoBase.puesto = 0
    lab.renderer.info.render.frame = 3
    instalarMarcas({ centro: [] }, entorno)

    cuadro(10, false); cuadro(20, false); cuadro(30, false); cuadro(40, false)

    expect(entorno.__marcas.ms.primerPlano).toBe(40)
  })

  it('la primera baldosa visible es la primera que se dibuja, no la primera que llega', () => {
    // Arrange: una baldosa de otra época (no se dibuja) y después una que sí
    const pagina = paginaFalsa()
    instalarMarcas({ centro: ['0,0', '0,-1'] }, pagina.entorno)
    const oculta = pagina.baldosa('5,5', false)

    // Act
    pagina.cuadro(10); pagina.cuadro(20)
    expect(pagina.entorno.__marcas.ms.primeraBaldosa).toBeUndefined()
    pagina.baldosa('0,0')
    pagina.cuadro(30)

    // Assert: marcada en el mismo cuadro en que se dibujó, y el aviso del sitio sigue funcionando
    expect(pagina.entorno.__marcas.ms.primeraBaldosa).toBe(30)
    expect(oculta.subida).toBe(false)
    expect(pagina.lab.casas.baldosas[1].subida).toBe(true)
  })

  it('el centro está listo para mover con el plano pintado y sus baldosas dibujadas, y ahí deja de mirar', () => {
    // Arrange
    const pagina = paginaFalsa()
    instalarMarcas({ centro: ['0,0', '0,-1'] }, pagina.entorno)
    pagina.lab.planoBase.puesto = 0
    pagina.cuadro(10); pagina.cuadro(20)
    pagina.baldosa('0,0')
    pagina.cuadro(30)
    expect(pagina.entorno.__marcas.ms.centroListo).toBeUndefined()

    // Act
    pagina.baldosa('0,-1')
    pagina.cuadro(40)
    pagina.cuadro(50)

    // Assert
    expect(pagina.entorno.__marcas.ms).toEqual({ primerPlano: 20, primeraBaldosa: 30, centroListo: 40 })
    expect(pagina.entorno.__marcas.detenido).toBe(true)
    expect(pagina.cuantosPedidos()).toBe(0) // no sigue pidiendo cuadros: no estorba a lo que se mide después
  })

  it('sin las baldosas del centro (una copia sin ellas), vale cuando llegó la ciudad entera', () => {
    const pagina = paginaFalsa()
    instalarMarcas({ centro: ['0,0'] }, pagina.entorno)
    pagina.lab.planoBase.puesto = 0
    pagina.cuadro(10); pagina.cuadro(20)

    pagina.lab.casasListas = true
    pagina.cuadro(30)

    expect(pagina.entorno.__marcas.ms.centroListo).toBe(30)
  })

  it('anota cuándo se ve la bienvenida, aunque `lab` todavía no exista', () => {
    const pagina = paginaFalsa()
    pagina.entorno.lab = undefined
    instalarMarcas({ centro: [] }, pagina.entorno)

    pagina.cuadro(10, false)
    pagina.intro.visible = true
    pagina.cuadro(25, false)

    expect(pagina.entorno.__marcas.ms.bienvenida).toBe(25)
  })

  it('fecha la ciudad completa aunque llegue antes de cerrar la bienvenida', () => {
    const pagina = paginaFalsa()
    instalarMarcas({ conGesto: true }, pagina.entorno)
    pagina.lab.casasListas = true
    pagina.cuadro(100)
    expect(pagina.entorno.__marcas.ciudadCompletaMs).toBeUndefined()
    pagina.lab.arboles = {}
    pagina.cuadro(120)
    pagina.cuadro(900)
    expect(pagina.entorno.__marcas.ciudadCompletaMs).toBe(120)
  })

  it('el primer cuadro tras el gesto es el primero dibujado con la cámara ya movida', () => {
    // Arrange: el centro listo
    const pagina = paginaFalsa()
    instalarMarcas({ centro: ['0,0'], conGesto: true }, pagina.entorno)
    pagina.lab.planoBase.puesto = 0
    pagina.baldosa('0,0')
    pagina.cuadro(10); pagina.cuadro(20)
    expect(pagina.entorno.__marcas.detenido).toBe(false) // con gesto, sigue mirando

    // Act: un toque en un botón no cuenta; el arrastre sobre el lienzo sí
    pagina.evento('pointerdown', 90, 'BUTTON')
    pagina.evento('pointerdown', 100)
    pagina.evento('pointermove', 110)
    pagina.cuadro(120) // un cuadro con la cámara todavía donde estaba
    pagina.lab.camera.matrixWorld.elements = [1, 0, 0]
    pagina.cuadro(150)
    pagina.cuadro(160)
    pagina.cuadro(230)
    pagina.evento('pointerup', 235)
    pagina.cuadro(240)
    pagina.cuadro(250)

    // Assert
    expect(pagina.entorno.__marcas.gesto).toMatchObject({
      abajoMs: 100, movidoMs: 110, primerCuadroMs: 150, arribaMs: 235, cuadros: 3, mayorEsperaMs: 70, cerrado: true,
    })
    expect(pagina.entorno.__marcas.detenido).toBe(false)
    pagina.lab.casasListas = true
    pagina.lab.arboles = {}
    pagina.cuadro(300)
    expect(pagina.entorno.__marcas.ciudadCompletaMs).toBe(300)
    expect(pagina.entorno.__marcas.detenido).toBe(true)
  })
})

describe('el resumen de varias corridas (#663)', () => {
  it('da mediana, mínimo y máximo de cada número medido, por su ruta', () => {
    // Arrange
    const corridas = [
      { hitos: { listo: 900 }, marcas: { primerPlano: { ms: 300, bytes: 1000 } }, pedidos: { bytes: 50, mayores: [{ bytes: 9 }] }, cuadro: { centro: { medianaMs: 4.1, desglose: { x: 1 } } } },
      { hitos: { listo: 700 }, marcas: { primerPlano: { ms: 500, bytes: 1000 } }, pedidos: { bytes: 50, mayores: [] }, cuadro: { centro: { medianaMs: 3.9, desglose: { x: 2 } } } },
      { hitos: { listo: 800 }, marcas: { primerPlano: { ms: 400, bytes: 1200 } }, pedidos: { bytes: 60, mayores: [] }, cuadro: { centro: { medianaMs: null, desglose: { x: 3 } } } },
    ]

    // Act
    const resumen = resumirCorridas(corridas)

    // Assert: los arreglos y el desglose no entran; un valor sin medir no cuenta como corrida. La mediana es la
    // de rendimiento-lib (un valor de la muestra: con dos, el menor)
    expect(resumen).toEqual({
      'hitos.listo': { mediana: 800, min: 700, max: 900, n: 3 },
      'marcas.primerPlano.ms': { mediana: 400, min: 300, max: 500, n: 3 },
      'marcas.primerPlano.bytes': { mediana: 1000, min: 1000, max: 1200, n: 3 },
      'pedidos.bytes': { mediana: 50, min: 50, max: 60, n: 3 },
      'cuadro.centro.medianaMs': { mediana: 3.9, min: 3.9, max: 4.1, n: 2 },
    })
  })

  it('arma la tabla en Markdown, con el rango al lado de la mediana', () => {
    const tabla = tablaDeCorridas({ 'hitos.listo': { mediana: 800, min: 700, max: 900, n: 3 } })

    expect(tabla).toBe('| Qué | Mediana | Rango | Corridas |\n|---|---:|---:|---:|\n| `hitos.listo` | 800 | 700 – 900 | 3 |')
  })
})

describe('el JSON de la medición después de las marcas (#663)', () => {
  const GUION = readFileSync(new URL('../../tests/e2e/medir-rendimiento.mjs', import.meta.url), 'utf8')
  const claves = (texto) => texto.split(',').map((c) => c.split(':')[0].trim()).filter(Boolean)

  it('conserva cada clave de la serie histórica y solo agrega las nuevas', () => {
    // Arrange: el objeto que el guion escribe
    const [, cuerpo] = GUION.match(/const medicion = \{([\s\S]*?)\n\}/)

    // Act
    const escritas = claves(cuerpo)

    // Assert: las de specs/10 hasta el #663, con sus nombres de siempre, y las tres nuevas
    const deSiempre = ['url', 'gpu', 'conGpu', 'liviano', 'movil', 'calidad', 'ventana', 'año', 'hitos', 'tareas', 'pedidos', 'segundaVisita', 'memoria', 'vram', 'cuadro', 'detalleCasas']
    expect(escritas).toEqual(expect.arrayContaining(deSiempre))
    expect(escritas.filter((c) => !deSiempre.includes(c)).sort()).toEqual(['cambioDeEpoca', 'entrada', 'marcas'])
  })

  it('los hitos de siempre siguen siendo los mismos cinco', () => {
    const hitos = [...GUION.matchAll(/hito\('(\w+)'/g)].map((m) => m[1])

    expect(hitos.sort()).toEqual(['arboles', 'casas', 'lineaDeTiempo', 'listo', 'primerasCasas'])
  })
})
