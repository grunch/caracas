/**
 * Las distancias que un dossier afirma, recalculadas desde sus propias coordenadas.
 *
 * El mosaico va a 0,5 m por píxel, así que escribir en metros una cifra que está en píxeles **duplica** la
 * distancia. Ha pasado tres veces en el repo —38 m que eran 19,3 en Villa Zoila, y dos distancias de cuadrante
 * en Villa Julia—, siempre al estimar a ojo o al copiar el número sin convertirlo, y siempre con las
 * coordenadas buenas escritas unas líneas más arriba en el mismo archivo.
 *
 * De ahí esta guardia: un dossier puede declarar las distancias que afirma, diciendo entre qué dos puntos
 * suyos van, y el test las recalcula. No adivina nada y no mira la prosa: compara lo declarado con lo que sale
 * de las coordenadas del propio archivo.
 *
 *   "distancias": [
 *     { "de": "marca_px", "a": "referencias_de_hoy.wikidata.px", "m": 19.3, "que": "de la marca a Wikidata" }
 *   ]
 *
 * `de` y `a` son rutas de claves separadas por puntos hasta un par [x, y] en píxeles del mosaico. Un dossier
 * sin `distancias` no falla: la guardia cubre a los que se declaran, y conviene que sean todos.
 *
 * Por qué no se comprueba la prosa: se probó a buscar en todo el texto las cifras «N m» y contrastarlas contra
 * la distancia en píxeles de cada par de puntos del archivo. Caza el error de Villa Zoila, pero sobre los 38
 * dossiers de hoy da dos falsos positivos (números de prosa que coinciden por casualidad con una distancia
 * entre dos esquinas sin relación, en palacio-municipal), y como puerta dura necesitaría una lista de
 * excepciones desde el primer día. Una guardia que se silencia no guarda nada.
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, test } from 'vitest'

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../docs')
const METRO = 0.5 // m por píxel del mosaico de 1936 (specs/02); el mismo de coords.js
const TOLERANCIA_M = 0.1

/** El valor en la ruta «a.b.c» de un objeto, o undefined. */
const enRuta = (o, ruta) => ruta.split('.').reduce((v, k) => (v == null ? v : v[k]), o)

const esPunto = (v) => Array.isArray(v) && v.length === 2 && v.every((n) => Number.isFinite(n))

const dossiers = readdirSync(DOCS)
  .filter((f) => f.endsWith('georreferencia.json'))
  .map((f) => [f, JSON.parse(readFileSync(path.join(DOCS, f), 'utf8'))])

describe('las distancias que afirma cada georreferencia.json', () => {
  const conDistancias = dossiers.filter(([, d]) => Array.isArray(d.distancias) && d.distancias.length)

  test('hay dossiers que las declaran (si no, esta guardia no guarda nada)', () => {
    expect(conDistancias.length).toBeGreaterThan(0)
  })

  for (const [nombre, d] of conDistancias) {
    describe(nombre, () => {
      d.distancias.forEach((dec, i) => {
        const de = `distancias[${i}]${dec.que ? ` (${dec.que})` : ''}`

        test(`${de}: sus dos extremos existen y son puntos en píxeles`, () => {
          for (const extremo of ['de', 'a']) {
            const v = enRuta(d, dec[extremo])
            expect(esPunto(v), `${de}: "${dec[extremo]}" no lleva a un par [x, y]`).toBe(true)
          }
        })

        test(`${de}: los metros declarados salen de las coordenadas`, () => {
          const a = enRuta(d, dec.de)
          const b = enRuta(d, dec.a)
          if (!esPunto(a) || !esPunto(b)) return // ya falla el test de arriba
          const px = Math.hypot(a[0] - b[0], a[1] - b[1])
          const calculado = px * METRO
          const pista = Math.abs(dec.m - px) < Math.abs(dec.m - calculado)
            ? ` · ojo: ${dec.m} se parece a los ${px.toFixed(1)} PÍXELES, no a los metros; el mosaico va a ${METRO} m/px`
            : ''
          expect(
            Math.abs(calculado - dec.m),
            `${de}: declara ${dec.m} m y de las coordenadas salen ${calculado.toFixed(1)} m${pista}`,
          ).toBeLessThanOrEqual(TOLERANCIA_M)
        })
      })
    })
  }
})
