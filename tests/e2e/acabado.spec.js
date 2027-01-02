import { test, expect } from '@playwright/test'

/** Abre el visor y junta los errores de la página y los de compilación de shaders (three.js los manda a la consola). */
async function abrir(page, consulta = '') {
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' && /shader|program|webgl/i.test(m.text())) errores.push(m.text().slice(0, 400)) })
  await page.goto(`/?sinintro${consulta}`)
  await page.waitForFunction(() => window.lab?.ready === true)
  return errores
}

/** Dibuja un cuadro entero ahora y dice si WebGL quedó sin errores y con todos sus programas enlazados. */
const dibujarYRevisar = (page) => page.evaluate(() => {
  const { renderer, acabado } = window.lab
  acabado.dibujar()
  const gl = renderer.getContext()
  return {
    error: gl.getError(),
    programas: renderer.info.programs.length,
    rotos: renderer.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).length,
  }
})

/** Acostada en la hoja nada tira sombra y el mapa ni se dibuja: se levanta la ciudad y se espera el primer mapa. */
async function conSombras(page) {
  await page.evaluate(() => window.lab.levantar(true))
  await page.waitForFunction(() => window.lab.acabado.estado.cuadrosDeSombra > 0)
}

const esSoftware = (page) => page.evaluate(() => {
  const gl = window.lab.renderer.getContext()
  const nombre = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(nombre))
})

// Cada test abre la página una sola vez: con render por software (CI) cargarla es lo que más tarda.

test('el acabado está prendido: la escena pasa por su textura y llega a la pantalla; el sol es uno solo', async ({ page }) => {
  const errores = await abrir(page)
  const estado = await page.evaluate(() => window.lab.acabado.estado)
  expect(estado).toMatchObject({ pasada: true, contorno: true, grano: true })
  // con render por software (CI) las sombras no se pagan; con GPU, el mapa entero (o 2048 en liviano)
  if (await esSoftware(page)) expect(estado.sombras).toBe(0)
  else expect(estado.sombras).toBeGreaterThanOrEqual(2048)
  expect(await dibujarYRevisar(page)).toMatchObject({ error: 0, rotos: 0 })

  // la textura intermedia mide lo que la pantalla y trae su profundidad (de ahí sale el contorno)
  const medidas = await page.evaluate(() => {
    const { renderer, acabado } = window.lab
    const gl = renderer.getContext()
    const px = new Uint8Array(4)
    acabado.dibujar()
    gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
    return {
      ancho: acabado.destino.width, alto: acabado.destino.height, x: gl.drawingBufferWidth, y: gl.drawingBufferHeight,
      profundidad: acabado.destino.depthTexture?.isDepthTexture === true, claro: px[0] + px[1] + px[2],
    }
  })
  expect(medidas.ancho).toBe(medidas.x)
  expect(medidas.alto).toBe(medidas.y)
  expect(medidas.profundidad).toBe(true)
  expect(medidas.claro).toBeGreaterThan(150) // la pantalla no queda en negro: el papel del plano llega al canvas

  // la luz de la escena y el uniform de los shaders apuntan igual, a 21,7° sobre el horizonte en la visita
  // física (#1073). La copa recibe el mismo sol que las casas.
  await page.waitForFunction(() => window.lab.arboles)
  const sol = await page.evaluate(() => {
    const { scene, ciudad, arboles } = window.lab
    const luz = scene.children.find((o) => o.isDirectionalLight)
    return {
      luz: luz.position.clone().normalize().toArray(), uniforme: ciudad.U.uSol.value.toArray(),
      compartido: arboles.material.uniforms.uSol === ciudad.U.uSol, // el de las ramas y las hojas: tests/unit/bosque-cerca-eleccion.test.js
    }
  })
  for (let i = 0; i < 3; i++) expect(sol.luz[i]).toBeCloseTo(sol.uniforme[i], 6)
  expect(sol.compartido).toBe(true)
  expect(Math.asin(sol.uniforme[1]) * 180 / Math.PI).toBeCloseTo(21.7, 1)
  expect(errores).toEqual([])
})

test('con ?sombras=512 el mapa de sombras se dibuja (también por software), sus shaders compilan y no se rehace de más', async ({ page }) => {
  const errores = await abrir(page, '&sombras=512')
  expect((await page.evaluate(() => window.lab.acabado.estado)).sombras).toBe(512)
  // con la ciudad acostada no hay sombras: ni mapa ni lectura, y WebGL no se queja del mapa vacío
  expect(await page.evaluate(() => { window.lab.acabado.dibujar(); return [window.lab.acabado.estado.cuadrosDeSombra, window.lab.ciudad.U.uSombra.value.x] })).toEqual([0, 0])
  expect(await dibujarYRevisar(page)).toMatchObject({ error: 0, rotos: 0 })
  await page.waitForFunction(() => window.lab.hitos && window.lab.arboles)
  await conSombras(page)
  expect(await dibujarYRevisar(page)).toMatchObject({ error: 0, rotos: 0 })
  const luz = await page.evaluate(() => {
    const { ciudad, acabado, scene } = window.lab
    return {
      prendida: ciudad.U.uSombra.value.x,
      texel: ciudad.U.uSombra.value.z,
      mapa: ciudad.U.tSombra.value === acabado.mapaDeSombras.depthTexture,
      lado: acabado.mapaDeSombras.width,
      tiran: scene.children.filter((o) => o.castShadow && o.customDepthMaterial).map((o) => o.name || 'ciudad'),
    }
  })
  expect(luz.prendida).toBe(1)
  expect(luz.texel).toBeGreaterThan(0)
  expect(luz.mapa).toBe(true)
  expect(luz.lado).toBe(512)
  expect(luz.tiran).toContain('hitos')
  expect(luz.tiran).toContain('arboles')

  // el mapa no se rehace si nada cambió, y sí cuando la cámara se mueve
  const cuenta = await page.evaluate(() => {
    const { acabado, cam } = window.lab
    acabado.dibujar()
    const a = acabado.estado.cuadrosDeSombra
    acabado.dibujar()
    acabado.dibujar()
    const b = acabado.estado.cuadrosDeSombra
    cam.jump({ x: cam.goal.x + 800, dist: 900 })
    acabado.dibujar()
    return { a, b, c: acabado.estado.cuadrosDeSombra }
  })
  expect(cuenta.b).toBe(cuenta.a)
  expect(cuenta.c).toBe(cuenta.a + 1)
  expect(errores).toEqual([])
})

test('con ?sombras=0&contorno=0&grano=0 no hay ni mapa ni pasada: el render de siempre', async ({ page }) => {
  const errores = await abrir(page, '&sombras=0&contorno=0&grano=0')
  const estado = await page.evaluate(() => window.lab.acabado.estado)
  expect(estado).toMatchObject({ sombras: 0, contorno: false, grano: false, pasada: false })
  expect(await page.evaluate(() => window.lab.acabado.destino)).toBeNull()
  expect(await page.evaluate(() => window.lab.ciudad.U.uSombra.value.x)).toBe(0)
  expect(await dibujarYRevisar(page)).toMatchObject({ error: 0, rotos: 0 })
  expect(errores).toEqual([])
})

test('cada techo deja el id de su casa en el alfa del cuadro (de ahí el contorno sabe qué es un mismo tejado); el piso, cero', async ({ page }) => {
  let liberarCasas
  const casasRetenidas = new Promise((ok) => { liberarCasas = ok })
  await page.route(/\/datos\/ciudad(-centro)?\.pak$/, async (ruta) => {
    await casasRetenidas
    await ruta.continue()
  })
  const errores = await abrir(page)
  // El relieve llega antes que las casas: reproducirlo.
  await page.waitForFunction(() => window.lab.relieveU.tRelieve.value.image.width > 1)
  expect(await page.evaluate(() => window.lab.casas.baldosas.length)).toBe(0)
  liberarCasas()
  await page.waitForFunction(() => window.lab.casasListas === true)
  const alfa = await page.evaluate(() => {
    const { renderer, acabado, cam, ciudad } = window.lab
    window.lab.levantar(true)
    ciudad.U.uOla.value = 1e5 // la ciudad en pie de una vez, sin esperar la ola
    cam.jump({ x: 0, z: 0, dist: 900, yaw: 0.3, pitch: 0.9 })
    acabado.dibujar()
    const { width, height } = acabado.destino
    // En la visita física el destino puede ser RGBA16F: leerlo como bytes deja todo el búfer a cero y confunde
    // los techos con el suelo. WebGL2 admite RGBA/FLOAT para leer RGBA16F. En sRGB cada canal ya es un byte.
    const { hdr } = acabado.estado
    const gl = renderer.getContext()
    const px = hdr ? new Float32Array(width * height * 4) : new Uint8Array(width * height * 4)
    const anterior = renderer.getRenderTarget()
    renderer.setRenderTarget(acabado.destino)
    try {
      gl.readPixels(0, 0, width, height, gl.RGBA, hdr ? gl.FLOAT : gl.UNSIGNED_BYTE, px)
    } finally {
      renderer.setRenderTarget(anterior)
    }
    const cuenta = { piso: 0, techo: 0, otro: 0, ids: new Set() }
    for (let i = 3; i < px.length; i += 4) {
      const id = hdr ? Math.round(px[i] * 255) : px[i]
      if (id === 0) cuenta.piso++
      else if (id === 255) cuenta.otro++
      else { cuenta.techo++; cuenta.ids.add(id) }
    }
    return { error: gl.getError(), piso: cuenta.piso, techo: cuenta.techo, ids: cuenta.ids.size, maximo: Math.max(...cuenta.ids), total: width * height }
  })
  expect(alfa.error).toBe(0)
  expect(alfa.piso).toBeGreaterThan(0.02 * alfa.total) // las calles, los patios, las paredes
  expect(alfa.techo).toBeGreaterThan(0.02 * alfa.total) // los tejados
  expect(alfa.ids).toBeGreaterThan(10) // un id por casa (1…253)
  expect(alfa.maximo).toBeLessThanOrEqual(253)
  expect(await dibujarYRevisar(page)).toMatchObject({ error: 0, rotos: 0 })
  expect(errores).toEqual([])
})

// Dos planos del mismo gris que se encuentran en el centro del cuadro. En vez de depender de
// una casa concreta o del mapa de sombras, se mide la luz que pierde el piso cerca del encuentro.
test('en color el rincón se oscurece gradualmente, sin halos en siluetas ni manchas en tinta', async ({ page }) => {
  await page.route('**/prueba-acabado', (ruta) => ruta.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto('/prueba-acabado')
  const medidas = await page.evaluate(async () => {
    const { WebGLRenderer, Scene, PerspectiveCamera, Mesh, MeshBasicMaterial, PlaneGeometry, Vector4 } =
      await import('/node_modules/three/build/three.module.js')
    const { crearAcabado } = await import('/src/acabado.js')
    const renderer = new WebGLRenderer()
    renderer.setSize(192, 128)
    const scene = new Scene(), camera = new PerspectiveCamera(35, 1.5, 1, 1000)
    const gris = new MeshBasicMaterial({ color: 0xbbbbbb })
    const fondo = new Mesh(new PlaneGeometry(60, 60), gris)
    fondo.position.z = -30
    const pared = new Mesh(new PlaneGeometry(20, 20).translate(-10, 0, 0), gris)
    pared.position.z = -30
    scene.add(fondo, pared)
    const U = { uVista: { value: new Vector4() }, uColor: { value: 1 }, uOla: { value: 1000 } }
    const acabado = crearAcabado({ renderer, scene, camera, U, vista: () => ({ dist: 30, y: 0 }),
      ajustes: { sombras: 0, grano: false, contorno: true, paresContacto: 8 } })
    const gl = renderer.getContext()
    function medir(color, giro, z, escala = 1, x0 = 96) {
      U.uColor.value = color
      pared.rotation.y = giro
      pared.position.z = z
      acabado.escalar(escala)
      acabado.dibujar()
      const fila = new Uint8Array(48 * 32 * 4)
      gl.readPixels(x0, 48, 48, 32, gl.RGBA, gl.UNSIGNED_BYTE, fila)
      function media(x) {
        let suma = 0
        for (let i = 0; i < 32; i++) suma += fila[(48 * i + x) * 4]
        return suma / 32
      }
      return { cerca: media(2), medio: media(6), lejos: media(36), extremo: media(44) }
    }
    // La pantalla recorta el plano inclinado. Usar el último texel como si siguiera la pendiente
    // haría aparecer un falso rincón en el borde derecho al bajar la resolución.
    fondo.rotation.y = Math.PI / 6
    pared.visible = false
    const borde = medir(1, 0, -30, 0.75, 144)
    fondo.rotation.y = 0
    pared.visible = true
    return {
      borde, rincon: medir(1, Math.PI / 4, -30), tinta: medir(0, Math.PI / 4, -30),
      plano: medir(1, 0, -30), silueta: medir(1, 0, -5), reducido: medir(1, Math.PI / 4, -30, 0.75),
      error: gl.getError(),
    }
  })
  expect(medidas.error).toBe(0)
  expect(Math.abs(medidas.borde.extremo - medidas.borde.cerca)).toBeLessThan(2)
  for (const { cerca, medio, lejos } of [medidas.rincon, medidas.reducido]) {
    expect(cerca).toBeLessThan(medio - 2)
    expect(medio).toBeLessThan(lejos - 1)
    expect(cerca).toBeGreaterThan(lejos * 0.6)
  }
  for (const { cerca, medio, lejos } of [medidas.plano, medidas.tinta, medidas.silueta]) {
    expect(lejos).toBeGreaterThan(100)
    expect(Math.abs(cerca - lejos)).toBeLessThan(2)
    expect(Math.abs(medio - lejos)).toBeLessThan(2)
  }
})

// Por software el visor se queda con la copa de siempre (src/graficos/vegetacion.js) y el CI nunca pediría las hojas. Esta
// página vacía, con un solo árbol y sus sombras, es lo único que compila ahí esos shaders.
test('las hojas de un árbol cercano compilan, se ven y dejan el cuadro sano, al lado y a media distancia', async ({ page }) => {
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' || /^Sin (ramas|hojas)/.test(m.text())) errores.push(m.text().slice(0, 400)) })
  await page.route('**/prueba-arbol', (ruta) => ruta.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto('/prueba-arbol')
  const arbol = await page.evaluate(async () => {
    const { WebGLRenderer, Scene, PerspectiveCamera, Color } = await import('/node_modules/three/build/three.module.js')
    const [{ crearArboles }, { ampliarBosque }, { atlasDeVisita }, { crearCoords }, { crearMaterialCiudad }, { crearAcabado }] = await Promise.all([
      import('/src/arboles.js'), import('/src/graficos/vegetacion.js'), import('/src/graficos/atlas-visita.js'), import('/src/coords.js'), import('/src/material.js'), import('/src/acabado.js')])
    const [ancho, alto, plaza] = [240, 180, [500, 500]]
    const { U } = crearMaterialCiudad({ plano: { ancho: 1000, alto: 1000, plaza }, metro: 0.5, mapa: null })
    U.uColor.value = 1
    U.uOla.value = 1e5 // en pie
    const datos = { n: 1, x: Uint16Array.of(500), y: Uint16Array.of(500), radio: Float32Array.of(4), nace: new Uint16Array(1), muere: new Uint16Array(1), silvestre: new Uint8Array(1) }
    const arboles = crearArboles({ datos, coords: crearCoords({ ancho: 1000, alto: 1000, metro: 0.5, plaza }), U })
    ampliarBosque(arboles, false, atlasDeVisita(true, () => {}).bosque) // con el acabado de la visita, como en la ciudad
    const scene = new Scene()
    scene.background = new Color(0x4060ff)
    scene.add(arboles)
    const camera = new PerspectiveCamera(55, ancho / alto, 0.1, 500)
    const renderer = new WebGLRenderer()
    renderer.setSize(ancho, alto)
    const acabado = crearAcabado({ renderer, scene, camera, U, vista: () => ({ dist: 14, y: 0 }), ajustes: { sombras: 512, grano: false, contorno: true } })
    const gl = renderer.getContext()
    function cuadro(distancia) {
      camera.position.set(0, 3, distancia)
      camera.lookAt(0, 6, 0)
      camera.updateMatrixWorld()
      arboles.actualizar({ camara: camera, color: 1, altoPx: alto, epocas: [1, 1] })
      acabado.dibujar()
      const px = new Uint8Array(ancho * alto * 4)
      gl.readPixels(0, 0, ancho, alto, gl.RGBA, gl.UNSIGNED_BYTE, px)
      return px
    }
    const colores = (px) => Array.from({ length: ancho * alto }, (_, i) => (px[4 * i] << 16) | (px[4 * i + 1] << 8) | px[4 * i + 2])
    const copaDeSiempre = colores(cuadro(14))
    while (!arboles.getObjectByName('follaje')) { await new Promise((ok) => setTimeout(ok, 30)); cuadro(14) }
    const conHojas = colores(cuadro(14))
    /** Cuántos árboles dibuja cada malla en el último cuadro. */
    const mallas = () => Object.fromEntries(['follaje', 'follaje-medio', 'ramaje'].map((n) => [n, arboles.getObjectByName(n)]).map(([n, m]) => [n, m.visible ? m.count : 0]))
    const alLado = mallas()
    const deLejos = colores(cuadro(45))
    return {
      alLado, aMediaDistancia: mallas(), medio: deLejos.filter((c) => c !== deLejos.at(-1)).length / deLejos.length, negrosDeLejos: deLejos.filter((c) => c === 0).length,
      cubre: conHojas.filter((c) => c !== conHojas.at(-1)).length / conHojas.length, // la esquina de arriba es cielo
      cambia: conHojas.filter((c, i) => c !== copaDeSiempre[i]).length / conHojas.length,
      negros: conHojas.filter((c) => c === 0).length,
      error: gl.getError(), rotos: renderer.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).length,
      sombras: acabado.estado.cuadrosDeSombra,
    }
  })
  expect(errores).toEqual([])
  expect(arbol).toMatchObject({ error: 0, rotos: 0, negros: 0, negrosDeLejos: 0 })
  expect(arbol.alLado).toEqual({ follaje: 1, 'follaje-medio': 0, ramaje: 0 })
  expect(arbol.aMediaDistancia).toEqual({ follaje: 0, 'follaje-medio': 1, ramaje: 0 })
  expect(arbol.medio).toBeGreaterThan(0.01)
  expect(arbol.sombras).toBeGreaterThan(0)
  expect(arbol.cubre).toBeGreaterThan(0.1)
  expect(arbol.cambia).toBeGreaterThan(0.1)
})
