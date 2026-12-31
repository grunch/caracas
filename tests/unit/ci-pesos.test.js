import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { medirPesos } from '../../tools/ci/actualizar-pesos.mjs'

/** Un informe de una máquina: tests seguidos, con lo que tardan en una normal multiplicado por su lentitud. */
function informe(lentitud, tests) {
  let inicio = 1000
  return { intentos: tests.map(([archivo, segundos, estado = 'passed', intento = 0]) => {
    const ms = segundos * 1000 * lentitud
    const t = { id: archivo + '#' + segundos, archivo, inicio, ms, estado, intento }
    inicio += ms
    return t
  }) }
}
const COMUNES = [['a', 40], ['b', 20], ['b', 10], ['c', 90]]

test('el peso de un archivo no depende de la máquina que le tocó', () => {
  const lentitudes = [0.7, 0.8, 1, 1, 1.2, 1.7, 2.1]
  // «nuevo» solo corrió dos veces, las dos en máquinas lentas: 170 s y 210 s de reloj.
  const informes = lentitudes.map(l => informe(l, l > 1.5 ? [...COMUNES, ['nuevo', 100]] : COMUNES))
  expect(medirPesos(informes)).toEqual({ a: 40, b: 30, c: 90, nuevo: 100 })
})

test('no aprende de un archivo que falló, se agotó o se reintentó, ni de una máquina sin nada que comparar', () => {
  const informes = [1, 1, 1].map(l => informe(l, COMUNES))
  const conFallos = informe(1, [...COMUNES, ['caido', 500, 'timedOut'], ['flojo', 9, 'failed'], ['flojo', 7, 'passed', 1]])
  expect(medirPesos([...informes, conFallos, informe(3, [['raro', 5]]), { intentos: [] }])).toEqual({ a: 40, b: 30, c: 90 })
})

test('de una tanda cortada no cuenta el archivo que quedó a medias', () => {
  const cortar = (...tests) => ({ ...informe(1, tests), estado: 'incompleto' })
  const enUnTest = { ...cortar(['c', 90], ['a', 40], ['b', 20]), enCurso: { id: 'b#10', archivo: 'b' } }
  const entreDosTests = cortar(['a', 40], ['c', 90], ['b', 20])
  expect(medirPesos([informe(1, COMUNES), enUnTest, entreDosTests])).toEqual({ a: 40, b: 30, c: 90 })
})

test('un test que siempre se omite no impide pesar su archivo', () => {
  const informes = [1, 1, 2].map(l => informe(l, [...COMUNES, ['d', 60], ['d', 0, 'skipped']]))
  expect(medirPesos(informes).d).toBe(60)
})

test('el comando actualiza lo medido, conserva lo demás y suelta los archivos que ya no existen', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'caracas-pesos-'))
  try {
    for (const [n, l] of [[1, 1], [2, 1], [3, 1.5]]) {
      mkdirSync(join(raiz, 'run', 'e2e-metricas-' + n), { recursive: true })
      writeFileSync(join(raiz, 'run', 'e2e-metricas-' + n, 'metricas-e2e.json'),
        JSON.stringify(informe(l, [['tests/e2e/visor.spec.js', 33], ['tests/e2e/ya-no-existe.spec.js', 44]])))
    }
    const salida = JSON.parse(execFileSync('node', ['tools/ci/actualizar-pesos.mjs', join(raiz, 'run')], { encoding: 'utf8' }))
    const antes = JSON.parse(readFileSync('tools/ci/duraciones.json', 'utf8'))
    expect(salida['tests/e2e/visor.spec.js']).toBe(33)
    expect(salida['tests/e2e/cielo.spec.js']).toBe(antes['tests/e2e/cielo.spec.js'])
    expect(salida).not.toHaveProperty('tests/e2e/ya-no-existe.spec.js')
  } finally { rmSync(raiz, { recursive: true, force: true }) }
})
