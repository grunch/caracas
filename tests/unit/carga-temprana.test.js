import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'

// El script de index.html que pide los datos antes de que llegue el JS del visor (src/temprano.js lo recoge). No es
// un módulo: se prueba tal como viaja, corriéndolo con un `fetch` y un `window` de mentira.
const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
const guion = /<script>\n([\s\S]*?window\.__temprano = \{\}[\s\S]*?)<\/script>/.exec(html)[1]

const CENTRO = 'datos/ciudad-centro.pak'
const ENTERO = 'datos/ciudad.pak'
const RELIEVE = 'datos/relieve-compacto.bin'
const respuesta = (estado = 200) => new Response(estado === 200 ? new Uint8Array([1, 2, 3]) : null, { status: estado })
/** Deja correr las promesas encadenadas (ninguna espera un reloj). */
const asentar = async () => { for (let k = 0; k < 20; k++) await Promise.resolve() }

/**
 * Corre el script con una red y una página de mentira. Cada pedido queda pendiente hasta que el test lo responde, y
 * se rechaza si lo cancelan (como `fetch` con su `signal`). `visor` hace lo que hace src/main.js y el script mira:
 * poner su lienzo en #view cuando hay renderer, o marcar `body.sin-webgl` cuando no pudo crearlo. `busqueda`: la
 * de la dirección (`?esperacentro=ms`); `conServiceWorker`: un service worker ya controla la página.
 */
function arrancar(busqueda = '', { conServiceWorker = false } = {}) {
  const pedidos = []
  const fetchFalso = (url, opciones = {}) => {
    const pedido = { url, opciones, cancelado: false }
    pedido.promesa = new Promise((si, no) => {
      pedido.responder = si
      pedido.fallar = no
      opciones.signal?.addEventListener('abort', () => { pedido.cancelado = true; no(new DOMException('cancelado', 'AbortError')) })
    })
    pedidos.push(pedido)
    return pedido.promesa
  }
  const pagina = { lienzo: null, sinWebgl: false }
  const miradores = new Set()
  class MiradorFalso {
    constructor(alCambiar) { this.alCambiar = alCambiar }
    observe() { miradores.add(this) }
    disconnect() { miradores.delete(this) }
  }
  const document = {
    body: { classList: { contains: (clase) => clase === 'sin-webgl' && pagina.sinWebgl } },
    getElementById: (id) => ({ id }),
    querySelector: (selector) => (selector === '#view canvas' ? pagina.lienzo : null),
  }
  const avisar = () => { for (const m of [...miradores]) m.alCambiar([], m) }
  const visor = {
    ponerLienzo() { pagina.lienzo = { tagName: 'CANVAS' }; avisar() },
    quedarSinWebgl() { pagina.sinWebgl = true; avisar() },
    otroCambio: avisar, // algo más cambia en lo que el script mira
  }
  const window = {}
  const navigator = { serviceWorker: { controller: conServiceWorker ? {} : null } }
  new Function('window', 'fetch', 'document', 'MutationObserver', 'location', 'navigator', guion)(window, fetchFalso, document, MiradorFalso, { search: busqueda }, navigator)
  const de = (url) => pedidos.filter((p) => p.url === url)
  return { window, pedidos, de, tempranos: window.__temprano, visor }
}

describe('el script de index.html: la ciudad entera espera al renderer (#663)', () => {
  test('con el centro ya bajado, el pak entero no sale mientras el visor no tenga renderer', async () => {
    // Arrange
    const { de, visor } = arrancar()

    // Act: el centro llega; el visor todavía no creó el renderer
    de(CENTRO)[0].responder(respuesta())
    await asentar()

    // Assert
    expect(de(ENTERO)).toHaveLength(0)

    // Act: hay renderer
    visor.ponerLienzo()
    await asentar()

    // Assert
    expect(de(ENTERO)).toHaveLength(1)
  })

  test('con renderer, el pak entero sigue esperando a que el centro termine de bajar', async () => {
    const { de, visor } = arrancar()

    visor.ponerLienzo()
    await asentar()
    expect(de(ENTERO)).toHaveLength(0)

    de(CENTRO)[0].responder(respuesta())
    await asentar()
    expect(de(ENTERO)).toHaveLength(1)
  })

  test('un release sin pak del centro (404) o un centro que falla no retienen al entero', async () => {
    for (const soltar of [(p) => p.responder(respuesta(404)), (p) => p.fallar(new TypeError('red'))]) {
      const { de, visor } = arrancar()
      visor.ponerLienzo()
      soltar(de(CENTRO)[0])
      await asentar()
      expect(de(ENTERO)).toHaveLength(1)
    }
  })

  test('el pak entero se pide una sola vez, y lo que cambie antes en la página no lo adelanta', async () => {
    const { de, visor } = arrancar()
    de(CENTRO)[0].responder(respuesta())
    visor.otroCambio()
    await asentar()
    expect(de(ENTERO)).toHaveLength(0)
    visor.ponerLienzo()
    visor.otroCambio()
    await asentar()
    expect(de(ENTERO)).toHaveLength(1)
  })

  test('el centro que entrega es el pak completo, legible una vez', async () => {
    const { de, tempranos } = arrancar()
    de(CENTRO)[0].responder(respuesta())
    const r = await tempranos[CENTRO]
    expect(r.ok).toBe(true)
    expect([...new Uint8Array(await r.arrayBuffer())]).toEqual([1, 2, 3])
  })
})

describe('el script de index.html: sin WebGL se corta el 3D (#663)', () => {
  test('no se pide el pak entero, ni después de que el centro termine', async () => {
    const { de, visor } = arrancar()
    de(CENTRO)[0].responder(respuesta())
    await asentar()

    visor.quedarSinWebgl()
    await asentar()

    expect(de(ENTERO)).toHaveLength(0)
  })

  test('cancela el centro y el relieve que todavía bajan, y deja lo que usan el aviso y el «Acerca»', async () => {
    const { de, visor } = arrancar()

    visor.quedarSinWebgl()
    await asentar()

    expect(de(CENTRO)[0].cancelado).toBe(true)
    expect(de(RELIEVE)[0].cancelado).toBe(true)
    expect(de('datos/ciudad.json')[0].cancelado).toBe(false)
    expect(de('datos/crece.json')[0].cancelado).toBe(false)
    expect(de(ENTERO)).toHaveLength(0)
    expect(de('datos/relieve.bin')).toHaveLength(0) // el clásico tampoco sale como respaldo de un compacto cancelado
  })

  test('los pedidos cortados no dejan rechazos sin atender', async () => {
    const sueltos = []
    const anotar = (e) => sueltos.push(e)
    process.on('unhandledRejection', anotar)
    const { visor } = arrancar()
    visor.quedarSinWebgl()
    await new Promise((ok) => setTimeout(ok, 20))
    process.off('unhandledRejection', anotar)
    expect(sueltos).toEqual([])
  })
})

describe('el script de index.html: el centro que no avanza no retiene a la ciudad (#663)', () => {
  const ESPERA = 8000 // el límite por omisión
  /** Una respuesta 200 cuyo cuerpo entrega el test trozo a trozo; si cancelan el pedido, la lectura falla. */
  function conCuerpoRetenido(pedido) {
    let control
    const cuerpo = new ReadableStream({ start(c) { control = c } })
    pedido.opciones.signal?.addEventListener('abort', () => { try { control.error(new DOMException('cancelado', 'AbortError')) } catch { /* ya cerrado */ } })
    pedido.responder(new Response(cuerpo, { status: 200, headers: { 'content-type': 'application/octet-stream' } }))
    return { trozo: (bytes) => control.enqueue(new Uint8Array(bytes)), cerrar: () => control.close() }
  }
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  test('sin respuesta del centro, al vencer el límite se cancela y sale el pak entero, una sola vez', async () => {
    // Arrange
    const { de, visor, tempranos } = arrancar()
    visor.ponerLienzo()

    // Act: casi todo el límite sin noticias
    await vi.advanceTimersByTimeAsync(ESPERA - 1)

    // Assert: todavía se lo espera
    expect(de(CENTRO)[0].cancelado).toBe(false)
    expect(de(ENTERO)).toHaveLength(0)

    // Act: vence
    await vi.advanceTimersByTimeAsync(2)

    // Assert
    expect(de(CENTRO)[0].cancelado).toBe(true)
    expect(de(ENTERO)).toHaveLength(1)
    // el visor recibe un «no está» que no se reintenta (src/temprano.js): no vuelve a pedir el centro
    const r = await tempranos[CENTRO]
    expect(r.ok).toBe(false)
    expect(r.status).toBeGreaterThanOrEqual(400)
    expect(r.status).toBeLessThan(500)

    // Act: pasa mucho más tiempo
    await vi.advanceTimersByTimeAsync(10 * ESPERA)

    // Assert: ni otro pak entero ni otro centro
    expect(de(ENTERO)).toHaveLength(1)
    expect(de(CENTRO)).toHaveLength(1)
  })

  test('un cuerpo que no sigue la señal del fetch también se corta al vencer el plazo', async () => {
    const { de, visor, tempranos } = arrancar()
    visor.ponerLienzo()
    const cancelar = vi.fn()
    de(CENTRO)[0].responder(new Response(new ReadableStream({ cancel: cancelar })))
    await vi.advanceTimersByTimeAsync(ESPERA + 2)
    expect(de(ENTERO)).toHaveLength(1)
    expect(cancelar).toHaveBeenCalledOnce()
    expect((await tempranos[CENTRO]).status).toBe(408)
  })

  test('cabeceras que llegan sin cuerpo: el límite corre igual desde las cabeceras', async () => {
    const { de, visor, tempranos } = arrancar()
    visor.ponerLienzo()
    await vi.advanceTimersByTimeAsync(ESPERA - 1000)
    conCuerpoRetenido(de(CENTRO)[0]) // llegan las cabeceras y nada más

    await vi.advanceTimersByTimeAsync(ESPERA - 1)
    expect(de(ENTERO)).toHaveLength(0) // las cabeceras cuentan como actividad

    await vi.advanceTimersByTimeAsync(2)
    expect(de(CENTRO)[0].cancelado).toBe(true)
    expect(de(ENTERO)).toHaveLength(1)
    expect((await tempranos[CENTRO]).ok).toBe(false)
  })

  test('un centro lento pero con progreso no se cancela, aunque tarde varias veces el límite', async () => {
    const { de, visor, tempranos } = arrancar()
    visor.ponerLienzo()
    const cuerpo = conCuerpoRetenido(de(CENTRO)[0])

    // un trozo cada tres cuartos del límite, diez veces
    for (let k = 0; k < 10; k++) {
      await vi.advanceTimersByTimeAsync(ESPERA * 0.75)
      cuerpo.trozo([k])
    }
    expect(de(CENTRO)[0].cancelado).toBe(false)
    expect(de(ENTERO)).toHaveLength(0) // el entero no compite con un centro que avanza

    cuerpo.cerrar()
    await vi.advanceTimersByTimeAsync(0)
    expect(de(ENTERO)).toHaveLength(1)
    const r = await tempranos[CENTRO]
    expect(r.ok).toBe(true)
    expect([...new Uint8Array(await r.arrayBuffer())]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])

    // el reloj quedó apagado: nada se cancela después
    await vi.advanceTimersByTimeAsync(10 * ESPERA)
    expect(de(CENTRO)[0].cancelado).toBe(false)
    expect(de(ENTERO)).toHaveLength(1)
  })

  test('un cuerpo que empieza y se detiene se cancela al límite contado desde el último trozo', async () => {
    const { de, visor } = arrancar()
    visor.ponerLienzo()
    const cuerpo = conCuerpoRetenido(de(CENTRO)[0])
    await vi.advanceTimersByTimeAsync(ESPERA / 2)
    cuerpo.trozo([1])

    await vi.advanceTimersByTimeAsync(ESPERA - 1)
    expect(de(ENTERO)).toHaveLength(0)

    await vi.advanceTimersByTimeAsync(2)
    expect(de(CENTRO)[0].cancelado).toBe(true)
    expect(de(ENTERO)).toHaveLength(1)
  })

  test('un error del centro (404 o la red) suelta al entero enseguida, sin esperar el límite, y apaga el reloj', async () => {
    for (const soltar of [(p) => p.responder(respuesta(404)), (p) => p.fallar(new TypeError('red'))]) {
      const { de, visor } = arrancar()
      visor.ponerLienzo()
      soltar(de(CENTRO)[0])
      await vi.advanceTimersByTimeAsync(0)
      expect(de(ENTERO)).toHaveLength(1)

      await vi.advanceTimersByTimeAsync(10 * ESPERA)
      expect(de(CENTRO)[0].cancelado).toBe(false)
      expect(de(ENTERO)).toHaveLength(1)
    }
  })

  test('una llegada tardía, después del límite, no cambia nada: ni otro entero ni un centro a destiempo', async () => {
    const { de, visor, tempranos } = arrancar()
    visor.ponerLienzo()
    await vi.advanceTimersByTimeAsync(ESPERA + 1)
    expect(de(ENTERO)).toHaveLength(1)

    // Act: el servidor contesta al fin (el pedido ya está cancelado)
    de(CENTRO)[0].responder(respuesta())
    await vi.advanceTimersByTimeAsync(ESPERA)

    // Assert
    expect(de(ENTERO)).toHaveLength(1)
    expect((await tempranos[CENTRO]).ok).toBe(false)
  })

  test('si el centro venció antes de que hubiera renderer, el entero sale al haberlo; sin WebGL, nunca', async () => {
    const con = arrancar()
    await vi.advanceTimersByTimeAsync(ESPERA + 1)
    expect(con.de(ENTERO)).toHaveLength(0)
    con.visor.ponerLienzo()
    await vi.advanceTimersByTimeAsync(0)
    expect(con.de(ENTERO)).toHaveLength(1)

    const sin = arrancar()
    sin.visor.quedarSinWebgl()
    await vi.advanceTimersByTimeAsync(10 * ESPERA)
    expect(sin.de(CENTRO)[0].cancelado).toBe(true)
    expect(sin.de(ENTERO)).toHaveLength(0)
  })

  test('el límite es configurable con ?esperacentro=ms; un valor que no sirve deja el de siempre', async () => {
    const corto = arrancar('?sinintro&esperacentro=500')
    corto.visor.ponerLienzo()
    await vi.advanceTimersByTimeAsync(499)
    expect(corto.de(ENTERO)).toHaveLength(0)
    await vi.advanceTimersByTimeAsync(2)
    expect(corto.de(ENTERO)).toHaveLength(1)

    for (const malo of ['?esperacentro=', '?esperacentro=nada', '?esperacentro=-5', '?esperacentro=0', '?esperacentro=Infinity']) {
      const { de, visor } = arrancar(malo)
      visor.ponerLienzo()
      await vi.advanceTimersByTimeAsync(ESPERA - 1)
      expect(de(ENTERO), malo).toHaveLength(0)
      await vi.advanceTimersByTimeAsync(2)
      expect(de(ENTERO), malo).toHaveLength(1)
    }
  })

  // revisión de Codex en #668: el service worker de hoy entrega un dato nuevo recién cuando lo bajó entero y comprobó
  // su sha (src/cache-datos.js, `guardarDato`). Hasta ahí la página no ve ni las cabeceras, aunque la descarga avance
  test('con un service worker al mando, el centro sin cabeceras se espera cuatro veces el límite', async () => {
    const { de, visor } = arrancar('', { conServiceWorker: true })
    visor.ponerLienzo()

    // Act: pasa el límite de siempre, y bastante más, sin cabeceras
    await vi.advanceTimersByTimeAsync(4 * ESPERA - 1)

    // Assert: se lo sigue esperando
    expect(de(CENTRO)[0].cancelado).toBe(false)
    expect(de(ENTERO)).toHaveLength(0)

    // Act: vence el plazo largo
    await vi.advanceTimersByTimeAsync(2)

    // Assert: tampoco retiene a la ciudad para siempre
    expect(de(CENTRO)[0].cancelado).toBe(true)
    expect(de(ENTERO)).toHaveLength(1)
  })

  test('con un service worker al mando, desde las cabeceras corre el límite de siempre', async () => {
    const { de, visor } = arrancar('', { conServiceWorker: true })
    visor.ponerLienzo()
    await vi.advanceTimersByTimeAsync(2 * ESPERA)
    conCuerpoRetenido(de(CENTRO)[0])

    await vi.advanceTimersByTimeAsync(ESPERA - 1)
    expect(de(ENTERO)).toHaveLength(0)

    await vi.advanceTimersByTimeAsync(2)
    expect(de(CENTRO)[0].cancelado).toBe(true)
    expect(de(ENTERO)).toHaveLength(1)
  })

  test('avisa por la consola que el centro se dejó de esperar', async () => {
    const avisos = vi.spyOn(console, 'warn').mockImplementation(() => {})
    arrancar()
    await vi.advanceTimersByTimeAsync(ESPERA + 1)
    expect(avisos).toHaveBeenCalledTimes(1)
    expect(avisos.mock.calls[0][0]).toMatch(/centro/)
    avisos.mockRestore()
  })
})

describe('lo que el script de index.html mira en el visor (#663)', () => {
  // el script no recibe una llamada del visor: mira dos cosas que src/main.js ya hace. Si cambian, la ciudad entera
  // no se pediría nunca (o se pediría sin WebGL): que cambien juntas
  const main = readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8')
  const sinWebgl = readFileSync(new URL('../../src/sin-webgl.js', import.meta.url), 'utf8')

  test('con renderer, el visor pone su lienzo en #view', () => {
    expect(main).toMatch(/getElementById\('view'\)\.appendChild\(renderer\.domElement\)/)
    expect(html).toMatch(/<div id="view"><\/div>/)
    expect(guion).toContain("'#view canvas'")
  })

  test('sin WebGL, el aviso (y su respaldo) marcan body.sin-webgl', () => {
    expect(sinWebgl).toMatch(/body\.classList\.add\('sin-webgl'\)/)
    expect(main).toMatch(/body\.classList\.add\('sin-webgl'\)/)
    expect(guion).toContain("classList.contains('sin-webgl')")
  })
})
