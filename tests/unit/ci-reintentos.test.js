import { test, expect } from 'vitest'
import { inicioDelIntento, trabajosDelIntento } from '../../tools/ci/inicio.mjs'

test('un reintento no suma como cola la espera desde el run original', () => {
  const run = { created_at: '2026-12-01T00:00:00Z', run_started_at: '2026-12-02T00:00:00Z' }
  expect(inicioDelIntento(run)).toBe(run.created_at)
  expect(inicioDelIntento({ ...run, run_attempt: 2 })).toBe(run.run_started_at)
  expect(() => inicioDelIntento({ created_at: run.created_at, run_attempt: 2 })).toThrow()
})

test('al repetir solo los fallidos, los trabajos de antes que la API vuelve a listar no cuentan', () => {
  // horas del run 47778798309: solo se repitió la tanda 1
  const run = { run_attempt: 2, created_at: '2026-12-07T08:16:10Z', run_started_at: '2026-12-07T08:46:09Z' }
  const tanda1 = { name: 'E2E (Playwright, tanda 1 de 5)', started_at: '2026-12-07T08:46:16Z' }
  const tanda2 = { name: 'E2E (Playwright, tanda 2 de 5)', started_at: '2026-12-07T08:16:13Z' }
  expect(trabajosDelIntento(run, [tanda1, tanda2])).toEqual([tanda1])
  expect(trabajosDelIntento({ ...run, run_attempt: 1 }, [tanda2])).toEqual([tanda2])
})
