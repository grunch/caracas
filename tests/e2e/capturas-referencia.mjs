// Capturas de referencia a cámara fija (#824, T82.G00.5; no es un test). Uso y manifiesto: docs/capturas-referencia.md.
//   node tests/e2e/capturas-referencia.mjs [--url http://localhost:5199/] [--carpeta test-results/capturas-referencia]
//     [--escenas la-torre,u1772-0080,u1772-0205 | todas] [--camaras aerea,oblicua,intermedia,a-pie]
//     [--años 1772,…,1946] [--modos color | tinta,color,hoy] [--ancho 1280] [--alto 800]
//     [--perfil completo|liviano|minimo] [--semilla 1] [--gpu] [--sin-recurso '**/datos/arboles.bin']
//     [--parametros 'detallecasas=1'] [--interfaz]
// Escribe <carpeta>/<año>-<modo>-<escena>-<cámara>.png y <carpeta>/manifiesto.json. Las tomas que no existen en una
// época quedan en el manifiesto con su motivo; las vacías o incompletas, con su aviso. Sale con 1 si algo falla y con
// 3 si alguna toma tiene avisos. Para comparar dos corridas: tests/e2e/capturas-referencia-comparar.mjs.
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  EPOCAS, armarManifiesto, entradaFallida, leerArgumentos, parametrosDeUrl, planDeTomas,
} from '../../tools/capturas-referencia-lib.mjs'
import {
  abrirPagina, argumentosDeChromium, escenasDelSitio, fotografiar, leerGpu, ponerCamara, ponerEpocaDeToma, ponerModo, prepararSitio,
} from './capturas-referencia-pagina.mjs'

const opciones = leerArgumentos(process.argv.slice(2))
const revision = (() => {
  try { return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() } catch { return null }
})()

await mkdir(opciones.carpeta, { recursive: true })
const navegador = await chromium.launch({ args: argumentosDeChromium(opciones.gpu) })
const { pagina, red } = await abrirPagina(navegador, opciones)
pagina.on('pageerror', (e) => console.error('pageerror:', e.message))
const entradas = []
let manifiesto = null
try {
  const parametros = parametrosDeUrl(opciones)
  const sitio = await prepararSitio(pagina, { url: opciones.url, parametros, interfaz: opciones.interfaz })
  const datos = await pagina.evaluate(() => fetch('datos/manifiesto.json').then((r) => (r.ok ? r.text() : null)).catch(() => null))
  const escenas = await escenasDelSitio(pagina, opciones.escenas)
  const plan = planDeTomas({ escenas, camaras: opciones.camaras, epocas: EPOCAS.filter((e) => opciones.años.includes(e.año)), modos: opciones.modos })
  const meta = {
    generado: new Date().toISOString(), revision, url: opciones.url, parametros,
    navegador: { chromium: navegador.version(), webgl: await leerGpu(pagina), gpu: opciones.gpu },
    datos: datos ? { manifiestoSha256: createHash('sha256').update(datos).digest('hex'), conteos: JSON.parse(datos).conteos } : null,
    semilla: opciones.semilla, sinRecurso: opciones.sinRecurso, interfaz: opciones.interfaz,
  }
  let modo = null
  let epoca = null
  let errorDeEpoca = null
  for (const toma of plan) {
    if (!toma.existe) {
      entradas.push(toma)
      console.log('no aplica', toma.id, '·', toma.motivo)
      continue
    }
    if (toma.modo !== modo) { await ponerModo(pagina, toma.modo); modo = toma.modo; epoca = null }
    // una época que el sitio no pone (1946 sin sus recursos vuelve a la anterior, src/main.js) no corta la corrida:
    // sus tomas quedan incompletas, con el error
    if (toma.epoca.indice !== epoca) {
      epoca = toma.epoca.indice
      errorDeEpoca = await ponerEpocaDeToma(pagina, toma.epoca, sitio).then(() => null, (e) => e.message.split('\n')[0])
    }
    const error = errorDeEpoca ?? await ponerCamara(pagina, toma).then(() => null, (e) => e.message.split('\n')[0])
    if (error) {
      entradas.push(entradaFallida({ toma, error, carga: { pendientes: red.pendientes(), fallidos: red.fallidos() } }))
      console.log('INCOMPLETA', toma.id, '·', error)
      continue
    }
    const { png, entrada } = await fotografiar(pagina, red, toma, opciones)
    await writeFile(path.join(opciones.carpeta, toma.archivo), png)
    entradas.push(entrada)
    console.log('captura', toma.id, entrada.avisos.length ? `· AVISOS: ${entrada.avisos.map((a) => a.detalle).join(' | ')}` : '')
  }
  manifiesto = armarManifiesto({ meta, tomas: entradas })
  await writeFile(path.join(opciones.carpeta, 'manifiesto.json'), `${JSON.stringify(manifiesto, null, 2)}\n`)
  console.log('resumen', JSON.stringify(manifiesto.resumen), '→', path.join(opciones.carpeta, 'manifiesto.json'))
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
} finally {
  await navegador.close()
}
if (!process.exitCode && manifiesto && (manifiesto.resumen.vacias || manifiesto.resumen.incompletas)) process.exitCode = 3
