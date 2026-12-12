import { describe, it, expect, vi } from 'vitest'
import {
  CACHE_APP, CACHE_DATOS, huellasDelManifiesto, rutaEnElSitio, claveDeDato, claseDePedido, clavesQueSobran, crearServidor, sha256Hex,
} from '../../src/cache-datos.js'

const raiz = 'https://caracas.city/'
const manifiesto = (sha = 'aaa') => ({ archivos: { 'public/datos/ciudad.pak': sha, 'public/plano/chico.webp': 'bbb', 'otra/cosa': 'ccc', 'public/datos/raro': 7 } })

describe('huellasDelManifiesto', () => {
  it('la ruta servida de cada archivo de public/, con su sha', () => {
    expect([...huellasDelManifiesto(manifiesto())]).toEqual([['datos/ciudad.pak', 'aaa'], ['plano/chico.webp', 'bbb']])
  })
  it('sin manifiesto o sin archivos, ninguna', () => {
    expect(huellasDelManifiesto(null).size).toBe(0)
    expect(huellasDelManifiesto({}).size).toBe(0)
  })
})

describe('rutaEnElSitio y claveDeDato', () => {
  it('la ruta dentro de la raíz, también si el sitio vive en una carpeta', () => {
    expect(rutaEnElSitio('https://caracas.city/datos/ciudad.pak?x=1', raiz)).toBe('datos/ciudad.pak')
    expect(rutaEnElSitio('https://grunch.github.io/caracas/plano/f/3_2.webp', 'https://grunch.github.io/caracas/')).toBe('plano/f/3_2.webp')
    expect(rutaEnElSitio('https://caracas.city/plano/a%20b.webp', raiz)).toBe('plano/a b.webp')
  })
  it('null para otro origen o fuera de la raíz', () => {
    expect(rutaEnElSitio('https://nominatim.openstreetmap.org/search', raiz)).toBe(null)
    expect(rutaEnElSitio('https://grunch.github.io/otro/x', 'https://grunch.github.io/caracas/')).toBe(null)
  })
  it('la clave lleva el sha: cambia cuando cambia el archivo', () => {
    expect(claveDeDato('datos/ciudad.pak', 'aaa', raiz)).toBe('https://caracas.city/datos/ciudad.pak?sha256=aaa')
    expect(claveDeDato('datos/ciudad.pak', 'zzz', raiz)).not.toBe(claveDeDato('datos/ciudad.pak', 'aaa', raiz))
  })
})

describe('claseDePedido', () => {
  const contexto = { raiz, huellas: huellasDelManifiesto(manifiesto()) }
  const de = (url, extra = {}) => claseDePedido({ url: new URL(url, raiz).href, ...extra }, contexto)
  it('clasifica la página, el manifiesto, el JS con hash y los datos del manifiesto', () => {
    expect(de('', { navegacion: true })).toBe('pagina')
    expect(de('edificios.html', { navegacion: true })).toBe('pagina')
    expect(de('datos/manifiesto.json')).toBe('manifiesto')
    expect(de('assets/main-Bc6wvkuy.js')).toBe('app')
    expect(de('datos/ciudad.pak')).toBe('dato')
  })
  it('lo demás lo atiende el navegador: otros métodos, otros orígenes y lo que el manifiesto no nombra', () => {
    expect(de('datos/ciudad.pak', { metodo: 'POST' })).toBe(null)
    expect(de('https://nominatim.openstreetmap.org/search?q=x')).toBe(null)
    expect(de('datos/desconocido.bin')).toBe(null)
    expect(de('sw.js')).toBe(null)
  })
})

describe('clavesQueSobran', () => {
  it('las claves cuyo sha ya no es el del manifiesto, o cuyo archivo ya no está', () => {
    const huellas = huellasDelManifiesto(manifiesto('nuevo'))
    const claves = [claveDeDato('datos/ciudad.pak', 'aaa', raiz), claveDeDato('datos/ciudad.pak', 'nuevo', raiz), claveDeDato('plano/chico.webp', 'bbb', raiz), claveDeDato('plano/viejo.webp', 'x', raiz)]
    expect(clavesQueSobran(claves, huellas, raiz)).toEqual([claves[0], claves[3]])
  })
})

/** Una CacheStorage de mentira, en memoria. */
function cachesFalsas() {
  const todas = new Map()
  return {
    todas,
    async open(nombre) {
      if (!todas.has(nombre)) todas.set(nombre, new Map())
      const m = todas.get(nombre)
      return {
        async match(clave) { return m.get(clave) },
        async put(clave, r) { m.set(clave, r) },
        async keys() { return [...m.keys()].map((url) => ({ url })) },
        async delete(clave) { return m.delete(clave) },
      }
    },
    async keys() { return [...todas.keys()] },
    async delete(nombre) { return todas.delete(nombre) },
  }
}
/** El sha de mentira de cada cuerpo publicado (el de verdad lo calcula sha256Hex sobre los bytes). */
const huellaFalsa = async (r) => (r.cuerpo.startsWith('pak ') ? r.cuerpo.slice(4) : r.cuerpo === 'chico' ? 'bbb' : `sha de ${r.cuerpo}`)
const respuesta = (cuerpo, ok = true) => ({ ok, cuerpo, clone() { return this }, async json() { return JSON.parse(cuerpo) } })
const pedido = (ruta, extra = {}) => ({ url: new URL(ruta, raiz).href, method: 'GET', mode: 'cors', ...extra })

/** Una red de mentira: `archivos` es lo que hay publicado ahora; anota cada pedido. */
function redFalsa(archivos) {
  const red = {
    archivos, pedidos: [], caida: false,
    pedir: vi.fn(async (p, opciones) => {
      const url = typeof p === 'string' ? p : p.url
      red.pedidos.push([url.replace(raiz, ''), opciones?.cache ?? null])
      if (red.caida) throw new Error('sin conexión')
      const ruta = url.replace(raiz, '')
      return ruta in red.archivos ? respuesta(red.archivos[ruta]) : respuesta('no está', false)
    }),
  }
  return red
}
const publicado = (sha) => ({
  '': '<html>', 'datos/manifiesto.json': JSON.stringify(manifiesto(sha)), 'datos/ciudad.pak': `pak ${sha}`,
  'plano/chico.webp': 'chico', 'assets/main-abc.js': 'js', 'datos/desconocido.bin': 'x',
})

/** Una promesa que se cumple cuando el test la suelta. */
function retenida() {
  let soltar
  const promesa = new Promise((ok) => { soltar = ok })
  return { promesa, soltar }
}
/** Deja correr lo que ya puede correr (las promesas cumplidas), sin soltar nada retenido. */
const dejarCorrer = () => new Promise((ok) => setTimeout(ok))
/** Hace que el manifiesto tarde en llegar: el pedido sale y queda anotado, pero su respuesta espera a `soltar()`. */
function retenerManifiesto(red) {
  const manifiestoRetenido = retenida()
  const pedirDeVerdad = red.pedir.getMockImplementation()
  red.pedir.mockImplementation(async (p, opciones) => {
    const r = pedirDeVerdad(p, opciones)
    r.catch(() => {}) // si la red está caída, el fallo se entrega igual al soltar
    if (String(p.url ?? p).endsWith('datos/manifiesto.json')) await manifiestoRetenido.promesa
    return r
  })
  return manifiestoRetenido.soltar
}

describe('crearServidor', () => {
  it('un dato se baja una vez (revalidando) y después sale de la caché', async () => {
    const red = redFalsa(publicado('aaa'))
    const s = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    expect(red.pedidos).toEqual([['datos/manifiesto.json', 'no-cache'], ['datos/ciudad.pak', 'no-cache']])
  })
  it('el JS con hash se guarda para siempre', async () => {
    const red = redFalsa(publicado('aaa'))
    const s = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
    await s.responder(pedido('assets/main-abc.js'))
    await s.responder(pedido('assets/main-abc.js'))
    expect(red.pedidos.filter(([u]) => u.startsWith('assets/'))).toHaveLength(1)
  })
  it('lo que no es suyo devuelve null y no se guarda', async () => {
    const red = redFalsa(publicado('aaa'))
    const caches = cachesFalsas()
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
    expect(await s.responder(pedido('datos/desconocido.bin'))).toBe(null)
    expect(await s.responder({ url: 'https://nominatim.openstreetmap.org/search', method: 'GET', mode: 'cors' })).toBe(null)
    expect(caches.todas.get(CACHE_DATOS)?.size ?? 0).toBe(0)
  })
  it('si la caché no puede guardar (cuota llena), lo que bajó de la red llega igual (revisión de #178)', async () => {
    const red = redFalsa(publicado('aaa'))
    const caches = cachesFalsas()
    const abrir = caches.open.bind(caches)
    caches.open = async (nombre) => ({ ...(await abrir(nombre)), async put() { throw new DOMException('lleno', 'QuotaExceededError') } })
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
    expect((await s.responder(pedido('', { mode: 'navigate' }))).cuerpo).toBe('<html>')
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    expect((await s.responder(pedido('assets/main-abc.js'))).cuerpo).toBe('js')
  })
  it('si la caché ni siquiera se puede abrir, la red responde igual (revisión de #178)', async () => {
    const red = redFalsa(publicado('aaa'))
    const caches = { ...cachesFalsas(), async open() { throw new DOMException('lleno', 'QuotaExceededError') } }
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
    expect((await s.responder(pedido('', { mode: 'navigate' }))).cuerpo).toBe('<html>')
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    expect((await s.responder(pedido('assets/main-abc.js'))).cuerpo).toBe('js')
  })
  it('un dato cuyos bytes no son los del manifiesto (una publicación a medias) se entrega pero no se guarda (revisión de #178)', async () => {
    const red = redFalsa({ ...publicado('aaa'), 'datos/ciudad.pak': 'pak viejo' })
    const caches = cachesFalsas()
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak viejo')
    expect(caches.todas.get(CACHE_DATOS)?.size ?? 0).toBe(0)
    // cuando la publicación termina, el que corresponde se baja y se guarda
    red.archivos['datos/ciudad.pak'] = 'pak aaa'
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    expect(caches.todas.get(CACHE_DATOS).size).toBe(1)
    expect(red.pedidos.filter(([u]) => u === 'datos/ciudad.pak')).toHaveLength(2)
  })
  it('una respuesta fallida no se guarda', async () => {
    const red = redFalsa({ ...publicado('aaa'), 'datos/ciudad.pak': undefined })
    delete red.archivos['datos/ciudad.pak']
    const caches = cachesFalsas()
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
    expect((await s.responder(pedido('datos/ciudad.pak'))).ok).toBe(false)
    expect(caches.todas.get(CACHE_DATOS).size).toBe(0)
  })
  it('después de publicar datos nuevos, la visita siguiente baja solo lo que cambió y borra lo viejo', async () => {
    const red = redFalsa(publicado('aaa'))
    const caches = cachesFalsas()
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
    await s.responder(pedido('', { mode: 'navigate' }))
    await s.responder(pedido('datos/ciudad.pak'))
    await s.responder(pedido('plano/chico.webp'))
    red.archivos = publicado('nuevo')
    red.pedidos.length = 0
    // otra visita: la navegación renueva el manifiesto
    expect((await s.responder(pedido('', { mode: 'navigate' }))).cuerpo).toBe('<html>')
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak nuevo')
    expect((await s.responder(pedido('plano/chico.webp'))).cuerpo).toBe('chico')
    expect(red.pedidos.map(([u]) => u)).toEqual(['datos/manifiesto.json', '', 'datos/ciudad.pak'])
    await new Promise((ok) => setTimeout(ok))
    expect([...caches.todas.get(CACHE_DATOS).keys()].sort()).toEqual([claveDeDato('datos/ciudad.pak', 'nuevo', raiz), claveDeDato('plano/chico.webp', 'bbb', raiz)])
  })
  describe('la página no espera el manifiesto (#663)', () => {
    /** Un servidor con una visita ya hecha: la página, el JS y un dato quedaron guardados. */
    async function trasUnaVisita() {
      const red = redFalsa(publicado('aaa'))
      const s = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
      await s.responder(pedido('', { mode: 'navigate' }))
      await s.responder(pedido('assets/main-abc.js'))
      await s.responder(pedido('datos/ciudad.pak'))
      await dejarCorrer()
      red.pedidos.length = 0
      return { red, s }
    }
    it('al navegar salen a la vez el pedido de la página y el del manifiesto, y la página llega sin esperarlo', async () => {
      const { red, s } = await trasUnaVisita()
      const soltar = retenerManifiesto(red)
      const pagina = s.responder(pedido('', { mode: 'navigate' }))
      // todavía no corrió ni una promesa: los dos pedidos ya salieron
      expect(red.pedidos.map(([u]) => u)).toEqual(['datos/manifiesto.json', ''])
      expect((await pagina).cuerpo).toBe('<html>')
      soltar()
    })
    it('con el manifiesto retenido se sirve el JS guardado, y un dato espera su sha', async () => {
      const { red, s } = await trasUnaVisita()
      const soltar = retenerManifiesto(red)
      await s.responder(pedido('', { mode: 'navigate' }))
      expect((await s.responder(pedido('assets/main-abc.js'))).cuerpo).toBe('js')
      let dato = 'espera'
      const llega = s.responder(pedido('datos/ciudad.pak')).then((r) => { dato = r.cuerpo })
      await dejarCorrer()
      expect(dato).toBe('espera')
      soltar()
      await llega
      expect(dato).toBe('pak aaa')
      // nada de lo guardado se volvió a pedir
      expect(red.pedidos.map(([u]) => u)).toEqual(['datos/manifiesto.json', ''])
    })
    it('el dato que esperaba usa las huellas de esa renovación, no las de la visita anterior', async () => {
      const { red, s } = await trasUnaVisita()
      red.archivos = publicado('nuevo')
      const soltar = retenerManifiesto(red)
      await s.responder(pedido('', { mode: 'navigate' }))
      const llega = s.responder(pedido('datos/ciudad.pak'))
      await dejarCorrer()
      soltar()
      expect((await llega).cuerpo).toBe('pak nuevo')
    })
    it('un JS con hash que no estaba guardado se baja sin esperar el manifiesto', async () => {
      const { red, s } = await trasUnaVisita()
      red.archivos['assets/otro-def.js'] = 'otro js'
      const soltar = retenerManifiesto(red)
      await s.responder(pedido('', { mode: 'navigate' }))
      expect((await s.responder(pedido('assets/otro-def.js'))).cuerpo).toBe('otro js')
      soltar()
    })
    it('lo que no es del sitio ni es un GET se descarta sin esperar; lo demás espera a saber si es un dato', async () => {
      const { red, s } = await trasUnaVisita()
      const soltar = retenerManifiesto(red)
      await s.responder(pedido('', { mode: 'navigate' }))
      expect(await s.responder({ url: 'https://nominatim.openstreetmap.org/search', method: 'GET', mode: 'cors' })).toBe(null)
      expect(await s.responder(pedido('datos/ciudad.pak', { method: 'POST' }))).toBe(null)
      let clase = 'espera'
      const llega = s.responder(pedido('datos/desconocido.bin')).then((r) => { clase = r })
      await dejarCorrer()
      expect(clase).toBe('espera')
      soltar()
      await llega
      expect(clase).toBe(null)
    })
    it('la renovación del manifiesto se entrega para que el service worker siga vivo hasta que termine', async () => {
      const { red, s } = await trasUnaVisita()
      const soltar = retenerManifiesto(red)
      const enSegundoPlano = []
      await s.responder(pedido('', { mode: 'navigate' }), { enSegundoPlano: (p) => enSegundoPlano.push(p) })
      expect(enSegundoPlano).toHaveLength(1)
      let terminada = false
      enSegundoPlano[0].then(() => { terminada = true })
      await dejarCorrer()
      expect(terminada).toBe(false)
      soltar()
      expect([...(await enSegundoPlano[0])]).toEqual([['datos/ciudad.pak', 'aaa'], ['plano/chico.webp', 'bbb']])
      // un pedido que no navega no renueva nada: no entrega trabajo pendiente
      await s.responder(pedido('datos/ciudad.pak'), { enSegundoPlano: (p) => enSegundoPlano.push(p) })
      expect(enSegundoPlano).toHaveLength(1)
    })
    it('sin conexión y con el manifiesto retenido, la página sale de lo guardado', async () => {
      const { red, s } = await trasUnaVisita()
      const soltar = retenerManifiesto(red)
      red.caida = true
      expect((await s.responder(pedido('', { mode: 'navigate' }))).cuerpo).toBe('<html>')
      soltar()
      expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    })
  })
  it('sin conexión, la página, el manifiesto y los datos salen de lo guardado', async () => {
    const red = redFalsa(publicado('aaa'))
    const s = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
    await s.responder(pedido('', { mode: 'navigate' }))
    await s.responder(pedido('datos/ciudad.pak'))
    red.caida = true
    expect((await s.responder(pedido('', { mode: 'navigate' }))).cuerpo).toBe('<html>')
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    expect((await s.responder(pedido('datos/manifiesto.json'))).cuerpo).toContain('aaa')
  })
  it('sin conexión y sin nada guardado, la página falla como fallaría sin service worker', async () => {
    const red = redFalsa(publicado('aaa'))
    red.caida = true
    const s = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
    await expect(s.responder(pedido('', { mode: 'navigate' }))).rejects.toThrow('sin conexión')
    // y sin manifiesto no se guarda ningún dato
    expect(await s.responder(pedido('datos/ciudad.pak'))).toBe(null)
  })
  it('guarda lo que la página bajó antes de que el service worker la tomara, y lo demás lo deja', async () => {
    const red = redFalsa(publicado('aaa'))
    const caches = cachesFalsas()
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
    const urls = ['datos/ciudad.pak', 'assets/main-abc.js', 'datos/desconocido.bin', 'https://nominatim.openstreetmap.org/search'].map((u) => new URL(u, raiz).href)
    expect(await s.guardarLoBajado(urls)).toBe(2)
    red.pedidos.length = 0
    // la visita siguiente ya no los pide
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    expect((await s.responder(pedido('assets/main-abc.js'))).cuerpo).toBe('js')
    expect(red.pedidos).toEqual([])
  })
  it('si uno no se puede bajar, sigue con los demás', async () => {
    const red = redFalsa(publicado('aaa'))
    const s = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
    await s.huellas()
    const pedirDeVerdad = red.pedir.getMockImplementation()
    red.pedir.mockImplementation(async (p, o) => { if (String(p.url ?? p).includes('ciudad.pak')) throw new Error('se cortó'); return pedirDeVerdad(p, o) })
    expect(await s.guardarLoBajado(['datos/ciudad.pak', 'plano/chico.webp'].map((u) => new URL(u, raiz).href))).toBe(1)
  })
  it('al activarse borra las cachés de versiones anteriores y deja las suyas y las ajenas', async () => {
    const caches = cachesFalsas()
    for (const n of ['caracas-app-v0', 'caracas-datos-v0', CACHE_APP, CACHE_DATOS, 'otra-cosa']) await caches.open(n)
    await crearServidor({ huellaDe: huellaFalsa, caches, pedir: async () => respuesta('{}'), raiz }).borrarCachesViejas()
    expect((await caches.keys()).sort()).toEqual([CACHE_APP, CACHE_DATOS, 'otra-cosa'].sort())
  })
})

describe('sha256Hex', () => {
  it('el sha256 de los bytes de la respuesta, en hexadecimal, sin consumirla', async () => {
    const r = new Response('hola')
    expect(await sha256Hex(r)).toBe('b221d9dbb083a7f33428d7c2a3c3198ae925614d70210e28716ccaa7cd4ddb79')
    expect(await r.text()).toBe('hola')
  })
})
