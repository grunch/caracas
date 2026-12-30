import { expect, test } from 'vitest'
import { Matrix4, Vector3, Group } from 'three'
import { figuras } from '../../src/graficos/figuras.js'
import { caminar, reparto } from '../../src/graficos/habitantes.js'

// La trayectoria del centro no alcanza para detectar el salto. Leer la posición
// final de ambos óvalos de cuero tras la escala y el giro del actor.
function medir(actor, epoca) {
  const grupo = new Group()
  const modelo = figuras(grupo)
  function zapatos(t) {
    const p = caminar(actor, t)
    modelo.iniciar()
    modelo.actor(actor, epoca, p.x, 0, p.z, p.giro, p.paso, p.gesto, p.fase)
    modelo.terminar()
    return [0, 2].map(i => {
      const m = new Matrix4()
      grupo.children[1].getMatrixAt(i, m)
      return new Vector3().setFromMatrixPosition(m)
    })
  }
  const duracion = Math.max(.4, actor.largo / (1.08 + .07 * (actor.k % 5)))
  const tramo = duracion + 2.5
  const desfase = actor.k * 3.73 + 8
  const inicio = Math.ceil(desfase / (2 * tramo)) * 2 * tramo - desfase
  function salto(t, dt) {
    const antes = zapatos(t - dt), despues = zapatos(t + dt)
    return Math.max(...antes.map((p,i) => p.distanceTo(despues[i])))
  }
  try {
    for (const salida of [inicio, inicio + tramo]) {
      const llegada = salida + duracion
      for (const dt of [1e-6, .5 / 30, .5 / 60]) {
        expect(salto(llegada, dt), 'frenada').toBeLessThan(.02)
        expect(salto(salida, dt), 'arranque').toBeLessThan(.02)
      }
      const fin = caminar(actor, llegada)
      expect(Math.hypot(fin.x - actor.x, fin.z - actor.z)).toBeCloseTo(salida === inicio ? actor.largo : 0, 5)
    }
  } finally { modelo.liberar() }
}

test.each([[1,1],[4,6],[4,12]])('los dos zapatos se detienen sin salto en época %i, actor %i', (e,k) => {
  medir(reparto(e)[k], e)
})

test.each([.04, .27, .59, 1.28])('un tramo de %f m termina con ambos pies juntos', largo => {
  medir({ ...reparto(4)[0], largo, giro: -.7 }, 4)
})

test('durante un apoyo el zapato en el suelo conserva su posición en las cinco tallas', () => {
  for (const k of [0,1,2,3,4]) {
    const a = { ...reparto(4)[0], k }
    const escala = .93 + .025 * k
    const duracion = a.largo / (1.08 + .07 * k)
    const inicio = 2 * (duracion + 2.5) - k * 3.73 - 8
    let pie, ancla, maximo = 0, apoyos = 0
    for (let i = 1; i < duracion * 60; i++) {
      const p = caminar(a, inicio + i / 60)
      const apoyo = -Math.sign(p.fase)
      if (!apoyo) continue
      const suelo = p.z + apoyo * p.paso * .29 * escala
      if (apoyo !== pie) { ancla = suelo; pie = apoyo; apoyos++ }
      maximo = Math.max(maximo, Math.abs(suelo - ancla))
    }
    expect(apoyos).toBeGreaterThan(35)
    expect(maximo).toBeLessThan(.03)
  }
})
