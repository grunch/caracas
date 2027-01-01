/**
 * El service worker: guarda el JS (con hash) y los datos (por su sha256 del manifiesto) para que la segunda
 * visita no baje ni revalide lo que no cambió. La lógica está en src/cache-datos.js. Lo registra src/main.js,
 * solo en el sitio construido.
 */
import { crearServidor } from './cache-datos.js'

// El build concatena bloques de ocho caracteres, la longitud que exige huellaDeAsset.
// Sin separadores cabe también el módulo de detalle de 1946 en la lista de la caché.
const huellasDelBuild = '@@huellas-del-build@@'.match(/.{8}/g) ?? []
const raiz = self.registration.scope
const servidor = crearServidor({ caches, pedir: fetch.bind(self), raiz, huellasDelBuild })
const ventanas = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).map((v) => v.id)

self.oninstall = () => self.skipWaiting()
self.onactivate = (e) => e.waitUntil(servidor.borrarCachesViejas().then(() => self.clients.claim()))
// la página avisa lo que ya bajó antes de que este service worker la tomara (src/registrar-sw.js); con eso a salvo,
// se borra el JS de los builds anteriores
self.onmessage = (e) => {
  const urls = e.data?.guardar
  if (Array.isArray(urls)) e.waitUntil(servidor.guardarLoBajado(urls).then(() => servidor.limpiarApp(urls, { quien: e.source?.id, ventanas })))
}
self.onfetch = (e) => {
  const { request } = e
  if (request.method !== 'GET' || !request.url.startsWith(raiz) || request.headers.has('range')) return
  // la renovación del manifiesto y el guardado de lo que se entrega siguen después de responder: que no
  // detengan al worker antes
  e.respondWith(servidor.responder(request, { enSegundoPlano: (p) => e.waitUntil(p) }).then((r) => r ?? fetch(request)))
}
