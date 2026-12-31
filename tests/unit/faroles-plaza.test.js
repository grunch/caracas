import { expect, test } from 'vitest'
import { Box3 } from 'three'
import { crearPlazaBolivar } from '../../src/hitos/plaza-bolivar-modelo.js'

import { crearLienzo, MAT, DETALLE_ZONA } from '../../src/hitos/lienzo.js'
import { compactarHitos } from '../../src/hitos/compactar.js'
import { plazaBolivarModelo } from '../../src/hitos/plaza-bolivar.js'
import { crearMaterialHitos, crearMaterialSombraHitos } from '../../src/hitos/material.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { plazaBolivar } from '../../src/hitos/datos/plaza-bolivar.js'

for (const [i, anio] of [1772, 1843, 1889, 1911, 1936, 1946].entries()) {
  test('contacto de faroles y verjas en ' + anio, () => {
    const parte = plazaBolivar.partes.find(p => ['mercado', 'jardin'].includes(p.capa)
      && p.nace <= i + 1 && (!p.muere || p.muere > i + 1))
    const { capas } = crearPlazaBolivar({ anio: parte.anio, nivelDetalle: 'ciudad' })
    const cuellos = [], globos = [], pilares = [], fustes = [], muros = [], barras = []
    capas.mobiliario.updateMatrixWorld(true)
    capas.mobiliario.traverse(o => {
      if (!o.isMesh) return
      const { height, width } = o.geometry.parameters
      const caja = new Box3().setFromObject(o)
      if (o.name === 'cuello de farol') cuellos.push(caja)
      if (o.name === 'pilar de verja') pilares.push(caja)
      if (o.material.userData.superficie === 'cristal') {
        expect(o.material.transparent).toBe(false)
        globos.push(caja)
      }
      if (o.material.userData.superficie === 'hierro') {
        if (height === 3.6) fustes.push(caja)
        if (height > 20) barras.push(caja)
      }
      if (width > 20 && height === .45) muros.push(caja)
    })
    const cantidad = anio < 1889 ? 0 : 8
    expect(globos).toHaveLength(3 * cantidad)
    expect(cuellos).toHaveLength(cantidad)
    expect(pilares).toHaveLength(2 * cantidad)
    for (const cuello of cuellos) {
      expect(fustes.filter(f => cuello.intersectsBox(f))).toHaveLength(1)
      expect(globos.filter(g => cuello.intersectsBox(g))).toHaveLength(1)
    }
    for (const pilar of pilares) {
      expect(muros.filter(m => pilar.intersectsBox(m))).toHaveLength(1)
      expect(barras.filter(b => pilar.intersectsBox(b))).toHaveLength(2)
    }
  })
}

test('Bajo conserva la verja y el fuste originales, los remates viajan aparte en la misma malla', () => {
  const lienzo = crearLienzo()
  plazaBolivarModelo(lienzo.hito({ origen: { x: 0, z: 0 } }), { anio: 1889, capa: 'jardin' })
  const { indices, hitos } = compactarHitos(lienzo.datos())
  const triangulos = new Map()
  for (let i = 0; i < indices.length; i += 3) {
    const material = hitos[4 * indices[i] + 2]
    triangulos.set(material, (triangulos.get(material) ?? 0) + 1)
  }
  // Recuento del jardín antes de añadir los pedestales y remates, sin el monumento viejo: sus riendas (288) y
  // su granito (84). El de ahora va marcado aparte (ESTATUA_LEJOS).
  expect(triangulos.get(MAT.HIERRO)).toBe(14016 - 288)
  expect(triangulos.get(MAT.BASE_PETREA)).toBe(1044 - 84)
  expect(Math.max(...Object.values(MAT))).toBeLessThan(DETALLE_ZONA)
  // Cada cilindro hexagonal aporta 24 triángulos. Dos por pilar y dos por farol.
  expect(triangulos.get(DETALLE_ZONA + MAT.HIERRO)).toBe((16 * 2 + 8 * 2) * 24)
  expect(triangulos.get(DETALLE_ZONA + MAT.BASE_PETREA)).toBe(8 * 24)
})

test('los remates se retiran también de la sombra al desactivar el detalle', () => {
  const plano = { ancho: 18600, alto: 14800, metro: .5, plaza: [8968.2, 6839] }
  const { U } = crearMaterialCiudad({ plano, metro: plano.metro, mapa: null })
  U.uDetalleZona = { value: 1 }
  const color = crearMaterialHitos({ U })
  const sombra = crearMaterialSombraHitos(color)
  expect(sombra.vertexShader).toBe(color.vertexShader)
  expect(color.vertexShader).toContain('uDetalleZona < 0.5')
  expect(sombra.uniforms.uDetalleZona).toBe(U.uDetalleZona)
  U.uDetalleZona.value = 0
  expect(color.uniforms.uDetalleZona.value).toBe(0)
  expect(sombra.uniforms.uDetalleZona.value).toBe(0)
  color.dispose()
  sombra.dispose()
})
