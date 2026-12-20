// La auditoría del motor gráfico (T82.G00.1, #820; no es un test; docs/motor-grafico.md):
//   node tests/e2e/auditar-motor.mjs [url] [--gpu] [--perfil completo|liviano|minimo] [--epoca año] [--cuadros N] [--salida archivo.json]
// Abre el sitio construido (`npm run build` y `node tools/rendimiento/servir.mjs dist --puerto 4371`) y mide, en la
// página y sin tocar el código del sitio:
// - los límites de WebGL2 del equipo contra los mínimos de OpenGL ES 3.0 (tools/rendimiento/motor-lib.mjs);
// - cada programa que three.js enlazó: quién lo usa (casas, hitos, árboles, suelo, acabado…), sus atributos, sus
//   muestreadores y filas de uniforms, por etapa (el vértice y el fragment de verdad, cada uno con un compañero
//   mínimo: motor-lib.mjs, verticeMinimo y FRAGMENTO_MINIMO), y sus salidas del vértice;
// - un cuadro entero (acabado.dibujar) en tinta y en color en las vistas de medir-rendimiento, repartido en pases
//   (sombras, escena, pantalla) con sus dibujos, cambios de programa, enlaces de textura y llamadas a uniform: lo que
//   cuesta cambiar de material, en llamadas;
// - el tiempo de ese cuadro, con el mapa de sombras rehecho y reusado: CPU (lo que tarda dibujar() en JS) y total
//   (esperando a la GPU con readPixels). Sin --gpu lo dibuja SwiftShader: es el tiempo del render por software.
// --gpu usa la GPU del equipo, como tests/e2e/medir-rendimiento.mjs (ANGLE sobre GL, sin vsync). --fuentes dir guarda el GLSL
// final de cada programa (N-vs.glsl, N-fs.glsl).
import { chromium } from '@playwright/test'
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import {
  MINIMOS_WEBGL2, compararLimites, contarMuestreadores, contarFilasDeUniforms, salidasDelVertice, estimarVaryings,
  verticeMinimo, FRAGMENTO_MINIMO, resumirTraza, margenDeAtlas,
} from '../../tools/rendimiento/motor-lib.mjs'
import { mediana, percentil } from '../../tools/rendimiento/rendimiento-lib.mjs'

const args = process.argv.slice(2)
const bandera = (n) => args.includes(n)
const valorDe = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null)
const conValor = new Set(['--salida', '--perfil', '--epoca', '--cuadros', '--fuentes'])
const url = args.find((a, k) => !a.startsWith('--') && !conValor.has(args[k - 1])) ?? 'http://localhost:4371/'
const GPU = bandera('--gpu')
const PERFIL = valorDe('--perfil') ?? 'completo'
if (!['completo', 'liviano', 'minimo'].includes(PERFIL)) throw new Error('--perfil debe ser completo, liviano o minimo')
const AÑOS = [1772, 1843, 1889, 1911, 1936, 1946]
const EPOCA = valorDe('--epoca') ? AÑOS.indexOf(Number(valorDe('--epoca'))) + 1 : 1
if (EPOCA < 1) throw new Error('--epoca debe ser un año de la línea de tiempo')
const CUADROS = Number(valorDe('--cuadros') ?? 20)
if (!Number.isSafeInteger(CUADROS) || CUADROS < 1) throw new Error('--cuadros debe ser un entero positivo')
const ESPERA_MS = 600_000
const VISTAS = { // las de tests/e2e/medir-rendimiento.mjs
  centro: { x: 0, z: 0, dist: 1500, yaw: 0, pitch: 0.8 },
  valle: { x: 0, z: 0, dist: 7000, yaw: 0, pitch: 0.8 },
  cerca: { x: -150, z: 450, dist: 420, yaw: 0.5, pitch: 0.55 },
}

const navegador = await chromium.launch({
  args: GPU ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit']
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
pagina.on('pageerror', (e) => console.error('pageerror:', e.message))

// el registro de llamadas de WebGL2, antes de que el sitio cree su contexto: solo graba con __traza.grabando
await pagina.addInitScript(() => {
  const P = WebGL2RenderingContext.prototype
  const ids = new WeakMap()
  let siguiente = 1
  const idDe = (o) => { if (o === null || o === undefined) return null; if (!ids.has(o)) ids.set(o, siguiente++); return ids.get(o) }
  const traza = { grabando: false, eventos: [], idDe }
  window.__traza = traza
  const envolver = (nombre, evento) => {
    const original = P[nombre]
    P[nombre] = function (...a) { if (traza.grabando) traza.eventos.push(evento(a)); return original.apply(this, a) }
  }
  envolver('useProgram', ([p]) => ({ tipo: 'programa', id: idDe(p) }))
  envolver('bindFramebuffer', ([objetivo, fb]) => (objetivo === 0x8ca8 ? { tipo: 'lectura' } : { tipo: 'destino', id: idDe(fb) })) // READ_FRAMEBUFFER no cambia el destino
  envolver('bindTexture', () => ({ tipo: 'textura' }))
  for (const n of ['drawArrays', 'drawElements']) envolver(n, () => ({ tipo: 'dibujo', instancias: 0 }))
  envolver('drawArraysInstanced', (a) => ({ tipo: 'dibujo', instancias: a[3] }))
  envolver('drawElementsInstanced', (a) => ({ tipo: 'dibujo', instancias: a[4] }))
  for (const n of Object.getOwnPropertyNames(P).filter((k) => /^uniform(Matrix)?\d/.test(k))) envolver(n, () => ({ tipo: 'uniform' }))
})

const parametros = `?sinintro&sinsw${PERFIL === 'completo' ? '' : `&${PERFIL}`}`
const t0 = Date.now()
await pagina.goto(`${url}${parametros}`, { waitUntil: 'commit', timeout: ESPERA_MS })
await pagina.waitForFunction(() => window.lab?.ready && window.lab.casasListas && window.lab.arboles && window.lab.hitos, null, { timeout: ESPERA_MS, polling: 200 })
const listoMs = Date.now() - t0
await pagina.evaluate((e) => window.lab.lineaDeTiempo.elegir(e), EPOCA)
await pagina.waitForFunction((e) => window.lab.ciudad.U.uEpocaA.value === e && window.lab.ciudad.U.uOlaEpoca.value >= 9000, EPOCA, { timeout: ESPERA_MS, polling: 200 })
await pagina.evaluate(() => { const { levantar, ciudad } = window.lab; levantar(true); ciudad.U.uOla.value = 1e5 })
await pagina.waitForTimeout(3000)

// --- el equipo: renderer, límites y extensiones ---
const equipo = await pagina.evaluate((nombres) => {
  const { renderer, liviano, minimo, acabado } = window.lab
  const gl = renderer.getContext()
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const limites = Object.fromEntries(nombres.map((n) => [n, gl.getParameter(gl[n])]))
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  return {
    renderer: gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER), version: gl.getParameter(gl.VERSION),
    glsl: gl.getParameter(gl.SHADING_LANGUAGE_VERSION), limites, maxAnisotropia: aniso ? gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : null,
    extensiones: gl.getSupportedExtensions(), nivel: minimo ? 'minimo' : liviano ? 'liviano' : 'completo',
    pixeles: renderer.getPixelRatio(), acabado: acabado.estado, ajustes: acabado.ajustes,
  }
}, Object.keys(MINIMOS_WEBGL2))

// --- quién usa cada programa: dibujar una vez en tinta y otra en color para que three.js enlace los de los dos modos ---
const programas = await pagina.evaluate(async () => {
  const { renderer, scene, acabado, ciudad, alternarColor, cam, cielo } = window.lab
  for (const color of [false, true]) {
    alternarColor(color); ciudad.U.uColor.value = color ? 1 : 0
    cam.jump({ x: 0, z: 0, dist: 1500, yaw: 0, pitch: 0.8 })
    acabado.invalidarSombras(); acabado.dibujar()
  }
  const { casas, hitos, hitosSilencio, hitosSilencioLejos, arboles } = window.lab
  const categoriaDe = (pieza) => {
    if (pieza === casas?.grupo) return 'casas'
    if (pieza === hitos) return 'hitos'
    if (pieza === hitosSilencio || pieza === hitosSilencioLejos) return 'elSilencio'
    if (pieza === arboles || pieza === window.lab.arboles1946) return 'arboles'
    if (pieza === cielo?.malla) return 'cielo'
    if (pieza.isMesh && pieza.material === ciudad.material) return 'suelo'
    return pieza.name || pieza.type
  }
  const usos = new Map() // WebGLProgram → Set de usos
  const tipos = new Map() // WebGLProgram → el tipo de material de three.js
  const anotar = (material, uso) => {
    for (const m of [material].flat()) {
      const p = m && renderer.properties.get(m).currentProgram?.program
      if (!p) continue
      if (!usos.has(p)) usos.set(p, new Set())
      usos.get(p).add(uso)
      tipos.set(p, m.type)
    }
  }
  for (const pieza of scene.children) {
    const categoria = categoriaDe(pieza)
    pieza.traverse((o) => { anotar(o.material, categoria); if (o.customDepthMaterial) anotar(o.customDepthMaterial, `${categoria} (sombra)`) })
  }
  if (acabado.lienzo) anotar(acabado.lienzo.material, 'acabado')
  const gl = renderer.getContext()
  const uniformsDe = (p) => {
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), lista = []
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); lista.push({ nombre: u.name, tipo: u.type, tamaño: u.size }) }
    return lista
  }
  return renderer.info.programs.map((w, k) => {
    const [vs, fs] = gl.getAttachedShaders(w.program).sort((a, b) => gl.getShaderParameter(a, gl.SHADER_TYPE) - gl.getShaderParameter(b, gl.SHADER_TYPE)).reverse()
    const atributos = []
    for (let i = 0; i < gl.getProgramParameter(w.program, gl.ACTIVE_ATTRIBUTES); i++) atributos.push(gl.getActiveAttrib(w.program, i).name)
    window.__programas ??= []
    window.__programas[k] = { vs: gl.getShaderSource(vs), fs: gl.getShaderSource(fs) }
    return { k, nombre: tipos.get(w.program) ?? (w.name || w.cacheKey.split(',')[0]), usos: [...(usos.get(w.program) ?? [])].sort(), atributos: atributos.sort(), uniforms: uniformsDe(w.program), vs: gl.getShaderSource(vs), fs: gl.getShaderSource(fs) }
  })
})

// las texturas que leen los materiales (uniforms de la ciudad, de los hitos, de los árboles y del acabado), con su tamaño
const texturas = await pagina.evaluate(() => {
  const { ciudad, hitos, arboles, acabado } = window.lab
  const lado = (img, eje) => (Array.isArray(img) ? img[0]?.[eje] : img?.[eje]) ?? null
  const fila = (nombre, t) => ({
    nombre, ancho: lado(t.image, 'width'), alto: lado(t.image, 'height'), formato: t.format, tipo: t.type,
    mipmaps: t.generateMipmaps && t.minFilter !== 1006 && t.minFilter !== 1003, uuid: t.uuid,
  })
  const filas = []
  const recorrer = (origen, uniforms) => {
    for (const [k, u] of Object.entries(uniforms ?? {})) {
      for (const [i, v] of [u?.value].flat().entries()) if (v?.isTexture) filas.push({ origen, ...fila(Array.isArray(u.value) ? `${k}[${i}]` : k, v) })
    }
  }
  recorrer('ciudad', ciudad.U)
  const materialDe = (m) => [m?.material].flat()[0] ?? m?.children?.[0]?.material
  recorrer('hitos', materialDe(hitos)?.uniforms)
  recorrer('arboles', materialDe(arboles)?.uniforms)
  recorrer('acabado', acabado.lienzo?.material.uniforms)
  return filas
})

// por etapa: cada shader de verdad con un compañero mínimo (los uniforms activos que quedan son solo los suyos)
const porEtapa = await pagina.evaluate(([minimos, fragmentoMinimo]) => {
  const gl = window.lab.renderer.getContext()
  const compilar = (tipo, fuente) => { const s = gl.createShader(tipo); gl.shaderSource(s, fuente); gl.compileShader(s); return s }
  const activos = (vs, fs) => {
    const p = gl.createProgram()
    const [a, b] = [compilar(gl.VERTEX_SHADER, vs), compilar(gl.FRAGMENT_SHADER, fs)]
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p)
    const ok = gl.getProgramParameter(p, gl.LINK_STATUS)
    const lista = []
    if (ok) for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const u = gl.getActiveUniform(p, i); lista.push({ nombre: u.name, tipo: u.type, tamaño: u.size }) }
    const error = ok ? null : [gl.getShaderInfoLog(a), gl.getShaderInfoLog(b), gl.getProgramInfoLog(p)].filter(Boolean).join(' · ')
    gl.deleteProgram(p); gl.deleteShader(a); gl.deleteShader(b)
    return { ok, lista, error }
  }
  return window.__programas.map(({ vs, fs }, k) => ({ vertice: activos(vs, fragmentoMinimo), fragmento: activos(minimos[k], fs) }))
}, [programas.map((p) => verticeMinimo(p.vs)), FRAGMENTO_MINIMO])

// --fuentes dir: el GLSL final de cada programa, para leerlo o repetir el cálculo por etapa a mano
if (valorDe('--fuentes')) {
  mkdirSync(valorDe('--fuentes'), { recursive: true })
  programas.forEach((p, k) => { for (const e of ['vs', 'fs']) writeFileSync(join(valorDe('--fuentes'), `${k}-${e}.glsl`), p[e]) })
}

const tablaProgramas = programas.map((p, k) => {
  const etapa = porEtapa[k]
  const varyings = estimarVaryings(salidasDelVertice(p.vs))
  return {
    nombre: p.nombre, usos: p.usos, atributos: p.atributos.length, nombresDeAtributos: p.atributos,
    muestreadores: contarMuestreadores(p.uniforms),
    muestreadoresVertice: etapa.vertice.ok ? contarMuestreadores(etapa.vertice.lista) : null,
    muestreadoresFragmento: etapa.fragmento.ok ? contarMuestreadores(etapa.fragmento.lista) : null,
    filasVertice: etapa.vertice.ok ? contarFilasDeUniforms(etapa.vertice.lista) : null,
    filasFragmento: etapa.fragmento.ok ? contarFilasDeUniforms(etapa.fragmento.lista) : null,
    errorPorEtapa: etapa.vertice.error ?? etapa.fragmento.error,
    varyings,
  }
})
const MAX_FRAGMENTO = equipo.limites.MAX_TEXTURE_IMAGE_UNITS
const fragmentos = tablaProgramas.map((p) => ({ nombre: `${p.nombre} [${p.usos.join(', ') || 'sin uso hallado'}]`, fragmento: p.muestreadoresFragmento?.unidades ?? p.muestreadores.unidades }))
const atlas = { contraElMinimo: margenDeAtlas(fragmentos, MINIMOS_WEBGL2.MAX_TEXTURE_IMAGE_UNITS), contraElEquipo: margenDeAtlas(fragmentos, MAX_FRAGMENTO) }

// --- un cuadro entero por modo y vista: la traza en pases y el tiempo ---
async function medirCuadro(color, vista) {
  const r = await pagina.evaluate(async ([color, v, cuadros]) => {
    const { renderer, acabado, ciudad, alternarColor, cam } = window.lab
    const gl = renderer.getContext()
    const px = new Uint8Array(4)
    alternarColor(color); ciudad.U.uColor.value = color ? 1 : 0
    cam.jump(v)
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
    const grabar = (rehacer) => {
      if (rehacer) acabado.invalidarSombras()
      window.__traza.eventos = []
      window.__traza.grabando = true
      try { acabado.dibujar() } finally { window.__traza.grabando = false }
      return window.__traza.eventos
    }
    acabado.dibujar()
    const conSombras = grabar(true), sinSombras = grabar(false)
    const fbDe = (rt) => (rt ? window.__traza.idDe(renderer.properties.get(rt).__webglFramebuffer) : null)
    const nombres = {}
    if (acabado.mapaDeSombras) nombres[fbDe(acabado.mapaDeSombras)] = 'sombras'
    if (acabado.destino) nombres[fbDe(acabado.destino)] = 'escena'
    const tiempos = (rehacer) => {
      const cpu = [], total = []
      for (let i = 0; i < cuadros; i++) {
        if (rehacer) acabado.invalidarSombras()
        const a = performance.now()
        acabado.dibujar()
        const b = performance.now()
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) // espera a la GPU
        cpu.push(b - a); total.push(performance.now() - a)
      }
      return { cpu, total }
    }
    return { conSombras, sinSombras, nombres, rehaciendo: tiempos(true), reusando: tiempos(false), sinEscena: acabado.destino === null }
  }, [color, vista, CUADROS])
  const resumen = (xs) => ({ medianaMs: +mediana(xs).toFixed(2), p90Ms: +percentil(xs, 0.9).toFixed(2), minMs: +Math.min(...xs).toFixed(2), maxMs: +Math.max(...xs).toFixed(2) })
  return {
    conSombras: resumirTraza(r.conSombras, r.nombres), sinSombras: resumirTraza(r.sinSombras, r.nombres),
    tiempo: {
      rehaciendoSombras: { cpu: resumen(r.rehaciendo.cpu), total: resumen(r.rehaciendo.total) },
      reusandoSombras: { cpu: resumen(r.reusando.cpu), total: resumen(r.reusando.total) },
    },
  }
}
const cuadros = {}
for (const [modo, color] of [['tinta', false], ['color', true]]) {
  for (const [nombre, vista] of Object.entries(VISTAS)) cuadros[`${modo} · ${nombre}`] = await medirCuadro(color, vista)
}

const resultado = {
  url, perfil: PERFIL, gpu: GPU, epoca: AÑOS[EPOCA - 1], cuadrosPorTiempo: CUADROS, listoMs,
  equipo: { ...equipo, limites: compararLimites(equipo.limites), extensiones: equipo.extensiones },
  programas: tablaProgramas, texturas, atlas, cuadros,
}
await navegador.close()

const salida = valorDe('--salida')
if (salida) writeFileSync(salida, `${JSON.stringify(resultado, null, 2)}\n`)
// el resumen legible
console.log(`# ${equipo.renderer} · perfil ${equipo.nivel} (${PERFIL}) · ${AÑOS[EPOCA - 1]} · ${equipo.pixeles} px/punto · sombras ${equipo.acabado.sombras} · contacto ${equipo.ajustes.paresContacto}`)
console.log('límite · mínimo · medido')
for (const l of resultado.equipo.limites) console.log(`  ${l.nombre} · ${l.minimo} · ${l.medido}`)
console.log('programa [usos] · atributos · muestreadores v/f/total · filas de uniform v/f · varyings (filas sin empaquetar/mínimas)')
for (const p of tablaProgramas) {
  console.log(`  ${p.nombre} [${p.usos.join(', ')}] · ${p.atributos} · ${p.muestreadoresVertice?.unidades ?? '?'}/${p.muestreadoresFragmento?.unidades ?? '?'}/${p.muestreadores.unidades} · ${p.filasVertice ?? '?'}/${p.filasFragmento ?? '?'} · ${p.varyings.filasSinEmpaquetar}/${p.varyings.filasMinimas}${p.errorPorEtapa ? ' · (por etapa: no enlazó)' : ''}`)
}
const m = atlas.contraElMinimo.elMasCargado
console.log(`atlas: el fragment más cargado (${m?.nombre}) usa ${m?.fragmento} de ${MINIMOS_WEBGL2.MAX_TEXTURE_IMAGE_UNITS} unidades del mínimo (${m?.libres} libres) y de ${MAX_FRAGMENTO} del equipo (${atlas.contraElEquipo.elMasCargado?.libres} libres)`)
console.log('cuadro · pases (dibujos/cambios de programa/texturas/uniforms) · ms rehaciendo sombras (cpu/total) · ms reusando (cpu/total)')
for (const [nombre, c] of Object.entries(cuadros)) {
  const pases = c.conSombras.pases.map((p) => `${p.destino} ${p.dibujos}/${p.cambiosDePrograma}/${p.texturas}/${p.uniforms}`).join(' · ')
  const t = c.tiempo
  console.log(`  ${nombre} · ${pases} · ${t.rehaciendoSombras.cpu.medianaMs}/${t.rehaciendoSombras.total.medianaMs} · ${t.reusandoSombras.cpu.medianaMs}/${t.reusandoSombras.total.medianaMs}`)
}
