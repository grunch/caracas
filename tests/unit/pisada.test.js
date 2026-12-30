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
  const duracion = actor.largo / (1.08 + .07 * (actor.k % 5))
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
