import { test, expect } from 'vitest'
import { tiempos } from '../../tools/ci/serie.mjs'

// Las corridas de antes de la sexta tanda siguen sirviendo de comparación.
test.each([5, 6])('primer fallo observable y brecha solo con las %i tandas completas', (total) => {
  const fecha = (n) => new Date(n * 1000).toISOString()
  const jobs = Array.from({ length: total }, (_, i) => i + 1).map((i) => ({
    name: `E2E (Playwright, tanda ${i} de ${total})`,
    conclusion: 'success',
    started_at: fecha(2),
    completed_at: fecha(i + 8),
    steps: [],
  }))
  const run = { created_at: fecha(0) }
  expect(tiempos(run, jobs)).toMatchObject({
    primerFallo: [],
    brecha: [total - 1],
    espera: total + 8,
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

test('espera de tandas desde el final del plan del mismo intento, también si falla la prueba', () => {
  const fecha = n => new Date(n * 1000).toISOString()
  const trabajo = (name, a, b, conclusion = 'success') => ({
    name, started_at: fecha(a), completed_at: fecha(b), conclusion,
  })
  const jobs = [
    trabajo('Plan de pruebas', 8, 11), trabajo('JS', 40, 90),
    trabajo('E2E (1)', 11, 24), trabajo('E2E (2)', 14, 21, 'failure'),
    trabajo('E2E (3)', 12, 12, 'skipped'), trabajo('E2E (4)', 12, 12, 'cancelled'),
  ]
  const run = { created_at: fecha(0) }
  expect(tiempos(run, jobs).esperaTrasPlanE2E).toEqual([0, 3])
  expect(tiempos({ ...run, run_attempt: 2, run_started_at: fecha(12) }, jobs).esperaTrasPlanE2E).toEqual([])
})
