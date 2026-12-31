// node tests/e2e/vida-plaza.mjs URL directorio [alto|medio|bajo] [ancho] [tiempos separados por coma]
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { argumentosDeChromium, abrirPagina, prepararSitio, ponerModo, ponerEpocaDeToma,
  ponerCamara, esperarCarga, esperarDetalle } from './capturas-referencia-pagina.mjs'
import { plazaBolivar } from '../../src/hitos/datos/plaza-bolivar.js'

const [url, salida, nivel = 'alto', ancho = '960', serie = '0,3,4,5,6,8'] = process.argv.slice(2)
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
  const sitio = await prepararSitio(p, { url, parametros: '?capture&sinintro&sinsw&pesado&detalleZona=1&semillaPaseo=' + semilla })
  sitio.planos = []
  await ponerModo(p, 'color')
  await ponerEpocaDeToma(p, { año: 1911 }, sitio)
  await p.waitForFunction(() => !!window.lab.selectorDetalle)
  const centro = await p.evaluate(({ nivel, x, y }) => {
    window.lab.selectorDetalle.actualizar({ params: new URLSearchParams('pesado') })
    document.querySelector('input[name=detalle][value=' + nivel + ']').click()
    return window.lab.coords.aMundo(x, y)
  }, { nivel, x: plazaBolivar.x, y: plazaBolivar.y })
  const angulo = Math.atan2(plazaBolivar.eje[1], plazaBolivar.eje[0])
  const c = Math.cos(angulo), s = Math.sin(angulo)
  for (const [nombre, u, v, a, b] of [
    ['banco', -.4, 22.6, -4.4, 20], ['lado', -4.2, 24.4, -4.2, 20],
    ['pareja', -15.5, -.4, -15.5, -4.2],
    ['reverso', -15.5, -8, -15.5, -4.2],
    ['tertulia', 16.5, -.4, 16.5, -4.2],
    ['tertulia-reverso', 16.5, -8, 16.5, -4.2],
    ['cruce', 2.2, -32.6, 2.2, -28.72],
  ].filter(([nombre]) => !process.env.TOMA || process.env.TOMA.split(',').includes(nombre))) {
    const vista = { x: centro.x + c*u - s*v, z: centro.z + s*u + c*v,
      yaw: Math.atan2(u - a, v - b) - angulo }
    await ponerCamara(p, { camara: 'a-pie', vista })
    await p.waitForFunction(n => window.lab.detallePlaza().nivel === n, calidad)
    await esperarDetalle(p)
    const carga = await esperarCarga(p, red)
    assert.deepEqual(carga.fallidos, [])
    assert(carga.estable && carga.listo && carga.casasListas)
    for (const t of serie.split(',').map(Number)) {
      const estado = await p.evaluate(async tiempo => {
        const { detalleColonial: d, aPie, detallePlaza } = window.lab
        d.fijarTiempo(tiempo)
        for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame)
        const lotes = d.grupo.children.filter(m => m.name.startsWith('Paseantes') && m.visible)
        return { tiempo, camara: aPie.estado, nivel: detallePlaza().nivel,
          actores: d.actores().filter(a => a.lugar === 'plaza'),
          detallados: lotes.reduce((n, m) => n + m.count, 0) }
      }, t)
      estado.semilla = semilla
      const ids = estado.actores.map(a => a.id)
      assert.equal(ids.length, new Set(ids).size)
      assert(estado.detallados <= calidad * 6)
      assert.deepEqual(errores, [])
      const ruta = salida + '/' + nombre + '-' + t
      await p.screenshot({ path: ruta + '.png' })
      await writeFile(ruta + '.json', JSON.stringify(estado))
      console.log(nombre, t, estado.detallados, estado.actores.map(a => a.id + (a.destino ? '*' : '')).join(','))
    }
  }
  await contexto.close()
} finally {
  await navegador.close()
}
