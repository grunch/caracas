// node tests/e2e/medir-duracion-graficos.mjs http://localhost:4173/
// Usar un build con los datos completos. Compara el mismo valle al final de
// cada vuelta. El heap tras recolectar no incluye los workers ni la GPU.
import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'
import { abrirPagina, prepararSitio, ponerModo, ponerEpocaDeToma, ponerCamara } from './capturas-referencia-pagina.mjs'

const navegador = await chromium.launch({ args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const { contexto, pagina, red } = await abrirPagina(navegador, { ancho: 1120, alto: 700, semilla: 819 })
  const errores = []
  pagina.on('pageerror', e => errores.push(e.message))
  pagina.on('console', m => { if (/shader error|validate_status/i.test(m.text())) errores.push(m.text()) })
  const datos = await prepararSitio(pagina, { url: process.argv[2], parametros: '?sinintro&sinsw&pesado&capture' })
  const sesion = await contexto.newCDPSession(pagina)
  assert(await pagina.evaluate(() => lab.casasListas && lab.graficos.modo === 'experimental'))
  const ruta = [
    [1772, 'color', 7, -8, 23],
    [1843, 'color', -85, 158, 70],
    [1889, 'color', -997, -136, 32],
    // Pasar por la arboleda al norte de la plaza antes del río. En 1911 su malla
    // cercana podía subirse tarde si solo entraba en cámara al cambiar de época.
    [1911, 'color', 35, -468, 60],
    [1911, 'color', 241, 1306, 30],
    [1936, 'tinta', 64, -87, 64],
    [1946, 'color', -444, -928, 50],
    [1772, 'color', 0, 300, 5000],
  ]
  const vueltas = []
  const ciclos = Number(process.argv[3] ?? 10)
  assert(Number.isInteger(ciclos) && ciclos >= 10)
  for (let vuelta = 1; vuelta <= ciclos; vuelta++) {
    for (const [año, modo, x, z, dist] of ruta) {
      await ponerModo(pagina, modo)
      await ponerEpocaDeToma(pagina, { año }, datos)
      await ponerCamara(pagina, { camara: 'orbital', vista: { x, z, dist, yaw: .3, pitch: .48 } })
      await pagina.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok()))))
      await pagina.waitForFunction(() => !lab.detalleColonial.cuenta.pendientes)
      if (modo === 'tinta') await pagina.waitForFunction(() => lab.ciudad.U.uFinoOn.value.some(x => x > 0))
    }
    await pagina.waitForFunction(() => !lab.teselas.cargadas.length && !lab.detalleColonial.cuenta.baldosas)
    // El visor usa el reposo para transferir las baldosas aún no dibujadas.
    // Medir antes de acabar esa cola confundiría cada alta con una fuga.
    await pagina.waitForFunction(() => [lab.casas, lab.hitos, lab.hitosSilencio, lab.hitosSilencioLejos]
      .every(capa => !capa || capa.baldosas.every(b => b.subida)), null, { timeout: 120000 })
    await sesion.send('HeapProfiler.collectGarbage')
    const { usedSize } = await sesion.send('Runtime.getHeapUsage')
    const cuenta = await pagina.evaluate(() => ({
      ...lab.renderer.info.memory, teselas: lab.teselas.cargadas.length, piezas: lab.detalleColonial.cuenta.instancias,
    }))
    const fila = { vuelta, heapMiB: +(usedSize / 2**20).toFixed(2), ...cuenta }
    console.log(JSON.stringify(fila))
    vueltas.push(fila)
  }
  assert.deepEqual(errores, [])
  assert.deepEqual(red.fallidos().filter(f => !JSON.stringify(f).includes('ERR_ABORTED')), [])
  for (const clave of ['textures', 'geometries']) {
    assert(vueltas.at(-1)[clave] <= Math.max(...vueltas.slice(2, 5).map(x => x[clave])), clave)
  }
} finally {
  await navegador.close()
}
