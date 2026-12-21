// tools/rendimiento/servir.mjs por HTTP/2, como GitHub Pages (no es un test; lo usa tests/e2e/medir-primer-clic.mjs):
//   openssl req -x509 -newkey rsa:2048 -nodes -keyout h2.key -out h2.crt -days 2 -subj "/CN=localhost"
//   node tests/e2e/servir-h2.mjs [carpeta = dist] --clave h2.key --certificado h2.crt [--puerto 4173]
// Por HTTP/1.1 el navegador abre seis conexiones por origen y pone en fila los pedidos chicos (los módulos de un
// menú, las partes de las fichas): eso no pasa en el sitio publicado y cambia el orden en que llega todo con la red
// frenada. Comprime igual que servir.mjs. El navegador tiene que aceptar el certificado (ignoreHTTPSErrors).
import { createSecureServer } from 'node:http2'
import { createReadStream, readFileSync } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createGzip } from 'node:zlib'
import { pipeline } from 'node:stream'
import { relative, resolve, isAbsolute } from 'node:path'
import { tipoDe, seComprime, aceptaGzip, archivoPedido } from '../../tools/rendimiento/servir-lib.mjs'

const args = process.argv.slice(2)
const conValor = new Set(['--puerto', '--clave', '--certificado'])
const valorDe = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null)
const puerto = Number(valorDe('--puerto') ?? 4173)
const raiz = args.find((a, k) => !a.startsWith('--') && !conValor.has(args[k - 1])) ?? 'dist'
if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
  console.error('--puerto debe ser un número de puerto')
  process.exit(2)
}
if (!valorDe('--clave') || !valorDe('--certificado')) {
  console.error('faltan --clave y --certificado (ver la cabecera de este archivo)')
  process.exit(2)
}
// la clave no se sirve: si está dentro de la carpeta servida, cualquiera en esta máquina la podría pedir
const dentroDe = (carpeta, archivo) => {
  const rel = relative(resolve(carpeta), resolve(archivo))
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}
for (const opcion of ['--clave', '--certificado']) {
  if (dentroDe(raiz, valorDe(opcion))) {
    console.error(`${opcion} está dentro de la carpeta servida (${raiz}): ponlo fuera de ella`)
    process.exit(2)
  }
}

const responder = (res, codigo, texto) => {
  res.writeHead(codigo, { 'content-type': 'text/plain; charset=utf-8' })
  res.end(texto)
}

const servidor = createSecureServer({ key: readFileSync(valorDe('--clave')), cert: readFileSync(valorDe('--certificado')) }, async (req, res) => {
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
servidor.listen(puerto, '127.0.0.1', () => console.log(`Sirviendo ${raiz} en https://localhost:${puerto}/ (gzip como GitHub Pages)`))
