// node tests/e2e/superficies.mjs URL directorio (TOMA, EPOCA, NIVEL, ANCHO y SIN opcionales)
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { argumentosDeChromium, abrirPagina, prepararSitio, ponerModo, ponerEpocaDeToma,
  ponerCamara, esperarCarga, esperarDetalle } from './capturas-referencia-pagina.mjs'
import { plazaBolivar } from '../../src/hitos/datos/plaza-bolivar.js'

const [url, salida] = process.argv.slice(2)
const nivel = process.env.NIVEL || 'alto', ancho = process.env.ANCHO || '960'
const año = Number(process.env.EPOCA || 1911)
const sin = process.env.SIN ? '&sinDetalle=' + encodeURIComponent(process.env.SIN) : ''
const semilla = Number(process.env.SEMILLA || 1101)
const calidad = ['bajo', 'medio', 'alto'].indexOf(nivel)
assert(url && salida && calidad >= 0)
const navegador = await chromium.launch({ args: argumentosDeChromium(true) })
try {
  await mkdir(salida, { recursive: true })
  const { contexto, pagina: p, red } = await abrirPagina(navegador, {
    ancho: Number(ancho), alto: Number(ancho) < 600 ? 700 : 600, semilla,
  })
  const errores = []
  p.on('pageerror', e => errores.push(e.message))
  p.on('console', m => { if (m.type() === 'error') errores.push(m.text().slice(0, 320)) })
  const sitio = await prepararSitio(p, { url, parametros: '?capture&sinintro&sinsw&pesado&detalleZona=1&semillaPaseo=' + semilla + sin })
  sitio.planos = sitio.planos.filter(plano => plano.año === 1946)
  await ponerModo(p, 'color')
  await ponerEpocaDeToma(p, { año }, sitio)
  await p.waitForFunction(() => !!window.lab.selectorDetalle)
  const centro = await p.evaluate(({ nivel, x, y }) => {
    window.lab.selectorDetalle.actualizar({ params: new URLSearchParams('pesado') })
    document.querySelector('input[name=detalle][value=' + nivel + ']').click()
    return window.lab.coords.aMundo(x, y)
  }, { nivel, x: plazaBolivar.x, y: plazaBolivar.y })
  const angulo = Math.atan2(plazaBolivar.eje[1], plazaBolivar.eje[0])
  const c = Math.cos(angulo), s = Math.sin(angulo)
  for (const [nombre, u, v, a, b, bajar] of [
    ['retiro', 65.1, -71, 69.5, -70.2, 155],
    ['brocal', 90, -37, 91, -42, 124],
    ['acceso', 63.5, -60, 66.5, -59.5, 162],
    ['acera', 65, -47, 60, -55, 109],
    ['cruce', 51.86, -36.86, 60, -42, 63],
    ['coche', 51.86, -36.86, 60, -42, 0],
    ['frente', 65, -47, 60, -55, 20],
    ['vecina', 82, -57, 77, -65, 16],
    ['sombra', 66, -47, 71, -39, 8],
    ['esquina', 51.86, -36.86, 60, -42, 12],
    ['regreso', 86, -60, 74, -52, 22],
    ['tabla', -4.3, 22.1, -4.3, 20, 121],
    ['lado', -4.2, 24.4, -4.2, 20, 57],
    ['paso', 8.3, 8.3, 10.3, 10.3, 141],
    ['salida', 8.6, 8.6, 10.6, 10.6, 141],
    ['diagonal', 8, 8, 10, 10, 141],
    ['borde', 8, 10, 10, 12, 165],
  ].filter(([nombre]) => !process.env.TOMA || process.env.TOMA.split(',').includes(nombre))) {
    const calle = u > 45
    const vista = calle ? { x:u, z:v, yaw:Math.atan2(u-a,v-b) } : { x: centro.x + c*u - s*v, z: centro.z + s*u + c*v,
      yaw: Math.atan2(u - a, v - b) - angulo }
    if (nombre === 'coche') {
      await ponerCamara(p, { camara:'mapa', vista:{ ...vista, dist:60, pitch:.9 } })
      await p.evaluate(() => document.getElementById('manejar').click())
      await p.waitForFunction(() => window.lab.enCoche.activo)
    } else await ponerCamara(p, { camara: 'a-pie', vista })
    await p.waitForFunction(n => window.lab.detallePlaza().nivel === n, calidad)
    await esperarDetalle(p)
    const carga = await esperarCarga(p, red)
    assert.deepEqual(carga.fallidos, [])
    assert(carga.planoCorrecto && carga.estable && carga.listo && carga.casasListas)
    if (bajar) {
      const x = Number(ancho)*.65
      await p.mouse.move(x, 180)
      await p.mouse.down()
      await p.mouse.move(x, 180+bajar, { steps: 6 })
      await p.mouse.up()
    }
    const estado = await p.evaluate(async () => {
      const { detalleColonial, aPie, renderer, pedirCuadro } = window.lab
      detalleColonial.fijarTiempo(8)
      pedirCuadro(10)
      for (let i = 0; i < 8; i++) await new Promise(requestAnimationFrame)
      const { programs, memory } = renderer.info
      return { camara: window.lab.enCoche.activo ? window.lab.enCoche.estado : aPie.estado, programas: programs.length, ...memory }
    })
    assert.deepEqual(errores, [])
    const ruta = salida + '/' + nombre + '-' + año
    await p.screenshot({ path: ruta + '.png' })
    await writeFile(ruta + '.json', JSON.stringify({ año, semilla, nivel, ...estado }))
    console.log(nombre, año, estado)
    if (nombre === 'coche') await p.evaluate(() => window.lab.enCoche.salir())
  }
  await contexto.close()
} finally {
  await navegador.close()
}
