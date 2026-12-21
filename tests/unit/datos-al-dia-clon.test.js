// `npm run datos:al-dia` de punta a punta sobre repositorios de git de verdad: lo que pregunta a GitHub se
// simula, pero el `git fetch` de la etiqueta del release corre contra un origen local. Con `--depth=1` en un
// clon completo, git recorta la historia de todo el repositorio (y de sus worktrees) en el commit de la
// etiqueta: `main` y `origin/main` dejan de tener un ancestro común y `git pull` dice que han divergido.
import { describe, test, expect, beforeAll, afterAll } from 'vitest'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const RAIZ = path.resolve(import.meta.dirname, '../..')
const ETIQUETA = 'datos-2026-12-20-abcdef0'
const COMMITS = 4
const TOPE_MS = 60_000

// ni el repositorio de quien corre los tests, ni su configuración, ni el resumen del CI
const ENTORNO = {
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|GITHUB_|DATOS_REPO$|NODE_OPTIONS$)/.test(k))),
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'prueba',
  GIT_AUTHOR_EMAIL: 'prueba@example.invalid',
  GIT_COMMITTER_NAME: 'prueba',
  GIT_COMMITTER_EMAIL: 'prueba@example.invalid',
}

const RELEASES = [{
  tag_name: ETIQUETA, draft: false, prerelease: false, created_at: '2026-12-20T00:00:00Z', published_at: '2026-12-20T00:00:00Z',
  assets: [{ name: 'datos.tar.gz', state: 'uploaded', browser_download_url: 'https://example.invalid/datos.tar.gz' }],
}]

let base
let origen
let simulacro

const correr = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, env: ENTORNO, encoding: 'utf8', stdio: 'pipe' }).trim()
const git = (cwd, ...args) => correr('git', args, cwd)
const alDia = (clon) => correr(process.execPath, ['--import', pathToFileURL(simulacro).href, 'tools/paquete-datos.mjs', 'al-dia'], clon)

function clonar(nombre, ...opciones) {
  const clon = path.join(base, nombre)
  git(base, 'clone', '--quiet', ...opciones, pathToFileURL(origen).href, clon)
  return clon
}

beforeAll(() => {
  base = mkdtempSync(path.join(tmpdir(), 'datos-al-dia-'))
  origen = path.join(base, 'origen')
  simulacro = path.join(base, 'github.mjs')
  writeFileSync(simulacro, `globalThis.fetch = async () => Response.json(${JSON.stringify(RELEASES)})\n`)
  symlinkSync(path.join(RAIZ, 'node_modules'), path.join(base, 'node_modules')) // tools/ importa sharp
  for (const r of ['src', 'tools', 'package.json']) {
    cpSync(path.join(RAIZ, r), path.join(origen, r), { recursive: true, filter: (x) => x !== path.join(RAIZ, 'tools/geo') })
  }
  git(origen, 'init', '--quiet', '--initial-branch=main')
  git(origen, 'add', '.')
  git(origen, 'commit', '--quiet', '-m', 'commit 1')
  for (let n = 2; n <= COMMITS; n++) {
    git(origen, 'commit', '--quiet', '--allow-empty', '-m', `commit ${n}`)
    if (n === COMMITS - 1) git(origen, 'tag', ETIQUETA)
  }
}, TOPE_MS)

afterAll(() => rmSync(base, { recursive: true, force: true }))

describe('datos:al-dia y la historia del clon', () => {
  test('en un clon completo no recorta la historia, y un main atrasado sigue pudiendo avanzar', () => {
    // Arrange: main se quedó antes de la etiqueta del release
    const clon = clonar('completo')
    git(clon, 'reset', '--quiet', '--hard', 'HEAD~2')

    // Act
    const salida = alDia(clon)

    // Assert
    expect(salida).toContain(`los datos de ${ETIQUETA} siguen al día`)
    expect(git(clon, 'rev-parse', '--is-shallow-repository')).toBe('false')
    expect(git(clon, 'rev-list', '--left-right', '--count', 'main...origin/main')).toBe('0\t2')
  }, TOPE_MS)

  test('en el checkout superficial del CI baja la etiqueta sin traerse la historia', () => {
    // Arrange
    const clon = clonar('superficial', '--depth=1', '--no-tags')

    // Act
    const salida = alDia(clon)

    // Assert
    expect(salida).toContain(`los datos de ${ETIQUETA} siguen al día`)
    expect(git(clon, 'rev-list', '--count', '--all')).toBe('2')
  }, TOPE_MS)
})
