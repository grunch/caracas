import { test, expect } from 'vitest'
import { tiempos } from '../../tools/ci/serie.mjs'

test('primer fallo observable y brecha solo con las cinco tandas completas', () => {
  const fecha = (n) => new Date(n * 1000).toISOString()
  const jobs = [1, 2, 3, 4, 5].map((i) => ({
    name: 'E2E (' + i + ')',
    conclusion: 'success',
    started_at: fecha(2),
    completed_at: fecha(i + 8),
    steps: [],
  }))
  const run = { created_at: fecha(0) }
  expect(tiempos(run, jobs)).toMatchObject({
    primerFallo: [],
    brecha: [4],
    espera: 13,
  })
  jobs[0].conclusion = 'failure'
  jobs[0].steps.push({ conclusion: 'failure', completed_at: fecha(7) })
  expect(tiempos(run, jobs)).toMatchObject({ primerFallo: [7], brecha: [] })
  expect(tiempos(run, jobs.slice(1)).brecha).toEqual([])
})
