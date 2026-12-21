import { expect, test } from 'vitest'
import { BoxGeometry, DataTexture, Mesh, MeshBasicMaterial, Scene } from 'three'
import { instrumentar } from '../../src/graficos/medicion.js'

test('cuenta los envíos reales, atribuye memoria compartida una vez y olvida la muestra', () => {
  const geo = new BoxGeometry()
  const material = new MeshBasicMaterial({ map: new DataTexture(new Uint8Array(16), 2, 2) })
  const a = new Mesh(geo, material), b = new Mesh(geo, material)
  a.userData.categoria = 'friso'
  b.userData.categoria = 'teja'
  const scene = new Scene()
  scene.add(a, b)
  const render = { calls: 0, triangles: 0 }
  const renderer = { info: { render }, renderBufferDirect() { render.calls++; render.triangles += 12 } }
  const camera = {}
  const m = instrumentar({ renderer, scene, camera })
  m.iniciar()
  for (const [cam, objeto] of [[{}, a], [camera, a], [camera, b]]) {
    renderer.renderBufferDirect(cam, scene, geo, material, objeto)
  }
  const r = m.leer()
  expect(r.pases.sombra.llamadas).toBe(1)
  expect(r.pases.escena.triangulos).toBe(24)
  expect(r.categorias.friso.llamadas).toBe(2)
  expect(r.categorias.teja.llamadas).toBe(1)
  expect(r.categorias.compartidos).toMatchObject({ texturas: 1, geometrias: 1, bytesEstimados: 856 })
  expect(r.total).toMatchObject({ texturas: 1, geometrias: 1, bytesEstimados: 856, llamadas: 3, triangulos: 36 })
  expect(m.leer()).toEqual(r)
  m.iniciar()
  expect(m.leer().total).toMatchObject({ bytesEstimados: 0, llamadas: 0 })
})

test('incluye la sombra reutilizada y deduplica la profundidad referenciada por el material', () => {
  const color = new DataTexture(new Uint8Array(16), 2, 2)
  const profundidad = new DataTexture(new Uint8Array(16), 2, 2)
  const acabado = { mapaDeSombras: { texture: color, depthTexture: profundidad } }
  const scene = new Scene(), camera = {}
  const render = { calls: 0, triangles: 0 }
  const renderer = { info: { render }, renderBufferDirect() { render.calls++ } }
  const m = instrumentar({ renderer, scene, camera, acabado })
  const objeto = new Mesh(new BoxGeometry(), new MeshBasicMaterial({ map: profundidad }))
  renderer.renderBufferDirect(camera, scene, objeto.geometry, objeto.material, objeto)
  const r = m.leer()
  expect(r.total.texturas).toBe(2)
  expect(r.categorias.sombra.bytesEstimados).toBe(16)
  expect(r.categorias.compartidos.texturas).toBe(1)
})

test('mantiene los uniformes inyectados por onBeforeCompile al reutilizar la sombra', () => {
  const mapa = new DataTexture(new Uint8Array(16), 2, 2)
  const ciudad = new MeshBasicMaterial()
  ciudad.onBeforeCompile = shader => { shader.uniforms.uMapa = { value: mapa } }
  const shader = { uniforms: {} }
  ciudad.onBeforeCompile(shader)
  const scene = new Scene(), camera = {}
  const render = { calls: 0, triangles: 0 }
  const renderer = { info: { render }, properties: new Map([[ciudad, shader]]), renderBufferDirect() { render.calls++ } }
  const m = instrumentar({ renderer, scene, camera })
  const suelo = new Mesh(new BoxGeometry(), ciudad)
  for (const recalcular of [true, false]) {
    m.iniciar()
    if (recalcular) renderer.renderBufferDirect({}, scene, suelo.geometry, new MeshBasicMaterial({ map: mapa }), suelo)
    renderer.renderBufferDirect(camera, scene, suelo.geometry, ciudad, suelo)
    expect(m.leer().total.texturas).toBe(1)
  }
})
