import { describe, it, test, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { MARCAS } from '../../src/marcas-datos.js'
import { CLASES_DE_MARCA, vivaEn } from '../../src/marcas.js'
import { AÑOS_DE_EPOCA } from '../../src/fichas.js'
import { PRIMERA_EPOCA } from '../../src/epocas.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { CAUSAS, enPie, epocasVivas, paresSinRepresentacion, recintosPorEtapa, representantesDe } from './limites-r9-lib.js'

/**
 * R9 («Cada nombre en su lugar», specs/13-reglas-de-construccion.md) cierra con «0 marcas de edificio en la
 * calle o sobre casas genéricas (o límite "hito pendiente")», y el § 2.7 punto 7 pide que esa excepción quede
 * registrada en `specs/reglas/limites-<año>.json`. Esto comprueba la segunda mitad: que ninguna marca de
 * edificio se quede sin nada que la represente Y sin límite registrado, **época por época**.
 *
 * Por época y no por marca, que es el hueco del #447: la guardia del #444 elegía a quién comprobar con `!f.hito`,
 * así que la marca con hito quedaba exenta en todas sus épocas, también en las que su hito todavía no existe o ya
 * no existe. El selector vive en `limites-r9-lib.js` para poder probarlo con casos literales; acá se usa sobre los
 * datos del repositorio.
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

const texto = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8')
/**
 * Los años salen de la línea de tiempo (`AÑOS_DE_EPOCA`), no de una lista escrita acá: el día que una marca sin
 * representación viva en una época cuyo archivo no exista, basta crearlo (con el mismo campo `alcance`, cambiando
 * el año) para que la guardia lo encuentre. Si falta el archivo del año de una época en que la marca vive, el
 * fallo lo dice con el nombre del archivo, en vez de saltearse esa época.
 */
const rutaDeLimites = (año) => `specs/reglas/limites-${año}.json`

/**
 * Los recintos, **una entrada por etapa** y no una por hito: `hitosConPlanta()` devuelve varias etapas con el
 * mismo id y vidas distintas, y quedarse con una sola usa la huella de otra época (lo cazó Codex en el #481).
 */
const RECINTOS = recintosPorEtapa(hitosConPlanta())

/** Los pares marca-época del repositorio que viven sin nada que los represente, con su causa. */
const PARES = paresSinRepresentacion({ marcas: MARCAS, hitos: HITOS, recintos: RECINTOS, dentro: puntoEnPoligono })

/**
 * Los pares cuyo límite se exige: los de una marca sin hito (lo que la guardia del #444 ya cubría) y los de la
 * marca que nace antes que su hito (el hueco del #447, que este PR cierra).
 */
const CON_LIMITE_EXIGIDO = PARES.filter((p) => p.causa === CAUSAS.SIN_HITO || p.causa === CAUSAS.NACE_ANTES)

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

/**
 * Los dos tipos de límite que R9 admite, que no son lo mismo y no se cierran igual (medido el 1-12-2026):
 *
 * - `hito pendiente`: en esa época nada modela el edificio que la marca nombra. Cierra instalando el hito.
 * - `punto fuera del antecedente`: el edificio de esa época **sí** está modelado, en otro hito (el convento que
 *   hubo antes, la iglesia sobre la que se levantó el teatro), pero el punto de la marca —uno solo para toda su
 *   vida— está puesto sobre el edificio de las épocas de después y cae fuera de él. Cierra moviendo el punto o
 *   dándole a la marca un punto por época. El límite tiene que nombrar ese antecedente en su campo `antecedente`,
 *   y la guardia comprueba que sea un hito en pie ese año: si no, el tipo es una excusa y no una medición.
 */
const TIPOS_R9 = Object.freeze(['hito pendiente', 'punto fuera del antecedente'])

describe('R9: todo par marca-época sin representación tiene su límite registrado', () => {
  test('la clase de una marca sale de un vocabulario cerrado, para que un error de tipeo no exima a nadie', () => {
    const declaradas = MARCAS.map((f) => f.clase).filter(Boolean)
    expect(declaradas.length).toBeGreaterThan(0)
    for (const clase of declaradas) expect(CLASES_DE_MARCA).toContain(clase)
  })

  test('hay pares marca-época sin representación: si no, esta guardia no estaría probando nada', () => {
    expect(CON_LIMITE_EXIGIDO.length).toBeGreaterThan(0)
    // y de las dos causas, no de una sola: si el día de mañana una se vacía, el test lo dice
    for (const causa of [CAUSAS.SIN_HITO, CAUSAS.NACE_ANTES]) {
      expect(CON_LIMITE_EXIGIDO.filter((p) => p.causa === causa).length, causa).toBeGreaterThan(0)
    }
  })

  test.each(CON_LIMITE_EXIGIDO.map((p) => [`${p.id} en ${p.año}`, p]))(
    '%s tiene su límite «hito pendiente»',
    (_, { id, año }) => {
      const faltan = []
      const marcas = limitesDe(año)
      if (!marcas) faltan.push(`${año}: falta ${rutaDeLimites(año)}`)
      else {
        const limite = limiteR9(marcas, id)
        if (!limite) faltan.push(`${año}: sin entrada R9 para "${id}"`)
        else {
          if (!TIPOS_R9.includes(limite.tipo)) faltan.push(`${año}: tipo "${limite.tipo}" no es ninguno de ${TIPOS_R9.join(' / ')}`)
          for (const campo of ['evidencia', 'motivo', 'cierre', 'fecha', 'pr', 'issue']) {
            if (!limite[campo] || !String(limite[campo]).trim()) faltan.push(`${año}: límite sin ${campo}`)
          }
          if (limite.tipo === 'punto fuera del antecedente') {
            const antecedente = HITOS.find((h) => h.id === limite.antecedente)
            if (!antecedente) faltan.push(`${año}: antecedente "${limite.antecedente ?? ''}" no es un hito`)
            else if (!enPie(antecedente, AÑOS_DE_EPOCA.indexOf(año))) faltan.push(`${año}: el antecedente ${limite.antecedente} no está en pie ese año`)
          }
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

  // El otro lado del mismo filtro, y el que de verdad cuesta: un límite que ya no hace falta exime en silencio.
  // Ahora se mide por par marca-época, así que también sobra el límite de un año en que la marca sí tiene quien
  // la represente, no solo el de una marca que ya tiene hito.
  test('ningún límite de R9 sobra: cada uno es de un par marca-época sin representación', () => {
    const exigidos = new Set(CON_LIMITE_EXIGIDO.map((p) => `${p.id}/${p.año}`))
    const porId = new Map(MARCAS.map((f) => [f.id, f]))
    const sobran = []
    for (const año of AÑOS_DE_EPOCA) {
      for (const limite of limitesDe(año) ?? []) {
        if (limite.regla !== 'R9') continue
        const fila = porId.get(limite.elemento)
        if (!fila) { sobran.push(`${año}: "${limite.elemento}" no es una marca`); continue }
        if (fila.clase) { sobran.push(`${año}: "${limite.elemento}" es de clase ${fila.clase}, no un edificio`); continue }
        if (!epocasVivas(fila, fila.nace ?? HITOS.find((h) => h.id === fila.hito)?.nace).includes(AÑOS_DE_EPOCA.indexOf(año))) {
          sobran.push(`${año}: "${limite.elemento}" no vive ese año`)
          continue
        }
        if (!exigidos.has(`${limite.elemento}/${año}`)) {
          const representan = representantesDe({
            punto: [fila.x ?? HITOS.find((h) => h.id === fila.hito)?.x, fila.y ?? HITOS.find((h) => h.id === fila.hito)?.y],
            epoca: AÑOS_DE_EPOCA.indexOf(año), recintos: RECINTOS, dentro: puntoEnPoligono,
          })
          sobran.push(`${año}: "${limite.elemento}" ya tiene quien lo represente (${representan.join(', ') || `el hito ${fila.hito}`}): retirar el límite`)
        }
      }
    }
    expect(sobran).toEqual([])
  })
})

/**
 * **El hueco que queda, medido y fijado**: una marca puede tener hito y que su hito **muera antes que ella**, y
 * entonces en las épocas de después tampoco hay nada que la represente. Es el mismo defecto del #447 por el otro
 * lado y no estaba en ningún issue; lo encontró el selector por época de este PR. Son once pares:
 *
 * - `carmelitas` (1889 a 1946): el hito del convento muere en 1889 («desde 1889 el edificio no se dibuja», dice
 *   la propia marca) y desde esa época el rótulo nombra el Ministerio de Hacienda, que no tiene modelo. Es un
 *   «hito pendiente» de verdad y pide la misma investigación de planos que los doce de este PR.
 * - los cuatro puentes con hito (`puente-dolores`, `puente-hierro`, `puente-restaurador`, `puente-sucre`): sus
 *   estructuras mueren y el cruce sigue rotulado. Estos **no** son un hito pendiente: son obra vial, como los
 *   ocho puentes que ya declaran `clase: 'obra-vial'`, y sus propias dudas lo dicen («la marca es el cruce, no
 *   una estructura»). Lo que les falta es declarar la clase en `src/marcas-datos.js`, y con eso siete de estos
 *   once pares desaparecen sin inventar nada.
 *
 * Queda en el issue https://github.com/grunch/caracas/issues/480. Mientras tanto la lista está fijada: si alguien
 * pone una marca más en esa situación, este test falla y hay que decidir qué hacer con ella, en vez de que el
 * hueco crezca solo (que es lo que pasó entre el #444 y el #447).
 */
const HITO_MUERE_ANTES = [
  'carmelitas 1889',
  'carmelitas 1911',
  'carmelitas 1936',
  'carmelitas 1946',
  'puente-dolores 1936',
  'puente-dolores 1946',
  'puente-hierro 1946',
  'puente-restaurador 1936',
  'puente-restaurador 1946',
  'puente-sucre 1936',
  'puente-sucre 1946',
]

describe('el hueco que queda: el hito muere antes que la marca (#480)', () => {
  test('son estos once pares y ninguno más', () => {
    expect(PARES.filter((p) => p.causa === CAUSAS.MUERE_ANTES).map((p) => `${p.id} ${p.año}`).sort())
      .toEqual([...HITO_MUERE_ANTES].sort())
  })
})

/**
 * La prueba de que no queda ningún par por fuera: cada par marca-época sin representación cae en una de las tres
 * causas, y cada causa está o **exigida** (hay que registrar su límite) o **fijada** arriba con su lista exacta.
 * Un par en una situación nueva no entra en ninguna de las dos y hace fallar esto, que es lo que impide que el
 * hueco crezca solo.
 */
describe('R9 por época: ningún par se queda fuera de las tres causas', () => {
  test('las causas son las tres de la lib y nada más', () => {
    expect([...new Set(PARES.map((p) => p.causa))].sort()).toEqual([...Object.values(CAUSAS)].sort())
  })

  test('cada par está exigido o fijado, y las dos listas no se solapan', () => {
    const exigidos = new Set(CON_LIMITE_EXIGIDO.map((p) => `${p.id} ${p.año}`))
    const fijados = new Set(HITO_MUERE_ANTES)
    const sueltos = PARES.map((p) => `${p.id} ${p.año}`).filter((k) => !exigidos.has(k) && !fijados.has(k))
    expect(sueltos).toEqual([])
    expect([...exigidos].filter((k) => fijados.has(k))).toEqual([])
    expect(exigidos.size + fijados.size).toBe(PARES.length)
  })
})

/**
 * El selector con casos literales, los que tiene que pillar y los que tiene que dejar pasar. Va con fixtures y no
 * con los datos del repositorio a propósito: los datos de hoy no prueban que el filtro reconozca el caso que
 * vigila, y un filtro que deja de reconocerlo hace **pasar** el test, que es como el hueco del #447 vivió desde
 * el #444. Lo que **no** cubre: si el punto cae sobre el techo de una casa genérica, sobre la calzada o sobre
 * suelo libre (eso se mide sobre los datos generados, con tools/cubiertas-lib.mjs, y va en la evidencia de cada
 * límite), ni si el punto de una marca cae sobre la planta de su propio hito cuando el hito sí está en pie.
 */
describe('el selector de pares sin representación, con casos literales', () => {
  const cuadro = (x, y, lado = 10) => [[x, y], [x + lado, y], [x + lado, y + lado], [x, y + lado]]
  const ULTIMA = AÑOS_DE_EPOCA.length - 1
  // las etapas van con su propia vida: es lo que la guardia tiene que respetar
  const etapa = (id, nace, muere, ...anillos) => ({ id, nace, muere, planta: anillos })
  const correr = (marcas, hitos, etapas = []) => paresSinRepresentacion({
    marcas, hitos, recintos: recintosPorEtapa(etapas), dentro: puntoEnPoligono,
  }).map((p) => `${p.id} ${p.año} ${p.causa}`)

  it('pilla la marca que nace antes que su hito, y solo en las épocas de antes', () => {
    expect(correr([{ id: 'm', hito: 'h', nace: 1 }], [{ id: 'h', nace: 3, muere: 0, x: 5, y: 5 }]))
      .toEqual([`m 1772 ${CAUSAS.NACE_ANTES}`, `m 1843 ${CAUSAS.NACE_ANTES}`])
  })

  it('pilla la marca cuyo hito muere antes que ella, y solo en las épocas de después', () => {
    expect(correr([{ id: 'm', hito: 'h', nace: 1, muere: 5 }], [{ id: 'h', nace: 1, muere: 3, x: 5, y: 5 }]))
      .toEqual([`m 1889 ${CAUSAS.MUERE_ANTES}`, `m 1911 ${CAUSAS.MUERE_ANTES}`])
  })

  it('pilla la marca sin hito en todas sus épocas', () => {
    expect(correr([{ id: 'm', nace: 5, x: 5, y: 5 }], []))
      .toEqual([`m 1936 ${CAUSAS.SIN_HITO}`, `m 1946 ${CAUSAS.SIN_HITO}`])
  })

  it('deja pasar la marca cuyo hito está en pie toda su vida', () => {
    expect(correr([{ id: 'm', hito: 'h', nace: 1 }], [{ id: 'h', nace: 1, muere: 0, x: 5, y: 5 }])).toEqual([])
  })

  it('deja pasar la que otro hito en pie representa, con su planta o con su reserva', () => {
    const hitos = [{ id: 'h', nace: 3, muere: 0, x: 5, y: 5 }, { id: 'viejo', nace: 1, muere: 3 }]
    const sinNada = [`m 1772 ${CAUSAS.NACE_ANTES}`, `m 1843 ${CAUSAS.NACE_ANTES}`]
    expect(correr([{ id: 'm', hito: 'h', nace: 1 }], hitos, [etapa('viejo', 1, 3, cuadro(0, 0))])).toEqual([])
    // si el recinto del viejo no llega al punto, la marca vuelve a quedarse sin nada
    expect(correr([{ id: 'm', hito: 'h', nace: 1 }], hitos, [etapa('viejo', 1, 3, cuadro(100, 100))])).toEqual(sinNada)
    // ni cuenta el recinto de una etapa que en esa época no está en pie
    expect(correr([{ id: 'm', hito: 'h', nace: 1 }], hitos, [etapa('otro', 5, 0, cuadro(0, 0))])).toEqual(sinNada)
  })

  // La regresión del hallazgo de Codex: un hito con varias etapas de vidas distintas. Indexarlas por id se queda
  // con una sola y usa su huella en todas las épocas, en los dos sentidos equivocados.
  it('cada etapa de un hito vale solo en su época, aunque compartan el id', () => {
    const hitos = [{ id: 'm-hito', nace: 3, muere: 0, x: 5, y: 5 }, { id: 'viejo', nace: 1, muere: 3 }]
    const marca = [{ id: 'm', hito: 'm-hito', nace: 1 }]
    // la etapa de 1772 cubre el punto; la ampliación de 1843 se va lejos. Solo 1772 queda representada.
    const etapas = [etapa('viejo', 1, 2, cuadro(0, 0)), etapa('viejo', 2, 3, cuadro(100, 100))]
    expect(correr(marca, hitos, etapas)).toEqual([`m 1843 ${CAUSAS.NACE_ANTES}`])
    // y al revés: si la que cubre el punto es la de 1843, la que queda sin representación es 1772
    const alReves = [etapa('viejo', 1, 2, cuadro(100, 100)), etapa('viejo', 2, 3, cuadro(0, 0))]
    expect(correr(marca, hitos, alReves)).toEqual([`m 1772 ${CAUSAS.NACE_ANTES}`])
  })

  it('deja pasar lo que no es un edificio, cualquiera sea la vida de su hito', () => {
    const hitos = [{ id: 'h', nace: 3, muere: 4, x: 5, y: 5 }]
    for (const clase of CLASES_DE_MARCA) expect(correr([{ id: 'm', hito: 'h', nace: 1, clase }], hitos)).toEqual([])
  })

  it('una marca sin punto no se da por representada por nada', () => {
    // sin hito y sin x/y propias el punto es [undefined, undefined]: ningún recinto lo cubre
    expect(correr([{ id: 'm', nace: ULTIMA }], [], [etapa('x', 0, 0, cuadro(0, 0))]))
      .toEqual([`m ${AÑOS_DE_EPOCA[ULTIMA]} ${CAUSAS.SIN_HITO}`])
  })

  it('una marca sin `nace` hereda el de su hito, como normalizarMarcas', () => {
    expect(correr([{ id: 'm', hito: 'h' }], [{ id: 'h', nace: 5, muere: 0, x: 5, y: 5 }])).toEqual([])
  })

  it('no toca lo que recibe', () => {
    const marcas = Object.freeze([Object.freeze({ id: 'm', hito: 'h', nace: 1 })])
    const hitos = Object.freeze([Object.freeze({ id: 'h', nace: 3, muere: 0, x: 5, y: 5 })])
    expect(correr(marcas, hitos)).toHaveLength(2)
    expect(marcas[0].nace).toBe(1)
  })
})

/**
 * **La regresión del [#480](https://github.com/grunch/caracas/issues/480)**: la marca cuyo hito muere antes que
 * ella. Son los dos lados de ese hueco, y cada uno se cierra distinto:
 *
 * - **Los puentes son obra vial**, con hito o sin él. La marca de un puente nombra el **cruce**, no la estructura
 *   que lo salvaba en cada época: sus propias dudas lo dicen («la marca es el cruce, no una estructura», dice
 *   `puente-dolores`) y las fichas también («El puente original fue demolido y sustituido en 1937», de
 *   `puente-hierro`). Los ocho puentes sin hito ya lo declaraban; los cuatro con hito no, y por eso R9 les pedía
 *   un edificio en las épocas en que su estructura ya no está. Esta comprobación no mira `!f.hito`, justamente.
 * - **El resto exige su límite.** Se mide por causa y no por la lista entera a propósito: si alguien vuelve a
 *   estrechar el filtro de `CON_LIMITE_EXIGIDO` —que es como el hueco del #447 vivió desde el #444, y la lección
 *   del #469— el `test.each` de arriba se queda sin casos y **pasa**, mientras esto sigue fallando.
 */
describe('la marca cuyo hito muere antes que ella (#480)', () => {
  test('los puentes con hito también son obra vial: su marca es el cruce, no la estructura', () => {
    const conHito = MARCAS.filter((f) => f.id.startsWith('puente-') && f.hito)
    expect(conHito.length).toBeGreaterThan(0)
    for (const p of conHito) expect([p.id, p.clase]).toEqual([p.id, 'obra-vial'])
  })

  test('ningún par sin representación por hito muerto se queda sin su límite', () => {
    const sinLimite = PARES.filter((p) => p.causa === CAUSAS.MUERE_ANTES)
      .filter((p) => !limiteR9(limitesDe(p.año) ?? [], p.id))
    expect(sinLimite.map((p) => `${p.id} ${p.año}`)).toEqual([])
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
