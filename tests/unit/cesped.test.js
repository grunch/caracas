import { describe, expect, test } from 'vitest'
import { MathUtils, ShaderMaterial } from 'three'
import { MAT } from '../../src/hitos/lienzo.js'
import { construirHitos } from '../../src/hitos/construir.js'
import { plazaBolivar } from '../../src/hitos/datos/plaza-bolivar.js'
import { capitolio } from '../../src/hitos/datos/capitolio.js'
import { crearMaterialHitos } from '../../src/hitos/material.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { armonizar } from '../../src/graficos/extension.js'
import { cesped } from '../../src/graficos/cesped.js'

const coordsDe = (h) => ({ metro: 0.5, aMundo: (x, y) => ({ x: (x - h.x) / 2, z: (y - h.y) / 2 }) })
const MERCADO = [1, 2] // 1772 y 1843: la Plaza Mayor, de tierra
const JARDIN = [3, 4, 5] // de 1889 en adelante

/** Los vértices de césped de un hito que se ven en una época. */
function cespedEn(hito, epoca) {
  const d = construirHitos([hito], coordsDe(hito))
  return Array.from({ length: d.vidas.length / 2 }, (_, i) => i).filter((i) => {
    const [nace, muere] = [d.vidas[2 * i], d.vidas[2 * i + 1]]
    return d.hitos[4 * i + 2] === MAT.CESPED && nace <= epoca && (!muere || epoca < muere)
  }).length
}

/** `tramaDeHierba` es GLSL de escalares: con estas funciones, su cuerpo corre igual en JS. */
const fraccion = (v) => v - Math.floor(v)
const azar = (x, y) => fraccion(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453)
const granoCal = ([x, y]) => {
  const [i, j] = [Math.floor(x), Math.floor(y)]
  const [f, g] = [x - i, y - j].map((t) => t * t * (3 - 2 * t))
  return MathUtils.lerp(MathUtils.lerp(azar(i, j), azar(i + 1, j), f), MathUtils.lerp(azar(i, j + 1), azar(i + 1, j + 1), f), g)
}
const cuerpo = cesped.match(/float tramaDeHierba\(float x, float z, float px\) \{([\s\S]*?)\n {2}\}/)[1].replaceAll('float ', 'const ')
const trama = new Function('granoCal', 'vec2', 'smoothstep', 'x', 'z', 'px', cuerpo)
  .bind(null, granoCal, (x, y) => [x, y], (a, b, x) => MathUtils.smoothstep(x, a, b))
const muestra = (px) => Array.from({ length: 4000 }, (_, i) => trama((i % 80) * 0.137, Math.floor(i / 80) * 0.171, px))
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length
const desvio = (v) => Math.sqrt(media(v.map((x) => (x - media(v)) ** 2)))

describe('la hierba del césped', () => {
  test('la llevan los canteros de la Plaza Bolívar desde 1889 y no el mercado de tierra', () => {
    for (const e of JARDIN) expect(cespedEn(plazaBolivar, e)).toBeGreaterThan(0)
    for (const e of MERCADO) expect(cespedEn(plazaBolivar, e)).toBe(0)
  })

  test('la llevan los jardines del Capitolio', () => {
    expect(cespedEn(capitolio, 3)).toBeGreaterThan(0)
  })

  test('no aclara ni oscurece el césped: solo reparte la luz', () => {
    for (const px of [0.005, 0.05, 0.5]) expect(media(muestra(px))).toBeCloseTo(1, 1)
  })

  test('de lejos las briznas se apagan antes de titilar', () => {
    const [cerca, plaza, lejos] = [0.005, 0.05, 0.5].map((px) => desvio(muestra(px)))
    expect(cerca).toBeGreaterThan(plaza)
    expect(plaza).toBeGreaterThan(lejos)
    expect(Math.min(...muestra(0.005))).toBeGreaterThan(0.3)
  })

  test('solo cambia el color: en tinta el césped sigue como estaba', () => {
    const m = crearMaterialHitos({ U: crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 0.5, mapa: null }).U })
    expect(m).toBeInstanceOf(ShaderMaterial)
    armonizar(m)
    const color = m.fragmentShader.split('#ifdef SEDES').at(-1).split('#endif')[0]
    expect(color).toContain('if (uColor==1.) {')
    expect(color).toContain('hierbaDe(')
    expect(m.fragmentShader.match(/hierbaDe\(/g)).toHaveLength(2) // la función y su única llamada
  })
})

test('solo el césped próximo con detalle cambia de tono según la humedad y las matas',()=>{
  const funcion=cesped.match(/float modulacionDeHierba\([^)]+\) \{([\s\S]*?)\n  \}/)
  expect(funcion).not.toBeNull()
  const modular=new Function('smoothstep','nivel','px','agua','mata',funcion[1].replaceAll('float ','const '))
    .bind(null,(a,b,x)=>MathUtils.smoothstep(x,a,b))
  expect(modular(0,.01,1,1)).toBe(1)
  expect(modular(1,.21,1,1)).toBe(1)
  expect(modular(1,.01,0,0)).toBeLessThan(1)
  expect(modular(1,.12,1,1)).toBeGreaterThan(1)
  expect(modular(2,.01,1,1)).toBeGreaterThan(modular(2,.12,1,1))
  expect(cesped).toContain('trama *= modulacionDeHierba(uDetalleZona')
})
