import { crearArboles } from '../../src/arboles.js'
import { ampliarBosque } from '../../src/graficos/vegetacion.js'
import { crearBosqueCerca } from '../../src/graficos/bosque-cerca.js'
import { expect, test } from 'vitest'
import { crearAtlas } from '../../src/graficos/atlas-patrones.js'
import { atlasDeVisita } from '../../src/graficos/atlas-visita.js'

test('cinco celdas propias, reproducibles y con datos de relieve', async () => {
  const a = await crearAtlas(128)
  const b = await crearAtlas(128)
  expect([a.image.width,a.image.height]).toEqual([384,256])
  expect(a.image.data.every((v,i)=>v===b.image.data[i])).toBe(true)
  for(let n=0;n<5;n++) {
    const j = ((n%3)*128+Math.floor(n/3)*384*128)*4
    const altura = new Set()
    for(let x=0;x<128;x++) altura.add(a.image.data[j+x*4+2])
    expect(altura.size).toBeGreaterThan(1)
  }
  expect(a.generateMipmaps).toBe(false)
  a.dispose()
  b.dispose()
})

test('comparte una única textura y la devuelve al salir del foco o cambiar de modo', async () => {
  let llamadas=0
  const atlas = atlasDeVisita(true,()=>llamadas++)
  atlas.actualizar(600,true)
  expect(atlas.estado().referencias).toBe(0)
  for (let i=0;i<10;i++) {
    await atlas.actualizar(60,true)
    expect(atlas.estado()).toMatchObject({texturas:1,referencias:1,bytesGPU:393216})
    atlas.actualizar(115,true)
    expect(atlas.estado().texturas).toBe(1)
    atlas.actualizar(i%2 ? 400 : 60,!!(i%2))
    expect(atlas.estado()).toMatchObject({texturas:0,referencias:0,pendientes:0})
  }
  expect(llamadas).toBeGreaterThanOrEqual(10)
})

test('el pedido que acaba después de volver al valle no reinstala el detalle', async () => {
  let cuadros = 0
  const atlas = atlasDeVisita(false, () => cuadros++)
  const anterior = atlas.actualizar(65,true)
  expect(atlas.estado().pendientes).toBe(1)
  atlas.actualizar(180,true)
  await anterior
  expect(cuadros).toBe(0)
  expect(atlas.estado().pendientes).toBe(0)
  await atlas.actualizar(60,true)
  expect(atlas.estado().bytesGPU).toBe(1572864)
  expect(cuadros).toBe(1)
  atlas.actualizar(60,false)
})

test('la tierra envuelve sin junta y evita surcos regulares entre los toldos', async () => {
  const atlas = await crearAtlas(128)
  const tono = (x,y) => atlas.image.data[4*((128+y)*384+x)]
  for (let x=0; x<128; x++) {
    expect(tono(x,0)).toBe(tono(x,127))
    expect(tono(0,x)).toBe(tono(127,x))
  }
  // La trama anterior repetía máximos cada cuatro texeles en horizontal.
  const correlacion = salto => {
    let producto = 0
    for (let y=0; y<127; y++) for (let x=0; x<127; x++)
      producto += (tono(x,y)-127.5)*(tono((x+salto)%127,y)-127.5)
    return producto
  }
  expect(Math.abs(correlacion(4)/correlacion(0))).toBeLessThan(.3)
  atlas.dispose()
})

test('las hojas reciben el mismo acabado que la copa y el tronco', async () => {
  const grupo = crearArboles({ datos: { n: 0, radio: [], nace: [] }, U: {} })
  const atlas = atlasDeVisita(true, () => {})
  const { uniforms, vertexShader, fragmentShader } = grupo.material
  ampliarBosque(grupo, true, atlas.bosque)
  await crearBosqueCerca({ grupo, original: { uniforms, vertexShader, fragmentShader }, acabado: atlas.bosque, conFollaje: true })
  expect(grupo.material.fragmentShader).toContain('enColor = detalleVisita')
  for (const nombre of ['ramaje', 'follaje']) {
    const hojas = grupo.getObjectByName(nombre).material
    expect(hojas.fragmentShader).toMatch(/vec3 verde\s*=[\s\S]*enColor\s*=\s*detalleVisita[\s\S]*gl_FragColor/)
    expect(hojas.uniforms.uAtlasVisita).toBe(grupo.material.uniforms.uAtlasVisita)
    expect(hojas.uniforms.uSol).toBe(grupo.material.uniforms.uSol)
    expect(hojas.fragmentShader.match(/uniform sampler2D uAtlasVisita/g)).toHaveLength(1)
  }
})

test('el perfil físico mide los motivos en pantalla y mantiene una banda de histéresis', async () => {
  const atlas = atlasDeVisita(true, () => {}, true)
  const vista = px => atlas.actualizar(500,true,{ fov: 90, zoom: 1 },100*px)
  await vista(15)
  expect(atlas.estado().referencias).toBe(0)
  await vista(16)
  expect(atlas.estado().texturas).toBe(1)
  expect(atlas.uniforms.uAtlasVisita.value.generateMipmaps).toBe(true)
  expect(atlas.estado().bytesGPU).toBeGreaterThan(393216)
  await vista(12)
  expect(atlas.estado().referencias).toBe(1)
  await vista(11)
  expect(atlas.estado().referencias).toBe(0)
  await atlas.actualizar(553,true,{ fov:14 },768)
  expect(atlas.estado().texturas).toBe(1)
  await atlas.actualizar(553,false,{ fov:14 },768)
  expect(atlas.uniforms.uAtlasVisita.value).toBeNull()
})
