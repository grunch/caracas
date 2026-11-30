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

/**
 * Una tolerancia tiene que cubrir lo que el mismo campo declara.
 *
 * El otro error de este tipo, y lo encontraron dos bots seguidos: escribí «36 ± 1» como resumen de un fondo
 * medido entre 35,6 y 37,4 m. «36 ± 1» es 35 a 37, así que el resumen dejaba fuera mi propio extremo alto y el
 * campo afirmaba dos intervalos incompatibles a la vez. No es solo aritmética descuidada: un redondeo que
 * estrecha el intervalo siempre favorece a quien lo escribe, porque hace parecer más precisa la medición.
 *
 * De ahí esta guardia, que no mira ningún número concreto: en cualquier texto de un dossier donde aparezcan un
 * rango («entre A y B») y una tolerancia («C ± D»), el intervalo de la tolerancia tiene que contener el rango.
 * Si el resumen quiere ser más estrecho que la medición, falla.
 *
 * Qué reconoce, dicho con precisión: «entre A y B» y «C ± D», con unidad métrica de longitud opcional tras
 * cualquiera de los dos números de cada expresión (m, metros, cm, mm, km), que se convierte a metros antes de
 * comparar. Una unidad ausente hereda la del otro número. No entiende prosa arbitraria: otra redacción («de A a
 * B», «A-B m») o otra unidad (pies, píxeles) no se reconocen y el campo queda sin comprobar.
 *
 * Esa es su limitación, y por eso el extractor tiene sus propios casos de regresión más abajo, con los dos
 * huecos que ya se le encontraron, los dos del mismo tipo: la primera versión no admitía la unidad tras el
 * primer extremo, así que «entre 35,6 m y 37,4 m» no coincidía y el filtro descartaba el campo sin comprobarlo;
 * la segunda la admitía pero la descartaba, así que «36 m ± 100 cm» se leía como una amplitud de 100 m y cubría
 * cualquier rango. Las dos veces la guardia se apagaba sola al reescribir el campo, en silencio y justo en el
 * caso que vigila. Una guardia que una reescritura puede apagar es peor que ninguna, porque da confianza; de ahí
 * que se prueben también parejas que dicen lo mismo en unidades distintas, que tienen que dar el mismo veredicto.
 */
const NUM = String.raw`\d+(?:[.,]\d+)?`
// La unidad puede ir pegada a cualquiera de los dos números de cada expresión: «entre 35,6 m y 37,4 m», «36 m ±
// 1 m». Si no se admite ahí, la guardia deja pasar en silencio justo el caso que vigila, porque el filtro
// descarta el campo sin comprobarlo. Y si se admite pero se descarta, es peor: «36 m ± 100 cm» se lee como una
// amplitud de 100 m, que cubre cualquier rango, así que cambiar de unidad también la apaga. Por eso se captura.
const METROS = { m: 1, metro: 1, metros: 1, cm: 0.01, mm: 0.001, km: 1000 }
const UNIDAD = String.raw`(?:\s*(m|metros?|cm|mm|km)\b)?`
const RANGO = new RegExp(String.raw`entre\s+(${NUM})${UNIDAD}\s+y\s+(${NUM})${UNIDAD}`, 'gi')
const TOLERANCIA = new RegExp(String.raw`(${NUM})${UNIDAD}\s*±\s*(${NUM})${UNIDAD}`, 'g')

const cifra = (s) => Number(s.replace(',', '.'))
const EPS = 1e-9

/**
 * Los dos números de una expresión, en metros.
 *
 * Una unidad ausente hereda la del otro número, que es como se escribe en castellano («entre 35,6 y 37,4 m»).
 * Si no hay ninguna, se comparan los números tal cual: dos cifras sin unidad en el mismo campo están en la
 * misma, y convertirlas sería inventar.
 */
const aMetros = (n1, u1, n2, u2) => {
  const unidad = (u) => METROS[(u ?? '').toLowerCase().replace(/^metros?$/, 'm')] ?? null
  const e1 = unidad(u1) ?? unidad(u2) ?? 1
  const e2 = unidad(u2) ?? unidad(u1) ?? 1
  return [cifra(n1) * e1, cifra(n2) * e2]
}

/** Todos los textos de un objeto, con la ruta donde está cada uno. */
const textos = (o, ruta = '') => {
  if (typeof o === 'string') return [[ruta, o]]
  if (Array.isArray(o)) return o.flatMap((v, i) => textos(v, `${ruta}[${i}]`))
  if (o && typeof o === 'object') {
    return Object.entries(o).flatMap(([k, v]) => textos(v, ruta ? `${ruta}.${k}` : k))
  }
  return []
}

/**
 * Las tolerancias de un texto que no cubren algún rango del mismo texto.
 * Devuelve [] cuando no hay nada que objetar, y también cuando el texto no trae las dos cosas.
 */
const toleranciasEstrechas = (texto) => {
  const rangos = [...texto.matchAll(RANGO)].map(([, a, ua, b, ub]) => {
    const [x, y] = aMetros(a, ua, b, ub)
    return [Math.min(x, y), Math.max(x, y)]
  })
  const tolerancias = [...texto.matchAll(TOLERANCIA)].map(([, c, uc, d, ud]) => aMetros(c, uc, d, ud))
  const fallos = []
  for (const [centro, ancho] of tolerancias) {
    for (const [rbajo, ralto] of rangos) {
      if (centro - ancho > rbajo + EPS || centro + ancho < ralto - EPS) {
        fallos.push({ centro, ancho, rbajo, ralto })
      }
    }
  }
  return fallos
}

const explica = (f) =>
  `«${f.centro} ± ${f.ancho}» es ${f.centro - f.ancho} a ${f.centro + f.ancho} y deja fuera el rango ` +
  `${f.rbajo} a ${f.ralto} que declara el mismo campo. Un resumen más estrecho que la medición la hace ` +
  `parecer más precisa de lo que es: o se ensancha la tolerancia, o se quita el resumen y queda el rango.`

describe('el extractor de rangos y tolerancias', () => {
  // Regresión del extractor, no de los datos: sin estos casos, una reescritura del dossier puede apagar la
  // guardia sin que nada falle. Los dos huecos que encontró Codex están aquí, cada uno con su caso: la unidad
  // tras el primer extremo, y la unidad capturada pero no convertida.
  const PILLA = [
    'entre 35,6 y 37,4, según qué par de líneas se tome; unos 36 ± 1',
    'entre 35,6 m y 37,4 m, según qué par de líneas se tome; unos 36 ± 1',
    'entre 35,6 metros y 37,4 metros; unos 36 m ± 1',
    'Entre 35,6 Y 37,4; 36 ±1',
    'entre 35,6 m y 37,4 m; 36 m ± 100 cm', // la misma contradicción, dicha en centímetros
    'entre 3560 cm y 3740 cm; 36 m ± 1 m', // y con el rango en centímetros
  ]
  const DEJA_PASAR = [
    'entre 35,6 y 37,4; unos 36,5 ± 1', // la tolerancia cubre el rango entero
    'entre 35,6 m y 37,4 m; 36,5 m ± 100 cm', // la misma, en centímetros
    'entre 35,6 m y 37,4 m', // rango sin resumen: nada que contrastar
    'unos 36 ± 1', // tolerancia sin rango declarado
    'el fondo mide 36 m', // ni una cosa ni la otra
  ]
  // Parejas que dicen lo mismo en unidades distintas: la guardia tiene que responder igual a las dos, o
  // cambiar de unidad la apaga. Es lo segundo que pidió Codex.
  const EQUIVALENTES = [
    ['entre 35,6 m y 37,4 m; 36 m ± 1 m', 'entre 35,6 m y 37,4 m; 36 m ± 100 cm'],
    ['entre 35,6 m y 37,4 m; 36,5 m ± 1 m', 'entre 3560 cm y 3740 cm; 36,5 m ± 1 m'],
    ['entre 35,6 m y 37,4 m; 36 m ± 1 m', 'entre 0,0356 km y 0,0374 km; 36 m ± 1 m'],
  ]

  test.each(PILLA)('pilla la tolerancia estrecha en «%s»', (texto) => {
    expect(toleranciasEstrechas(texto)).toHaveLength(1)
  })

  test.each(DEJA_PASAR)('no objeta nada en «%s»', (texto) => {
    expect(toleranciasEstrechas(texto)).toEqual([])
  })

  test.each(EQUIVALENTES)('responde igual a «%s» y a «%s»', (a, b) => {
    expect(toleranciasEstrechas(b).length).toBe(toleranciasEstrechas(a).length)
  })
})

describe('las tolerancias que afirma cada georreferencia.json', () => {
  const casos = dossiers.flatMap(([nombre, d]) =>
    textos(d)
      .map(([ruta, texto]) => ({ nombre, ruta, texto, fallos: toleranciasEstrechas(texto) }))
      .filter((c) => c.fallos.length),
  )

  test('ningún campo resume su propio rango con una tolerancia más estrecha', () => {
    expect(
      casos.map((c) => `${c.nombre} · ${c.ruta}: ${explica(c.fallos[0])}\n  ${c.texto}`),
    ).toEqual([])
  })
})
