// node tests/e2e/medir-cambio-epoca.mjs URL carpeta [repeticiones] [alto|medio|bajo|auto] [boton|control|ambos]
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { resumirCambio } from '../../tools/rendimiento/pausas-epoca.mjs'
import { argumentosDeChromium, prepararSitio, ponerEpocaDeToma, ponerCamara, ponerModo } from './capturas-referencia-pagina.mjs'

const [url, carpeta, vueltas = '3', perfil = 'alto', ruta = 'ambos'] = process.argv.slice(2)
assert(url && carpeta && Number.isInteger(+vueltas) && +vueltas > 0)
assert(['auto', 'alto', 'medio', 'bajo'].includes(perfil) && ['boton', 'control', 'ambos'].includes(ruta))
const plaza = { camara: 'a-pie', vista: { x: -8.5, z: 29, yaw: -.09 } }
await mkdir(carpeta, { recursive: true })
const navegador = await chromium.launch({ args: argumentosDeChromium(true) })

// El reloj empieza en el clic real. El control reproduce la toma acelerada,
// que sale del modo a pie, salta al final de la ola y vuelve a colocar la cámara.
function instalar(control) {
  const r = window.medidaCambio = { cuadros: [], camara: null }
  function empezar() {
    r.inicio = performance.now()
    r.cuadros.push(r.inicio)
    function cuadro() {
      const t = performance.now()
      r.cuadros.push(t)
      const { uEpocaA, uOlaEpoca } = window.lab.ciudad.U
      if (uEpocaA.value === 6) {
        r.elegido ??= t
        if (uOlaEpoca.value >= 9000) r.finOla ??= t
      }
      r.id = requestAnimationFrame(cuadro)
    }
    r.id = requestAnimationFrame(cuadro)
  }
  if (control) empezar()
  else document.addEventListener('click', empezar, { capture: true, once: true })
}

async function medir(p, tipo, vuelta, cache) {
  const errores = []
  p.on('pageerror', e => errores.push(e.message))
  const sitio = await prepararSitio(p, { url, parametros: '?sinintro', interfaz: true })
  assert(await p.evaluate(() => window.lab.casasListas))
  sitio.planos = []
  await ponerModo(p, 'color')
  await ponerEpocaDeToma(p, { año: 1911 }, sitio)
  await ponerCamara(p, plaza)
  await p.waitForTimeout(3000)
  const calidad = await p.evaluate(() => window.lab.nivelDetalle)
  assert.equal(calidad.preferencia, perfil)
  await p.evaluate(instalar, tipo === 'control')
  if (tipo === 'control') {
    await ponerEpocaDeToma(p, { año: 1946 }, sitio)
    await p.evaluate(() => { window.medidaCambio.camara = performance.now() })
    await ponerCamara(p, plaza)
  } else {
    await p.getByRole('button', { name: '1946', exact: true }).click()
  }
  await p.waitForFunction(() => window.medidaCambio.finOla != null, null, { timeout: 120000 })
  await p.waitForTimeout(3000)
  const datos = await p.evaluate(() => {
    const r = window.medidaCambio
    cancelAnimationFrame(r.id)
    return { ...r, fin: r.cuadros.at(-1), aPie: window.lab.aPie.activo, epoca: window.lab.ciudad.U.uEpocaA.value }
  })
  const resumen = { tipo, vuelta, cache, calidad, navegador: navegador.version(), errores,
    ...resumirCambio(datos.cuadros, datos) }
  await writeFile(carpeta + '/' + [perfil, tipo, vuelta, cache].join('-') + '.json', JSON.stringify({ ...datos, ...resumen }))
  console.log(JSON.stringify(resumen))
  assert.deepEqual(errores, [])
  assert(datos.aPie && datos.epoca === 6)
}

try {
  for (let i = 1; i <= +vueltas; i++) {
    const tipos = ruta === 'ambos' ? ['boton', 'control'] : [ruta]
    for (const tipo of i % 2 ? tipos : tipos.reverse()) {
      const contexto = await navegador.newContext({ viewport: { width: 1280, height: 800 } })
      for (const cache of ['fria', 'caliente']) {
        const p = await contexto.newPage()
        if (cache === 'fria') await p.addInitScript(preferencia => {
          localStorage.setItem('caracas:detalle', JSON.stringify({ version: 1, preferencia }))
        }, perfil)
        await medir(p, tipo, i, cache)
        await p.close()
      }
      await contexto.close()
    }
  }
} finally {
  await navegador.close()
}
