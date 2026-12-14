import { expect, test } from 'vitest'
import { tiempos } from '../../tools/ci/serie.mjs'

test('separa la cola inicial de la hora a la que empieza el último trabajo', () => {
  const hora = s => new Date(s * 1000).toISOString()
  const trabajo = (nombre, inicio, fin) => ({
    name: nombre, started_at: hora(inicio), completed_at: hora(fin), conclusion: 'success', steps: [],
  })
  const jobs = [trabajo('plan', 2, 9), trabajo('JS', 12, 20), trabajo('resultado', 22, 24)]
  expect(tiempos({ created_at: hora(0) }, jobs)).toMatchObject({ colaInicial: 2, cola: 22, espera: 24 })
})
