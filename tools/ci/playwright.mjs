import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { seleccionar } from './plan.mjs'
import { TANDAS, comprobarIds, parametros, repartir } from './repartir.mjs'

const cli = createRequire(import.meta.url).resolve('@playwright/test/cli')
const temporal = mkdtempSync(join(tmpdir(), 'caracas-e2e-'))
const leer = ruta => JSON.parse(readFileSync(ruta, 'utf8'))
function listar(args) {
  const ruta = join(temporal, 'lista.json')
  rmSync(ruta, { force: true })
  const r = spawnSync(process.execPath, [cli, 'test', '--list', '--reporter=./tools/ci/inventario.mjs', ...args],
    { stdio: 'inherit', env: { ...process.env, CI_LISTA: ruta } })
  if (r.status !== 0) throw Error('Falló el inventario de Playwright')
  return leer(ruta)
}

function ejecutar() {
  const plan = process.env.CI_PLAN ? JSON.parse(process.env.CI_PLAN) : null
  const total = plan?.tandas.length ?? TANDAS
  const inventario = listar([])
  const todas = plan ? seleccionar(plan, inventario) : inventario
  const ids = pruebas => pruebas.map(t => t.id)
  comprobarIds(ids(todas), ids(todas))
  let pesos
  try { pesos = leer('tools/ci/duraciones.json') } catch { console.warn('Sin histórico legible') }
  const grupos = process.env.CI_REPARTO === 'nativo' ? null : repartir(todas.map(t => t.archivo), pesos, total)
  const incluir = plan?.perfil === 'parcial' ? parametros(plan.archivos) : []
  const args = i => grupos ? parametros(grupos[i - 1].archivos) : [...incluir, '--shard=' + i + '/' + total]
  const cantidad = grupos?.length ?? total
  console.log('Previsión por tanda (s)', grupos?.map(g => g.segundos) ?? 'reparto nativo')
  for (const f of grupos?.flatMap(g => g.nuevos) ?? []) console.warn('Archivo sin histórico', f)
  if (process.argv[2] === '--verificar') {
    const reales = Array.from({ length: cantidad }, (_, i) => listar(args(i + 1))).flat()
    comprobarIds(ids(todas), ids(reales))
    console.log('Cobertura exacta de', reales.length, 'pruebas en', cantidad, 'tandas')
    return
  }
  const i = Number(process.argv[2])
  if (!Number.isInteger(i) || i < 1 || i > cantidad) throw Error('Tanda inválida')
  const filtros = args(i)
  const reales = listar(filtros)
  const previstas = grupos ? todas.filter(t => grupos[i - 1].archivos.includes(t.archivo)) : reales
  comprobarIds(ids(previstas), ids(reales))
  const r = spawnSync(process.execPath, [cli, 'test', ...filtros, '--reporter=line,html,./tools/ci/reportero.mjs'],
    { stdio: 'inherit', env: { ...process.env, CI_TANDA: String(i) } })
  if (r.status !== 0) { process.exitCode = r.status || 1; return }
  const informe = leer(process.env.CI_INFORME || 'metricas-e2e.json')
  comprobarIds(ids(previstas), informe.esperadas)
  comprobarIds(ids(previstas), [...new Set(ids(informe.intentos))])
}
try { ejecutar() } finally { rmSync(temporal, { recursive: true, force: true }) }
