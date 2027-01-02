// node tests/e2e/ciclos-paseo.mjs URL [auto,bajo,medio,alto]
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { argumentosDeChromium, prepararSitio, ponerEpocaDeToma, ponerModo, ponerCamara, esperarDetalle } from './capturas-referencia-pagina.mjs'
import { verificarCiclo, comprobarSerie, referenciaEstable } from '../../tools/rendimiento/ciclos-paseo.mjs'

const [url, perfiles = 'auto,bajo,medio,alto'] = process.argv.slice(2)
assert(url && perfiles.split(',').every(v => ['auto','bajo','medio','alto'].includes(v)))
const browser = await chromium.launch({ args: argumentosDeChromium(true) })

async function cambiar(p, año, indice) {
  await p.getByRole('button', { name: String(año), exact: true }).click()
  await p.waitForFunction(i => {
    const u = window.lab.ciudad.U
    return u.uEpocaA.value === i && u.uOlaEpoca.value >= 9000
  }, indice, { timeout: 120000 })
  assert(await p.evaluate(() => window.lab.aPie.activo))
}

async function medir(p, perfil, lejos = false) {
  await esperarDetalle(p)
  if (lejos) await p.waitForFunction(() => window.lab.detallePlaza().nivel === 0)
  else if (perfil === 'alto' || perfil === 'medio') {
    await p.waitForFunction(() => window.lab.ciudad.U.contactos?.uCantidadContactos.value > 0)
  }
  const dato = await p.evaluate(() => {
    const l = window.lab
    const aPie = l.aPie.activo
    const { x, z, rumbo, mirada, dist, yaw, pitch } = aPie ? l.aPie.estado : l.cam.now
    const posicion = aPie ? [x, z, rumbo, mirada] : [x, z, dist, yaw, pitch]
    const filas = []
    l.scene.traverseVisible(m => {
      if (m.name.startsWith('Paseantes ')) {
        for (let i = 0; i < m.count; i++) filas.push(m.geometry.attributes.filaPaseo.getX(i))
      }
    })
    const { bytes, nivel } = l.detallePlaza()
    const capas = [l.casas, l.hitos, l.hitosSilencio, l.hitosSilencioLejos]
    const pendientes = capas.reduce((n, capa) =>
      n + (capa ? capa.baldosas.filter(b => !b.subida).length : 1), 0)
    const { geometries: geometrias, textures: texturas } = l.renderer.info.memory
    return { filas, aPie, posicion, pendientes, nivel, bytes, geometrias, texturas,
      preferencia: l.nivelDetalle.preferencia, efectivo: l.nivelDetalle.efectivo }
  })
  assert.equal(dato.preferencia, perfil)
  if (!lejos && perfil !== 'auto') {
    assert.equal(dato.nivel, ['bajo','medio','alto'].indexOf(perfil))
    assert.equal(dato.filas.length > 0, perfil !== 'bajo')
  }
  return dato
}

try {
  for (const perfil of perfiles.split(',')) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
    const errores = []
    p.on('pageerror', e => errores.push(e.message))
    await p.addInitScript(preferencia => {
      localStorage.setItem('caracas:detalle', JSON.stringify({ version: 1, preferencia }))
    }, perfil)
    const sitio = await prepararSitio(p, { url, parametros: '?sinintro', interfaz: true })
    assert(await p.evaluate(() => window.lab.casasListas), 'las casas no terminaron de cargar')
    sitio.planos = []
    await ponerModo(p, 'color')
    await ponerEpocaDeToma(p, { año: 1911 }, sitio)
    const preparacion = [], serie = []
    while (serie.length < 10) {
      const listo = referenciaEstable(preparacion)
      assert(listo || preparacion.length < 10, 'el visor no estabilizó sus recursos en diez vueltas')
      const ciclo = listo ? serie.length + 1 : 0
      await ponerCamara(p, { camara: 'a-pie', vista: { x: -8.5, z: 29, yaw: -.09 } })
      const inicio = await medir(p, perfil)
      await cambiar(p, 1946, 6)
      const destino = await medir(p, perfil)
      await cambiar(p, 1911, 4)
      const vuelta = await medir(p, perfil)
      await ponerCamara(p, { camara: 'mapa', vista: { x: 0, z: 0, yaw: 0, dist: 2500, pitch: 1 } })
      // Al quedar quieto el mapa, el visor sube una baldosa por cuadro.
      // Esperar esa cola sin forzar el dibujado ni modificar los contadores.
      if (!preparacion.length) await p.waitForFunction(() => {
        const l = window.lab
        return [l.casas, l.hitos, l.hitosSilencio, l.hitosSilencioLejos]
          .every(capa => capa && capa.baldosas.every(b => b.subida))
      }, null, { timeout: 120000 })
      const valle = await medir(p, perfil, true)
      console.log(JSON.stringify({ perfil, ciclo, inicio, destino, vuelta, valle, errores }))
      assert.deepEqual(errores, [])
      verificarCiclo(inicio, destino, valle)
      verificarCiclo(inicio, vuelta, valle)
      if (listo) serie.push(valle)
      else preparacion.push(valle)
    }
    comprobarSerie(serie, preparacion.at(-1))
    await p.close()
  }
} finally {
  await browser.close()
}
