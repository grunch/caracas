import { describe, test, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { MARCAS } from '../../src/marcas-datos.js'
import { CLASES_DE_MARCA, vivaEn } from '../../src/marcas.js'
import { AÑOS_DE_EPOCA } from '../../src/fichas.js'
import { visibleEn, PRIMERA_EPOCA } from '../../src/epocas.js'

/**
 * R9 («Cada nombre en su lugar», specs/13-reglas-de-construccion.md) cierra con «0 marcas de edificio en la
 * calle o sobre casas genéricas (o límite "hito pendiente")», y el § 2.7 punto 7 pide que esa excepción quede
 * registrada en `specs/reglas/limites-<año>.json`. Esto comprueba la segunda mitad: que ninguna marca de
 * edificio se quede sin hito Y sin límite registrado en las épocas en que está viva.
 *
 * ¿Qué es «una marca de edificio»? No se decide acá mirando el nombre ni con una lista escrita a mano: una
 * lista a mano no crece cuando alguien agrega una marca, y adivinar por el nombre («Río…», «Plaza…») falla
 * justo en los nombres que no dicen qué son («El Ávila», «El Silencio», «El Paraíso»). Lo declara la propia
 * fila de la marca, con el campo `clase` (src/marcas.js), y el valor por omisión es el que más exige:
 *
 *   **una marca sin `clase` nombra un edificio** (o un conjunto de edificios).
 *
 * Así, una marca nueva sin hito entra incumpliendo hasta que su autor instale el hito, registre el límite o
 * declare por qué no es un edificio. Las cuatro clases que R9 no alcanza son las que la regla y los specs ya
 * distinguen, y cada una tiene su razón:
 *
 *  - `accidente` (sierra, cerro, río, quebrada): no hay nada construido que nombrar. De los cauces se ocupa R10.
 *  - `espacio` (plaza, paseo, parque): R9 lo exime en su propia letra, «una plaza nombrada está libre».
 *  - `sector` (barrio, urbanización, hacienda, campus): el rótulo cubre un área, no un volumen. La marca
 *    `san-bernardino` ya lo decía en sus dudas, «marca de sector, no de un edificio».
 *  - `obra-vial` (puente, viaducto): la obra *es* la vía. Su punto cae sobre la calzada porque ahí está la
 *    obra, así que «el punto en la calle» no es el defecto que R9 persigue. Acá entran los ocho puentes y el
 *    Viaducto Unión, que no son edificios.
 *
 * Un cementerio, un mercado, una estación o un teatro sí son edificios: nombran algo construido y con techo,
 * y el rótulo cae sobre las casas genéricas de la manzana mientras no haya hito.
 */

const ULTIMA_EPOCA = AÑOS_DE_EPOCA.length - 1
const texto = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8')
/**
 * Los años salen de la línea de tiempo (`AÑOS_DE_EPOCA`), no de una lista escrita acá: hoy hay archivo de
 * límites de 1889, 1911, 1936 y 1946, y el día que una marca sin hito viva en 1772 o en 1843 basta crear
 * `limites-1772.json` (con el mismo campo `alcance`, cambiando el año) para que la guardia lo encuentre. Si
 * falta el archivo del año de una época en que la marca vive, el fallo lo dice con el nombre del archivo, en
 * vez de saltearse esa época.
 */
const rutaDeLimites = (año) => `specs/reglas/limites-${año}.json`

/** Las épocas (índices) en que vive una fila de MARCAS. La 0 (1578) está fuera de la línea de tiempo. */
const epocasVivas = (f) => {
  const [nace, muere] = [f.nace ?? PRIMERA_EPOCA, f.muere ?? 0]
  const epocas = []
  for (let e = PRIMERA_EPOCA; e <= ULTIMA_EPOCA; e++) if (visibleEn(nace, muere, e)) epocas.push(e)
  return epocas
}

/** Las marcas de edificio sin hito: las que R9 obliga a registrar como límite «hito pendiente». */
const edificiosSinHito = MARCAS.filter((f) => !f.hito && !f.clase)

const { HITOS } = await import('../../src/hitos/datos/index.js')
const { hitosConPlanta } = await import('../../src/hitos/plantas.js')
const { puntoEnPoligono } = await import('../../src/hitos/suprimir.js')
const HITOS_POR_ID = new Map(HITOS.map((h) => [h.id, h]))
const CON_PLANTA = hitosConPlanta()
const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)

/**
 * Los hitos en pie en la época que cubren el punto de una marca con su planta o con lo que reservan: lo que R9
 * llama «un edificio que lo representa». La reserva cuenta porque es el recinto del edificio (el atrio, el patio
 * de la iglesia): el punto que cae ahí no está «en la calle ni sobre casas genéricas», que es con lo que cierra R9.
 */
const representanDeOtro = (punto, epoca) => CON_PLANTA
  .filter((h) => enPie(h, epoca) && [...(h.planta ?? []), ...(h.suprime ?? [])].some((g) => puntoEnPoligono(punto, g)))
  .map((h) => h.id)

/** Los límites registrados de un año, o null si no hay archivo de ese año. Se lee una sola vez por año. */
const leidos = new Map()
const limitesDe = (año) => {
  if (!leidos.has(año)) {
    const ruta = rutaDeLimites(año)
    const hay = existsSync(new URL(`../../${ruta}`, import.meta.url))
    leidos.set(año, hay ? (JSON.parse(texto(ruta)).marcas ?? []) : null)
  }
  return leidos.get(año)
}

const limiteR9 = (marcas, id) => marcas.find((l) => l.regla === 'R9' && l.elemento === id)

describe('R9: toda marca de edificio sin hito tiene su límite registrado', () => {
  test('la clase de una marca sale de un vocabulario cerrado, para que un error de tipeo no exima a nadie', () => {
    const declaradas = MARCAS.map((f) => f.clase).filter(Boolean)
    expect(declaradas.length).toBeGreaterThan(0)
    for (const clase of declaradas) expect(CLASES_DE_MARCA).toContain(clase)
  })

  test('hay marcas de edificio sin hito: si no, esta guardia no estaría probando nada', () => {
    expect(edificiosSinHito.length).toBeGreaterThan(0)
  })

  test.each(edificiosSinHito.map((f) => [f.id, f]))(
    '%s tiene límite «hito pendiente» en cada época en que vive',
    (id, fila) => {
      const faltan = []
      for (const epoca of epocasVivas(fila)) {
        const año = AÑOS_DE_EPOCA[epoca]
        const marcas = limitesDe(año)
        if (!marcas) { faltan.push(`${año}: falta ${rutaDeLimites(año)}`); continue }
        const limite = limiteR9(marcas, id)
        if (!limite) { faltan.push(`${año}: sin entrada R9 para "${id}"`); continue }
        if (limite.tipo !== 'hito pendiente') faltan.push(`${año}: tipo "${limite.tipo}" en vez de "hito pendiente"`)
        for (const campo of ['evidencia', 'motivo', 'cierre', 'fecha', 'pr', 'issue']) {
          if (!limite[campo] || !String(limite[campo]).trim()) faltan.push(`${año}: límite sin ${campo}`)
        }
      }
      expect(faltan).toEqual([])
    },
  )

  test('la evidencia de cada límite dice qué planos se miraron, y el cierre, qué haría falta', () => {
    for (const año of AÑOS_DE_EPOCA) {
      for (const limite of limitesDe(año) ?? []) {
        if (limite.regla !== 'R9') continue
        const de = `${año}/${limite.elemento}`
        // la evidencia es una medición, no una opinión: nombra al menos un plano del catálogo
        expect(limite.evidencia, `${de}: la evidencia no nombra ningún plano`).toMatch(/plano/i)
        expect(limite.cierre.length, `${de}: cierre demasiado corto`).toBeGreaterThan(40)
        expect(limite.fecha, `${de}: fecha`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(limite.pr, `${de}: pr`).toMatch(/^https:\/\/github\.com\/grunch\/caracas\/pull\/\d+$/)
        expect(limite.issue, `${de}: issue`).toMatch(/^https:\/\/github\.com\/grunch\/caracas\/issues\/\d+$/)
      }
    }
  })

  test('ningún límite de R9 sobra: cada uno es de una marca de edificio sin hito, viva ese año', () => {
    const porId = new Map(MARCAS.map((f) => [f.id, f]))
    const sobran = []
    for (const año of AÑOS_DE_EPOCA) {
      for (const limite of limitesDe(año) ?? []) {
        if (limite.regla !== 'R9') continue
        const fila = porId.get(limite.elemento)
        if (!fila) { sobran.push(`${año}: "${limite.elemento}" no es una marca`); continue }
        if (fila.hito) sobran.push(`${año}: "${limite.elemento}" ya tiene hito (${fila.hito}): retirar el límite`)
        if (fila.clase) sobran.push(`${año}: "${limite.elemento}" es de clase ${fila.clase}, no un edificio`)
        if (!epocasVivas(fila).includes(AÑOS_DE_EPOCA.indexOf(año))) sobran.push(`${año}: "${limite.elemento}" no vive ese año`)
      }
    }
    expect(sobran).toEqual([])
  })
})

/**
 * El otro hueco del mismo defecto, medido y fijado acá: una marca puede tener hito y **nacer antes que él**
 * (el convento que hubo antes en el lugar, el templo todavía en obra), y en esas primeras épocas no hay nada
 * que la represente, así que R9 tampoco se cumple. La guardia de arriba no lo ve, porque esas marcas sí tienen
 * `hito`. Registrar esos catorce pares marca-época pide la misma investigación de planos que los diez límites
 * de este PR, así que queda para el issue #447; mientras tanto, la lista queda fijada: si alguien agrega una
 * marca más en esa situación, este test falla y hay que decidir qué hacer con ella, en vez de que el hueco
 * crezca solo.
 */
describe('el hueco conocido: marcas que nacen antes que su hito (#447)', () => {
  test('son estas siete y ninguna más', async () => {
    const { HITOS } = await import('../../src/hitos/datos/index.js')
    const porId = new Map(HITOS.map((h) => [h.id, h]))
    const sinModelo = []
    for (const f of MARCAS) {
      if (!f.hito) continue
      const hito = porId.get(f.hito)
      const nace = f.nace ?? hito?.nace ?? PRIMERA_EPOCA
      const naceHito = hito?.nace ?? 0
      if (nace < naceHito) {
        const años = []
        for (let e = nace; e < naceHito; e++) años.push(AÑOS_DE_EPOCA[e])
        sinModelo.push(`${f.id}: ${años.join(', ')}`)
      }
    }
    expect(sinModelo.sort()).toEqual([
      'correos: 1889, 1911',
      'las-mercedes: 1772, 1843',
      'palacio-municipal: 1772, 1843, 1889',
      'san-carlos: 1843',
      'santa-capilla: 1772, 1843',
      'teatro-municipal: 1772, 1843',
      'universidad: 1772, 1843',
    ])
  })
})

/**
 * Regresión del issue #447: la guardia de arriba elige a quién comprobar con `!f.hito`, o sea **por marca**, y R9
 * habla **por época**. La marca que tiene hito y nace antes que él queda exenta en todas sus épocas, también en
 * las primeras, donde su rótulo cae sobre las casas genéricas de la manzana igual que si no tuviera hito.
 *
 * Acá se exige el límite por par marca-época, con una salvedad medida: R9 pide que la marca caiga «sobre su hito
 * **o sobre un edificio que lo representa**», así que si otro hito en pie en esa época cubre el punto de la marca,
 * no falta nada. Es el caso de `santa-capilla` en 1772 y 1843 (el hito `san-mauricio`, 1772–1889, cubre su punto,
 * y el rótulo de la marca en esas épocas dice literalmente «San Mauricio»): son 12 pares y no los 14 del issue.
 */
describe('R9 por época: la marca que nace antes que su hito necesita su límite (#447)', () => {
  const pares = []
  for (const f of MARCAS) {
    if (f.clase || !f.hito) continue
    const hito = HITOS_POR_ID.get(f.hito)
    const nace = f.nace ?? hito?.nace ?? PRIMERA_EPOCA
    const punto = [f.x ?? hito?.x, f.y ?? hito?.y]
    for (const epoca of epocasVivas({ ...f, nace })) {
      if (!hito || hito.nace <= epoca) continue
      if (representanDeOtro(punto, epoca).length) continue
      pares.push([f.id, AÑOS_DE_EPOCA[epoca]])
    }
  }

  test('hay pares marca-época en esa situación: si no, esta guardia no estaría probando nada', () => {
    expect(pares.length).toBeGreaterThan(0)
  })

  test.each(pares)('%s tiene límite «hito pendiente» en %s', (id, año) => {
    const marcas = limitesDe(año)
    expect(marcas, `falta ${rutaDeLimites(año)}`).not.toBeNull()
    const limite = limiteR9(marcas, id)
    expect(limite, `${año}: sin entrada R9 para "${id}"`).toBeDefined()
    expect(limite.tipo).toBe('hito pendiente')
  })
})

describe('las marcas que no son edificios declaran por qué R9 no les pide un hito', () => {
  // Las de clase `obra-vial` son las que más se confunden con un edificio: dejamos escrito que los puentes
  // del mapa están ahí y no en la cuenta de R9.
  test('los puentes sin hito son obra vial, no edificios', () => {
    const puentes = MARCAS.filter((f) => !f.hito && f.id.startsWith('puente-'))
    expect(puentes.length).toBeGreaterThan(0)
    for (const p of puentes) expect([p.id, p.clase]).toEqual([p.id, 'obra-vial'])
  })

  test('vivaEn y epocasVivas cuentan la misma vida', () => {
    const teatro = MARCAS.find((f) => f.id === 'teatro-caracas')
    const marca = { nace: teatro.nace, muere: teatro.muere ?? 0 }
    expect(epocasVivas(teatro).map((e) => AÑOS_DE_EPOCA[e])).toEqual([1889, 1911])
    expect(epocasVivas(teatro).every((e) => vivaEn(marca, e))).toBe(true)
  })
})
