import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { CIUDAD_1772, filasDeFirme } from '../../src/firmes.js'
import { FILAS_FIRME, GLSL_FIRMES } from '../../src/shader/firmes.js'
import { GLSL_SUELO } from '../../src/shader/suelo.js'
import { instalarPavimentos } from '../../src/graficos/pavimentos.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { ShaderLib } from 'three'

const leer = (f) => JSON.parse(readFileSync(new URL(`../../tools/geo/referencias/${f}`, import.meta.url)))
const cauces = leer('1772-cauces.json')
const eje = (id) => cauces.cauces.find((c) => c.id === id).eje
const METRO = cauces.metro
/** empedradoEn del shader, con las mismas cuentas sobre las mismas filas; sin el filo suave. */
const esDePiedra = (filas) => ([x, y]) => {
  const f = (i, k) => filas[4 * i + k]
  const borde = (k) => {
    let en = f(0, k)
    for (let i = 1; i < FILAS_FIRME; i++) {
      en += (f(i, k) - f(i - 1, k)) * Math.min(1, Math.max(0, (y - f(i - 1, k + 1)) / Math.max(f(i, k + 1) - f(i - 1, k + 1), 1)))
    }
    return en
  }
  return Math.min(y - f(0, 3), x - borde(0), borde(2) - x) > 0
}
const entreQuebradas = esDePiedra(filasDeFirme(1772))
const aSegmento = ([x, y], [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}
const aCauce = (p, puntos) => METRO * Math.min(...puntos.slice(1).map((b, i) => aSegmento(p, puntos[i], b)))

test('el límite del empedrado de 1772 sigue las quebradas que cierran la ciudad', () => {
  const oeste = [...eje('padrones'), ...eje('caroata')]
  for (const p of CIUDAD_1772.oeste) expect(aCauce(p, oeste), String(p)).toBeLessThan(12)
  for (const p of CIUDAD_1772.este) expect(aCauce(p, eje('catuche')), String(p)).toBeLessThan(12)
})

test('las filas de cada borde bajan de norte a sur, como pide la interpolación', () => {
  for (const borde of [CIUDAD_1772.oeste, CIUDAD_1772.este]) {
    for (let i = 1; i < borde.length; i++) expect(borde[i][1]).toBeGreaterThan(borde[i - 1][1])
  }
})

test('la Plaza Mayor queda dentro y los barrios de la otra orilla, fuera', () => {
  expect(entreQuebradas([8968.2, 6839])).toBe(true) // Plaza Mayor
  expect(entreQuebradas([8330, 7600])).toBe(true) // San Pablo
  expect(entreQuebradas([10994, 7386])).toBe(false) // Miguelacho, camino de La Candelaria
  expect(entreQuebradas([7300, 8300])).toBe(false) // San Juan, al oeste del Caroata
  expect(entreQuebradas([9800, 5400])).toBe(false) // el barrio al norte del Catuche
  expect(entreQuebradas([8200, 4300])).toBe(false) // el camino de La Guaira
})

test('la piedra cambia a tierra en el agua: a 20 m de cada cruce, una orilla sí y la otra no', () => {
  const tramos = new Map(leer('1772-calles-1936.json').tramos.map((t) => [t.tramo, t.puntos]))
  for (const c of cauces.cruces) {
    const puntos = tramos.get(c.tramo)
    const i = puntos.slice(1).map((b, k) => aSegmento([c.x, c.y], puntos[k], b)).reduce((m, d, k, a) => (d < a[m] ? k : m), 0)
    const [a, b] = [puntos[i], puntos[i + 1]]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * METRO / 20
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    expect(entreQuebradas([c.x + u[0], c.y + u[1]]), c.tramo).not.toBe(entreQuebradas([c.x - u[0], c.y - u[1]]))
  }
})

test('una época sin fuente curada no lleva piedra en ninguna parte', () => {
  const filas = filasDeFirme(1843)
  expect(filas).toHaveLength(4 * FILAS_FIRME)
  expect(esDePiedra(filas)([8968.2, 6839])).toBe(false)
})

test('las filas pasan por cada punto de los dos bordes', () => {
  for (const [borde, lado] of [[CIUDAD_1772.oeste, 1], [CIUDAD_1772.este, -1]]) {
    for (const [x, y] of borde.slice(1)) {
      expect(entreQuebradas([x + lado, y]), `${x},${y}`).toBe(true)
      expect(entreQuebradas([x - lado, y]), `${x},${y}`).toBe(false)
    }
  }
})

test('el suelo pinta el empedrado también sin el acabado cercano, y el acabado dibuja las piedras', () => {
  expect(GLSL_FIRMES).toContain('float empedradoEn(vec2 q)')
  expect(GLSL_SUELO).toContain('mix(liso, EMPEDRADO, empedrado)')
  const ciudad = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50, 50] }, metro: 1, mapa: null })
  instalarPavimentos(ciudad)
  const s = { ...ShaderLib.lambert, uniforms: {} }
  ciudad.material.onBeforeCompile(s)
  expect(s.fragmentShader).toContain('vec3 guijarros(')
  expect(s.fragmentShader).toContain('guijarros(EMPEDRADO,p,px,distanciaAlEje)')
})
