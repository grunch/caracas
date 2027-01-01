import { expect, test } from 'vitest'
import config from '../../vite.config.js'

test('la entrada agrupa utilidades compartidas sin arrastrar geometría diferida ni fichas', () => {
  const filtro = config.build.rollupOptions.output.codeSplitting.groups.find(g => g.name === 'comun').test
  for (const nombre of ['ancla', 'poligono', 'epocas', 'coords', 'vida', 'graficos', 'historia-casa', 'controles', 'acerca-dom', 'pak',
    'contexto-perdido', 'visor-plano-boton', 'hitos/livianos-lib', 'buscador/lugares-base'])
    expect(filtro.test('/proyecto/src/' + nombre + '.js')).toBe(true)
  for (const nombre of ['firmes', 'hitos/datos/iglesias', 'hitos/huellas', 'graficos/pavimentos', 'plazas-fichas', 'graficos/capas', 'acerca', 'acerca-bloques', 'visor-plano-panel', 'hitos/datos/plaza-bolivar'])
    expect(filtro.test('/proyecto/src/' + nombre + '.js')).toBe(false)
})

test('la escena reúne los módulos de la visita sin absorber Three.js ni los materiales diferidos', () => {
  const grupo = config.build.rollupOptions.output.codeSplitting.groups.find(g => g.name === 'escena')
  expect(grupo?.includeDependenciesRecursively).toBe(false)
  for (const nombre of ['ciudad', 'relieve', 'luz', 'hitos/material', 'shader/sombra', 'graficos/detalle-medio'])
    expect(grupo.test.test('/proyecto/src/' + nombre + '.js')).toBe(true)
  for (const nombre of ['graficos/entorno-fisico', 'graficos/atlas-visita', 'hitos/huellas', 'hitos/datos/iglesias', 'marcas-tapadas'])
    expect(grupo.test.test('/proyecto/src/' + nombre + '.js')).toBe(false)
  expect(grupo.test.test('/proyecto/node_modules/three/build/three.core.js')).toBe(false)
})

test('las utilidades de geometría ya precargadas comparten la descarga del núcleo de Three.js', () => {
  const grupos = config.build.rollupOptions.output.codeSplitting.groups
  const ruta = '/proyecto/node_modules/three/'
  const grupo = grupos.find(g => g.test.test(ruta + 'build/three.core.js'))
  expect(grupo?.includeDependenciesRecursively).toBe(false)
  expect(grupo.test.test(ruta + 'build/three.module.js')).toBe(true)
  expect(grupo.test.test(ruta + 'examples/jsm/utils/BufferGeometryUtils.js')).toBe(true)
  expect(grupo.test.test(ruta + 'examples/jsm/loaders/GLTFLoader.js')).toBe(false)
  expect(grupo.test.test('/proyecto/src/hitos/material.js')).toBe(false)
})
