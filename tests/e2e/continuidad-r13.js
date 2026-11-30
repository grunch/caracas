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
 * Media banda, en px del plano (de 0,5 m), dentro de la cual una casa muerta se da por quitada por una calle de 1936.
 * Es un tope **medido**, no derivado: de las 53 muertes de 1936 que ni un hito ni el campo explican, la más lejana
 * tiene su centro a 29,6 m de un eje (mediana 9,4 m; p90 21,2 m), coherente con los 25 m de ancho del núcleo de
 * calzada más el fondo de la casa.
 *
 * **Dos límites de esta regla, los dos declarados.** El mecanismo del #423 trabaja con el núcleo de calzada
 * (`tools/solar-hitos.mjs::nucleosDeCalzada` engorda por la mitad del ancho las 2.447 polilíneas con `en1936` de
 * `fuentes/derivados/1936/tramos.json` y las une), y aquí no se tiene ninguna de las dos cosas:
 *
 * 1. No hay anchos: se mide contra el eje con esta banda, no contra el núcleo.
 * 2. **Los ejes que sirve el sitio no son los de 1936**: `datos/calles.bin` lo genera `tools/geo/hoy.py` con las
 *    calles actuales de OpenStreetMap, sin filtrar por época. Así que una casa que desaparezca mal junto a una vía
 *    posterior puede quedar excusada, y una calle histórica que ya no exista en OSM no está representada. Lo
 *    encontró Codex en el #441. El remedio es publicar los núcleos que ya calcula el generador; hasta que entre,
 *    esta tercera regla vale menos que las otras dos, y las muertes de 1889, 1911 y 1946 no dependen de ella.
 */
const BANDA_DE_CALLE_PX = 60

/** ¿El punto cae en la banda de algún eje de calle? `ejes` con la forma de `decodificarCalles` (largo en metros). */
function sobreUnaCalle(ejes, [x, y]) {
  return ejes.some(({ x: ex, y: ey, dx, dy, largo }) => {
    const n = Math.hypot(dx, dy) || 1
    const [ux, uy] = [dx / n, dy / n]
    // x,y es el PUNTO MEDIO del tramo y `largo` su longitud total en m (2 × largo px de 0,5 m): la proyección va de
    // −largo a +largo px alrededor del medio, no desde un extremo. Tomarlo por extremo corría el segmento media
    // longitud y rechazaba casas que están sobre la calle (lo encontraron Codex y CodeRabbit en el #441).
    const s = Math.max(-largo, Math.min(largo, (x - ex) * ux + (y - ey) * uy))
    return Math.hypot(x - (ex + ux * s), y - (ey + uy * s)) <= BANDA_DE_CALLE_PX
  })
}

/**
 * Las casas que murieron sin que la R13 lo explique: [{ casa, motivo }]. `muertas` son las que estaban en pie en la
 * época anterior y no en esta ([{ casa, huella }], la huella en px del plano); `antes` y `ahora`, el campo y el canal
 * de cada época ({ campo, canal }); `recintos`, los de los hitos en pie en esta; `ejes`, los tramos de calle de 1936
 * (solo desde esa época: sin ellos, ese mecanismo no excusa nada).
 *
 * Tres cosas explican una muerte, que son los tres mecanismos que tiene el generador:
 *
 * 1. **El recinto de un hito cubre la casa.** Es la regla del dueño: «si es un edificio pequeño puedes agregarlo
 *    dentro de la manzana pero si es grande hay que quitar la manzana». Un hito chico se instala adentro y las casas
 *    le hacen sitio, así que la manzana sigue en pie. Los informes de retiro lo cuentan en `casasRetiradasPorHito`.
 * 2. **El suelo bajo la casa dejó de ser manzana**, aunque el resto siga: ahí se retiró una franja. El propio campo
 *    lo corrobora, y eso lo distingue de un hueco: un hueco deja el suelo como manzana y la casa desaparecida.
 * 3. **Una calle de 1936 le pasa encima** (`ejes`, mecanismo del #423, `casasRetiradasPorCalle`). Es la más floja de
 *    las tres, porque se mide contra el eje y no contra el núcleo de calzada: ver `BANDA_DE_CALLE_PX`.
 *
 * Lo que queda como falta: la casa desapareció, su suelo sigue siendo manzana, ningún hito la cubre y no hay calle
 * encima. Esa es la forma de un hueco, que es lo que esta guardia existe para atrapar.
 */
export function muertesSinR13({ muertas, antes, ahora, recintos, ejes = [] }) {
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
    if (sobreUnaCalle(ejes, centro)) continue // 3: una calle de 1936 le pasa encima
    sin.push({ casa, motivo })
  }
  return sin
}
