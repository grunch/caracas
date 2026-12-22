import { expect, test } from 'vitest'
import { crearCasaAmarilla } from '../../src/hitos/casa-amarilla-modelo.js'
import { crearCapitolio } from '../../src/hitos/capitolio-modelo.js'
import { crearPlazaBolivar } from '../../src/hitos/plaza-bolivar-modelo.js'
import { crearMaterialHitos } from '../../src/hitos/material.js'
import { HITOS, construirHitos } from '../../src/hitos.js'
import { crearCoords } from '../../src/coords.js'
import { UNIFORMS_RELIEVE } from '../../src/relieve.js'
import { MAT } from '../../src/hitos/lienzo.js'

// #980: de lejos, las barras 3D de teja (más finas que un píxel) y el dibujo de MAT.TEJA (sin apagarse por
// derivadas) quedaban en puntos y rayas sobre los tejados de los hitos.
const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
/** A 350 m de la cámara un píxel mide unos 0,4 m; una pieza de teja más fina que esto titila. */
const GROSOR_MINIMO_M = 0.2

const mallas = (raiz) => { const m = []; raiz.traverse((o) => o.isMesh && m.push(o)); return m }
const barrasDeTeja = (cubiertas) => mallas(cubiertas).filter((o) => {
  const { radiusTop } = o.geometry.parameters ?? {}
  return o.geometry.type === 'CylinderGeometry' && radiusTop * 2 < GROSOR_MINIMO_M
})

test.each([1772, 1843, 1889, 1911, 1936])('el Ayuntamiento de %i no lleva barras de teja más finas que un píxel lejano', (anio) => {
  expect(barrasDeTeja(crearCasaAmarilla({ anio }).cubiertas)).toHaveLength(0)
})

test.each([1772, 1843])('el convento de las Concepciones de %i no lleva barras de teja más finas que un píxel lejano', (anio) => {
  expect(barrasDeTeja(crearCapitolio({ anio, nivelDetalle: 'ciudad' }).cubiertas)).toHaveLength(0)
})

/** Área en el mundo y en la uv de cada triángulo de teja de un hito: iguales si la uv va en metros. */
function triangulosDeTeja(id) {
  const d = construirHitos([HITOS.find((h) => h.id === id)], coords)
  const salida = []
  for (let k = 0; k < d.indices.length; k += 3) {
    const v = [0, 1, 2].map((n) => d.indices[k + n])
    if (d.hitos[v[0] * 4 + 2] !== MAT.TEJA) continue
    const [a, b, c] = v.map((i) => [...d.posiciones.subarray(i * 3, i * 3 + 3)])
    const [p, q, r] = v.map((i) => [...d.uvs.subarray(i * 2, i * 2 + 2)])
    const [e, f] = [b.map((x, i) => x - a[i]), c.map((x, i) => x - a[i])]
    const mundo = Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) / 2
    const uv = Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2
    salida.push({ mundo, uv, nace: d.vidas[v[0] * 2] })
  }
  return salida
}

test.each(['casa-amarilla', 'capitolio', 'plaza-bolivar'])('los faldones de %s llevan la teja del lienzo, con la uv en metros', (id) => {
  const tejas = triangulosDeTeja(id)
  expect(tejas.length).toBeGreaterThan(0)
  expect(tejas.some((t) => t.nace === 1), 'en 1772').toBe(true)
  // el canto de una losa casi no tiene ancho: se compara lo que se ve
  for (const { mundo, uv } of tejas.filter((t) => t.mundo > 1)) expect(uv / mundo).toBeCloseTo(1, 1)
}, 30_000)

test('las galerías de la Plaza Mayor llevan la misma teja que los hitos', () => {
  const { capas } = crearPlazaBolivar({ anio: 1772, nivelDetalle: 'ciudad' })
  const tejas = mallas(capas.cubiertas)
  expect(tejas.length).toBeGreaterThan(0)
  expect(tejas.every((o) => o.userData.mat === 'teja')).toBe(true)
})

test('el dibujo de las tejas se apaga por derivadas a su tono medio, sin cambiar el tono del tejado', () => {
  const U = Object.fromEntries(['uColor', 'uOla', 'uAnchoOla', 'uEpocaDe', 'uEpocaA', 'uOlaEpoca', ...UNIFORMS_RELIEVE]
    .map((k) => [k, { value: 0 }]))
  const { fragmentShader } = crearMaterialHitos({ U })
  const rama = fragmentShader.slice(fragmentShader.indexOf(`es(${MAT.TEJA.toFixed(1)})`)).split('} else if')[0]
  expect(rama).toMatch(/fwidth\(vUv\)/)
  const medio = Number(rama.match(/tono \*= mix\(([\d.]+),.*, cerca\);/)?.[1])
  const tinta = Number(rama.match(/trazo = mix\(([\d.]+),/)?.[1])
  // en tinta, papel con sus rayas, como los tejados de las casas: sin el rayado de lo oscuro
  expect(rama).toMatch(/claro = 1\.0/)
  // la media del dibujo, integrada sobre una teja (el azar de cada una promedia 1)
  const N = 400
  let suma = 0, rayas = 0
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const canal = Math.abs((i + 0.5) / N - 0.5) * 2
    suma += 0.78 + 0.3 * canal - 0.16 * ((j + 0.5) / N >= 0.86)
    rayas += 0.55 * (canal >= 0.9)
  }
  expect(medio).toBeCloseTo(suma / N ** 2, 2)
  expect(tinta).toBeCloseTo(rayas / N ** 2, 2)
})
