import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  CACHE_APP, CACHE_DATOS, COPIAS_A_LA_VEZ, huellasDelManifiesto, rutaEnElSitio, claveDeDato, claseDePedido, clavesQueSobran, crearServidor, sha256Hex,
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
/** Cuántas copias (`clone`) se sacaron de las respuestas de mentira en este test. */
let copias = 0
beforeEach(() => { copias = 0 })
const respuesta = (cuerpo, ok = true) => ({ ok, cuerpo, clone() { copias++; return this }, async json() { return JSON.parse(cuerpo) } })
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
    await dejarCorrer()
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    expect(red.pedidos).toEqual([['datos/manifiesto.json', 'no-cache'], ['datos/ciudad.pak', 'no-cache']])
  })
  it('el JS con hash se guarda para siempre', async () => {
    const red = redFalsa(publicado('aaa'))
    const s = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
    await s.responder(pedido('assets/main-abc.js'))
    await dejarCorrer()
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
    await dejarCorrer()
    expect(caches.todas.get(CACHE_DATOS)?.size ?? 0).toBe(0)
    // cuando la publicación termina, el que corresponde se baja y se guarda
    red.archivos['datos/ciudad.pak'] = 'pak aaa'
    expect((await s.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak aaa')
    await dejarCorrer()
    expect(caches.todas.get(CACHE_DATOS).size).toBe(1)
    expect(red.pedidos.filter(([u]) => u === 'datos/ciudad.pak')).toHaveLength(2)
  })
  it('una respuesta fallida no se guarda', async () => {
    const red = redFalsa({ ...publicado('aaa'), 'datos/ciudad.pak': undefined })
    delete red.archivos['datos/ciudad.pak']
    const caches = cachesFalsas()
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
    expect((await s.responder(pedido('datos/ciudad.pak'))).ok).toBe(false)
    await dejarCorrer()
    expect(caches.todas.get(CACHE_DATOS).size).toBe(0)
  })
  it('después de publicar datos nuevos, la visita siguiente baja solo lo que cambió y borra lo viejo', async () => {
    const red = redFalsa(publicado('aaa'))
    const caches = cachesFalsas()
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
    await s.responder(pedido('', { mode: 'navigate' }))
    await s.responder(pedido('datos/ciudad.pak'))
    await s.responder(pedido('plano/chico.webp'))
    await dejarCorrer()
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
      s.responder(pedido('', { mode: 'navigate' }), { enSegundoPlano: (p) => enSegundoPlano.push(p) })
      // lo primero que entrega, antes de ceder el turno, es la renovación
      expect(enSegundoPlano).toHaveLength(1)
      let terminada = false
      enSegundoPlano[0].then(() => { terminada = true })
      await dejarCorrer()
      expect(terminada).toBe(false)
      soltar()
      expect([...(await enSegundoPlano[0])]).toEqual([['datos/ciudad.pak', 'aaa'], ['plano/chico.webp', 'bbb']])
      // un pedido que no navega y sale de lo guardado no renueva ni guarda nada: no entrega trabajo pendiente
      await Promise.all(enSegundoPlano)
      const deUnDato = []
      await s.responder(pedido('datos/ciudad.pak'), { enSegundoPlano: (p) => deUnDato.push(p) })
      expect(deUnDato).toEqual([])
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
  describe('lo bajado se entrega sin esperar a guardarlo (#663)', () => {
    /** Una CacheStorage de mentira cuyas escrituras esperan a `soltar()`; anota sus claves y cuántas hubo a la vez (del JS y los datos). */
    function cachesLentas() {
      const caches = cachesFalsas()
      const abrir = caches.open.bind(caches)
      const escritura = retenida()
      const cuenta = { claves: [], enCurso: 0, aLaVez: 0 }
      caches.open = async (nombre) => {
        const cache = await abrir(nombre)
        return {
          ...cache,
          async put(clave, r) {
            cuenta.claves.push(clave.replace(raiz, ''))
            // el tope de copias es para el JS y los datos: la página y el manifiesto no cuentan
            const cuenta1 = /assets\/|sha256=/.test(clave) ? 1 : 0
            cuenta.aLaVez = Math.max(cuenta.aLaVez, cuenta.enCurso += cuenta1)
            await escritura.promesa
            cuenta.enCurso -= cuenta1
            return cache.put(clave, r)
          },
        }
      }
      return { caches, cuenta, soltar: escritura.soltar }
    }
    /** Lo que `responder` deja en marcha, para esperarlo. */
    function segundoPlano() {
      const pendientes = []
      return { pendientes, opciones: { enSegundoPlano: (p) => pendientes.push(p) }, terminar: () => Promise.all(pendientes) }
    }
    const guardadas = (caches, nombre) => [...(caches.todas.get(nombre)?.keys() ?? [])].map((c) => c.replace(raiz, '')).sort()
    const conAssets = (n) => Object.fromEntries(Array.from({ length: n }, (_, k) => [`assets/a${k + 1}.js`, `js ${k + 1}`]))

    it('la página, el JS y un dato llegan aunque ninguna escritura haya terminado, y después quedan guardados', async () => {
      const red = redFalsa(publicado('aaa'))
      const { caches, soltar } = cachesLentas()
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      expect((await s.responder(pedido('', { mode: 'navigate' }), plano.opciones)).cuerpo).toBe('<html>')
      expect((await s.responder(pedido('assets/main-abc.js'), plano.opciones)).cuerpo).toBe('js')
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak aaa')
      await dejarCorrer()
      expect([guardadas(caches, CACHE_APP), guardadas(caches, CACHE_DATOS)]).toEqual([[], []])
      soltar()
      await plano.terminar()
      expect(guardadas(caches, CACHE_APP)).toEqual(['', 'assets/main-abc.js', 'datos/manifiesto.json'])
      expect(guardadas(caches, CACHE_DATOS)).toEqual(['datos/ciudad.pak?sha256=aaa'])
    })
    it('un dato llega sin esperar a que se calcule su sha, y no se guarda hasta tenerlo', async () => {
      const red = redFalsa(publicado('aaa'))
      const caches = cachesFalsas()
      const sha = retenida()
      const s = crearServidor({ huellaDe: async (r) => { await sha.promesa; return huellaFalsa(r) }, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak aaa')
      await dejarCorrer()
      expect(guardadas(caches, CACHE_DATOS)).toEqual([])
      sha.soltar()
      await plano.terminar()
      expect(guardadas(caches, CACHE_DATOS)).toEqual(['datos/ciudad.pak?sha256=aaa'])
    })
    it('sha incorrecto: el dato se entrega, no queda bajo esa huella y lo pendiente termina sin error', async () => {
      const red = redFalsa({ ...publicado('aaa'), 'datos/ciudad.pak': 'pak viejo' })
      const caches = cachesFalsas()
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak viejo')
      await expect(plano.terminar()).resolves.toBeDefined()
      expect(guardadas(caches, CACHE_DATOS)).toEqual([])
    })
    it('si el cuerpo no se puede leer para calcular el sha, el dato no se guarda', async () => {
      const red = redFalsa(publicado('aaa'))
      const caches = cachesFalsas()
      const s = crearServidor({ huellaDe: async () => { throw new TypeError('se cortó') }, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak aaa')
      await expect(plano.terminar()).resolves.toBeDefined()
      expect(guardadas(caches, CACHE_DATOS)).toEqual([])
    })
    it('cuota llena: todo se entrega, lo pendiente termina sin error y cada escritura fallida devuelve su lugar', async () => {
      const red = redFalsa(publicado('aaa'))
      const caches = cachesFalsas()
      const abrir = caches.open.bind(caches)
      caches.open = async (nombre) => ({ ...(await abrir(nombre)), async put() { throw new DOMException('lleno', 'QuotaExceededError') } })
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz, copiasALaVez: 1 })
      const plano = segundoPlano()
      await s.huellas()
      await dejarCorrer() // la escritura del manifiesto, que también falla, ya devolvió el único lugar
      for (const [ruta, cuerpo] of [['datos/ciudad.pak', 'pak aaa'], ['plano/chico.webp', 'chico'], ['assets/main-abc.js', 'js']]) {
        expect((await s.responder(pedido(ruta), plano.opciones)).cuerpo).toBe(cuerpo)
        await expect(plano.terminar()).resolves.toBeDefined()
      }
      // el manifiesto y los tres pedidos: con un solo lugar, cada uno encontró el suyo libre
      expect(copias).toBe(4)
      expect(red.pedidos.map(([u]) => u)).toEqual(['datos/manifiesto.json', 'datos/ciudad.pak', 'plano/chico.webp', 'assets/main-abc.js'])
    })
    it('cambio de release mientras se guardaba: el dato del release anterior no queda guardado', async () => {
      const red = redFalsa(publicado('aaa'))
      const caches = cachesFalsas()
      let sha = null
      const s = crearServidor({ huellaDe: async (r) => { await sha?.promesa; return huellaFalsa(r) }, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      await s.responder(pedido('', { mode: 'navigate' }), plano.opciones)
      sha = retenida()
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak aaa')
      // otra pestaña navega: ya hay un release nuevo
      red.archivos = publicado('nuevo')
      await s.responder(pedido('', { mode: 'navigate' }), plano.opciones)
      await dejarCorrer()
      sha.soltar()
      await plano.terminar()
      expect(guardadas(caches, CACHE_DATOS)).toEqual([])
      // el del release nuevo sí, bajo su sha
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak nuevo')
      await plano.terminar()
      expect(guardadas(caches, CACHE_DATOS)).toEqual(['datos/ciudad.pak?sha256=nuevo'])
    })
    it('dos pestañas piden el mismo dato a la vez: las dos lo reciben y se copia y se escribe una sola vez', async () => {
      const red = redFalsa(publicado('aaa'))
      const { caches, cuenta, soltar } = cachesLentas()
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      await s.huellas()
      const antes = copias
      const [una, otra] = await Promise.all([s.responder(pedido('datos/ciudad.pak'), plano.opciones), s.responder(pedido('datos/ciudad.pak'), plano.opciones)])
      expect([una.cuerpo, otra.cuerpo]).toEqual(['pak aaa', 'pak aaa'])
      expect(copias - antes).toBe(1)
      soltar()
      await plano.terminar()
      expect(cuenta.claves.filter((c) => c.startsWith('datos/ciudad.pak'))).toEqual(['datos/ciudad.pak?sha256=aaa'])
      // después, cualquiera de las dos lo recibe de lo guardado
      red.pedidos.length = 0
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak aaa')
      expect(red.pedidos).toEqual([])
    })
    it('a lo sumo `copiasALaVez` copias a la vez: lo demás se entrega sin copiar y se vuelve a pedir cuando hay lugar', async () => {
      const red = redFalsa({ ...publicado('aaa'), ...conAssets(5) })
      const { caches, cuenta, soltar } = cachesLentas()
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz, copiasALaVez: 2 })
      const plano = segundoPlano()
      const rutas = Object.keys(conAssets(5))
      const respuestas = await Promise.all(rutas.map((ruta) => s.responder(pedido(ruta), plano.opciones)))
      // las cinco llegaron, con dos escrituras en curso y ninguna terminada
      expect(respuestas.map((r) => r.cuerpo)).toEqual(['js 1', 'js 2', 'js 3', 'js 4', 'js 5'])
      await dejarCorrer()
      expect([copias, cuenta.enCurso, guardadas(caches, CACHE_APP)]).toEqual([2, 2, []])
      expect(red.pedidos.map(([u]) => u)).toEqual(rutas)
      soltar()
      await plano.terminar()
      expect(red.pedidos.map(([u]) => u)).toEqual([...rutas, 'assets/a3.js', 'assets/a4.js', 'assets/a5.js'])
      expect([copias, cuenta.aLaVez]).toEqual([2, 2])
      expect(guardadas(caches, CACHE_APP)).toEqual(rutas)
    })
    it(`sin decirle otra cosa, el tope es de ${COPIAS_A_LA_VEZ} copias`, async () => {
      const red = redFalsa({ ...publicado('aaa'), ...conAssets(COPIAS_A_LA_VEZ + 2) })
      const { caches, soltar } = cachesLentas()
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      await Promise.all(Object.keys(conAssets(COPIAS_A_LA_VEZ + 2)).map((ruta) => s.responder(pedido(ruta), plano.opciones)))
      expect(copias).toBe(COPIAS_A_LA_VEZ)
      soltar()
      await plano.terminar()
      expect(guardadas(caches, CACHE_APP)).toHaveLength(COPIAS_A_LA_VEZ + 2)
    })
    it('si lo que quedó para después no se puede volver a bajar, no se guarda y lo pendiente termina sin error', async () => {
      const red = redFalsa({ ...publicado('aaa'), ...conAssets(2) })
      const { caches, soltar } = cachesLentas()
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz, copiasALaVez: 1 })
      const plano = segundoPlano()
      await Promise.all(['assets/a1.js', 'assets/a2.js'].map((ruta) => s.responder(pedido(ruta), plano.opciones)))
      red.caida = true
      soltar()
      await expect(plano.terminar()).resolves.toBeDefined()
      expect(guardadas(caches, CACHE_APP)).toEqual(['assets/a1.js'])
      // y la próxima vez que se pide, se guarda
      red.caida = false
      await s.responder(pedido('assets/a2.js'), plano.opciones)
      await plano.terminar()
      expect(guardadas(caches, CACHE_APP)).toEqual(['assets/a1.js', 'assets/a2.js'])
    })
    it('si el evento ya no admite trabajo pendiente, la respuesta llega igual y se guarda', async () => {
      const red = redFalsa(publicado('aaa'))
      const caches = cachesFalsas()
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      const enSegundoPlano = () => { throw new DOMException('el evento ya terminó', 'InvalidStateError') }
      expect((await s.responder(pedido('', { mode: 'navigate' }), { enSegundoPlano })).cuerpo).toBe('<html>')
      expect((await s.responder(pedido('datos/ciudad.pak'), { enSegundoPlano })).cuerpo).toBe('pak aaa')
      await dejarCorrer()
      expect(guardadas(caches, CACHE_DATOS)).toEqual(['datos/ciudad.pak?sha256=aaa'])
    })
    it('si la respuesta no se deja copiar, llega igual y no deja ningún lugar ocupado', async () => {
      const red = redFalsa({ ...publicado('aaa'), ...conAssets(1) })
      const caches = cachesFalsas()
      const sinCopia = vi.fn(async () => ({ ok: true, cuerpo: 'js', clone() { throw new TypeError('ya tiene quien la lea') } }))
      const pedir = (p, opciones) => (String(p.url ?? p).endsWith('main-abc.js') ? sinCopia() : red.pedir(p, opciones))
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir, raiz, copiasALaVez: 1 })
      const plano = segundoPlano()
      expect((await s.responder(pedido('assets/main-abc.js'), plano.opciones)).cuerpo).toBe('js')
      expect(plano.pendientes).toEqual([])
      // el único lugar sigue libre: lo siguiente se copia y se guarda
      expect((await s.responder(pedido('assets/a1.js'), plano.opciones)).cuerpo).toBe('js 1')
      await plano.terminar()
      expect(guardadas(caches, CACHE_APP)).toEqual(['assets/a1.js'])
    })
    /** Una CacheStorage de mentira donde cada escritura de `ruta` espera su propia promesa, en orden de llegada. */
    function cachesConEscriturasRetenidas(ruta, cuantas) {
      const caches = cachesFalsas()
      const abrir = caches.open.bind(caches)
      const esperas = Array.from({ length: cuantas }, retenida)
      let llegadas = 0
      caches.open = async (nombre) => {
        const cache = await abrir(nombre)
        return {
          ...cache,
          async put(clave, r) {
            if (clave === new URL(ruta, raiz).href) await esperas[llegadas++]?.promesa
            return cache.put(clave, r)
          },
        }
      }
      return { caches, soltar: (k) => esperas[k].soltar() }
    }
    it.each(['', 'index.html?x=1', 'negrunch.jpg'])('la copia inicial lenta de %s no reemplaza la más reciente', async (ruta) => {
      const red = redFalsa({ ...publicado('aaa'), [ruta]: 'primera' })
      const { caches, soltar } = cachesConEscriturasRetenidas(ruta, 2)
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      const entrada = pedido(ruta, ruta === 'negrunch.jpg' ? {} : { mode: 'navigate' })
      const primera = s.guardarLoBajado([entrada.url])
      await dejarCorrer()
      red.archivos[ruta] = 'nueva'
      expect((await s.responder(entrada, plano.opciones)).cuerpo).toBe('nueva')
      await dejarCorrer()
      soltar(1)
      await dejarCorrer()
      soltar(0)
      await primera
      await plano.terminar()
      red.caida = true
      expect((await s.responder(entrada, plano.opciones)).cuerpo).toBe('nueva')
    })
    it('cambio de release con la escritura del manifiesto anterior pendiente: queda guardado el manifiesto nuevo (revisión de #665)', async () => {
      const red = redFalsa(publicado('aaa'))
      const { caches, soltar } = cachesConEscriturasRetenidas('datos/manifiesto.json', 2)
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      await s.responder(pedido('', { mode: 'navigate' }), plano.opciones)
      await dejarCorrer()
      // otra navegación, ya con un release nuevo, mientras el manifiesto anterior sigue escribiéndose
      red.archivos = publicado('nuevo')
      await s.responder(pedido('', { mode: 'navigate' }), plano.opciones)
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak nuevo')
      await dejarCorrer()
      // las dos escrituras terminan, la más nueva primero si de la caché dependiera
      soltar(1)
      soltar(0)
      await plano.terminar()
      expect(caches.todas.get(CACHE_APP).get(new URL('datos/manifiesto.json', raiz).href).cuerpo).toContain('nuevo')
      // una recarga sin conexión encuentra el manifiesto nuevo y, con él, el dato que quedó guardado
      red.caida = true
      expect((await s.responder(pedido('', { mode: 'navigate' }), plano.opciones)).cuerpo).toBe('<html>')
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak nuevo')
    })
    it('dos navegaciones seguidas con la escritura de la página pendiente: queda guardada la última página (revisión de #665)', async () => {
      const red = redFalsa(publicado('aaa'))
      const { caches, soltar } = cachesConEscriturasRetenidas('', 2)
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      await s.responder(pedido('', { mode: 'navigate' }), plano.opciones)
      await dejarCorrer()
      red.archivos[''] = '<html nuevo>'
      expect((await s.responder(pedido('', { mode: 'navigate' }), plano.opciones)).cuerpo).toBe('<html nuevo>')
      await dejarCorrer()
      soltar(1)
      soltar(0)
      await plano.terminar()
      expect(caches.todas.get(CACHE_APP).get(raiz).cuerpo).toBe('<html nuevo>')
    })
    it('una renovación vieja que responde tarde no reemplaza el manifiesto nuevo ni borra sus datos', async () => {
      const red = redFalsa(publicado('aaa'))
      const caches = cachesFalsas()
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      const plano = segundoPlano()
      const original = red.pedir.getMockImplementation()
      const soltar = retenerManifiesto(red)
      const anterior = s.huellas({ renovar: true, ...plano.opciones })
      red.pedir.mockImplementation(original)
      red.archivos = publicado('bbb')
      await s.huellas({ renovar: true, ...plano.opciones })
      await s.responder(pedido('datos/ciudad.pak'), plano.opciones)
      await plano.terminar()
      soltar()
      await anterior
      await plano.terminar()
      await dejarCorrer()
      red.caida = true
      const offline = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz })
      expect((await offline.huellas()).get('datos/ciudad.pak')).toBe('bbb')
      expect((await offline.responder(pedido('datos/ciudad.pak'))).cuerpo).toBe('pak bbb')
    })

    it('sin lugar de copia, el manifiesto y la página que quedan guardados son los que se usaron, no otros pedidos después (revisión de #665)', async () => {
      const red = redFalsa({ ...publicado('aaa'), ...conAssets(1) })
      const { caches, soltar } = cachesConEscriturasRetenidas('assets/a1.js', 1)
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz, copiasALaVez: 1 })
      const plano = segundoPlano()
      // el único lugar lo ocupa la escritura de un JS
      await s.responder(pedido('assets/a1.js'), plano.opciones)
      expect((await s.responder(pedido('', { mode: 'navigate' }), plano.opciones)).cuerpo).toBe('<html>')
      expect((await s.responder(pedido('datos/ciudad.pak'), plano.opciones)).cuerpo).toBe('pak aaa')
      await dejarCorrer()
      // sale un release nuevo antes de que se libere el lugar
      red.archivos = { ...publicado('nuevo'), '': '<html nuevo>' }
      soltar(0)
      await plano.terminar()
      const enApp = (ruta) => caches.todas.get(CACHE_APP).get(new URL(ruta, raiz).href).cuerpo
      expect(enApp('datos/manifiesto.json')).toContain('aaa')
      expect(enApp('')).toBe('<html>')
      // ni el manifiesto ni la página se volvieron a pedir
      expect(red.pedidos.map(([u]) => u).filter((u) => u === '' || u === 'datos/manifiesto.json')).toEqual(['datos/manifiesto.json', ''])
    })
    it('lo que la página avisa que bajó espera su lugar como lo demás, y no repite lo que ya se está guardando', async () => {
      const red = redFalsa({ ...publicado('aaa'), ...conAssets(3) })
      const { caches, cuenta, soltar } = cachesLentas()
      const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: red.pedir, raiz, copiasALaVez: 1 })
      const plano = segundoPlano()
      await s.responder(pedido('assets/a1.js'), plano.opciones)
      const avisado = s.guardarLoBajado(['assets/a1.js', 'assets/a2.js', 'assets/a3.js'].map((u) => new URL(u, raiz).href))
      await dejarCorrer()
      // a1 ya tiene quien lo guarde; a2 espera el lugar que ocupa a1
      expect(red.pedidos.map(([u]) => u).filter((u) => u.startsWith('assets/'))).toEqual(['assets/a1.js'])
      soltar()
      expect(await avisado).toBe(3)
      await plano.terminar()
      expect([cuenta.aLaVez, cuenta.claves.filter((c) => c.startsWith('assets/'))]).toEqual([1, ['assets/a1.js', 'assets/a2.js', 'assets/a3.js']])
    })
  })
  it('sin conexión, la página, el manifiesto y los datos salen de lo guardado', async () => {
    const red = redFalsa(publicado('aaa'))
    const s = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
    await s.responder(pedido('', { mode: 'navigate' }))
    await s.responder(pedido('datos/ciudad.pak'))
    await dejarCorrer()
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
  it('lo recién bajado sale de la caché HTTP, sin revalidarlo: su sha ya dice si sirve (#663)', async () => {
    const red = redFalsa(publicado('aaa'))
    const s = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
    await s.guardarLoBajado([new URL('datos/ciudad.pak', raiz).href])
    expect(red.pedidos).toEqual([['datos/manifiesto.json', 'no-cache'], ['datos/ciudad.pak', null]])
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

describe('limpiarApp: el JS de otros builds no se acumula (#663)', () => {
  const VIGENTES = ['AAAAAAA1', 'BBBB-_B2']
  const deAhora = ['assets/main-AAAAAAA1.js', 'assets/main-BBBB-_B2.css']
  const deAntes = ['assets/main-ZZZZZZZ9.js', 'assets/volar-modo-YY-_YYY8.js']
  const SOLA = { quien: 'la que avisa', ventanas: async () => ['la que avisa'] }
  const url = (ruta) => new URL(ruta, raiz).href
  async function conGuardado(opciones = {}) {
    const caches = cachesFalsas()
    const app = await caches.open(CACHE_APP)
    for (const r of [...deAhora, ...deAntes, 'datos/manifiesto.json', '']) await app.put(url(r), respuesta(r))
    await (await caches.open(CACHE_DATOS)).put(claveDeDato('datos/ciudad.pak', 'aaa', raiz), respuesta('pak aaa'))
    const s = crearServidor({ huellaDe: huellaFalsa, caches, pedir: async () => respuesta('{}'), raiz, huellasDelBuild: VIGENTES, ...opciones })
    return { s, quedan: async () => (await app.keys()).map((k) => k.url.replace(raiz, '')), datos: caches.todas.get(CACHE_DATOS) }
  }

  it('borra los assets cuyo hash no es de este build, y nada más', async () => {
    const { s, quedan, datos } = await conGuardado()
    expect(await s.limpiarApp(deAhora.map(url), SOLA)).toBe(2)
    expect(await quedan()).toEqual([...deAhora, 'datos/manifiesto.json', ''])
    expect(datos.size).toBe(1)
  })
  it('con otra pestaña abierta no borra: puede ser de un build anterior y pedir todavía sus módulos', async () => {
    const { s, quedan } = await conGuardado()
    expect(await s.limpiarApp(deAhora.map(url), { quien: 'la que avisa', ventanas: async () => ['la que avisa', 'otra'] })).toBe(0)
    expect(await quedan()).toHaveLength(6)
  })
  it('si la que avisó se cerró y queda una sola, vieja, no borra: todavía puede pedir sus módulos', async () => {
    const { s, quedan } = await conGuardado()
    expect(await s.limpiarApp(deAhora.map(url), { quien: 'la que avisa', ventanas: async () => ['la vieja'] })).toBe(0)
    expect(await quedan()).toHaveLength(6)
  })
  it('si no se sabe quién avisó, no borra', async () => {
    const { s, quedan } = await conGuardado()
    expect(await s.limpiarApp(deAhora.map(url), { quien: undefined, ventanas: async () => [undefined] })).toBe(0)
    expect(await quedan()).toHaveLength(6)
  })
  it.each([
    ['la página que avisa es de otro build (o el service worker todavía es el de antes)', [...deAhora, deAntes[0]]],
    ['la página no dice de qué build es', ['datos/ciudad.pak']],
  ])('no borra si %s', async (_, urls) => {
    const { s, quedan } = await conGuardado()
    expect(await s.limpiarApp(urls.map(url), SOLA)).toBe(0)
    expect(await quedan()).toHaveLength(6)
  })
  it('sin la lista del build no borra nada', async () => {
    const { s, quedan } = await conGuardado({ huellasDelBuild: [] })
    expect(await s.limpiarApp(deAhora.map(url), SOLA)).toBe(0)
    expect(await quedan()).toHaveLength(6)
  })
})

describe('sha256Hex', () => {
  it('el sha256 de los bytes de la respuesta, en hexadecimal, sin consumirla', async () => {
    const r = new Response('hola')
    expect(await sha256Hex(r)).toBe('b221d9dbb083a7f33428d7c2a3c3198ae925614d70210e28716ccaa7cd4ddb79')
    expect(await r.text()).toBe('hola')
  })
})

it('guarda la entrada del sitio al instalarse y recupera la misma visita sin conexión',async()=>{
  const ruta='?detalleZona=1&ensayoEpocas'
  const red=redFalsa({...publicado('aaa'),[ruta]:'<html>visita'})
  const servidor=crearServidor({huellaDe:huellaFalsa,caches:cachesFalsas(),pedir:red.pedir,raiz})
  expect(await servidor.guardarLoBajado([pedido(ruta).url,'https://example.org/'])).toBe(1)
  red.caida=true
  expect((await servidor.responder(pedido(ruta,{mode:'navigate'}))).cuerpo).toBe('<html>visita')
})

it('la firma abre sin red y toma la foto actual al volver la conexión',async()=>{
  const ruta='negrunch.jpg'
  const red=redFalsa({...publicado('aaa'),[ruta]:'foto'})
  const servidor=crearServidor({huellaDe:huellaFalsa,caches:cachesFalsas(),pedir:red.pedir,raiz})
  expect(await servidor.guardarLoBajado([pedido(ruta).url])).toBe(1)
  red.caida=true
  expect((await servidor.responder(pedido(ruta))).cuerpo).toBe('foto')
  red.caida=false
  red.archivos[ruta]='nueva'
  expect((await servidor.responder(pedido(ruta))).cuerpo).toBe('nueva')
})

it('conserva dos versiones de la ropa precargada y los datos verificados al volver sin red', async () => {
  const ropa = ['assets/ropa-01234567.js', 'assets/ropa-89abcdef.js']
  const red = redFalsa({ ...publicado('aaa'), [ropa[0]]: 'anterior', [ropa[1]]: 'actual' })
  const servidor = crearServidor({ huellaDe: huellaFalsa, caches: cachesFalsas(), pedir: red.pedir, raiz })
  const urls = [...ropa, 'datos/ciudad.pak', 'datos/desconocido.bin'].map(ruta => pedido(ruta).url)
  expect(await servidor.guardarLoBajado(urls)).toBe(3)
  red.caida = true
  for (const ruta of [...ropa, 'datos/ciudad.pak'])
    expect((await servidor.responder(pedido(ruta))).cuerpo).toBe(red.archivos[ruta])
  expect(await servidor.responder(pedido('datos/desconocido.bin'))).toBeNull()
  expect(red.pedidos).toHaveLength(4)
})
