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
