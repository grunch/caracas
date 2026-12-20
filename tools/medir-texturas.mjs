// T82.G01.4. Ensayo aislado y repetible, sin publicar binarios ni pedir datos del visor.
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const archivos = new Map([
  ['/texturas.js', new URL('../src/graficos/texturas.js', import.meta.url)],
  ['/three.module.js', new URL(import.meta.resolve('three'))],
  ['/three.core.js', new URL('./three.core.js', import.meta.resolve('three'))],
])

async function pngDePrueba(lado) {
  const width = 3 * lado, height = 2 * lado
  const data = Buffer.alloc(width * height * 4)
  for (let i = 0; i < width * height; i++) {
    const x = i % width, y = Math.floor(i / width)
    data.set([x, y, x ^ y, (x + y) % 256], i * 4)
  }
  return sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer()
}

const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  for (const [perfil, lado] of [['completo', 256], ['liviano', 128], ['minimo', 0]]) {
    const pagina = await navegador.newPage()
    const png = lado && await pngDePrueba(lado)
    let bytes = 0, pedidos = 0
    await pagina.route('**/*', ruta => {
      const { pathname } = new URL(ruta.request().url())
      if (pathname === '/') return ruta.fulfill({
        contentType: 'text/html',
        body: '<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>',
      })
      if (pathname === '/atlas.png') {
        pedidos++
        if (!png) return ruta.abort()
        bytes += png.length
        return ruta.fulfill({ contentType: 'image/png', body: png })
      }
      if (!archivos.has(pathname)) return ruta.abort()
      return ruta.fulfill({ contentType: 'text/javascript', path: fileURLToPath(archivos.get(pathname)) })
    })
    await pagina.goto('https://texturas.test/')
    const recorrido = await pagina.evaluate(async perfil => {
      const { WebGLRenderer } = await import('three')
      const { crearGestorTexturas } = await import('/texturas.js')
      const render = new WebGLRenderer()
      const gl = render.getContext()
      const gestor = crearGestorTexturas()
      const tomar = cerca => gestor.adquirir('/atlas.png', { cerca, perfil })
      const medir = () => ({ ...gestor.estado(), subidasVivas: render.info.memory.textures })
      const vueltas = []
      for (let vuelta = 0; vuelta < 3; vuelta++) {
        const lejos = tomar(false)
        if (await lejos.lista) throw new Error('Textura antes de acercarse')
        lejos.liberar()
        const a = tomar(true), b = tomar(true)
        const [ta, tb] = await Promise.all([a.lista, b.lista])
        if (ta !== tb) throw new Error('Atlas duplicado')
        if (ta) render.initTexture(ta)
        const cerca = medir()
        a.liberar()
        const uno = medir()
        b.liberar()
        vueltas.push({ cerca, uno, lejos: medir() })
        if (gl.getError() !== gl.NO_ERROR) throw new Error('Error WebGL en el atlas')
      }
      render.dispose()
      return vueltas
    }, perfil)
    const esperado = lado ? 1 : 0
    assert.equal(pedidos, 3 * esperado)
    for (const { cerca, uno, lejos } of recorrido) {
      assert.equal(cerca.bytesGPU, 6 * lado * lado * 4)
      assert.equal(cerca.subidasVivas, esperado)
      assert.equal(cerca.referencias, 2 * esperado)
      assert.equal(uno.subidasVivas, esperado)
      assert.equal(uno.referencias, esperado)
      assert.deepEqual(lejos, { texturas: 0, pendientes: 0, bytesGPU: 0, referencias: 0, subidasVivas: 0 })
    }
    console.log(JSON.stringify({ chromium: navegador.version(), perfil, pedidos, bytes, vueltas: recorrido.length, ...recorrido[0] }))
    await pagina.close()
  }
} finally {
  await navegador.close()
}
