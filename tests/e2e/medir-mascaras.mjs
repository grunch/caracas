// node tests/e2e/medir-mascaras.mjs <URL local> <directorio de ensayo>
// Sirve la variante solo a esta pestaña. En liviano nunca se promueve la máscara a 4096.
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { resolve } from 'node:path'

const [url, carpeta] = process.argv.slice(2)
const navegador = await chromium.launch({ args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  for (const lado of [2048, 1024]) {
    const pagina = await navegador.newPage({ viewport: { width: 960, height: 620 }, reducedMotion: 'reduce' })
    await pagina.route('**/plano/suelo-2k.webp*', ruta => ruta.fulfill({
      path: resolve(carpeta, 'ensayo-' + lado + '.webp'), contentType: 'image/webp',
    }))
    await pagina.goto(new URL('?sinintro&capture&sinsw&liviano&sombras=0', url).href)
    await pagina.waitForFunction(n => window.lab?.ready && lab.casasListas && lab.relieve &&
      lab.lineaDeTiempo && lab.ciudad.U.uSuelo.value.image?.width === n, lado, { timeout: 120000 })
    await pagina.evaluate(() => {
      lab.levantar(true)
      lab.ciudad.U.uOla.value = 1e5
      const { x, z } = lab.coords.aMundo(9050, 9530)
      lab.cam.jump({ x, z, dist: 290, pitch: 1.35, yaw: 0.1 })
    })
    for (const epoca of [5, 1, 2, 3, 4, 6]) {
      await pagina.evaluate(e => lab.lineaDeTiempo.elegir(e), epoca)
      await pagina.waitForFunction(e => {
        const u = lab.ciudad.U
        if (u.uOlaEpoca.value < 8999) u.uOlaEpoca.value = 8999
        return u.uEpocaA.value === e && u.uOlaEpoca.value >= 9000
      }, epoca, { timeout: 80000 })
      for (const color of [true, false]) {
        await pagina.evaluate(activar => {
          lab.alternarColor(activar)
          lab.ciudad.U.uColor.value = Number(activar)
          lab.pedirCuadro(4)
        }, color)
        await pagina.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))))
        const nombre = [lado, epoca, color ? 'color' : 'tinta'].join('-')
        await sharp(await pagina.screenshot()).webp({ quality: 92 }).toFile(resolve(carpeta, nombre + '.webp'))
        console.log(nombre)
      }
    }
    await pagina.close()
  }
} finally {
  await navegador.close()
}
