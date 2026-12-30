// node tests/e2e/capturas-escala.mjs URL carpeta [--gpu] [--movil] [--inverso]
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { formatos, planEscala, semilla, validarToma } from '../../tools/escala-lib.mjs'
import { parametrosDeUrl } from '../../tools/capturas-referencia-lib.mjs'
import { abrirPagina, argumentosDeChromium, esperarDetalle, fotografiar, leerGpu, ponerCamara, ponerEpocaDeToma,
  ponerModo, prepararSitio } from './capturas-referencia-pagina.mjs'

const [url, carpeta, ...args] = process.argv.slice(2)
if (!url || !carpeta || args.some(a => !['--movil', '--gpu', '--inverso'].includes(a))) {
  throw new Error('Se espera URL carpeta [--gpu] [--movil] [--inverso]')
}
const formato = formatos[args.includes('--movil') ? 'movil' : 'escritorio']
const inverso = args.includes('--inverso')
await mkdir(carpeta, { recursive: true })
const navegador = await chromium.launch({ args: argumentosDeChromium(args.includes('--gpu')) })
try {
  const { pagina, red } = await abrirPagina(navegador, { ...formato, semilla })
  const errores = []
  pagina.on('pageerror', e => errores.push(e.message))
  const sitio = await prepararSitio(pagina, { url, parametros: parametrosDeUrl(formato) })
  const secuencia = { formato, semilla, inverso, gpu: await leerGpu(pagina), navegador: navegador.version(), tomas: [] }
  let año
  for (const toma of planEscala({ inverso })) {
    console.log(toma.id)
    if (año !== toma.año) {
      await ponerModo(pagina, toma.modo)
      await ponerEpocaDeToma(pagina, toma, sitio)
      año = toma.año
    }
    await ponerCamara(pagina, toma)
    await pagina.evaluate(t => window.lab.detalleColonial.fijarTiempo(t), toma.t)
    // Con el reloj y la cámara fijos, la cola vacía no vuelve a llenarse: vale para el PNG y para el manifiesto.
    await esperarDetalle(pagina)
    const archivo = toma.id + '.png'
    const { png, entrada } = await fotografiar(pagina, red, {
      ...toma, archivo, escena: toma.lugar, epoca: { indice: toma.epoca, año },
    }, { semilla })
    if (entrada.avisos.length || errores.length) throw new Error(JSON.stringify({ avisos: entrada.avisos, errores }))
    if (entrada.perfil.calidad !== formato.perfil || Boolean(entrada.aPie) !== (toma.camara === 'a-pie')) {
      throw new Error('Perfil o cámara inesperados en ' + toma.id)
    }
    if (entrada.resolucion.ancho !== formato.ancho || entrada.resolucion.alto !== formato.alto) {
      throw new Error('Resolución inesperada en ' + toma.id)
    }
    const detalle = await pagina.evaluate(() => {
      const d = window.lab.detalleColonial
      return { pendientes: d.cuenta.pendientes, actores: d.actores(), distancia: window.lab.cam.now.dist,
        color: window.lab.ciudad.U.uColor.value, hoy: window.lab.ciudad.U.uHoy.value }
    })
    if (detalle.color !== 1 || detalle.hoy !== 0 || (toma.vista.dist && detalle.distancia !== toma.vista.dist)) {
      throw new Error('Modo o distancia incorrectos en ' + toma.id)
    }
    validarToma(toma, { ...detalle, epoca: entrada.epoca.indice })
    await writeFile(join(carpeta, archivo), png)
    secuencia.tomas.push({ ...entrada, t: toma.t, ...detalle })
  }
  await writeFile(join(carpeta, 'tomas.json'), JSON.stringify(secuencia, null, 2))
} finally {
  await navegador.close()
}
