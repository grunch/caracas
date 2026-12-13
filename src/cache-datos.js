/**
 * La caché del service worker (src/sw.js), en lógica pura para poder probarla:
 * - el JS y el CSS que construye Vite llevan un hash en el nombre: se guardan y no se vuelven a pedir, hasta que un
 *   build nuevo deja de usarlos (`limpiarApp`);
 * - los datos (datos/, plano/, fotos/) no llevan hash, pero datos/manifiesto.json trae el sha256 de cada
 *   uno: se guardan con ese sha en la clave, así un archivo solo se vuelve a bajar cuando cambió, y un
 *   `datos:publicar` nunca deja a nadie con datos viejos;
 * - la página y el manifiesto se piden siempre a la red (son chicos) y la copia guardada solo sirve sin conexión.
 *   Al navegar salen los dos pedidos a la vez: la página y el JS no esperan el manifiesto, solo los datos, que
 *   necesitan su sha.
 * - lo que llega de la red se entrega enseguida y se guarda aparte (`crearServidor`).
 * GitHub Pages sirve todo con diez minutos de caché: sin esto, quien vuelve al rato revalida cada archivo.
 */

export const CACHE_APP = 'caracas-app-v1'
export const CACHE_DATOS = 'caracas-datos-v1'
export const RUTA_MANIFIESTO = 'datos/manifiesto.json'
const PREFIJO_PUBLICO = 'public/'
const SIN_HUELLAS = new Map()

/** El manifiesto ({ archivos: { 'public/datos/x': sha256 } }) → Map de la ruta servida ('datos/x') a su sha. */
export function huellasDelManifiesto(manifiesto) {
  const huellas = new Map()
  for (const [ruta, sha] of Object.entries(manifiesto?.archivos ?? {})) {
    if (typeof sha === 'string' && ruta.startsWith(PREFIJO_PUBLICO)) huellas.set(ruta.slice(PREFIJO_PUBLICO.length), sha)
  }
  return huellas
}

/** La ruta de un pedido dentro del sitio ('datos/ciudad.pak'), o null si es de otro origen o de fuera de la raíz. */
export function rutaEnElSitio(url, raiz) {
  const [u, r] = [new URL(url), new URL(raiz)]
  if (u.origin !== r.origin || !u.pathname.startsWith(r.pathname)) return null
  return decodeURIComponent(u.pathname.slice(r.pathname.length))
}

/** La clave con que se guarda un dato: su URL con el sha del manifiesto. */
export const claveDeDato = (ruta, sha, raiz) => new URL(`${ruta}?sha256=${sha}`, raiz).href

/**
 * Qué hacer con un pedido: 'pagina' (red primero), 'manifiesto' (red primero, y renueva las huellas), 'app'
 * (guardado para siempre: lleva hash), 'dato' (guardado por su sha) o null (el navegador lo atiende solo).
 */
export function claseDePedido({ url, metodo = 'GET', navegacion = false }, { raiz, huellas }) {
  if (metodo !== 'GET') return null
  const ruta = rutaEnElSitio(url, raiz)
  if (ruta === null) return null
  if (navegacion) return 'pagina'
  if (ruta === RUTA_MANIFIESTO) return 'manifiesto'
  if (ruta.startsWith('assets/')) return 'app'
  if (huellas.has(ruta)) return 'dato'
  return null
}

/** De las claves guardadas en la caché de datos, las que ya no corresponden a ningún archivo del manifiesto. */
export function clavesQueSobran(claves, huellas, raiz) {
  const vigentes = new Set([...huellas].map(([ruta, sha]) => claveDeDato(ruta, sha, raiz)))
  return claves.filter((clave) => !vigentes.has(clave))
}

/** El hash que Vite le pone al nombre de un asset («main-Bc6wvkuy.js» → «Bc6wvkuy»); null si no lleva. */
export const huellaDeAsset = (ruta) => /-([\w-]{8})\.\w+$/.exec(ruta)?.[1] ?? null

/** El sha256 de los bytes de una respuesta, en hexadecimal (la respuesta queda sin leer). */
export async function sha256Hex(respuesta) {
  const bytes = await respuesta.clone().arrayBuffer()
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Cuántas respuestas se leen a la vez para guardarlas: cada una retiene su cuerpo en memoria mientras tanto. */
export const COPIAS_A_LA_VEZ = 6

/**
 * El que atiende los pedidos. `caches`: la CacheStorage; `pedir`: fetch; `raiz`: el alcance del service worker;
 * `huellaDe(respuesta)`: el sha256 de sus bytes (para no guardar un dato bajo un sha que no es el suyo).
 * `huellasDelBuild`: los hashes de los assets del build de este service worker (src/sw.js).
 * `responder(pedido)` devuelve la promesa de la respuesta, o null si ese pedido no es asunto suyo.
 *
 * Lo que llega de la red se entrega enseguida y se guarda aparte: quien pidió no espera ni la lectura del
 * cuerpo, ni su sha, ni la escritura. Lo que se guarda es una copia (`clone`), y a lo sumo `copiasALaVez` a la
 * vez; lo que llega sin lugar se entrega sin copiar y se vuelve a pedir cuando hay lugar (recién bajado, está
 * en la caché HTTP del navegador, como en `guardarLoBajado`). El tope es para el JS y los datos, que no cambian
 * bajo su clave; la página y el manifiesto, chicos, se copian siempre.
 */
export function crearServidor({ caches, pedir, raiz, huellaDe = sha256Hex, copiasALaVez = COPIAS_A_LA_VEZ, huellasDelBuild = [] }) {
  let huellasPedidas = null
  let renovacion = 0
  let copiando = 0
  const enEspera = []
  // las claves que ya tienen quien las guarde: dos pestañas no copian lo mismo. Vale para lo que no cambia bajo
  // su clave (el JS con hash, un dato con su sha); la página y el manifiesto cambian sin cambiar de clave
  const guardando = new Set()
  const ultima = new Map() // de cada clave que cambia (`d.cambia`), la última respuesta que llegó
  const escribiendo = new Map() // y su escritura en curso: la siguiente espera a que termine

  // si no se puede guardar o leer (la cuota llena, el almacenamiento bloqueado), lo bajado se entrega igual
  // y lo guardado cuenta como que no está
  const guardado = (nombre, clave) => caches.open(nombre).then((cache) => cache.match(clave)).catch(() => undefined)

  /** Corre `tarea` cuando hay lugar (si lo hay, ya mismo, sin ceder el turno) y anota su clave mientras dura. */
  const turno = (clave, tarea) => {
    guardando.add(clave)
    return new Promise((listo) => {
      const correr = () => {
        copiando++
        listo(new Promise((ok) => ok(tarea())).finally(() => {
          copiando--
          enEspera.shift()?.()
        }))
      }
      if (copiando < copiasALaVez) correr()
      else enEspera.push(correr)
    }).finally(() => guardando.delete(clave))
  }

  /**
   * Guarda `copia`, una respuesta que nadie más va a leer, en `d.nombre` bajo `d.clave`. Un dato (`d.dato`) se
   * guarda bajo el sha del manifiesto solo si sus bytes son esos: durante una publicación a medias (o con la CDN
   * sirviendo todavía el de antes) llega el archivo viejo, que se entrega pero no se guarda, y se vuelve a pedir
   * la próxima vez. Tampoco si mientras se leía cambió el manifiesto y ya no lo nombra con ese sha.
   */
  async function asentar(d, copia) {
    if (!copia.ok) return
    if (d.dato && ((await huellaDe(copia)) !== d.dato.sha || (await servidor.huellas()).get(d.dato.ruta) !== d.dato.sha)) return
    const escribir = async () => (await caches.open(d.nombre)).put(d.clave, copia)
    if (!d.cambia) return escribir()
    ultima.set(d.clave, copia)
    // de lo que cambia queda guardado lo último que llegó: cada escritura espera a la anterior de su clave, y la
    // que ya no es la última no escribe
    const anterior = escribiendo.get(d.clave)
    const esta = (async () => {
      await anterior
      if (ultima.get(d.clave) === copia) await escribir()
    })().catch(() => {}).finally(() => {
      if (escribiendo.get(d.clave) === esta) escribiendo.delete(d.clave)
      if (ultima.get(d.clave) === copia) ultima.delete(d.clave)
    })
    escribiendo.set(d.clave, esta)
    return esta
  }
  /**
   * Lo pide y lo guarda, sin entregarlo a nadie. Está recién bajado: sale de la caché HTTP sin revalidarlo (#663). Si
   * ahí quedó el de antes, su sha no es el del manifiesto y no se guarda (`asentar`).
   */
  const bajarYGuardar = async (d) => asentar(d, await pedir(d.pedido.url ?? d.pedido))

  /** Entrega `respuesta`, recién llegada de la red, y deja en marcha (`enSegundoPlano`) el guardarla. */
  function entregar(respuesta, enSegundoPlano, d) {
    if (!respuesta.ok || (!d.cambia && guardando.has(d.clave))) return respuesta
    let tarea = () => bajarYGuardar(d)
    // la página y el manifiesto (`d.cambia`) se copian siempre, sin esperar lugar: son chicos, y lo que queda
    // guardado tiene que ser esta respuesta (las huellas en uso salen de este manifiesto), no otra pedida después
    if (d.cambia || copiando < copiasALaVez) {
      // la copia se saca ahora: después de entregarla, la respuesta ya tiene quien la lea
      try {
        const copia = respuesta.clone()
        tarea = () => asentar(d, copia)
      } catch {
        return respuesta // no se deja copiar: se entrega igual y se guardará otra vez
      }
    }
    enSegundoPlano((d.cambia ? tarea() : turno(d.clave, tarea)).catch(() => {}))
    return respuesta
  }

  async function datoGuardadoPrimero(pedido, ruta, huellas, enSegundoPlano) {
    const sha = huellas.get(ruta)
    const d = { nombre: CACHE_DATOS, clave: claveDeDato(ruta, sha, raiz), pedido, opciones: { cache: 'no-cache' }, dato: { ruta, sha } }
    return (await guardado(d.nombre, d.clave)) ?? entregar(await pedir(pedido, d.opciones), enSegundoPlano, d)
  }

  /** De la red, y se guarda; si la red falla, lo guardado. */
  async function redPrimero(pedido, clave, enSegundoPlano, vigente = () => true) {
    const d = { nombre: CACHE_APP, clave, pedido, opciones: { cache: 'no-cache' }, cambia: true }
    try {
      const respuesta = await pedir(pedido, d.opciones)
      return vigente() ? entregar(respuesta, enSegundoPlano, d) : respuesta
    } catch (e) {
      const copia = await guardado(CACHE_APP, clave)
      if (copia) return copia
      throw e
    }
  }

  /** El JS con hash: lo guardado; si no está, de la red, y se guarda. */
  async function appGuardadaPrimero(pedido, clave, enSegundoPlano) {
    return (await guardado(CACHE_APP, clave)) ?? entregar(await pedir(pedido), enSegundoPlano, { nombre: CACHE_APP, clave, pedido })
  }

  async function leerHuellas(enSegundoPlano, turnoDeLectura) {
    // Dos pestañas pueden renovar en paralelo. Solo la última renovación puede guardar el manifiesto
    // y retirar datos. Si la anterior llega tarde, sus lectores también usan la renovación vigente.
    const vigente = () => turnoDeLectura === renovacion
    const url = new URL(RUTA_MANIFIESTO, raiz).href
    try {
      const huellas = huellasDelManifiesto(await (await redPrimero(url, url, enSegundoPlano, vigente)).json())
      if (!vigente()) return huellasPedidas
      limpiar(huellas, vigente).catch(() => {})
      return huellas
    } catch {
      if (!vigente()) return huellasPedidas
      return new Map() // sin manifiesto (una copia sin datos): no se guarda ningún dato
    }
  }

  /** Borra de la caché de datos lo que el manifiesto ya no nombra con ese sha. */
  async function limpiar(huellas, vigente) {
    const cache = await caches.open(CACHE_DATOS)
    const claves = (await cache.keys()).map((p) => p.url)
    if (!vigente()) return
    await Promise.all(clavesQueSobran(claves, huellas, raiz).map((clave) => cache.delete(clave)))
  }

  const servidor = {
    /**
     * Las huellas de ahora (se piden una vez; `renovar` las pide de nuevo). `enSegundoPlano`: como en `responder`.
     */
    huellas({ renovar = false, enSegundoPlano = () => {} } = {}) {
      if (renovar || !huellasPedidas) huellasPedidas = leerHuellas(enSegundoPlano, ++renovacion)
      return huellasPedidas
    },
    /**
     * `enSegundoPlano(promesa)`: lo que sigue en marcha después de responder (en el service worker,
     * `event.waitUntil`, para que no lo detengan antes de que termine): la renovación del manifiesto y el
     * guardado de lo que se entregó.
     */
    async responder(pedido, { enSegundoPlano = () => {} } = {}) {
      const { url, method: metodo, mode } = pedido
      const navegacion = mode === 'navigate'
      // si el evento ya no admite más trabajo, lo bajado se entrega igual
      const aparte = (promesa) => { try { enSegundoPlano(promesa) } catch { /* se guardará la próxima vez */ } }
      // cada visita vuelve a mirar el manifiesto: ahí se entera de los datos nuevos. Se pide ya, a la vez que la
      // página, y nadie lo espera salvo los datos, que comparten esa misma promesa
      if (navegacion) aparte(this.huellas({ renovar: true, enSegundoPlano: aparte }))
      // la página, el manifiesto y el JS con hash se reconocen sin las huellas: no esperan el manifiesto
      const clase = claseDePedido({ url, metodo, navegacion }, { raiz, huellas: SIN_HUELLAS })
      if (clase === 'pagina' || clase === 'manifiesto') return redPrimero(pedido, url, aparte)
      if (clase === 'app') return appGuardadaPrimero(pedido, url, aparte)
      const ruta = rutaEnElSitio(url, raiz)
      if (metodo !== 'GET' || ruta === null) return null
      const huellas = await this.huellas({ enSegundoPlano: aparte })
      return huellas.has(ruta) ? datoGuardadoPrimero(pedido, ruta, huellas, aparte) : null
    },
    /**
     * Guarda lo que la página ya bajó en esta visita (`urls`): en la primera, el service worker toma la página
     * cuando los pedidos grandes ya salieron, y sin esto recién los guardaría en la visita siguiente. El
     * navegador los tiene recién bajados en su caché HTTP: volver a pedirlos casi no cuesta red.
     */
    async guardarLoBajado(urls) {
      const huellas = await this.huellas()
      let guardados = 0
      for (const url of urls) {
        const clase = claseDePedido({ url }, { raiz, huellas })
        let d
        if (clase === 'app') d = { nombre: CACHE_APP, clave: url, pedido: url }
        else if (clase === 'dato') {
          const ruta = rutaEnElSitio(url, raiz)
          const sha = huellas.get(ruta)
          d = { nombre: CACHE_DATOS, clave: claveDeDato(ruta, sha, raiz), pedido: url, dato: { ruta, sha } }
        } else continue
        try {
          if (!(await guardado(d.nombre, d.clave)) && !guardando.has(d.clave)) await turno(d.clave, () => bajarYGuardar(d))
          guardados++
        } catch { /* se guardará cuando se vuelva a pedir */ }
      }
      return guardados
    },
    /**
     * Borra de la caché el JS y el CSS de otros builds: cada despliegue deja los suyos. `urls`: lo que bajó la página
     * que avisa; `quien`: su id; `ventanas()`: los ids de las abiertas. Solo si esa página es de este mismo build y es
     * la única: una pestaña vieja todavía puede pedir sus módulos, que el sitio ya no publica. No alcanza con contar:
     * la que avisó se puede haber cerrado mientras se guardaba lo bajado, y la que queda ser la vieja. Si no, quedan
     * para otra visita. Devuelve cuántos borró.
     */
    async limpiarApp(urls, { quien, ventanas }) {
      const vigentes = new Set(huellasDelBuild)
      const esViejo = (url) => {
        if (!rutaEnElSitio(url, raiz)?.startsWith('assets/')) return false
        const huella = huellaDeAsset(new URL(url).pathname)
        return huella !== null && !vigentes.has(huella)
      }
      const suyos = urls.filter((url) => rutaEnElSitio(url, raiz)?.startsWith('assets/'))
      if (!quien || !vigentes.size || !suyos.length || suyos.some(esViejo)) return 0
      const abiertas = await ventanas()
      if (abiertas.length !== 1 || abiertas[0] !== quien) return 0
      const cache = await caches.open(CACHE_APP)
      const sobran = (await cache.keys()).map((p) => p.url).filter(esViejo)
      await Promise.all(sobran.map((url) => cache.delete(url)))
      return sobran.length
    },
    /** Al activarse una versión nueva del service worker: fuera las cachés de versiones anteriores. */
    async borrarCachesViejas() {
      const nombres = await caches.keys()
      await Promise.all(nombres.filter((n) => n.startsWith('caracas-') && n !== CACHE_APP && n !== CACHE_DATOS).map((n) => caches.delete(n)))
    },
  }
  return servidor
}
