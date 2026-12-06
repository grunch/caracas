// Sirve el sitio construido para medirlo (specs/10-rendimiento.md § 2), comprimiendo como GitHub Pages:
//   node tools/rendimiento/servir.mjs [carpeta = dist] [--puerto 4173]
// `vite preview` no comprime nada, así que la medición contaba de más lo que en el sitio publicado viaja con
// gzip (los .bin de los datos, sobre todo). Solo escucha en esta máquina, y si el puerto está ocupado falla
// en vez de correrse a otro: con otro checkout sirviendo ahí se mediría su sitio (specs/10, «el puerto»).
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createGzip } from 'node:zlib'
import { pipeline } from 'node:stream'
import { tipoDe, seComprime, aceptaGzip, archivoPedido } from './servir-lib.mjs'

const args = process.argv.slice(2)
const puerto = Number(args.includes('--puerto') ? args[args.indexOf('--puerto') + 1] : 4173)
const raiz = args.find((a, k) => !a.startsWith('--') && args[k - 1] !== '--puerto') ?? 'dist'
if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
  console.error('--puerto debe ser un número de puerto')
  process.exit(2)
}

const responder = (res, codigo, texto) => {
  res.writeHead(codigo, { 'content-type': 'text/plain; charset=utf-8' })
  res.end(texto)
}

const servidor = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return responder(res, 405, 'Método no admitido')
  const archivo = archivoPedido(raiz, req.url ?? '/')
  if (!archivo) return responder(res, 400, 'Ruta inválida')
  let datos
  try {
    datos = await stat(archivo)
  } catch {
    return responder(res, 404, 'No encontrado')
  }
  if (!datos.isFile()) return responder(res, 404, 'No encontrado')
  const tipo = tipoDe(archivo)
  const conGzip = seComprime(tipo) && aceptaGzip(req.headers['accept-encoding'])
  // sin caché del navegador: cada medición baja todo otra vez (de la segunda visita se ocupa el service worker)
  const cabeceras = { 'content-type': tipo, 'cache-control': 'no-cache', vary: 'Accept-Encoding' }
  if (conGzip) cabeceras['content-encoding'] = 'gzip'
  else cabeceras['content-length'] = datos.size
  res.writeHead(200, cabeceras)
  if (req.method === 'HEAD') return res.end()
  const alFallar = (error) => { if (error) { console.error(`${req.url}: ${error.message}`); res.destroy() } }
  // (zlib no llega justo a lo de Pages: relieve.bin da 907 kB acá y 886 allá, con cualquier nivel; es el 0,2 %
  // de la primera visita)
  if (conGzip) pipeline(createReadStream(archivo), createGzip(), res, alFallar)
  else pipeline(createReadStream(archivo), res, alFallar)
})

servidor.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `El puerto ${puerto} está ocupado: elige otro con --puerto` : error.message)
  process.exit(1)
})
servidor.listen(puerto, '127.0.0.1', () => console.log(`Sirviendo ${raiz} en http://localhost:${puerto}/ (gzip como GitHub Pages)`))
