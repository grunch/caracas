import { appendFileSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { relative } from 'node:path'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { resumen } from './metricas.mjs'

const env = process.env
const manifiesto = 'public/datos/manifiesto.json'
const ruta = env.CI_INFORME || 'metricas-e2e.json'
const version = createRequire(import.meta.url)('@playwright/test/package.json').version

// Mantener la última instantánea completa incluso si el proceso recibe una señal.
export default class Reportero {
  onBegin(config, suite) {
    this.datos = {
      propuesta: env.CI_PROPUESTA ? JSON.parse(env.CI_PROPUESTA) : null,
      run: env.GITHUB_RUN_ID, intento: env.GITHUB_RUN_ATTEMPT, evento: env.GITHUB_EVENT_NAME,
      sha: env.GITHUB_SHA, base: env.CI_BASE, cabeza: env.CI_CABEZA, runner: env.RUNNER_NAME,
      imagen: env.ImageVersion, node: process.version,
      total: env.CI_PLAN ? JSON.parse(env.CI_PLAN).tandas.length : config.shard?.total,
      version, tanda: config.shard?.current ?? Number(env.CI_TANDA || 1),
      release: env.CI_RELEASE, muestra: existsSync(manifiesto)
        ? createHash('sha256').update(readFileSync(manifiesto)).digest('hex') : null,
      inicio: Date.now(), estado: 'incompleto', esperadas: suite.allTests().map(t => t.id), intentos: [],
    }
    this.guardar()
  }

  guardar() {
    writeFileSync(ruta + '.tmp', JSON.stringify(this.datos))
    renameSync(ruta + '.tmp', ruta)
  }

  // Si GitHub corta el trabajo por tiempo, la última instantánea identifica la prueba.
  onTestBegin(test) {
    this.datos.enCurso = { id: test.id, archivo: relative(process.cwd(), test.location.file), titulo: test.title }
    this.guardar()
  }

  onTestEnd(test, r) {
    delete this.datos.enCurso
    this.datos.intentos.push({
      id: test.id, archivo: relative(process.cwd(), test.location.file), titulo: test.title,
      inicio: r.startTime.getTime(), ms: r.duration, estado: r.status, intento: r.retry,
      motivo: test.annotations.find(a => ['skip', 'fixme'].includes(a.type))?.description,
    })
    this.guardar()
  }

  onEnd(resultado) {
    const d = this.datos
    if (!d) return
    Object.assign(d, resumen(d.intentos), { estado: resultado.status, fin: Date.now() })
    if (d.propuesta && d.propuesta.perfil !== 'completo') {
      d.fallosExcluidos = d.intentos.filter(t => !d.propuesta.archivos.includes(t.archivo) &&
        ['failed', 'timedOut'].includes(t.estado)).map(t => t.id)
    }
    this.guardar()
    if (env.GITHUB_STEP_SUMMARY) {
      const lentos = d.archivos.slice(0, 5).map(([f, ms]) =>
        '- ' + f.replace(/[^a-zA-Z0-9._/-]/g, '_') + ' · ' + ms + ' ms')
      appendFileSync(env.GITHUB_STEP_SUMMARY, [
        '### Playwright · tanda ' + d.tanda,
        d.estado + ' · ' + d.esperadas.length + ' pruebas · ' + d.omitidas + ' omisiones · ' + d.reintentos + ' reintentos',
        'Fallos que la propuesta habría omitido · ' + (d.fallosExcluidos?.length ?? 0),
        'Primer fallo desde el arranque (ms) · ' + (d.primerFallo === null ? '—' : d.primerFallo - d.inicio),
        '', ...lentos, '',
      ].join('\n'))
    }
  }
}
