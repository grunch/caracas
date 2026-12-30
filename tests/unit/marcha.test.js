import { expect, test } from 'vitest'
import { Matrix4, Vector3, Group } from 'three'
import { figuras } from '../../src/graficos/figuras.js'
import { caminar, reparto } from '../../src/graficos/habitantes.js'

test.each([0,1,2,3,4])('talla %i anticipa el giro y transfiere el peso sin arrastrar el apoyo', k => {
  const actor = { ...reparto(4)[0], k, giro: .51 }
  const duracion = 24 / (1.08 + .07 * k)
  const parada = duracion + 2 * (duracion + 2.5) - k * 3.73 - 8
  const previa = caminar(actor, parada + 1.5)
  expect(previa.giro).toBeCloseTo(actor.giro)
  expect(previa.mirada).toBeGreaterThan(previa.hombros)
  expect(previa.hombros).toBeGreaterThan(0)
  const grupo = new Group(), modelo = figuras(grupo)
  const anclas = [null, null], apoyos = new Set()
  let deriva = 0, anterior
  try {
    for (let i = 0; i <= 114; i++) {
      const p = caminar(actor, parada + 1.55 + i / 120)
      expect(Math.abs(p.mirada)).toBeLessThan(1.1)
      expect(Math.abs(p.hombros)).toBeLessThan(.65)
      expect(Math.abs(p.peso)).toBeLessThan(.07)
      modelo.iniciar()
      modelo.actor(actor, 4, p.x, 0, p.z, p.giro, p.paso, p.gesto, p.fase, p)
      modelo.terminar()
      const pies = [0,2].map(indice => {
        const m = new Matrix4()
        grupo.children[1].getMatrixAt(indice, m)
        return new Vector3().setFromMatrixPosition(m)
      })
      const altura = .061 * (.93 + .025 * k)
      expect(Math.min(...pies.map(v => v.y))).toBeCloseTo(altura, 5)
      expect(pies[0].distanceTo(pies[1])).toBeGreaterThan(.135)
      for (const [j,pie] of pies.entries()) {
        if (anterior) expect(pie.distanceTo(anterior[j])).toBeLessThan(.035)
        if (pie.y > altura + .0001) { anclas[j] = null; continue }
        if (pies[1-j].y > altura + .01) apoyos.add(j)
        anclas[j] ??= pie
        deriva = Math.max(deriva, pie.distanceTo(anclas[j]))
      }
      anterior = pies
    }
    expect(apoyos.size).toBe(2)
    expect(deriva).toBeLessThan(.03)
  } finally { modelo.liberar() }
})

test('los hombros acompañan al brazo contrario, las esperas no sincronizan el gesto', () => {
  const a = reparto(4)[0], b = reparto(4)[4]
  const p = caminar(a, .4)
  expect(p.caderas * p.hombros).toBeLessThan(0)
  expect(Math.abs(p.peso)).toBeGreaterThan(0)
  expect(caminar(b, 3).gesto).not.toBe(caminar({ ...b, k: 5 }, 3).gesto)
  expect(caminar(b, 3)).toEqual(caminar(b, 3))
})
