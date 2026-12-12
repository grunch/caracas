import { describe, test, expect } from 'vitest'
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
 * poner su lienzo en #view cuando hay renderer, o marcar `body.sin-webgl` cuando no pudo crearlo.
 */
function arrancar() {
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
  new Function('window', 'fetch', 'document', 'MutationObserver', guion)(window, fetchFalso, document, MiradorFalso)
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
