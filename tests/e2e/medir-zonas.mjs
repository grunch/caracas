// node tests/e2e/medir-zonas.mjs [pares] [puerto]. No escribe paquetes ni modifica el visor.
// Chromium visita el centro, sus vecinos y el valle entero. Comprobación de mallas separada del cronómetro.
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'
import { medir } from '../../tools/rendimiento/medir-zonas.mjs'
import { ordenarZonas, compararPaquetes } from '../../tools/rendimiento/zonas-navegador.mjs'
import { TIPOS_DEL_PAK } from '../../tools/empacar-centro-lib.mjs'

const pares = Number(process.argv[2] ?? 5)
const port = Number(process.argv[3] ?? 5492)
if (!Number.isInteger(pares) || pares < 1) throw Error('Cantidad de pares inválida')
const { plano } = JSON.parse(readFileSync('public/datos/ciudad.json'))
const tipos = Object.fromEntries(Object.entries(TIPOS_DEL_PAK).map(([k, t]) => [k, t.name]))
const archivos = new Map()
const datos = medir('public/datos', false, (id, pak) => archivos.set('/ensayo/' + id, pak))
const indice = ordenarZonas([...archivos.keys()].map(url => ({ id: url.slice(8), url })))
if (indice[0]?.id !== '0,0') throw Error('El paquete no incluye la plaza')
archivos.set('/ensayo/indice', Buffer.from(JSON.stringify(indice)))
archivos.set('/ensayo/entero', readFileSync('public/datos/ciudad.pak'))
const servidor = await createServer({
  server: { host: '127.0.0.1', port, strictPort: true, hmr: false },
  configFile: false, publicDir: false,
  plugins: [{ name: 'ensayo', configureServer(s) {
    s.middlewares.use((req, res, next) => {
      if (req.url === '/ensayo/') {
        res.setHeader('Content-Type', 'text/html')
        return res.end('<!doctype html><title>Prueba de zonas</title>')
      }
      if (!archivos.has(req.url)) return next()
      res.setHeader('Cache-Control', 'private, max-age=3600')
      res.setHeader('Content-Type', 'application/octet-stream')
      res.end(archivos.get(req.url))
    })
  } }],
})

// Esta función se ejecuta en Chromium. Conserva un worker para toda la visita.
async function visita({ plano, tipos, variante, comprobar }) {
  const { cargarPak } = await import('/src/pak.js')
  const { PRIMERA_EPOCA } = await import('/src/epocas.js')
  const { baldosasDeZona } = await import('/tools/rendimiento/zonas-navegador.mjs')
  const lectores = Object.fromEntries(Object.entries(tipos).map(([k, t]) => [k, globalThis[t]]))
  const worker = new Worker('/src/ciudad-trabajador.js', { type: 'module' })
  const mallas = []
  const firmas = []
  const inicio = performance.now()
  performance.clearResourceTimings()
  const marcas = []
  const marcar = etapa => {
    const recursos = performance.getEntriesByType('resource').filter(r => r.name.includes('/ensayo/'))
    marcas.push({ etapa, ms: Math.round(performance.now() - inicio),
      bytes: recursos.reduce((a, r) => a + r.transferSize, 0), pares: mallas.length })
  }
  try {
    const zonas = variante === 'entero' ? [{ url: '/ensayo/entero' }] : await (await fetch('/ensayo/indice')).json()
    for (const [i, zona] of zonas.entries()) {
      const datos = await cargarPak(zona.url, lectores)
      await new Promise((resolve, reject) => {
        worker.onerror = e => reject(Error(e.message))
        worker.onmessage = ({ data }) => {
          if (data.error) return reject(Error(data.error))
          if (data.fin) return resolve()
          if (!data.baldosa) return
          const { id, pase, paquete, tramos } = data.baldosa
          const clave = id + '|' + pase
          mallas.push(clave)
          if (!comprobar) return
          const partes = [JSON.stringify(tramos), paquete.indices]
          for (const [k, v] of Object.entries(paquete.atributos)) partes.push(k, v)
          firmas.push(new Blob(partes).arrayBuffer().then(b => crypto.subtle.digest('SHA-256', b))
            .then(hash => [clave, new Uint8Array(hash).join(',')]))
        }
        worker.postMessage({ datos, plano, primera: PRIMERA_EPOCA,
          soloBaldosas: zona.id ? baldosasDeZona(zona.id) : null }, Object.values(datos).map(v => v.buffer))
      })
      if (i === 0 && zona.id) marcar('centro')
      if (i === 8) marcar('vecinas')
    }
    marcar('valle')
    return { marcas, firmas: await Promise.all(firmas) }
  } finally { worker.terminate() }
}

let navegador
try {
  await servidor.listen()
  navegador = await chromium.launch()
  console.log(JSON.stringify({ version: navegador.version(), datos }))
  let referencia
  for (let i = 0; i <= pares; i++) {
    const orden = ['entero', 'zonas']
    for (const variante of i % 2 ? orden.reverse() : orden) {
      const contexto = await navegador.newContext({ serviceWorkers: 'block' })
      const pagina = await contexto.newPage()
      pagina.setDefaultTimeout(180000)
      for (const cache of i ? ['fria', 'caliente'] : ['verificacion']) {
        await pagina.goto('http://127.0.0.1:' + port + '/ensayo/')
        const { marcas, firmas } = await pagina.evaluate(visita, { plano, tipos, variante, comprobar: !i })
        if (!i && !referencia) referencia = firmas
        if (!i) compararPaquetes(referencia, firmas)
        console.log(JSON.stringify({ i, variante, cache, marcas }))
      }
      await contexto.close()
    }
  }
} finally {
  await navegador?.close()
  await servidor.close()
}
