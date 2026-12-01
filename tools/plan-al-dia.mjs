#!/usr/bin/env node
// ¿El plan dice la verdad? (#475) Compara cada fila de specs/07-plan-de-implementacion.md con el estado real de
// su PR y escribe un informe. Solo avisa: no sabe cuál de las dos partes está mal (tools/plan-al-dia-lib.mjs).
//
//   node tools/plan-al-dia.mjs                       informe por pantalla
//   node tools/plan-al-dia.mjs --prs lista.json      con una lista guardada, sin red (para probarlo)
//   node tools/plan-al-dia.mjs --issue               además abre o actualiza UN issue con el informe
//
// Los PR salen de UNA sola llamada (`gh pr list --state all`), no de una por número: el plan cita más de 200
// números y consultarlos uno por uno tardaría minutos. Lo corre .github/workflows/plan.yml, semanal y a pedido:
// una guardia por PR solo vería las filas que ese PR toca, y las que se quedan atrás son justo las que nadie
// toca. Sale con 1 solo si hay códigos de tarea repetidos, que es un defecto del archivo (#476).
import { spawn } from 'node:child_process'
import { appendFile, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { filasDelPlan, idsRepetidos, desajustesDelPlan, informeDelPlan, accionDelIssue } from './plan-al-dia-lib.mjs'

const RAIZ = path.resolve(import.meta.dirname, '..')
const PLAN = 'specs/07-plan-de-implementacion.md'
const MARCA = '<!-- plan-al-dia -->'
const TITULO = 'El plan y el estado real de los PR no coinciden'
const bandera = (nombre) => process.argv.includes(nombre)
const valor = (nombre) => (bandera(nombre) ? process.argv[process.argv.indexOf(nombre) + 1] : null)

/** Corre un comando sin shell y devuelve su salida estándar. */
function correr(cmd, args) {
  return new Promise((resolver, rechazar) => {
    const p = spawn(cmd, args, { cwd: RAIZ })
    let salida = '', error = ''
    p.stdout.on('data', (d) => { salida += d })
    p.stderr.on('data', (d) => { error += d })
    p.on('error', rechazar)
    p.on('close', (codigo) => (codigo === 0 ? resolver(salida) : rechazar(new Error(`${cmd} ${args[0]}: ${error.trim() || codigo}`))))
  })
}

/** `{ [numero]: 'MERGED' | 'OPEN' | 'CLOSED' }` de todos los PR del repo, en una llamada. */
async function estadosDePr() {
  const guardada = valor('--prs')
  const texto = guardada ? await readFile(guardada, 'utf8') : await correr('gh', ['pr', 'list', '--state', 'all', '--limit', '1000', '--json', 'number,state'])
  const lista = JSON.parse(texto)
  if (!Array.isArray(lista)) throw new Error('la lista de PR no es un arreglo')
  return Object.fromEntries(lista.map((p) => [p.number, p.state]))
}

/**
 * Mantiene UN issue con el informe: lo abre, lo actualiza o —si ya no hay nada que arreglar— lo deja con el
 * informe limpio y lo cierra. Sin ese último caso, una corrida limpia no lo tocaba y el issue abierto seguiría
 * señalando filas ya corregidas para siempre. Un desfase nuevo abre uno nuevo.
 */
async function alIssue(cuerpo, hayQueAvisar) {
  const abiertos = JSON.parse(await correr('gh', ['issue', 'list', '--state', 'open', '--search', TITULO, '--json', 'number,title,body']))
  const mio = abiertos.find((i) => i.title === TITULO && (i.body ?? '').startsWith(MARCA))
  const accion = accionDelIssue({ hayIssue: Boolean(mio), hayQueAvisar })
  if (accion === 'nada') return console.log('→ sin desfase y sin issue abierto: nada que hacer')
  const archivo = path.join(tmpdir(), 'plan-al-dia.md')
  await writeFile(archivo, `${MARCA}\n${cuerpo}`)
  if (accion === 'crear') return console.log(`→ ${(await correr('gh', ['issue', 'create', '--title', TITULO, '--body-file', archivo])).trim()}`)
  await correr('gh', ['issue', 'edit', String(mio.number), '--body-file', archivo])
  if (accion === 'actualizar') return console.log(`→ issue #${mio.number} actualizado`)
  await correr('gh', ['issue', 'close', String(mio.number), '--comment', 'El plan volvió a coincidir con el estado real de los PR.'])
  console.log(`→ issue #${mio.number} actualizado y cerrado: el plan volvió a estar al día`)
}

async function principal() {
  const md = await readFile(path.join(RAIZ, PLAN), 'utf8')
  const filas = filasDelPlan(md)
  const repetidos = idsRepetidos(filas)
  const { desajustes, avisos, excluidas } = desajustesDelPlan(filas, await estadosDePr())
  const informe = informeDelPlan({ desajustes, avisos, repetidos, excluidas })
  const resumen = `${filas.length} filas · ${desajustes.length} no coinciden · ${avisos.length} sin comprobar · ` +
    `${excluidas.length} sin comparar · ${repetidos.length} códigos repetidos`
  const hayQueAvisar = Boolean(desajustes.length || repetidos.length)

  console.log(`${PLAN}: ${resumen}\n\n${informe}`)
  if (process.env.GITHUB_ACTIONS) {
    if (hayQueAvisar) console.log(`::warning title=${TITULO}::${resumen}`)
    if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${informe}\n\n<sub>${resumen}</sub>\n`)
  }
  if (bandera('--issue')) await alIssue(`${informe}\n\n<sub>${resumen}</sub>\n`, hayQueAvisar)
  if (repetidos.length) process.exit(1)
}

principal().catch((e) => {
  console.error(`error: ${e.message}`)
  process.exit(1)
})
