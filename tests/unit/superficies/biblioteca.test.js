import { it, expect } from 'vitest'
import { DirectionalLight, NoColorSpace } from 'three'
import { crearMaterialCiudad } from '../../../src/material.js'
import { configurarSol } from '../../../src/graficos/sol.js'
import { aplicarEntorno } from '../../../src/graficos/entorno-fisico.js'
import { crearMaterialHitos } from '../../../src/hitos/material.js'
import { crearAtlas } from '../../../src/graficos/atlas-patrones.js'
import { familias, fase } from '../../../src/graficos/superficies/biblioteca.js'

function material(parametros) {
  const ciudad = crearMaterialCiudad({ plano:{ ancho:100, alto:100, plaza:[50,50] }, metro:1, mapa:null })
  configurarSol(ciudad.U, new DirectionalLight())
  aplicarEntorno(ciudad, { mipmaps:[] }, { uniforms:{} }, new URLSearchParams(parametros))
  return crearMaterialHitos(ciudad).fragmentShader
}

it('conserva la ruta clásica y el número de muestreadores al activar la biblioteca', () => {
  const normal = material('detalleZona=0')
  expect(material('detalleZona=1&sinDetalle=plaza&sinDetalle=superficies')).toBe(normal)
  const piloto = material('detalleZona=1')
  expect(piloto).toContain('bool superficieLocal(')
  expect(piloto).toContain('uDetalleZona < .5')
  expect(piloto.match(/uniform sampler/g)).toEqual(normal.match(/uniform sampler/g))
  expect(piloto).toContain('directa+hemisferio*cavidad')
  expect(piloto).not.toContain('directa*cavidad')
})

// el nivel de «Gráficos» las prende con uDetalleZona; el material tiene que traerlas sin ningún parámetro
it('la visita normal lleva las superficies del piloto y las capturas fijas no', () => {
  expect(material('')).toBe(material('detalleZona=1'))
  expect(material('capture')).toBe(material('detalleZona=0'))
})

it('varía el origen con la pieza y conserva la escala y las costuras periódicas de los cinco mapas', async () => {
  expect(fase(19)).toBe(fase(19))
  expect(fase(20)).not.toBe(fase(19))
  const lado = 64
  const atlas = await crearAtlas(lado, null, true)
  expect(atlas.colorSpace).toBe(NoColorSpace)
  expect(atlas.generateMipmaps).toBe(true)
  expect(Object.keys(familias)).toHaveLength(5)
  for (const { celda, metros, relieve } of Object.values(familias)) {
    expect(Math.min(...metros)).toBeGreaterThan(relieve)
    function leer(x,y) {
      const i = 4*((Math.floor(celda/3)*lado+y)*3*lado+celda%3*lado+x)
      return [...atlas.image.data.slice(i,i+4)]
    }
    for (let i=0; i<lado; i++) {
      // Al redondear sin(2π) alrededor de 127,5 los extremos difieren a lo sumo un nivel.
      const salto = (a,b) => Math.max(...a.map((v,k) => Math.abs(v-b[k])))
      expect(salto(leer(0,i),leer(lado-1,i))).toBeLessThanOrEqual(1)
      expect(salto(leer(i,0),leer(i,lado-1))).toBeLessThanOrEqual(1)
    }
    expect(leer(8,6)).not.toEqual(leer(17,41))
  }
  atlas.dispose()
})
