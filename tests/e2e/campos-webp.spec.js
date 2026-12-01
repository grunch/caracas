import { test, expect } from '@playwright/test'

test('los campos completos conservan sus bytes al subirlos a WebGL', async ({ page, request }) => {
  const r = await request.get('/datos/campos.json')
  test.skip(!r.ok() || !(r.headers()['content-type'] ?? '').includes('json'), 'release anterior sin campos WebP')
  const campos = await r.json()
  await page.goto('/?sinintro&minimo')
  for (const [png, { completo }] of Object.entries(campos)) {
    const diferencia = await page.evaluate(async ([a, b]) => {
      async function leer(url) {
        const imagen = new Image()
        imagen.src = url
        await imagen.decode()
        const lienzo = document.createElement('canvas')
        lienzo.width = imagen.width; lienzo.height = imagen.height
        const gl = lienzo.getContext('webgl2')
        // Sin estas comprobaciones el test no puede fallar: si la subida o el framebuffer fallan
        // -por ejemplo porque el campo pasa MAX_TEXTURE_SIZE-, readPixels deja el búfer en ceros y
        // comparar dos búferes de ceros da 0 diferencias. Pasaría sin haber leído ninguna imagen.
        if (!gl) throw new Error(`sin contexto webgl2 para ${url}`)
        const maximo = gl.getParameter(gl.MAX_TEXTURE_SIZE)
        if (imagen.width > maximo || imagen.height > maximo)
          throw new Error(`${url} mide ${imagen.width}×${imagen.height} y pasa MAX_TEXTURE_SIZE (${maximo})`)
        const textura = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, textura)
        while (gl.getError() !== gl.NO_ERROR) { /* limpiar errores anteriores */ }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagen)
        const alSubir = gl.getError()
        if (alSubir !== gl.NO_ERROR) throw new Error(`subir ${url} falló: getError ${alSubir}`)
        const destino = gl.createFramebuffer()
        gl.bindFramebuffer(gl.FRAMEBUFFER, destino)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0)
        const estado = gl.checkFramebufferStatus(gl.FRAMEBUFFER)
        if (estado !== gl.FRAMEBUFFER_COMPLETE)
          throw new Error(`framebuffer incompleto para ${url}: ${estado}`)
        const datos = new Uint8Array(lienzo.width * lienzo.height * 4)
        gl.readPixels(0, 0, lienzo.width, lienzo.height, gl.RGBA, gl.UNSIGNED_BYTE, datos)
        const alLeer = gl.getError()
        if (alLeer !== gl.NO_ERROR) throw new Error(`readPixels de ${url} falló: getError ${alLeer}`)
        gl.deleteFramebuffer(destino)
        gl.deleteTexture(textura)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
        return datos
      }
      const [original, convertido] = await Promise.all([leer(a), leer(b)])
      if (original.length !== convertido.length) return -1
      return original.reduce((n, v, i) => n + Number(v !== convertido[i]), 0)
    }, [png, completo])
    expect(diferencia, png).toBe(0)
  }
})
