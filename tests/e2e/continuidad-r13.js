// La continuidad de las casas entre épocas con la R13 (specs/13: «ningún hito sobre una manzana»): una casa en pie
// en la época anterior solo puede faltar en esta si un hito retiró su manzana entera. Se mide con lo que el sitio
// sirve: el campo de distancia a las manzanas de cada época (plano/suelo-manzanas*.png, positivo adentro) y los
// recintos de los hitos (src/hitos/plantas.js). Lógica pura, sin efectos.
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'

const ADENTRO = 128 // el byte de 0 m es 127,5 (tools/suelo-manzanas-lib.mjs, codificar): de 128 para arriba es manzana

/** El texel del campo ({ caja, ancho, alto, canales, datos }) bajo un punto en px del plano, o −1 fuera de la caja. */
export function texelDe({ caja: [x0, y0, x1, y1], ancho, alto }, [x, y]) {
  const i = Math.floor(((x - x0) / (x1 - x0)) * ancho)
  const j = Math.floor(((y - y0) / (y1 - y0)) * alto)
  return i < 0 || j < 0 || i >= ancho || j >= alto ? -1 : j * ancho + i
}

/** El centro de un texel, en px del plano. */
function centroDe({ caja: [x0, y0, x1, y1], ancho, alto }, k) {
  return [x0 + (((k % ancho) + 0.5) / ancho) * (x1 - x0), y0 + ((Math.floor(k / ancho) + 0.5) / alto) * (y1 - y0)]
}

/** ¿Hay manzana en el texel k, en el canal de esa época? */
export const hayManzana = (campo, canal, k) => k >= 0 && campo.datos[k * campo.canales + canal] >= ADENTRO

/** Los texeles de la manzana (los conexos que son manzana) que contiene el texel k; ninguno si ahí no hay manzana. */
export function manzanaDe(campo, canal, k) {
  if (!hayManzana(campo, canal, k)) return []
  const { ancho, alto } = campo
  const vistos = new Set([k])
  const manzana = [k]
  for (let c = 0; c < manzana.length; c++) {
    const [i, j] = [manzana[c] % ancho, Math.floor(manzana[c] / ancho)]
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [ni, nj] = [i + di, j + dj]
      const n = nj * ancho + ni
      if (ni < 0 || nj < 0 || ni >= ancho || nj >= alto || vistos.has(n) || !hayManzana(campo, canal, n)) continue
      vistos.add(n)
      manzana.push(n)
    }
  }
  return manzana
}

const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || h.muere > e)

/** Los recintos (px del plano) de los hitos en pie en la época e: sus plantas y lo que reservan (`suprime`). */
export const recintosDe = (hitos, e) => hitos.filter((h) => enPie(h, e)).flatMap((h) => [...(h.planta ?? []), ...(h.suprime ?? [])])

/**
 * El centro de área de una huella. No el promedio de sus vértices: una casa recortada contra el borde en diagonal
 * de su manzana trae decenas de vértices en ese borde (la escalera del recorte) y el promedio cae sobre él.
 */
export function centroDeHuella(huella) {
  let [a, x, y] = [0, 0, 0]
  huella.forEach(([xa, ya], k) => {
    const [xb, yb] = huella[(k + 1) % huella.length]
    const cruz = xa * yb - xb * ya
    a += cruz
    x += (xa + xb) * cruz
    y += (ya + yb) * cruz
  })
  if (!a) throw new Error('continuidad: una huella sin área')
  return [x / (3 * a), y / (3 * a)]
}

/**
 * El texel de la manzana en que está una casa, en el campo de una época ({ campo, canal }): el que queda bajo su
 * centro. Si ese no es manzana, el más adentro de los que pisan sus vértices: una casa más angosta que un texel,
 * pegada al borde de su manzana, está adentro aunque el centro del texel bajo su centro caiga afuera. Si la huella
 * no pisa ninguna manzana, el texel del centro (−1 fuera del campo).
 */
export function texelDeCasa({ campo, canal }, huella) {
  const centro = texelDe(campo, centroDeHuella(huella))
  if (hayManzana(campo, canal, centro)) return centro
  const adentro = (k) => campo.datos[k * campo.canales + canal]
  const pisados = huella.map((p) => texelDe(campo, p)).filter((k) => hayManzana(campo, canal, k))
  return pisados.reduce((a, b) => (adentro(b) > adentro(a) ? b : a), pisados[0]) ?? centro
}

const cajaDe = (poligono) => poligono.reduce(([a, b, c, d], [x, y]) => [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)], [Infinity, Infinity, -Infinity, -Infinity])

/**
 * La fracción de la huella que tiene que caer sobre la calzada para que una calle de 1936 explique la muerte: el
 * mismo `ROCE` (un décimo) con que `tools/geo/calles_manzanas.py::casas_sobre_franjas` la mata. No es un tope
 * propio de esta guardia: es el umbral del generador, y por eso la casa que el generador mató siempre lo pasa.
 */
export const ROCE = 0.1

/**
 * Paso del muestreo de la huella, en px del plano (de 0,5 m). La fracción de área se mide muestreando, no
 * recortando polígonos: el núcleo de calzada mide 4 m de ancho, así que con 0,25 m de paso lo cruzan dieciséis
 * muestras. **El límite declarado de este método**: la fracción trae el error del muestreo (del orden de un
 * punto porcentual en una casa de 100 m²), así que una huella que tenga justo el 10 % sobre la calzada puede caer
 * de cualquier lado del umbral. Medido en el km² de la muestra de `datos-2026-12-01-1bc80d4`, las dos muertes de
 * 1936 que dependen de esta regla dan 17,9 % y 23,2 %: a 7,9 y 13,2 puntos del umbral, muy lejos de ese error.
 */
const PASO_PX = 0.5

/** Motivo de una muerte que no se puede decidir porque el release no trae los núcleos de calzada de 1936. */
export const SIN_CALZADA_DE_1936 = 'sin los núcleos de calzada de 1936 no se puede decidir'

/** ¿El punto cae en una pieza del núcleo? Dentro de su anillo y fuera de sus huecos. */
const enLaPieza = (p, { poligono, huecos = [] }) => puntoEnPoligono(p, poligono) && !huecos.some((h) => puntoEnPoligono(p, h))

/**
 * La fracción de la huella (0 a 1) que cae sobre el núcleo de calzada. `calzada`: las piezas de
 * `datos/calles-1936.json` ([{ poligono, huecos }], en px del plano). Una huella sin ninguna muestra adentro
 * (más chica que el paso) da 0: no se excusa sola.
 */
export function fraccionSobreLaCalzada(calzada, huella) {
  const [x0, y0, x1, y1] = cajaDe(huella)
  let [dentro, sobre] = [0, 0]
  for (let y = y0 + PASO_PX / 2; y < y1; y += PASO_PX) {
    for (let x = x0 + PASO_PX / 2; x < x1; x += PASO_PX) {
      if (!puntoEnPoligono([x, y], huella)) continue
      dentro++
      if (calzada.some((pieza) => enLaPieza([x, y], pieza))) sobre++
    }
  }
  return dentro ? sobre / dentro : 0
}

/**
 * Las piezas del núcleo de calzada que sirve el sitio, o **null** si este release todavía no las trae. Es el
 * filtro de esta guardia, y el filtro es la parte frágil: cuando deja pasar lo que no debe, el test pasa. Por eso
 * distingue tres cosas y no dos:
 *
 * - **no está** (404, o el `index.html` con que Vite responde 200 a lo que no existe): `null`, y las muertes que
 *   solo este mecanismo podría explicar se reportan con `SIN_CALZADA_DE_1936`, sin darlas por buenas;
 * - **está y es legible**: sus piezas, aunque sean cero (un release con la calzada vacía no excusa nada);
 * - **está y está roto** (no es JSON, o no trae la lista de piezas, o una pieza no es un anillo): **revienta**. Un
 *   archivo roto no es un archivo ausente, y tratarlo como ausente sería apagar la guardia en silencio.
 *
 * Lo que **no** comprueba: que las piezas sean las de los tramos de este release (eso lo dice `tramos_sha256`,
 * que esta guardia no puede cotejar porque `fuentes/` no viaja al sitio) ni que los anillos no se corten solos.
 */
export function calzadaServida({ ok, tipo, texto }) {
  if (!ok || !tipo.includes('json')) return null
  const datos = JSON.parse(texto)
  if (!Array.isArray(datos?.piezas)) throw new Error('datos/calles-1936.json: no trae la lista «piezas»')
  for (const [k, pieza] of datos.piezas.entries()) {
    const anillos = [pieza?.poligono, ...(pieza?.huecos ?? [])]
    if (!anillos.every((a) => Array.isArray(a) && a.length >= 3 && a.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)))) {
      throw new Error(`datos/calles-1936.json: la pieza ${k} no es un anillo de pares de números`)
    }
  }
  return datos.piezas
}

/**
 * Las casas que murieron sin que la R13 lo explique: [{ casa, motivo }]. `muertas` son las que estaban en pie en la
 * época anterior y no en esta ([{ casa, huella }], la huella en px del plano); `antes` y `ahora`, el campo y el canal
 * de cada época ({ campo, canal }); `recintos`, los de los hitos en pie en esta; `calzada`, las piezas del núcleo
 * de calzada de 1936 (`[]` antes de esa época, donde el mecanismo no existe; `null` si el release no las trae).
 *
 * Tres cosas explican una muerte, que son los tres mecanismos que tiene el generador:
 *
 * 1. **El recinto de un hito cubre la casa.** Es la regla del dueño: «si es un edificio pequeño puedes agregarlo
 *    dentro de la manzana pero si es grande hay que quitar la manzana». Un hito chico se instala adentro y las casas
 *    le hacen sitio, así que la manzana sigue en pie. Los informes de retiro lo cuentan en `casasRetiradasPorHito`.
 * 2. **El suelo bajo la casa dejó de ser manzana**, aunque el resto siga: ahí se retiró una franja. El propio campo
 *    lo corrobora, y eso lo distingue de un hueco: un hueco deja el suelo como manzana y la casa desaparecida.
 * 3. **El núcleo de calzada de una calle de 1936 le pasa encima** (mecanismo del #423, `casasRetiradasPorCalle`),
 *    con el `ROCE` del generador. Se mide contra el mismo dato y con el mismo umbral que
 *    `tools/geo/calles_manzanas.py`, así que la casa que el generador mató por una calle siempre lo pasa.
 *
 * **Lo que esta tercera regla no distingue** (declarado, no insinuado): el generador solo abre la franja cuando la
 * calle parte la manzana heredada en dos partes de 100 m² y 25 m de ancho, y acá eso no se comprueba. Así que
 * excusa algo más que el generador —una casa con un décimo sobre un núcleo que no partió nada—, pero nunca menos.
 *
 * Lo que queda como falta: la casa desapareció, su suelo sigue siendo manzana, ningún hito la cubre y no hay
 * calzada de 1936 encima. Esa es la forma de un hueco, que es lo que esta guardia existe para atrapar.
 */
export function muertesSinR13({ muertas, antes, ahora, recintos, calzada = [] }) {
  const zonas = recintos.map((poligono) => ({ poligono, caja: cajaDe(poligono) }))
  const enUnRecinto = (p) => zonas.some(({ poligono, caja: [x0, y0, x1, y1] }) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1 && puntoEnPoligono(p, poligono))
  const pisaUnHito = (k) => enUnRecinto(centroDe(antes.campo, k))
  // la manzana se retira entera: no queda en pie ninguno de sus texeles (los campos pueden tener cajas distintas)
  const sigueEnPie = (k) => hayManzana(ahora.campo, ahora.canal, texelDe(ahora.campo, centroDe(antes.campo, k)))
  const motivos = new Map() // por texel de la manzana de antes: por qué la R13 no explica sus muertes (null: sí)
  const sin = []
  for (const { casa, huella } of muertas) {
    const k = texelDeCasa(antes, huella)
    if (!motivos.has(k)) {
      const manzana = manzanaDe(antes.campo, antes.canal, k)
      const motivo = !manzana.length ? 'no estaba en una manzana'
        : manzana.some(sigueEnPie) ? 'su manzana sigue en pie'
          : manzana.some(pisaUnHito) ? null : 'ningún hito pisa su manzana'
      for (const t of manzana) motivos.set(t, motivo)
      motivos.set(k, motivo)
    }
    const motivo = motivos.get(k)
    if (motivo === 'no estaba en una manzana') { sin.push({ casa, motivo }); continue }
    // 1: el solar de un hito se la llevó. Vale el centro o cualquier vértice: medido en los datos del release
    // 324c5f9, en 1936 hay 11 muertes de 23 que el recinto solo alcanza por un vértice (y 3 de 7 en 1911).
    const centro = centroDeHuella(huella)
    if (enUnRecinto(centro) || huella.some(enUnRecinto)) continue
    if (motivo !== 'su manzana sigue en pie') { if (motivo) sin.push({ casa, motivo }); continue }
    // de aquí abajo, la manzana sobrevive. 2: el texel de la casa dejó de ser manzana (se retiró su franja); se mira
    // su texel y no su centro crudo, porque el centro de una casa angosta contra un chaflán cae fuera de la manzana.
    if (!sigueEnPie(k)) continue
    // 3: el núcleo de calzada de una calle de 1936 le pasa encima. Sin los núcleos no se da por buena ni por mala:
    // se reporta que no se pudo decidir, que es lo único honesto y lo que no apaga la guardia en silencio.
    if (calzada === null) { sin.push({ casa, motivo: SIN_CALZADA_DE_1936 }); continue }
    if (calzada.length && fraccionSobreLaCalzada(calzada, huella) >= ROCE) continue
    sin.push({ casa, motivo })
  }
  return sin
}
