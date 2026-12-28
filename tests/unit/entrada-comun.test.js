import { expect, test } from 'vitest'
import config from '../../vite.config.js'

test('la entrada agrupa utilidades compartidas sin arrastrar geometría diferida ni fichas', () => {
  const filtro = config.build.rollupOptions.output.codeSplitting.groups.find(g => g.name === 'comun').test
  for (const nombre of ['ancla', 'poligono', 'epocas', 'coords', 'vida', 'graficos', 'historia-casa', 'controles', 'acerca-dom', 'pak'])
    expect(filtro.test('/proyecto/src/' + nombre + '.js')).toBe(true)
  for (const nombre of ['firmes', 'hitos/datos/iglesias', 'hitos/huellas', 'graficos/pavimentos', 'plazas-fichas', 'graficos/capas', 'acerca', 'acerca-bloques'])
    expect(filtro.test('/proyecto/src/' + nombre + '.js')).toBe(false)
})
