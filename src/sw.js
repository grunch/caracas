/**
 * El service worker: guarda el JS (con hash) y los datos (por su sha256 del manifiesto) para que la segunda
 * visita no baje ni revalide lo que no cambió. La lógica está en src/cache-datos.js. Lo registra src/main.js,
 * solo en el sitio construido.
 */
import { crearServidor } from './cache-datos.js'

// los hashes de los assets de este build: los escribe el build (tools/rendimiento/huellas-del-build.mjs)
const huellasDelBuild = '@@huellas-del-build@@'.split(' ')
const servidor = crearServidor({ caches, pedir: (pedido, opciones) => fetch(pedido, opciones), raiz: self.registration.scope, huellasDelBuild })
const ventanas = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).map((v) => v.id)

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(servidor.borrarCachesViejas().then(() => self.clients.claim())))
// la página avisa lo que ya bajó antes de que este service worker la tomara (src/registrar-sw.js); con eso a salvo,
// se borra el JS de los builds anteriores
self.addEventListener('message', (e) => {
  const urls = e.data?.guardar
  if (Array.isArray(urls)) e.waitUntil(servidor.guardarLoBajado(urls).then(() => servidor.limpiarApp(urls, { quien: e.source?.id, ventanas })))
})
self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope) || request.headers.has('range')) return
  // la renovación del manifiesto y el guardado de lo que se entrega siguen después de responder: que no
  // detengan al worker antes
  e.respondWith(servidor.responder(request, { enSegundoPlano: (p) => e.waitUntil(p) }).then((r) => r ?? fetch(request)))
})
