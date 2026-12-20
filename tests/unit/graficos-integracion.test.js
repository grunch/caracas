import { expect, it } from 'vitest'
import { DataTexture, PerspectiveCamera } from 'three'
import { crearNiveles } from '../../src/graficos/niveles.js'
import { crearGestorTexturas } from '../../src/graficos/texturas.js'

it.each(['completo', 'liviano', 'minimo'])('transfiere el atlas entre baldosas y lo libera en el valle (%s)', async perfil => {
  let cargas = 0, liberadas = 0
  const texturas = crearGestorTexturas({ cargar: async () => {
    cargas++
    const t = new DataTexture(new Uint8Array(384 * 256 * 4), 384, 256)
    t.addEventListener('dispose', () => liberadas++)
    return t
  } })
  const visibles = new Map()
  const cambiar = (b, activa, t) => activa ? visibles.set(b.categoria, t) : visibles.delete(b.categoria)
  const niveles = crearNiveles({ perfil, texturas, cambiar })
  for (const id of [0, 1]) for (const categoria of ['friso', 'teja', 'follaje', 'madera', 'pavimento']) {
    niveles.agregar({ id, categoria, metros: 1, centro: [id * 500, 0, 0], textura: 'atlas' })
  }
  const camara = new PerspectiveCamera(35)
  for (let vuelta = 1; vuelta <= 3; vuelta++) {
    for (const x of [0, 500, 7000]) {
      camara.position.set(x, 0, 5)
      niveles.actualizar({ camara, altoPx: 800 })
      await new Promise(resolve => setTimeout(resolve, 0))
      const cerca = x < 7000 && perfil !== 'minimo'
      expect(visibles.size).toBe(cerca ? 5 : 0)
      expect(texturas.estado()).toMatchObject({ bytesGPU: cerca ? 393216 : 0, referencias: visibles.size })
    }
    expect(cargas).toBe(perfil === 'minimo' ? 0 : vuelta)
    expect(liberadas).toBe(cargas)
  }
  niveles.liberar()
  expect(niveles.estado().registradas).toBe(0)
})
