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

test('mide instalación, muestra, navegador y ejecución sin convertir pasos ausentes en ceros', () => {
  const fecha = n => new Date(n * 1000).toISOString()
  const paso = (name, a, b, conclusion = 'success') => ({
    name, started_at: fecha(a), completed_at: fecha(b), conclusion,
  })
  const jobs = [
    { ...paso('E2E (1)', 1, 61), steps: [
      paso('Run npm ci', 3, 10), paso('Muestra de datos para los E2E', 10, 19),
      paso('Navegador para Playwright', 20, 30), paso('E2E', 32, 60),
    ] },
    { ...paso('E2E (2)', 1, 7, 'cancelled'), steps: [
      paso('Run npm ci', 1, 7, 'cancelled'), paso('Navegador para Playwright', 7, 7, 'skipped'),
    ] },
    { ...paso('JS', 2, 52), steps: [paso('Run npm ci', 3, 40)] },
  ]
  expect(tiempos({ created_at: fecha(0) }, jobs)).toMatchObject({
    instalacion: [7], muestra: [9], navegador: [10], ejecucion: [28], preparacion: [31],
  })
})
