import { expect, test } from 'vitest'
import { incidenciasPorPerfil } from '../../tools/ci/serie.mjs'

const evento = (id, intento, conclusion, perfil, informes) => ({
  run: { id, run_attempt: intento, conclusion, perfil, event: 'pull_request' }, informes,
})
const prueba = (id, intento, estado) => ({ id, intento, estado })
const informe = (tanda, intentos) => ({ run: '8', intento: '2', tanda, estado: 'passed', intentos })
test('separa los intentos de workflow de las intermitencias observadas en Playwright', () => {
  const anterior = evento(8, 1, 'failure', 'completo')
  const repetido = evento(8, 2, 'success', 'completo', [
    informe(1, [prueba('a', 0, 'failed'), prueba('a', 1, 'passed'), prueba('b', 0, 'skipped')]),
    informe(2, [prueba('c', 0, 'passed')]),
  ])
  const cancelado = evento(9, 1, 'cancelled')
  expect(incidenciasPorPerfil([anterior, repetido, cancelado])).toEqual([
    { evento: 'pull_request', perfil: 'completo', intentos: 2, repetidos: 1, fallidos: 1, cancelados: 0,
      tandasObservadas: 2, pruebasEjecutadas: 2, omitidas: 1, reintentos: 1, intermitentes: 1 },
    { evento: 'pull_request', perfil: 'desconocido', intentos: 1, repetidos: 0, fallidos: 0, cancelados: 1,
      tandasObservadas: 0, pruebasEjecutadas: 0, omitidas: 0, reintentos: 0, intermitentes: 0 },
  ])
  expect(() => incidenciasPorPerfil([repetido, repetido])).toThrow(/duplicado/)
  expect(() => incidenciasPorPerfil([evento(9, 1, 'success', 'completo', repetido.informes)])).toThrow(/otro intento/)
})

test('rechaza informes del mismo run con otro intento', () => {
  const informes = [informe(1, [prueba('a', 0, 'passed')])]
  expect(() => incidenciasPorPerfil([evento(8, 1, 'success', 'completo', informes)])).toThrow(/otro intento/)
})

test('rechaza informes de otro run con el mismo intento', () => {
  const informes = [informe(1, [prueba('a', 0, 'passed')])]
  expect(() => incidenciasPorPerfil([evento(9, 2, 'success', 'completo', informes)])).toThrow(/otro intento/)
})
