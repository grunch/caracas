// node tests/e2e/visita-validada.mjs URL carpeta [piloto|ampliado]
// Prueba de aceptación con la GPU real de V10. No sustituir el perfil del navegador.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import {
  argumentosDeChromium, prepararSitio, ponerEpocaDeToma, ponerModo, ponerCamara, esperarDetalle,
} from './capturas-referencia-pagina.mjs'

const [url, carpeta, cobertura = 'ampliado'] = process.argv.slice(2)
assert(url && carpeta && ['piloto','ampliado'].includes(cobertura))
await mkdir(carpeta, { recursive: true })
const navegador = await chromium.launch({ args: argumentosDeChromium(true) })
try {
  const p = await navegador.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const errores = []
  p.on('pageerror', e => errores.push(e.message))
  const sitio = await prepararSitio(p, { url, parametros: '?sinintro', interfaz: true })
  sitio.planos = []
  await p.waitForFunction(() => !!window.lab.selectorDetalle)
  const inicio = await p.evaluate(() => window.lab.nivelDetalle)
  assert.equal(inicio.preferencia, 'auto')
  assert.equal(inicio.techo, 'alto')
  assert.equal(inicio.efectivo, 'bajo')
  await ponerModo(p, 'color')
  for (const [i, año] of [1772,1843,1889,1911,1936,1946,1843].entries()) {
    await ponerEpocaDeToma(p, { año }, sitio)
    const vista = año < 1889 ? { x:-5.5, z:1.5, yaw:.68 } : { x:-8.5, z:29, yaw:-.09 }
    await ponerCamara(p, { camara:'a-pie', vista })
    for (const [perfil, nivel] of [['medio',1], ['alto',2], ['bajo',0]]) {
      await p.evaluate(v => document.querySelector('input[name=detalle][value='+v+']').click(), perfil)
      await p.waitForFunction(n => window.lab.detallePlaza().nivel === n, nivel)
      await esperarDetalle(p)
      const activo = nivel > 0 && (año === 1911 || cobertura === 'ampliado')
      if (activo) await p.waitForFunction(() => window.lab.ciudad.U.contactos.uCantidadContactos.value > 0)
      const datos = await p.evaluate(() => {
        const l = window.lab
        let figuras = 0
        l.scene.traverseVisible(m => { if (m.name.startsWith('Paseantes ')) figuras += m.count })
        return { figuras, efectivo:l.nivelDetalle.efectivo, bytes:l.detallePlaza().bytes,
          epoca:l.ciudad.U.uEpocaA.value, posicion:l.camera.position.toArray() }
      })
      console.log(JSON.stringify({ año, perfil, ...datos }))
      await p.screenshot({ path: carpeta+'/'+i+'-'+año+'-'+perfil+'.png' })
      assert.equal(datos.epoca, i === 6 ? 2 : i+1)
      assert.equal(datos.efectivo, perfil)
      assert.equal(datos.figuras > 0, activo)
      assert(datos.figuras <= 6*nivel)
      assert(datos.bytes <= [0,2,6][nivel]*2**20)
    }
  }
  assert.deepEqual(errores, [])
} finally {
  await navegador.close()
}
