import { test, expect } from 'vitest'
import { inicioDelIntento } from '../../tools/ci/inicio.mjs'

test('un reintento no suma como cola la espera desde el run original', () => {
  const run = { created_at: '2026-12-01T00:00:00Z', run_started_at: '2026-12-02T00:00:00Z' }
  expect(inicioDelIntento(run)).toBe(run.created_at)
  expect(inicioDelIntento({ ...run, run_attempt: 2 })).toBe(run.run_started_at)
  expect(() => inicioDelIntento({ created_at: run.created_at, run_attempt: 2 })).toThrow()
})
