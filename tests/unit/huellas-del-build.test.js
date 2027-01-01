import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { MARCA_DE_HUELLAS, huellasDeLosAssets, huellasDelBuildVite } from '../../tools/rendimiento/huellas-del-build.mjs'

describe('huellas del build: el service worker sabe qué assets son de su build (#663)', () => {
  let dir
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'huellas-')) })
  afterEach(() => rmSync(dir, { recursive: true }))
  const bundle = { 'sw.js': {}, 'index.html': {}, 'assets/main-AAAAAAA1.js': {}, 'assets/main-BBBB-_B2.css': {}, 'assets/volar-modo-DIj_-719.js': {} }

  test('el hash de cada asset, aunque lleve guiones', () => {
    expect(huellasDeLosAssets(Object.keys(bundle))).toEqual(['AAAAAAA1', 'BBBB-_B2', 'DIj_-719'])
  })

  test('un asset sin hash detiene el build: el service worker no podría saber si es viejo', () => {
    expect(() => huellasDeLosAssets(['assets/suelto.js'])).toThrow('assets/suelto.js')
  })

  test('el servicio recupera las huellas de ocho caracteres sin guardar separadores', () => {
    const fuente = readFileSync(new URL('../../src/sw.js', import.meta.url), 'utf8')
    const ruta = join(dir, 'sw.js')
    writeFileSync(ruta, fuente)
    huellasDelBuildVite().writeBundle({ dir }, bundle)
    const generado = readFileSync(ruta, 'utf8')
    expect(generado).toContain("'AAAAAAA1BBBB-_B2DIj_-719'.match(/.{8}/g)")
    expect(generado).not.toContain(MARCA_DE_HUELLAS)
  })

  test('si sw.js no trae la marca, avisa en vez de publicar un service worker que no limpia', () => {
    writeFileSync(join(dir, 'sw.js'), 'nada')
    expect(() => huellasDelBuildVite().writeBundle({ dir }, bundle)).toThrow('sw.js')
  })

  test('src/sw.js lleva la marca', () => {
    expect(readFileSync(new URL('../../src/sw.js', import.meta.url), 'utf8')).toContain(`'${MARCA_DE_HUELLAS}'`)
  })
})
