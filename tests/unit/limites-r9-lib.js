/**
 * El selector de la guardia de R9: qué pares **marca-época** se quedan sin nada que los represente. Vive aparte del
 * test para poder probarlo con casos literales y no solo con los datos de hoy, que es la lección del #469: lo
 * frágil de una guardia no es la comparación, es el filtro que elige a quién comparar, porque cuando el filtro
 * falla el test pasa. Lógica pura: no lee archivos y no toca lo que recibe.
 *
 * R9 (specs/13-reglas-de-construccion.md) pide que «toda marca de un edificio en pie en la época caiga sobre su
 * hito o sobre un edificio que lo representa». La guardia del #444 elegía a quién comprobar con `!f.hito`, o sea
 * **por marca**, y así la marca que tiene hito queda exenta en **todas** sus épocas, también en las que su hito no
 * existe. De ahí salen tres causas distintas, no una (81 pares medidos sobre `main` el 1-12-2026; 74 con los once
 * puentes declarados `obra-vial`, medido el 2-12-2026):
 *
 * - `sin hito`: la marca no tiene hito en ninguna época. Es lo único que la guardia del #444 veía.
 * - `nace antes que su hito`: el hueco del [#447](https://github.com/grunch/caracas/issues/447).
 * - `su hito muere antes que ella`: el mismo hueco por el otro lado, que nadie había listado, cerrado en el
 *   [#480](https://github.com/grunch/caracas/issues/480). Las tres exigen hoy su límite registrado.
 */
import { AÑOS_DE_EPOCA } from '../../src/fichas.js'
import { PRIMERA_EPOCA, visibleEn } from '../../src/epocas.js'

export const ULTIMA_EPOCA = AÑOS_DE_EPOCA.length - 1

/** Las tres causas por las que un par marca-época puede quedarse sin nada que lo represente. */
export const CAUSAS = Object.freeze({
  SIN_HITO: 'sin hito',
  NACE_ANTES: 'nace antes que su hito',
  MUERE_ANTES: 'su hito muere antes que ella',
})

/** ¿El hito está en pie en la época? La misma cuenta que `recintosDe` de tests/e2e/continuidad-r13.js. */
export const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)

/**
 * Las épocas (índices) en que vive una marca; `nace` se pasa aparte porque una marca sin `nace` hereda el de su
 * hito (src/marcas.js, `normalizarMarcas`). La época 0 (1578) está fuera de la línea de tiempo.
 */
export function epocasVivas(f, nace = f.nace ?? PRIMERA_EPOCA) {
  const muere = f.muere ?? 0
  const epocas = []
  for (let e = PRIMERA_EPOCA; e <= ULTIMA_EPOCA; e++) if (visibleEn(nace, muere, e)) epocas.push(e)
  return epocas
}

/**
 * ¿La fila de la marca nombra un edificio? No se decide mirando el nombre ni con una lista escrita a mano: lo
 * declara el campo `clase` (src/marcas.js), y el valor por omisión es el que más exige. **Una marca sin `clase`
 * nombra un edificio**, así que una marca nueva entra incumpliendo hasta que su autor instale el hito, registre
 * el límite o declare por qué no es un edificio.
 */
export const esEdificio = (f) => !f.clase

/**
 * Los recintos como los necesita esta guardia: una entrada por **etapa** de cada hito, con la vida de la etapa y
 * sus anillos (su planta y lo que reserva). `etapas`: lo que devuelve `hitosConPlanta()`.
 *
 * Una lista y no un Map por id, y esto importa: `hitosConPlanta()` devuelve **varias etapas con el mismo id y
 * vidas distintas** (medido el 1-12-2026: 75 entradas para 66 ids; `convento-san-francisco` tiene una de 1772 y
 * otra de 1843, `universidad` una de 1889 y otra de 1936, `cementerio-sur` tres). Indexarlas por id se queda con
 * la última y usa la huella equivocada en las demás épocas: la ampliación futura representaría una marca que en
 * su época no tenía nada, y la huella original descartada dejaría de representar la que sí. Lo encontró Codex en
 * el [PR #481](https://github.com/grunch/caracas/pull/481).
 */
export const recintosPorEtapa = (etapas) => etapas.map((h) => ({
  id: h.id,
  nace: h.nace,
  muere: h.muere,
  anillos: [...(h.planta ?? []), ...(h.suprime ?? [])],
}))

/**
 * Los ids de los hitos cuyo recinto **de esa época** cubre el punto: lo que R9 llama «un edificio que lo
 * representa». La reserva (`suprime`) cuenta igual que la planta, porque es el recinto del edificio —el atrio, el
 * patio de la iglesia—: un punto que cae ahí no está «en la calle ni sobre casas genéricas», que es con lo que
 * cierra R9. La vida que manda es la de **la etapa**, no la del hito: una etapa que todavía no existe no
 * representa nada. `recintos`: lo que devuelve `recintosPorEtapa`.
 */
export function representantesDe({ punto, epoca, recintos, dentro }) {
  if (!punto.every(Number.isFinite)) return []
  return [...new Set(recintos
    .filter((r) => enPie(r, epoca) && r.anillos.some((anillo) => dentro(punto, anillo)))
    .map((r) => r.id))]
}

/**
 * Los pares marca-época de una marca de edificio que vive sin nada que la represente:
 * `[{ id, epoca, año, causa, hito }]`, en el orden de `marcas` y de la línea de tiempo.
 *
 * `marcas` son las filas de MARCAS; `hitos`, las de HITOS (de ahí salen `nace`, `muere` y el punto de la marca que
 * no trae el suyo); `recintos`, las etapas de `recintosPorEtapa`; `dentro`, el test de punto en polígono. Un par con hito **en pie** nunca sale: lo representa su propio hito, y si el punto no cae sobre su
 * planta eso es otro defecto y otra medición, no este.
 */
export function paresSinRepresentacion({ marcas, hitos, recintos, dentro }) {
  const porId = new Map(hitos.map((h) => [h.id, h]))
  const pares = []
  for (const f of marcas) {
    if (!esEdificio(f)) continue
    const hito = f.hito ? porId.get(f.hito) : null
    const nace = f.nace ?? hito?.nace ?? PRIMERA_EPOCA
    const punto = [f.x ?? hito?.x, f.y ?? hito?.y]
    for (const epoca of epocasVivas(f, nace)) {
      if (hito && enPie(hito, epoca)) continue
      if (representantesDe({ punto, epoca, recintos, dentro }).length) continue
      const causa = !hito ? CAUSAS.SIN_HITO : epoca < (hito.nace ?? 0) ? CAUSAS.NACE_ANTES : CAUSAS.MUERE_ANTES
      pares.push({ id: f.id, epoca, año: AÑOS_DE_EPOCA[epoca], causa, hito: f.hito ?? null })
    }
  }
  return pares
}
