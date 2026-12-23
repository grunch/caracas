import { expect, test } from 'vitest'
import { salidas } from '../../src/corredores.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { registroDelProyecto } from '../../tools/red-vial.mjs'

// docs/sucre-agua-salud-275.md: quince perfiles del plano DCN de 1936 entre x 4225 y x 4675.
// [x, borde norte, borde sur] en píxeles del mosaico (0,5 m por píxel).
const PERFILES_NACIMIENTO = [
  [4225, 4898, 4921],
  [4275, 4904, 4927.5],
  [4325, 4909, 4935],
  [4350, 4911, 4937],
  [4375, 4913, 4939],
  [4400, 4915, 4941],
  [4425, 4916.5, 4943],
  [4450, 4919, 4945],
  [4475, 4921, 4947],
  [4500, 4923.5, 4948],
  [4550, 4927.5, 4953],
]
const PERFILES_ALCABALA = [
  [4600, 4924.5, 4957.5],
  [4625, 4928.5, 4960.5],
  [4650, 4932.5, 4963.5],
]
const tramo = (id) => salidas.find(([i]) => i === id)
// El segmento del eje que cruza la vertical x: su altura en x y su pendiente.
const ejeEn = (eje, x) => {
  for (let i = 1; i < eje.length; i++) {
    const [a, b] = eje[i - 1],
      [c, d] = eje[i]
    if (x >= a && x <= c) return { y: b + ((d - b) * (x - a)) / (c - a), pendiente: (d - b) / (c - a) }
  }
  throw new Error(`x ${x} fuera del eje`)
}
// Anchura normal: separación vertical por el coseno de la pendiente local del eje.
const anchoNormal = (eje, [x, norte, sur]) => (sur - norte) * 0.5 * Math.cos(Math.atan(ejeEn(eje, x).pendiente))

test('la Sucre de 1936 sigue al este de x 4200 en dos tramos: El Nacimiento (12 m) y Alcabala (16 m)', () => {
  const nacimiento = tramo('sucre-nacimiento')
  const alcabala = tramo('sucre-alcabala')
  expect(nacimiento.slice(1, 4)).toEqual(['Avenida Sucre (El Nacimiento)', 1936, 12])
  expect(alcabala.slice(1, 4)).toEqual(['Avenida Sucre (Alcabala)', 1936, 16])
  expect(nacimiento[4]).toEqual([
    [4225, 4914],
    [4290, 4921],
    [4350, 4928],
    [4395, 4932],
    [4475, 4938],
    [4580, 4943],
  ])
  expect(alcabala[4]).toEqual([
    [4580, 4940],
    [4650, 4949],
  ])
})

test('los tramos nuevos no tocan el ya medido y se juntan en la calle transversal de x 4580', () => {
  // El tramo de 9,5 m sigue terminando en x 4200. Entre x 4200 y x 4221 una casa del paquete entra unos 3 m en la
  // calle que dibuja el plano: la franja nueva empieza en el primer perfil al este, x 4225.
  expect(tramo('sucre')[4].at(-1)).toEqual([4200, 4913])
  expect(tramo('sucre-nacimiento')[4][0][0]).toBe(4225)
  expect(tramo('sucre-nacimiento')[4].at(-1)[0]).toBe(tramo('sucre-alcabala')[4][0][0])
  // En x 4650 acaba la sección de 16 m. La curva empieza allí con 14 m.
  expect(tramo('sucre-alcabala')[4].at(-1)[0]).toBe(4650)
})

test('cada anchura cabe en ±2 m de todos sus perfiles y el eje se aparta del punto medio como mucho 2,5 m', () => {
  for (const [id, perfiles] of [
    ['sucre-nacimiento', PERFILES_NACIMIENTO],
    ['sucre-alcabala', PERFILES_ALCABALA],
  ]) {
    const [, , , ancho, eje] = tramo(id)
    for (const p of perfiles) {
      expect(Math.abs(anchoNormal(eje, p) - ancho), `${id} en x ${p[0]}`).toBeLessThanOrEqual(2)
      const desvio = (ejeEn(eje, p[0]).y - (p[1] + p[2]) / 2) * 0.5
      // El eje solo se corre al sur: las casas del paquete pisan la línea norte del plano (docs/sucre-agua-salud-275.md).
      expect(desvio, `${id} en x ${p[0]}`).toBeGreaterThanOrEqual(0)
      expect(desvio, `${id} en x ${p[0]}`).toBeLessThanOrEqual(2.5)
    }
  }
})

test('las franjas nuevas salen en 1936, siguen en 1946 y se recorren a pie', async () => {
  const { tramos } = await registroDelProyecto()
  for (const [id, ancho] of [
    ['sucre-nacimiento', 12],
    ['sucre-alcabala', 16],
    ['sucre-curva', 14],
    ['sucre-agua-salud', 16],
  ]) {
    const hito = HITOS.find((h) => h.id === 'salida-' + id)
    expect([hito.nace, hito.muere, hito.transitable]).toEqual([5, 0, true])
    const registro = tramos.find((t) => t.id === 'salida:' + id)
    expect(registro.etapas.map((e) => [e.anio, e.ancho_m])).toEqual([
      [1936, ancho],
      [1946, ancho],
    ])
  }
})

test('desde Alcabala hasta la curva de Agua Salud se conserva el eje medido sin llevarlo a la bifurcación', () => {
  let extremo = tramo('sucre-alcabala')[4].at(-1)
  for (const [id, ancho, perfiles] of [
    ['sucre-curva', 14, [[4650, 4932.5, 4963.5], [4670, 4936, 4966.5], [4675, 4936.5, 4968]]],
    ['sucre-agua-salud', 16, [
      [4725, 4945, 4982], [4735, 4949.5, 4982.5],
      [4765, 4956.5, 4991], [4775, 4959, 4990.5], [4790, 4962.5, 4998.5],
      [4810, 4970.5, 5003.5], [4820, 4974.5, 5005.5], [4840, 4978.5, 5012],
    ]],
  ]) {
    const [, , año, sección, eje] = tramo(id)
    expect([año, sección, eje[0]]).toEqual([1936, ancho, extremo])
    for (const p of perfiles) {
      const [x, norte, sur] = p
      expect(Math.abs(anchoNormal(eje, p) - ancho), id + ' ancho en ' + x).toBeLessThanOrEqual(2)
      expect(Math.abs(ejeEn(eje, x).y - (norte + sur) / 2) * 0.5, id + ' eje en ' + x).toBeLessThanOrEqual(1)
    }
    extremo = eje.at(-1)
  }
  expect(extremo[0]).toBe(4840)
})

test('los cambios de ancho comparten la perpendicular para que no se abra una cuña en el borde', () => {
  for (const [desde, hasta] of [['sucre-alcabala', 'sucre-curva'], ['sucre-curva', 'sucre-agua-salud']]) {
    const a = tramo(desde)[4]
    const b = tramo(hasta)[4]
    const x = b[0][0]
    expect(ejeEn(a, x).pendiente).toBeCloseTo(ejeEn(b, x).pendiente, 8)
  }
})
