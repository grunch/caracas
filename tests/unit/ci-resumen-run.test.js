import { test, expect } from 'vitest'
import { leerInformes, leerJobs, markdownDelResumen, principal, resumenDelRun } from '../../tools/ci/resumen-run.mjs'

const fecha = (s) => new Date(Date.UTC(2026, 11, 19) + s * 1000).toISOString()
const job = (name, inicio, fin, conclusion = 'success', steps = []) => ({
  name, started_at: fecha(inicio), completed_at: fin === null ? null : fecha(fin), conclusion, steps,
})
const run = { id: 7, run_attempt: 1, event: 'pull_request', created_at: fecha(0) }

test('mide la espera hasta el último check sin contar el job que escribe el resumen', () => {
  // Arrange: resultado sigue corriendo cuando se escribe el resumen
  const jobs = [
    job('Plan de pruebas', 10, 40),
    job('JS (vitest, build)', 50, 230),
    job('E2E (Playwright, tanda 1 de 2)', 60, 1260),
    job('E2E (Playwright, tanda 2 de 2)', 70, 900, 'cancelled'),
    job('resultado', 1270, null, null),
  ]

  // Act
  const r = resumenDelRun({ run, jobs, plan: { perfil: 'completo' }, propuesta: { perfil: 'parcial' } })

  // Assert: espera = fin del último job previsto; consumo suma también el cancelado
  expect(r.espera).toBe(1260)
  expect(r.consumo).toBe(30 + 180 + 1200 + 830)
  expect(r.cancelados).toEqual(['E2E (Playwright, tanda 2 de 2)'])
  expect(r.primerFallo).toBeNull()
  expect(r).toMatchObject({ evento: 'pull_request', perfil: 'completo', propuesto: 'parcial', intento: 1 })
})

test('el primer fallo es el del paso que falló antes, desde el arranque del intento', () => {
  const jobs = [
    job('JS (vitest, build)', 50, 230, 'failure', [{ conclusion: 'failure', completed_at: fecha(200) }]),
    job('E2E (Playwright, tanda 1 de 1)', 60, 1260, 'failure', [{ conclusion: 'failure', completed_at: fecha(1250) }]),
  ]
  expect(resumenDelRun({ run, jobs }).primerFallo).toBe(200)
})

test('un reintento del workflow cuenta desde su propio arranque y deja fuera lo que no repitió', () => {
  const reintento = { ...run, run_attempt: 2, run_started_at: fecha(5000) }
  const jobs = [job('JS (vitest, build)', 50, 230), job('E2E (Playwright, tanda 1 de 1)', 5010, 5600)]
  const r = resumenDelRun({ run: reintento, jobs })
  expect(r).toMatchObject({ intento: 2, espera: 600, consumo: 590 })
})

test('junta los cinco archivos más lentos de todas las tandas, también de un informe incompleto', () => {
  const informes = [
    { run: 7, intento: 1, tanda: 1, estado: 'passed', reintentos: 1, archivos: [['a.spec.js', 900], ['b.spec.js', 100]], intentos: [] },
    { run: 7, intento: 1, tanda: 2, estado: 'failed', reintentos: 0, archivos: [['c.spec.js', 700], ['d.spec.js', 300], ['e.spec.js', 200]], intentos: [] },
    {
      run: '7', intento: '1', tanda: 3, estado: 'incompleto',
      intentos: [
        { archivo: 'f.spec.js', inicio: 0, ms: 500, estado: 'passed', intento: 0 },
        { archivo: 'f.spec.js', inicio: 600, ms: 400, estado: 'failed', intento: 1 },
      ],
    },
  ]
  const r = resumenDelRun({ run, jobs: [job('E2E (Playwright, tanda 1 de 3)', 1, 2)], informes })
  expect(r.lentos).toEqual([['f.spec.js', 1000], ['a.spec.js', 900], ['c.spec.js', 700], ['d.spec.js', 300], ['e.spec.js', 200]])
  expect(r.reintentos).toBe(2)
  expect(r.informesIncompletos).toEqual([3])
})

test('un job sin terminar que no es el del resumen deja el resumen marcado como parcial', () => {
  const jobs = [job('JS (vitest, build)', 50, 230), job('E2E (Playwright, tanda 1 de 1)', 60, null, null)]
  const r = resumenDelRun({ run, jobs })
  expect(r.sinTerminar).toEqual(['E2E (Playwright, tanda 1 de 1)'])
  expect(r.espera).toBe(230)
})

test('el markdown separa evento y perfil y no deja pasar caracteres raros de los nombres', () => {
  const r = resumenDelRun({
    run, jobs: [job('JS (vitest, build)', 50, 230)], plan: { perfil: 'completo' },
    informes: [{ run: 7, intento: 1, tanda: 1, estado: 'passed', reintentos: 0, archivos: [['tests/e2e/x`<b>.spec.js', 1500]], intentos: [] }],
  })
  const md = markdownDelResumen(r)
  expect(md).toContain('### Tiempos del run · pull_request · perfil completo')
  expect(md).toContain('Espera hasta el último check · 3 min 50 s')
  expect(md).toContain('Minutos de runner · 3,0')
  expect(md).toContain('Primer fallo · —')
  expect(md).toContain('tests/e2e/x__b_.spec.js · 1,5 s')
  expect(md).not.toMatch(/[`<>]/)
})

test('leerJobs pide las páginas del intento hasta juntar todos los trabajos', async () => {
  const pedidos = []
  const pedir = async (url) => {
    pedidos.push(url)
    const pagina = Number(new URL(url).searchParams.get('page'))
    const jobs = pagina === 1 ? Array.from({ length: 100 }, (_, i) => ({ id: i })) : [{ id: 100 }]
    return { ok: true, json: async () => ({ total_count: 101, jobs }) }
  }
  const jobs = await leerJobs({ api: 'https://api.github.com', repo: 'o/r', run: 7, intento: 2, pedir })
  expect(jobs).toHaveLength(101)
  expect(pedidos[0]).toBe('https://api.github.com/repos/o/r/actions/runs/7/attempts/2/jobs?per_page=100&page=1')
})

test('leerJobs falla si la API devuelve menos trabajos de los que anuncia', async () => {
  const pedir = async () => ({ ok: true, json: async () => ({ total_count: 3, jobs: [] }) })
  await expect(leerJobs({ api: 'https://x', repo: 'o/r', run: 7, intento: 1, pedir })).rejects.toThrow(/incompleta/)
})

test('principal lee el run, sus trabajos y los informes descargados y escribe el resumen', async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, readFileSync } = await import('node:fs')
  const { join } = await import('node:path')
  const { tmpdir } = await import('node:os')
  const dir = mkdtempSync(join(tmpdir(), 'resumen-run-'))
  mkdirSync(join(dir, 'e2e-metricas-1'))
  writeFileSync(join(dir, 'e2e-metricas-1', 'metricas-e2e.json'),
    JSON.stringify({ run: '7', intento: '1', tanda: 1, estado: 'passed', reintentos: 0, archivos: [['a.spec.js', 2000]], intentos: [] }))
  const salida = join(dir, 'resumen.md')
  const pedir = async (url) => ({
    ok: true,
    json: async () => (url.includes('/jobs')
      ? { total_count: 1, jobs: [job('JS (vitest, build)', 50, 230)] }
      : run),
  })
  const env = {
    GITHUB_API_URL: 'https://api', GITHUB_REPOSITORY: 'o/r', GITHUB_RUN_ID: '7', GITHUB_STEP_SUMMARY: salida,
    CI_INFORMES: dir, CI_PLAN: '{"perfil":"completo"}', CI_PROPUESTA: '{"perfil":"documentacion"}',
  }
  const datos = await principal(env, pedir)
  expect(datos).toMatchObject({ espera: 230, perfil: 'completo', propuesto: 'documentacion', lentos: [['a.spec.js', 2000]] })
  expect(readFileSync(salida, 'utf8')).toContain('a.spec.js · 2,0 s')
  expect(leerInformes(join(dir, 'no-existe'))).toEqual([])
})

test('principal falla si la API del run responde con error', async () => {
  const pedir = async () => ({ ok: false, status: 403 })
  await expect(principal({ GITHUB_API_URL: 'https://api', GITHUB_REPOSITORY: 'o/r', GITHUB_RUN_ID: '7' }, pedir)).rejects.toThrow(/403/)
})

test('solo cuenta los informes de Playwright de este run y de este intento (Codex, #801)', () => {
  // Arrange: al repetir solo lo fallido, la descarga trae también los informes del intento anterior
  const reintento = { ...run, run_attempt: 2, run_started_at: fecha(5000) }
  const informes = [
    { run: '7', intento: '1', tanda: 1, estado: 'passed', reintentos: 3, archivos: [['viejo.spec.js', 9000]], intentos: [] },
    { run: '7', intento: '2', tanda: 2, estado: 'passed', reintentos: 1, archivos: [['nuevo.spec.js', 100]], intentos: [] },
    { run: '8', intento: '2', tanda: 3, estado: 'incompleto', intentos: [] },
  ]

  // Act
  const r = resumenDelRun({ run: reintento, jobs: [job('E2E (Playwright, tanda 2 de 5)', 5010, 5600)], informes })

  // Assert
  expect(r.lentos).toEqual([['nuevo.spec.js', 100]])
  expect(r.reintentos).toBe(1)
  expect(r.informesIncompletos).toEqual([])
  expect(r.informesDeOtroIntento).toBe(2)
  expect(markdownDelResumen(r)).toContain('Informes de otro intento, sin contar · 2')
})

test('nombra las tandas de este intento que no dejaron informe de Playwright (CodeRabbit, #801)', () => {
  // Arrange: la tanda 2 se canceló antes de que el reportero escribiera su archivo; la 3 es de un intento anterior
  const reintento = { ...run, run_attempt: 2, run_started_at: fecha(5000) }
  const jobs = [
    job('E2E (Playwright, tanda 1 de 3)', 5010, 5600),
    job('E2E (Playwright, tanda 2 de 3)', 5010, 5020, 'cancelled'),
    job('E2E (Playwright, tanda 3 de 3)', 10, 600),
    job('JS (vitest, build)', 5010, 5200),
  ]
  const informes = [
    { run: 7, intento: 2, tanda: 1, estado: 'passed', reintentos: 0, archivos: [['a.spec.js', 100]], intentos: [] },
    { run: 7, intento: 1, tanda: 3, estado: 'passed', reintentos: 0, archivos: [], intentos: [] },
  ]

  // Act
  const r = resumenDelRun({ run: reintento, jobs, informes })

  // Assert
  expect(r.tandasSinInforme).toEqual([2])
  expect(markdownDelResumen(r)).toContain('- Tandas sin informe de Playwright (fuera de reintentos y lentos) · 2')
  expect(markdownDelResumen(resumenDelRun({ run: reintento, jobs: jobs.slice(0, 1), informes }))).not.toContain('sin informe')
})

test('principal da a cada pedido a la API una señal con plazo, para que la telemetría no agote el job (CodeRabbit, #801)', async () => {
  // Arrange
  const señales = []
  const pedir = async (url, opciones) => {
    señales.push(opciones.signal)
    return { ok: true, json: async () => (url.includes('/jobs') ? { total_count: 0, jobs: [] } : run) }
  }

  // Act
  await principal({ GITHUB_API_URL: 'https://api', GITHUB_REPOSITORY: 'o/r', GITHUB_RUN_ID: '7', CI_INFORMES: '/no/existe' }, pedir)

  // Assert: un mismo plazo total para el run y todas las páginas de trabajos
  expect(señales).toHaveLength(2)
  expect(señales[0]).toBeInstanceOf(AbortSignal)
  expect(señales[1]).toBe(señales[0])
})

test('el resumen indica el tamaño de la muestra por paso de E2E', () => {
  const jobs = [job('E2E (Playwright, tanda 1 de 2)', 1, 102, 'success', [
    job('Run npm ci', 4, 13), job('Navegador para Playwright', 20, 42),
  ])]
  const texto = markdownDelResumen(resumenDelRun({ run, jobs }))
  expect(texto).toContain('| Instalación | 1 | 9 | 9 |')
  expect(texto).toContain('| Navegador | 1 | 22 | 22 |')
  expect(texto).not.toContain('| Muestra |')
})
