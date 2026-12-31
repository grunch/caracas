#!/usr/bin/env node
// Los datos generados del sitio (public/datos, public/plano, public/fotos) no van a git: viajan como
// un paquete (datos.tar.gz) en un release de GitHub con etiqueta datos-AAAA-MM-DD-<commit>.
//
//   npm run datos:bajar      baja el paquete más nuevo y lo pone en public/ (un clon nuevo, el build de Pages)
//   npm run datos:bajar -- --muestra   baja la muestra: 1 km² alrededor de la plaza (los E2E del CI, T12)
//   npm run datos:publicar   empaqueta lo de public/datos/manifiesto.json y la muestra (tools/muestra.mjs), y
//                            los sube como release nuevo y despliega Pages desde main (gh)
//   npm run datos:al-dia     avisa si desde el release más nuevo cambió algo que genera los datos (git diff
//                            contra su etiqueta, tools/datos-al-dia-lib.mjs); en el CI, como anotación
//   node tools/paquete-datos.mjs muestra <etiqueta>   agrega (o reemplaza) la muestra en un release que ya
//                            existe, armada con los datos de public/ (que tienen que ser los de ese release)
//
// El paquete bajado es un dato no confiable: se revisa el listado (solo archivos regulares dentro de
// public/datos|plano|fotos), se extrae aparte y solo se copia si cada archivo tiene el sha256 del manifiesto.
// Requiere GNU tar (Linux, el runner de GitHub); con otro tar el listado no se reconoce y no se extrae nada.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { appendFile, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import {
  ACTIVO, ACTIVO_MUESTRA, MANIFIESTO, archivosDelPaquete, elegirRelease, etiquetaDeDatos, revisarListado, sumasQueNoCoinciden, exigirCompleto,
  argsDeDespliegue,
} from './paquete-datos-lib.mjs'
// muestra.mjs y datos-pasos.mjs arrastran three y sharp: se cargan solo donde se usan, porque el plan del CI baja la
// muestra antes de instalar nada (tests/unit/ci-sin-dependencias.test.js).
import { rutasQueGeneranDatos, cambiosQueTocanDatos, avisoDeDatos } from './datos-al-dia-lib.mjs'
import { guardiasQueNoPrueban, textoDeGuardias } from './guardias-de-datos-lib.mjs'

const RAIZ = path.resolve(import.meta.dirname, '..')
const CACHE = path.join(RAIZ, '.cache/paquete-datos')
const REPO = process.env.DATOS_REPO ?? process.env.GITHUB_REPOSITORY ?? 'grunch/caracas'
const AGENTE = 'caracas-datos'

/** Corre un comando y devuelve su salida estándar; falla con su salida de error. */
function correr(cmd, args, opciones = {}) {
  return new Promise((resolver, rechazar) => {
    const p = spawn(cmd, args, { cwd: RAIZ, ...opciones })
    let salida = ''
    let error = ''
    p.stdout?.on('data', (d) => { salida += d })
    p.stderr?.on('data', (d) => { error += d })
    p.on('error', rechazar)
    p.on('close', (codigo) => (codigo === 0 ? resolver(salida) : rechazar(new Error(`${cmd} ${args.join(' ')}: ${error.trim() || codigo}`))))
  })
}

function sha256(ruta) {
  return new Promise((resolver, rechazar) => {
    const h = createHash('sha256')
    createReadStream(ruta).on('error', rechazar).on('data', (d) => h.update(d)).on('end', () => resolver(h.digest('hex')))
  })
}

async function sumas(base, rutas) {
  const medidas = {}
  for (const r of rutas) medidas[r] = await sha256(path.join(base, r)).catch(() => null)
  return medidas
}

async function exigirSumas(base, manifiesto, que) {
  const malas = sumasQueNoCoinciden(manifiesto, await sumas(base, Object.keys(manifiesto.archivos)))
  if (malas.length) throw new Error(`${que}: ${malas.length} archivos faltan o no coinciden con el manifiesto (${malas.slice(0, 5).join(', ')}…)`)
}

async function api(ruta) {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN
  const r = await fetch(`https://api.github.com/repos/${REPO}/${ruta}`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': AGENTE, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  })
  if (!r.ok) throw new Error(`GitHub ${ruta}: ${r.status} ${r.statusText}`)
  return r.json()
}

async function bajar() {
  const activo = process.argv.includes('--muestra') ? ACTIVO_MUESTRA : ACTIVO
  const elegido = elegirRelease(await api('releases?per_page=50'), activo)
  if (!elegido) throw new Error(`${REPO} no tiene ningún release datos-* con ${activo}: publícalo con npm run datos:publicar`)
  await rm(CACHE, { recursive: true, force: true })
  const extraido = path.join(CACHE, 'extraido')
  await mkdir(extraido, { recursive: true })
  const paquete = path.join(CACHE, activo)
  console.log(`bajando ${activo} de ${elegido.etiqueta}…`)
  const r = await fetch(elegido.url, { headers: { 'User-Agent': AGENTE } })
  if (!r.ok || !r.body) throw new Error(`${elegido.url}: ${r.status}`)
  await pipeline(Readable.fromWeb(r.body), createWriteStream(paquete))

  const problemas = revisarListado(await correr('tar', ['-tvzf', paquete]))
  if (problemas.length) throw new Error(`el paquete trae lo que no debe:\n  ${problemas.slice(0, 10).join('\n  ')}`)
  await correr('tar', ['-xzf', paquete, '-C', extraido, '--no-same-owner', '--no-same-permissions'])
  const manifiesto = JSON.parse(await readFile(path.join(extraido, MANIFIESTO), 'utf8'))
  const archivos = archivosDelPaquete(manifiesto)
  await exigirSumas(extraido, manifiesto, elegido.etiqueta)

  for (const a of archivos) {
    await mkdir(path.dirname(path.join(RAIZ, a)), { recursive: true })
    await copyFile(path.join(extraido, a), path.join(RAIZ, a))
  }
  await rm(CACHE, { recursive: true, force: true })
  console.log(`${elegido.etiqueta}: ${archivos.length} archivos en public/ · conteos ${JSON.stringify(manifiesto.conteos)}`)
}

/** Empaqueta en `paquete` los `archivos` (rutas relativas a `base`). */
async function empaquetar(base, archivos, paquete) {
  const lista = `${paquete}.lista`
  await writeFile(lista, archivos.join('\n') + '\n')
  await correr('tar', ['-czf', paquete, '--owner=0', '--group=0', '--numeric-owner', '-C', base, '-T', lista])
}

/** La muestra armada con public/ y empaquetada: { paquete, manifiesto }. */
async function muestraEmpaquetada() {
  const { armarMuestra } = await import('./muestra.mjs')
  const base = path.join(CACHE, 'muestra')
  const manifiesto = await armarMuestra(RAIZ, base)
  const paquete = path.join(CACHE, ACTIVO_MUESTRA)
  await empaquetar(base, archivosDelPaquete(manifiesto), paquete)
  return { paquete, manifiesto }
}

/** Agrega (o reemplaza) la muestra en un release que ya existe: `node tools/paquete-datos.mjs muestra <etiqueta>`. */
async function muestra() {
  const etiqueta = process.argv[3]
  if (!etiqueta?.startsWith('datos-')) throw new Error('uso: node tools/paquete-datos.mjs muestra datos-AAAA-MM-DD-<commit>')
  const manifiesto = JSON.parse(await readFile(path.join(RAIZ, MANIFIESTO), 'utf8'))
  exigirCompleto(manifiesto)
  await exigirSumas(RAIZ, manifiesto, 'public/ no coincide con su manifiesto (baja ese release con npm run datos:bajar)')
  await mkdir(CACHE, { recursive: true })
  const { paquete, manifiesto: deMuestra } = await muestraEmpaquetada()
  await correr('gh', ['release', 'upload', etiqueta, paquete, '--repo', REPO, '--clobber'])
  await rm(CACHE, { recursive: true, force: true })
  console.log(`→ muestra en ${etiqueta}: ${Object.keys(deMuestra.archivos).length} archivos · conteos ${JSON.stringify(deMuestra.conteos)}`)
}

async function publicar() {
  const manifiesto = JSON.parse(await readFile(path.join(RAIZ, MANIFIESTO), 'utf8'))
  exigirCompleto(manifiesto)
  const archivos = archivosDelPaquete(manifiesto)
  await exigirSumas(RAIZ, manifiesto, 'public/ no está al día (corre npm run datos)')
  const commit = (await correr('git', ['rev-parse', 'HEAD'])).trim()
  const etiqueta = etiquetaDeDatos(new Date(), commit)

  await mkdir(CACHE, { recursive: true })
  const paquete = path.join(CACHE, ACTIVO)
  await empaquetar(RAIZ, archivos, paquete)
  const { paquete: deMuestra, manifiesto: mm } = await muestraEmpaquetada()
  const notas = `Datos generados del sitio (npm run datos) desde ${commit}.\n\nConteos: ${JSON.stringify(manifiesto.conteos)}\n` +
    `Archivos: ${archivos.length} (sha256 en ${MANIFIESTO}).\n\nSe bajan con npm run datos:bajar.\n\n` +
    `${ACTIVO_MUESTRA}: 1 km² alrededor de la plaza para los E2E del CI (${JSON.stringify(mm.conteos)}); npm run datos:bajar -- --muestra.`
  await correr('gh', ['release', 'create', etiqueta, paquete, deMuestra, '--repo', REPO, '--target', commit,
    '--title', `Datos ${etiqueta.slice(6)}`, '--notes', notas, '--latest=false'])
  console.log(`→ release ${etiqueta} en ${REPO}`)
  // con el release ya publicado, que el caché no impida pedir el despliegue
  await rm(CACHE, { recursive: true, force: true }).catch((e) => console.warn(`aviso: no se pudo borrar ${CACHE} (${e.message})`))
  await desplegar()
  // las guardias que validan datos publicados se apagaron solas en los PR que trajeron este dato (#473): con el
  // release ya subido es el momento de que corran de verdad
  console.log('→ ahora las guardias que validan datos publicados pueden correr contra este release:\n' +
    '  gh workflow run ci.yml --ref main   (CONTRIBUTING.md § Las guardias que validan datos publicados)')
}

/** Pages baja el release más nuevo al construir: se lo despliega de nuevo para que tome el que se acaba de subir. */
async function desplegar() {
  const args = argsDeDespliegue(REPO)
  try {
    await correr('gh', args)
  } catch (e) {
    throw new Error(`el release quedó publicado, pero no se pudo desplegar Pages (${e.message}); córrelo a mano: gh ${args.join(' ')}`)
  }
  console.log('→ despliegue de Pages pedido sobre main (gh run list --workflow pages.yml)')
}

/**
 * Compara el código de ahora con el del release más nuevo: solo avisa, nunca falla (un PR del pipeline se
 * fusiona antes de que se puedan publicar sus datos). En GitHub Actions deja una anotación y el resumen.
 */
async function alDia() {
  const elegido = elegirRelease(await api('releases?per_page=50'))
  if (!elegido) return console.log(`${REPO} no tiene ningún release de datos todavía`)
  const ref = `refs/tags/${elegido.etiqueta}`
  // el checkout del CI es superficial: basta con el árbol de la etiqueta para comparar. En un clon completo no:
  // ahí `--depth` recorta la historia de todo el repositorio, y `git pull` cree que las ramas han divergido
  const esSuperficial = (await correr('git', ['rev-parse', '--is-shallow-repository'])).trim() === 'true'
  await correr('git', ['fetch', '--quiet', ...(esSuperficial ? ['--depth=1'] : []), '--no-tags', 'origin', `+${ref}:${ref}`])
  const cambiados = (await correr('git', ['diff', '--name-only', ref, 'HEAD'])).split('\n').filter(Boolean)
  const { PASOS } = await import('./datos-pasos.mjs')
  const aviso = avisoDeDatos({
    etiqueta: elegido.etiqueta,
    cambios: cambiosQueTocanDatos(cambiados, rutasQueGeneranDatos(PASOS)),
    guardias: guardiasQueNoPrueban(),
  })
  if (!aviso) return console.log(`los datos de ${elegido.etiqueta} siguen al día con el código`)
  const guardias = textoDeGuardias(aviso.guardias)
  console.log(`${aviso.titulo}. ${aviso.texto}\n${aviso.archivos.map((a) => `  ${a}`).join('\n')}` +
    (guardias ? `\nGuardias que validan datos publicados (CONTRIBUTING.md):\n${guardias.replace(/^/gm, '  ')}` : ''))
  if (!process.env.GITHUB_ACTIONS) return
  console.log(`::warning title=${aviso.titulo}::${aviso.texto}`)
  if (process.env.GITHUB_STEP_SUMMARY) {
    const resumen = `### ⚠️ ${aviso.titulo}\n\n${aviso.texto}\n\n${aviso.archivos.map((a) => `- \`${a}\``).join('\n')}\n` +
      (guardias ? '\n**Guardias que validan datos publicados** (`CONTRIBUTING.md § Las guardias que validan ' +
        `datos publicados\`):\n\n${aviso.guardias.map((g) => `- \`${g.archivo}\`: ${g.motivos.join(' · ')}`).join('\n')}\n` : '')
    await appendFile(process.env.GITHUB_STEP_SUMMARY, resumen)
  }
}

const ORDENES = { bajar, publicar, muestra, 'al-dia': alDia }
const orden = ORDENES[process.argv[2]]
if (!orden) {
  console.error('uso: node tools/paquete-datos.mjs bajar [--muestra] | publicar | muestra <etiqueta> | al-dia')
  process.exit(2)
}
orden().catch((e) => {
  console.error(`error: ${e.message}`)
  process.exit(1)
})
