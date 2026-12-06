/**
 * Las quintas de El Paraíso que van sin hito: marca, ficha y límite R9 registrado.
 *
 * Son casas que existieron y que ningún plano del catálogo permite dibujar: el rótulo cae sobre casas
 * genéricas, así que R9 (specs/13-reglas-de-construccion.md) solo se cumple con la excepción escrita como
 * límite «hito pendiente» en specs/reglas/limites-<año>.json, uno por cada época en que la marca vive
 * (specs/13 § 2.7, punto 7). Este test comprueba las dos mitades: la marca y su límite.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, test } from 'vitest'

import { FICHAS } from '../../src/fichas-datos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { normalizarMarcas, vivaEn } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const limites = (anio) => JSON.parse(readFileSync(path.join(RAIZ, `specs/reglas/limites-${anio}.json`), 'utf8'))
const AÑO_DE_EPOCA = { 4: 1911, 5: 1936, 6: 1946 }
const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const NORMALIZADAS = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })

/** id de la marca → épocas en que vive (4 = 1911 · 5 = 1936 · 6 = 1946). */
const QUINTAS = {
  'villa-julia': [4, 5, 6],
  'villa-zoila': [4, 5, 6],
  // la obra se terminó en 1912 o 1913 y el plano de Razetti de 1911 no dibuja nada en el solar: no nace hasta 1936
  'quinta-las-acacias': [5, 6],
}

describe('las quintas de El Paraíso sin hito', () => {
  for (const [id, epocas] of Object.entries(QUINTAS)) {
    describe(id, () => {
      const marca = MARCAS.find((m) => m.id === id)

      test('tiene marca con punto propio, sin hito que la sostenga', () => {
        expect(marca, `falta la marca ${id}`).toBeDefined()
        expect(marca.hito, 'va sin hito: si algún día lo tiene, hay que retirar su límite R9').toBeUndefined()
        expect(HITOS.some((h) => h.id === id), `no debe haber un hito ${id}`).toBe(false)
        expect(Number.isFinite(marca.x) && Number.isFinite(marca.y), 'sin hito, la marca necesita x e y').toBe(true)
      })

      test('vive solo en las épocas con fuente, y dice su fuente y sus dudas', () => {
        const viva = NORMALIZADAS.find((m) => m.id === id)
        for (let e = 1; e <= 6; e++) expect(vivaEn(viva, e), `época ${e}`).toBe(epocas.includes(e))
        expect(marca.fuente).toBeTruthy()
        expect(marca.dudas, 'una marca sin hito declara por qué').toBeTruthy()
      })

      test('tiene ficha con un texto por cada época en que vive', () => {
        const ficha = FICHAS[id]
        expect(ficha, `falta la ficha ${id}`).toBeDefined()
        expect(ficha.textos.map(([desde]) => desde)).toEqual(epocas)
        expect(ficha.dudas).toBeTruthy()
      })

      test('el texto visible no trae jerga del repo ni Markdown', () => {
        const deLaMarca = marca.nombres ? marca.nombres.flatMap(([, n, nota]) => [n, nota]) : [marca.nombre, marca.nota]
        const ficha = FICHAS[id]
        const visible = [...deLaMarca, ...ficha.textos.map(([, t]) => t), ficha.hoy, ficha.dudas]
          .filter(Boolean).join('\n')
        expect(visible, 'el panel pinta con textContent: nada de ** ni de enlaces').not.toMatch(/\*\*|\[.+\]\(|`/)
        expect(visible, 'nada de jerga del repo').not.toMatch(/\bissue\b|\bPR\b|\bcommit\b|docs\/|specs\/|src\//i)
      })

      test('su excepción a R9 está registrada como límite en cada época en que vive', () => {
        for (const e of epocas) {
          const marcas = limites(AÑO_DE_EPOCA[e]).marcas
          const entrada = marcas.find((l) => l.elemento === id)
          expect(entrada, `falta el límite de ${id} en limites-${AÑO_DE_EPOCA[e]}.json`).toBeDefined()
          expect(entrada.regla).toBe('R9')
          // «solar vacío» donde el rótulo queda sobre el campo (#566, tools/solares-vacios.mjs)
          expect(['hito pendiente', 'solar vacío']).toContain(entrada.tipo)
          for (const campo of ['evidencia', 'motivo', 'cierre', 'fecha', 'issue']) {
            expect(entrada[campo], `${id}/${AÑO_DE_EPOCA[e]}: falta ${campo}`).toBeTruthy()
          }
        }
      })

      test('no hay límite en las épocas en que la marca no vive', () => {
        for (const [e, anio] of Object.entries(AÑO_DE_EPOCA)) {
          if (epocas.includes(Number(e))) continue
          expect(limites(anio).marcas.some((l) => l.elemento === id), `sobra en ${anio}`).toBe(false)
        }
      })
    })
  }
})
