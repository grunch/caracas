// Por dónde pasan las guacamayas (src/guacamayas/trazado.js): que se vean de cerca, un buen rato, y sin atravesar la cámara.
import { describe, test, expect } from 'vitest'
import { enCampo, rutaDeCruce, rutaDeLlegada, rutaDeSalida, vistaDe } from '../../../src/guacamayas/trazado.js'
import { enRuta } from '../../../src/guacamayas/rutas.js'

const sorteador = (semilla) => { let a = semilla; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const mirando = (ojo, hacia, { fov = 35, aspecto = 1.6 } = {}) => vistaDe({ ojo, hacia, tan: Math.tan((fov * Math.PI) / 360), aspecto })
const VISTAS = {
  'el mapa de cerca': mirando([0, 62, 114], [0, 0, 0]),
  'el mapa lo más cerca que se puede': mirando([0, 20, 34], [0, 0, 0]),
  'la vista con que abre el sitio': mirando([0, 745, 1300], [0, 0, 0]),
  'un teléfono parado': mirando([0, 62, 114], [0, 0, 0], { aspecto: 0.46 }),
  'a pie': mirando([0, 1.7, 0], [0, 3, -10], { fov: 62 }),
  'el mapa desde arriba': mirando([0, 300, 1], [0, 0, 0]),
}
const RAPIDEZ = 13, SEMILLAS = Array.from({ length: 80 }, (_, k) => k + 1)

/** Lo que vería la cámara de una ruta: a cuánto le pasa, cuánto rato la ve y desde dónde. */
function medir(vista, semilla, opciones = {}) {
  const ruta = rutaDeCruce({ vista, suelo: () => 0, azar: sorteador(semilla), ...opciones })
  const puntos = Array.from({ length: Math.ceil(ruta.largo) + 1 }, (_, s) => enRuta(ruta, s).p)
  const metros = puntos.map((p) => Math.hypot(...p.map((v, e) => v - vista.ojo[e]))), seVen = puntos.map((p) => enCampo(vista, p))
  return { cerca: Math.min(...metros), seVeDe: Math.min(...metros.filter((_, k) => seVen[k])), rato: seVen.filter(Boolean).length / RAPIDEZ, entra: seVen[0], sale: seVen.at(-1), lejos: metros.at(-1), bajo: Math.min(...puntos.map((p) => p[1])) }
}
const mediana = (v) => [...v].sort((a, b) => a - b)[v.length >> 1]

describe.each(Object.entries(VISTAS))('las que cruzan %s', (_, vista) => {
  const rutas = SEMILLAS.map((s) => medir(vista, s))

  test('no atraviesan la cámara', () => {
    for (const r of rutas) expect(r.cerca).toBeGreaterThan(7)
  })

  test('muchas pasan tan cerca que se les ve el plumaje', () => {
    // desde arriba cruzan de borde a borde, y más cerca sería un relámpago; a pie, por encima de los techos
    const cerca = { [VISTAS['el mapa desde arriba'].ojo]: 48, [VISTAS['a pie'].ojo]: 42 }[vista.ojo] ?? 34
    expect(rutas.filter((r) => r.seVeDe < cerca).length / rutas.length).toBeGreaterThan(0.3)
  })

  test('se ven un buen rato', () => {
    expect(mediana(rutas.map((r) => r.rato))).toBeGreaterThan(2)
    expect(rutas.filter((r) => r.rato < 1.2).length / rutas.length).toBeLessThan(0.08)
  })

  test('entran desde fuera de la vista y salen de ella, o se pierden a lo lejos', () => {
    for (const r of rutas) { expect(r.entra).toBe(false); expect(!r.sale || r.lejos > 140).toBe(true) }
  })

  test('vuelan por encima de los techos y los árboles', () => {
    for (const r of rutas) expect(r.bajo).toBeGreaterThan(10.4)
  })
})

describe.each(Object.entries(VISTAS).filter(([, { ojo }]) => ojo[1] < 200))('las que se posan y las que se van con %s', (_, vista) => {
  const azar = sorteador(5), roces = { llegan: [], salen: [] }
  const roza = (ruta, hasta = ruta.largo) => Math.min(...Array.from({ length: Math.ceil(hasta) }, (_, s) => Math.hypot(...enRuta(ruta, s).p.map((v, e) => v - vista.ojo[e]))))
  // perchas a la vista, de 14 a 120 m: de ahí despegan y ahí se posan
  for (let k = 0; k < 4000; k++) {
    const metros = 14 + azar() * 106, a = (azar() - 0.5) * 1.6, rumbo = azar() * 2 * Math.PI
    const percha = [vista.ojo[0] + Math.sin(a) * metros, 5 + azar() * 6, vista.ojo[2] - Math.cos(a) * metros], lejos = Math.hypot(...percha.map((v, e) => v - vista.ojo[e]))
    if (lejos < 14 || lejos > 120 || !enCampo(vista, percha)) continue
    const plan = rutaDeLlegada({ hasta: percha, rumbos: k % 2 ? [rumbo] : [rumbo, rumbo + Math.PI], vista, suelo: () => 0, azar })
    if (plan) roces.llegan.push(roza(plan.ruta, plan.frena))
    roces.salen.push(roza(rutaDeSalida({ desde: percha, rumbo, vista, suelo: () => 0, azar })))
  }

  // al despegar no eligen de dónde: si la percha mira a una cámara que está casi encima, le pasan cerca, pero a un lado
  test.each([['llegan', 7], ['salen', 3.5]])('%s sin atravesar la cámara en ningún punto del camino', (cuales, libre) => {
    expect(roces[cuales].length).toBeGreaterThan(200)
    expect(Math.min(...roces[cuales])).toBeGreaterThan(libre)
  })
})

test('dibujadas más grandes, pasan más lejos: en la pantalla se ven igual', () => {
  const vista = VISTAS['la vista con que abre el sitio']
  const [a, b] = [1, 2.5].map((tamano) => SEMILLAS.map((s) => medir(vista, s, { tamano })))
  for (const r of b) expect(r.cerca).toBeGreaterThan(8 * 1.5)
  expect(mediana(b.map((r) => r.seVeDe))).toBeGreaterThan(1.3 * mediana(a.map((r) => r.seVeDe)))
})
