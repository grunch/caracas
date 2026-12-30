// La continuidad de las casas entre épocas con la R13 (specs/13: «ningún hito sobre una manzana»): una casa en pie
// en la época anterior solo puede faltar en esta si un hito retiró su manzana entera. Se mide con lo que el sitio
// sirve: el campo de distancia a las manzanas de cada época (plano/suelo-manzanas*.png, positivo adentro) y los
// recintos de los hitos (src/hitos/plantas.js). Lógica pura, sin efectos.
import { compartenArea, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { FRACCION_DENTRO } from '../../tools/cuadras-1936-lib.mjs'

const ADENTRO = 128 // el byte de 0 m es 127,5 (tools/suelo-manzanas-lib.mjs, codificar): de 128 para arriba es manzana

/**
 * El campo con el borde de las manzanas donde lo puso el generador, en el canal pedido. La máscara lo publica corrido
 * hacia adentro (`borde_adentro_m` del índice, por canal: `sinFranjaAlPie` de tools/suelo-manzanas-lib.mjs), y medida así
 * una casa angosta contra la calle no estaría en ninguna manzana. Se redondea hacia abajo: lo que ya estaba afuera quedó
 * a esa misma distancia del borde y no puede volver a entrar. El filo de 0,2 m que se pierde hace la guardia más
 * estricta, no menos. Un índice sin el dato es de un release anterior, con el borde en su sitio. No toca `campo`.
 */
export function campoSinCorrer(campo, meta, canal) {
  const corridos = meta.borde_adentro_m
  if (corridos === undefined) return campo
  if (!Array.isArray(corridos) || corridos.length !== meta.canales.length || !corridos.every((m) => Number.isFinite(m) && m >= 0)) {
    throw new Error(`${meta.imagen}: borde_adentro_m tiene que traer una medida en metros por canal y dice ${JSON.stringify(corridos)}`)
  }
  const pasos = Math.floor((corridos[canal] * 127.5) / meta.dist_max_m)
  if (!pasos) return campo
  // copia y bucle: Uint8Array.from con función arma antes una lista, y con la imagen moderna agota la memoria
  const datos = new Uint8Array(campo.datos)
  for (let k = canal; k < datos.length; k += campo.canales) datos[k] = Math.min(255, datos[k] + pasos)
  return { ...campo, datos }
}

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

/**
 * Los texeles de una manzana con sus patios: los que encierra, aunque no sean manzana. Es el contorno de afuera, el
 * área con que `tools/cuadras-1936-lib.mjs` mide la heredada (su `limite`, sin restar los `huecos`).
 */
export function conSusPatios({ ancho, alto }, manzana) {
  const ij = manzana.map((k) => [k % ancho, Math.floor(k / ancho)])
  const [i0, j0] = [Math.min(...ij.map((p) => p[0])) - 1, Math.min(...ij.map((p) => p[1])) - 1]
  const [w, h] = [Math.max(...ij.map((p) => p[0])) - i0 + 2, Math.max(...ij.map((p) => p[1])) - j0 + 2]
  const suya = new Set(manzana)
  const local = (i, j) => (j + j0) * ancho + (i + i0)
  const esSuya = (i, j) => i + i0 >= 0 && i + i0 < ancho && j + j0 >= 0 && j + j0 < alto && suya.has(local(i, j))
  // lo de afuera: lo que se alcanza desde el borde de la caja (crecida un texel) sin pasar por la manzana
  const afuera = new Uint8Array(w * h)
  const pila = [[0, 0]]
  afuera[0] = 1
  while (pila.length) {
    const [i, j] = pila.pop()
    for (const [ni, nj] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (ni < 0 || nj < 0 || ni >= w || nj >= h || afuera[nj * w + ni] || esSuya(ni, nj)) continue
      afuera[nj * w + ni] = 1
      pila.push([ni, nj])
    }
  }
  const llena = []
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) if (!afuera[j * w + i]) llena.push(local(i, j))
  return llena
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
 * recortando polígonos. **El límite declarado de este método**: la fracción trae el error del muestreo (del orden
 * de un punto porcentual en una casa de 100 m²), así que una huella que tenga justo el 10 % sobre la calzada puede
 * caer de cualquier lado del umbral. Medido en el km² de la muestra de `datos-2026-12-01-1bc80d4`, las dos muertes
 * de 1936 que dependen de esta regla dan 19,1 % y 23,2 %: a 9,1 y 13,2 puntos del umbral, lejos de ese error.
 */
const PASO_PX = 0.5

/**
 * Media anchura del núcleo de calzada, en px del plano: `NUCLEO_DE_CALZADA_M / 2` (2 m, de `tools/solar-hitos.mjs`)
 * sobre los 0,5 m que mide un píxel del plano base. Un punto está en el núcleo si queda a esto o menos de un eje,
 * que es lo que `nucleosDeCalzada` dibuja engordando cada polilínea por la mitad del ancho.
 */
export const MEDIO_NUCLEO_PX = 4

/** Motivo de una muerte que no se puede decidir porque el release no trae los ejes de las calles de 1936. */
export const SIN_CALZADA_DE_1936 = 'sin los núcleos de calzada de 1936 no se puede decidir'

/** Distancia del punto (x, y) al segmento a–b, en las unidades en que vengan los tres. */
function alSegmento(x, y, [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay]
  const largo2 = dx * dx + dy * dy
  const t = largo2 > 0 ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / largo2)) : 0
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}

/**
 * Los segmentos de los ejes que pueden tocar la caja [x0, y0, x1, y1]: los que tienen su propia caja, crecida por
 * `MEDIO_NUCLEO_PX`, dentro de ella. `ejes` son polilíneas en px del plano, como las sirve `datos/calles-1936.json`.
 *
 * Esto no es una optimización cosmética: son 2.447 ejes con 9.133 puntos. Medido sobre las dos casas de 1936 de
 * la muestra que dependen de esta regla, con el descarte cuestan 18,9 ms y 8,2 ms, y sin él 6,0 s cada una.
 */
export function segmentosCerca(ejes, [x0, y0, x1, y1]) {
  const cerca = []
  for (const eje of ejes) {
    for (let k = 0; k + 1 < eje.length; k++) {
      const [a, b] = [eje[k], eje[k + 1]]
      const [ax, bx] = a[0] <= b[0] ? [a[0], b[0]] : [b[0], a[0]]
      const [ay, by] = a[1] <= b[1] ? [a[1], b[1]] : [b[1], a[1]]
      if (ax - MEDIO_NUCLEO_PX <= x1 && bx + MEDIO_NUCLEO_PX >= x0
        && ay - MEDIO_NUCLEO_PX <= y1 && by + MEDIO_NUCLEO_PX >= y0) cerca.push([a, b])
    }
  }
  return cerca
}

/**
 * La fracción de la huella (0 a 1) que cae sobre el núcleo de calzada: las muestras de adentro de la huella que
 * quedan a `MEDIO_NUCLEO_PX` o menos de un eje, sobre las muestras de adentro. `ejes`: las polilíneas de
 * `datos/calles-1936.json`. Una huella sin ninguna muestra adentro (más chica que el paso) da 0: no se excusa sola.
 */
export function fraccionSobreLaCalzada(ejes, huella) {
  const caja = cajaDe(huella)
  const [x0, y0, x1, y1] = caja
  const cerca = segmentosCerca(ejes, caja)
  if (!cerca.length) return 0
  let [dentro, sobre] = [0, 0]
  for (let y = y0 + PASO_PX / 2; y < y1; y += PASO_PX) {
    for (let x = x0 + PASO_PX / 2; x < x1; x += PASO_PX) {
      if (!puntoEnPoligono([x, y], huella)) continue
      dentro++
      if (cerca.some(([a, b]) => alSegmento(x, y, a, b) <= MEDIO_NUCLEO_PX)) sobre++
    }
  }
  return dentro ? sobre / dentro : 0
}

/**
 * La fracción de la huella (0 a 1) que **perdió el suelo de su propia manzana**: las muestras de adentro de la
 * huella que caían en `suyos` —los texeles de la manzana de la casa en la época vieja— y en `ahora` ya no son
 * manzana, sobre todas las muestras de adentro (el mismo denominador que usa el generador, el área de la huella).
 *
 * Dos precisiones, y las dos salieron de tests que se rompieron al escribir esto:
 *
 *  - **perdió**, no «está fuera»: una casa angosta que ya asomaba del borde de su manzana no perdió nada, y medir
 *    solo el estado de llegada la daría por explicada sola;
 *  - **de su propia manzana**: las aperturas que abre `partir_por_calles` son de una manzana concreta y
 *    `casas_sobre_franjas` mide contra las de esa manzana. El suelo que perdió una manzana vecina no explica nada
 *    acá; si esa vecina desapareció sin hito, eso es otra falta y la guardia la reporta por su cuenta.
 *
 * Es el criterio del generador leído del campo que el sitio publica, y cubre más que medir solo el núcleo de
 * calzada. `tools/geo/calles_manzanas.py::partir_por_calles` mete en `aperturas` dos cosas: lo que el núcleo pisa
 * **y los restos que la partición descarta por angostos** (los que no llegan a 100 m² o a 25 m de ancho), y
 * `casas_sobre_franjas` mata la casa con un décimo o más de la huella sobre esas aperturas completas. O sea que
 * una casa puede morir bien por un resto descartado sin tener casi nada sobre el núcleo: lo encontró Codex en el
 * [PR #481](https://github.com/grunch/caracas/pull/481) y lo reprodujo con una tira de 20 m entre dos calles.
 * Las dos clases de apertura dejan de ser manzana, así que el campo las ve a las dos.
 *
 * Lo que el campo **no** ve es una franja más angosta que su texel (2 m), y para eso queda la regla del núcleo.
 */
export function fraccionQuePerdioManzana(antes, ahora, huella, suyos) {
  const [x0, y0, x1, y1] = cajaDe(huella)
  let [dentro, perdido] = [0, 0]
  for (let y = y0 + PASO_PX / 2; y < y1; y += PASO_PX) {
    for (let x = x0 + PASO_PX / 2; x < x1; x += PASO_PX) {
      if (!puntoEnPoligono([x, y], huella)) continue
      dentro++
      if (suyos.has(texelDe(antes.campo, [x, y]))
        && !hayManzana(ahora.campo, ahora.canal, texelDe(ahora.campo, [x, y]))) perdido++
    }
  }
  return dentro ? perdido / dentro : 0
}

/**
 * La fracción de la huella (0 a 1) sobre la **unión** de las dos aperturas: las muestras de adentro que perdieron el
 * suelo de su propia manzana (como `fraccionQuePerdioManzana`) **o** quedan a `MEDIO_NUCLEO_PX` o menos de un eje de
 * `ejes` (como `fraccionSobreLaCalzada`), cada muestra contada una vez. Es lo que mide el generador:
 * `tools/geo/calles_manzanas.py::casas_sobre_franjas` corta la huella con `unary_union` de las aperturas de la
 * manzana, núcleo y restos descartados juntos, así que una casa con el 6 % sobre el núcleo y el 5 % sobre un resto
 * muere aunque ninguna de las dos fracciones llegue sola al décimo. En 1936, con los datos completos, la casa de
 * (8965, 5122) da 9,95 % y 9,44 % por separado y 10,40 % sobre la unión (el generador midió 10,40 % con shapely).
 * Lo que no distingue (declarado): una muestra que el campo da por perdida pero que el generador no abrió (el borde de
 * un texel de 2 m) cuenta igual; excusa algo más que el generador, nunca menos.
 */
export function fraccionAbierta(antes, ahora, huella, suyos, ejes) {
  const caja = cajaDe(huella)
  const [x0, y0, x1, y1] = caja
  const cerca = segmentosCerca(ejes, caja)
  let [dentro, abierto] = [0, 0]
  for (let y = y0 + PASO_PX / 2; y < y1; y += PASO_PX) {
    for (let x = x0 + PASO_PX / 2; x < x1; x += PASO_PX) {
      if (!puntoEnPoligono([x, y], huella)) continue
      dentro++
      const perdio = suyos.has(texelDe(antes.campo, [x, y])) && !hayManzana(ahora.campo, ahora.canal, texelDe(ahora.campo, [x, y]))
      if (perdio || cerca.some(([a, b]) => alSegmento(x, y, a, b) <= MEDIO_NUCLEO_PX)) abierto++
    }
  }
  return dentro ? abierto / dentro : 0
}

/**
 * Los ejes de las calles de 1936 que sirve el sitio, o **null** si este release todavía no los trae. Es el filtro
 * de esta guardia, y el filtro es la parte frágil: cuando deja pasar lo que no debe, el test pasa. Por eso
 * distingue tres cosas y no dos:
 *
 * - **no está** (404, o el `index.html` con que Vite responde 200 a lo que no existe): `null`, y las muertes que
 *   solo este mecanismo podría explicar se reportan con `SIN_CALZADA_DE_1936`, sin darlas por buenas;
 * - **está y es legible**: sus ejes, aunque sean cero (un release con la calzada vacía no excusa nada);
 * - **está y está roto** (no es JSON, no trae la lista de ejes, un eje no es una polilínea de pares de números, o
 *   su núcleo no mide lo que esta guardia supone): **revienta**. Un archivo roto no es un archivo ausente, y
 *   tratarlo como ausente sería apagar la guardia en silencio.
 *
 * Que el ancho se compruebe y no se lea importa: si el generador cambiara `NUCLEO_DE_CALZADA_M` o la escala del
 * plano, `MEDIO_NUCLEO_PX` quedaría viejo y la guardia mediría otra franja sin avisar.
 *
 * Lo que **no** comprueba: que los ejes sean los de los tramos de este release (eso lo dice `tramos_sha256`, que
 * esta guardia no puede cotejar porque `fuentes/` no viaja al sitio).
 */
export function calzadaServida({ ok, tipo, texto }) {
  if (!ok || !tipo.includes('json')) return null
  const datos = JSON.parse(texto)
  if (!Array.isArray(datos?.ejes)) throw new Error('datos/calles-1936.json: no trae la lista «ejes»')
  const medio = (datos.nucleo_m / 2) / datos.m_por_px
  if (!(medio === MEDIO_NUCLEO_PX)) {
    throw new Error(`datos/calles-1936.json: su núcleo mide ${datos.nucleo_m} m a ${datos.m_por_px} m/px, o sea ${medio} px de media anchura, y esta guardia mide ${MEDIO_NUCLEO_PX}`)
  }
  for (const [k, eje] of datos.ejes.entries()) {
    if (!Array.isArray(eje) || eje.length < 2 || !eje.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))) {
      throw new Error(`datos/calles-1936.json: el eje ${k} no es una polilínea de pares de números`)
    }
  }
  return datos.ejes
}

/**
 * La holgura con que la fila vieja cede ante un frente de 1936, en px del plano: `HOLGURA_M` de
 * `tools/manzanas-1843-lib.mjs` (0,8 m, el alero más largo de `src/alas.js`) sobre los 0,5 m que mide un píxel.
 */
export const HOLGURA_PX = 0.8 / 0.5

/**
 * La huella corrida `HOLGURA_PX` desde su fachada hacia la calle. `eu` es la dirección de la fachada del marco de la
 * casa (campos 3 y 4 de su fila en `marcos`); la calle queda hacia −ev, con ev = [−eu₁, eu₀]. Es la misma cuenta que
 * `filaQueCede` en `tools/manzanas-1843-lib.mjs`.
 */
export const corridaHaciaLaCalle = (huella, [eux, euy]) => huella.map(([x, y]) => [x + euy * HOLGURA_PX, y - eux * HOLGURA_PX])

/**
 * ¿Cede la casa ante una casa que nace en la época? Sí si su huella, o la misma corrida la holgura hacia la calle
 * (`corrida`, si la casa tiene marco), comparte área con una de `nuevas` (huellas en px del plano). Es la condición con
 * que el generador decide qué casas de la fila vieja ceden ante un frente de 1936 (`filaQueCede`, #574).
 */
export const cedeAnteUnaNueva = (muerta, nuevas) => cedeAnte(muerta, conCajas(nuevas))

const conCajas = (huellas) => huellas.map((h) => ({ h, caja: cajaDe(h) }))

/** `cedeAnteUnaNueva` con las cajas de las casas nuevas ya calculadas: en 1936 son miles y se miden una vez. */
function cedeAnte({ huella, corrida }, cajas) {
  const pisa = (p) => {
    const [x0, y0, x1, y1] = cajaDe(p)
    return cajas.some(({ h, caja: [a, b, c, d] }) => a < x1 && x0 < c && b < y1 && y0 < d && compartenArea(p, h))
  }
  return pisa(huella) || (!!corrida && pisa(corrida))
}

/**
 * Las casas que murieron sin que la R13 lo explique: [{ casa, motivo }]. `muertas` son las que estaban en pie en la
 * época anterior y no en esta ([{ casa, huella, corrida }], en px del plano; `corrida`, la huella corrida la holgura
 * hacia la calle, `corridaHaciaLaCalle`, si la casa tiene marco); `antes` y `ahora`, el campo y el canal de cada época
 * ({ campo, canal }); `recintos`, los de los hitos en pie en esta; `calzada`, los ejes de las calles de 1936 (`[]`
 * antes de esa época, donde el mecanismo no existe; `null` si el release no los trae); `nuevas`, las huellas de las
 * casas que nacen en esta época (`[]` fuera de 1936, donde no hay frentes del plano ante los que ceder).
 *
 * Cinco cosas explican una muerte, que son los mecanismos que tiene el generador:
 *
 * 1. **El recinto de un hito cubre la casa o se mete en ella.** Es la regla del dueño: «si es un edificio pequeño
 *    puedes agregarlo dentro de la manzana pero si es grande hay que quitar la manzana». Un hito chico se instala
 *    adentro y las casas le hacen sitio, así que la manzana sigue en pie. Los informes de retiro lo cuentan en
 *    `casasRetiradasPorHito` y `casasRecortadasPorHito`: la heredada que **comparte área** con el recinto de un hito en
 *    pie termina en la época anterior y renace sin lo que el recinto le pisa, o no renace si no le queda un resto útil
 *    (#491, `tools/heredadas-hitos-lib.mjs::heredadasEnHitos`, con el mismo `compartenArea`). Basta con eso aunque el
 *    recinto no le cubra el centro ni ningún vértice: la esquina del Gran Hotel (#728) entra así 37,7 m² en una casa
 *    de 618,5 m² de 1843, en 1889. **Lo que no distingue** (declarado): el generador deja tal cual la casa que comparte
 *    menos de 0,01 m² (`ROCE_M2` de `tools/geo/heredadas_hitos.py`), y acá se excusa su muerte igual; y no comprueba
 *    que la casa renazca recortada. Excusa algo más que el generador, nunca menos.
 * 2. **El suelo bajo la casa dejó de ser manzana**, aunque el resto siga: ahí se retiró una franja. El propio campo
 *    lo corrobora, y eso lo distingue de un hueco: un hueco deja el suelo como manzana y la casa desaparecida.
 * 3. **Un décimo o más de la huella perdió su suelo de manzana** (`fraccionQuePerdioManzana`). Es el `ROCE` del
 *    generador leído del campo, y ve las dos clases de apertura que `partir_por_calles` abre: lo que el núcleo de
 *    calzada pisa y los restos que descarta por angostos.
 * 4. **El núcleo de calzada de una calle de 1936 le pasa encima** (mecanismo del #423, `casasRetiradasPorCalle`),
 *    con el mismo `ROCE`: un décimo o más de la huella a `MEDIO_NUCLEO_PX` o menos de un eje del plano. Hace falta
 *    además de la regla 3 porque el campo no ve una franja más angosta que su texel (2 m). El décimo se cuenta sobre
 *    la unión del núcleo con el suelo perdido de la regla 3 (`fraccionAbierta`), como el generador, que corta la
 *    huella con todas las aperturas juntas: dos fracciones que solas no llegan pueden sumarlo.
 * 5. **Cedió ante una casa nueva del frente de 1936** (#574, decisión del dueño: «recortar, no retirar»): la casa
 *    heredada cuya fachada mira a un frente del plano de 1936 se recorta hasta la franja (en el pak muere y renace con
 *    la huella recortada) o, si no le quedan 4 m de fondo, se retira. Se excusa si su huella, o la misma corrida la
 *    holgura del alero hacia la calle, comparte área con una casa que nace en esta época (`nuevas`, que solo se pasan
 *    en 1936, la única época con frentes): es `filaQueCede`, la condición con que el generador decide que cede. No es
 *    un hueco: sobre su suelo, o pegada a su fachada, hay una casa nueva.
 *
 * **Lo que la regla 4 no distingue** (declarado, no insinuado): el generador solo abre la franja cuando la calle
 * parte la manzana heredada en dos partes de 100 m² y 25 m de ancho, y acá eso no se comprueba. Así que excusa
 * algo más que el generador —una casa con un décimo sobre un núcleo que no partió nada—, pero nunca menos.
 *
 * **Lo que la regla 5 no distingue** (declarado): el generador además exige que la casa mire a un frente a menos de
 * 12 m sin cruzar una calle (`tools/geo/frentes_1936.py::casas_por_frente`), y acá no se comprueba. Así que en 1936
 * excusa la muerte de cualquier heredada que una casa nueva pisa o tiene a la holgura de su fachada, pero nunca menos.
 *
 * 6. **Una cuadra del plano de la época sustituyó su manzana** (#639, `tools/geo/referencias/1936-cuadras.json`): el
 *    generador quita la heredada que tiene la mitad o más (`FRACCION_DENTRO`) de su área en la zona de la cuadra y pone
 *    en su lugar las unidades del plano, con casas nuevas (`tools/cuadras-1936-lib.mjs::sustituidasPorCuadras`). El
 *    suelo puede seguir siendo manzana —la de las unidades—, pero ya no es la de esas casas. `cuadras` son las zonas de
 *    las cuadras de la época, y la fracción se mide con los texeles de la manzana vieja en el campo.
 *
 * **Lo que la regla 6 no distingue** (declarado): la fracción sale de los centros de los texeles del campo (2 m) y no
 * del área del límite de la manzana, así que una heredada con casi justo la mitad en la zona puede caer del otro lado
 * del umbral que el generador; y dos manzanas que el campo no separa se miden juntas.
 *
 * 7. **Un claro vial del plano de la época pisa la casa** (#269, #270, #275, `tools/geo/referencias/claros-viales.json`):
 *    el generador abre la manzana heredada por esa calle y sus casas mueren. Los `claros` son los polígonos de la época.
 *    Hace falta además de las reglas 2 y 3 para la manzana que desaparece entera. Solo excusa la casa que el claro pisa:
 *    si se lleva a una vecina que no toca, es una falta.
 *
 * Lo que queda como falta: la casa desapareció, su suelo sigue siendo manzana —todo él—, ningún hito la cubre y
 * no hay calzada de 1936 ni casa nueva encima. Esa es la forma de un hueco, que es lo que esta guardia existe para atrapar.
 */
export function muertesSinR13({ muertas, antes, ahora, recintos, calzada = [], nuevas = [], cuadras = [], claros = [] }) {
  const zonas = recintos.map((poligono) => ({ poligono, caja: cajaDe(poligono) }))
  const enUnRecinto = (p) => zonas.some(({ poligono, caja: [x0, y0, x1, y1] }) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1 && puntoEnPoligono(p, poligono))
  // 1b: la casa que comparte área con un recinto, aunque no le cubra el centro ni un vértice (#491)
  const recortadaPorUnHito = (huella) => {
    const [x0, y0, x1, y1] = cajaDe(huella)
    return zonas.some(({ poligono, caja: [a, b, c, d] }) => a < x1 && x0 < c && b < y1 && y0 < d && compartenArea(huella, poligono))
  }
  const enUnClaro = (huella) => claros.some((poligono) => compartenArea(huella, poligono))
  const pisaUnHito = (k) => enUnRecinto(centroDe(antes.campo, k))
  // la manzana se retira entera: no queda en pie ninguno de sus texeles (los campos pueden tener cajas distintas)
  const sigueEnPie = (k) => hayManzana(ahora.campo, ahora.canal, texelDe(ahora.campo, centroDe(antes.campo, k)))
  // 6: la mitad o más de la manzana vieja en la zona de una cuadra de la época
  const zonasDeCuadra = cuadras.map((poligono) => ({ poligono, caja: cajaDe(poligono) }))
  const enLaZona = ({ poligono, caja: [x0, y0, x1, y1] }, p) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1 && puntoEnPoligono(p, poligono)
  const sustituida = (manzana) => {
    if (!zonasDeCuadra.length) return false
    const llena = conSusPatios(antes.campo, manzana) // el generador mide el contorno de afuera, sin restar los huecos
    return zonasDeCuadra.some((z) => llena.filter((k) => enLaZona(z, centroDe(antes.campo, k))).length >= FRACCION_DENTRO * llena.length)
  }
  const motivos = new Map() // por texel de la manzana de antes: por qué la R13 no explica sus muertes (null: sí)
  const suyos = new Map()   // por texel: los texeles de su manzana en la época vieja
  const sin = []
  const cajasNuevas = conCajas(nuevas)
  for (const muerta of muertas) {
    const { casa, huella } = muerta
    const k = texelDeCasa(antes, huella)
    if (!motivos.has(k)) {
      const manzana = manzanaDe(antes.campo, antes.canal, k)
      const motivo = !manzana.length ? 'no estaba en una manzana'
        : sustituida(manzana) ? null
        : manzana.some(sigueEnPie) ? 'su manzana sigue en pie'
          : manzana.some(pisaUnHito) ? null : 'ningún hito pisa su manzana'
      const texeles = new Set(manzana)
      for (const t of manzana) { motivos.set(t, motivo); suyos.set(t, texeles) }
      motivos.set(k, motivo)
      if (!suyos.has(k)) suyos.set(k, texeles)
    }
    const motivo = motivos.get(k)
    // 5 (abajo) vale también para la casa que no estaba en una manzana: cedió igual, sin manzana que perder
    const cedio = () => cajasNuevas.length > 0 && cedeAnte(muerta, cajasNuevas)
    if (motivo === 'no estaba en una manzana') { if (!cedio()) sin.push({ casa, motivo }); continue }
    // 1: el solar de un hito se la llevó. Vale el centro o cualquier vértice: medido en los datos del release
    // 324c5f9, en 1936 hay 11 muertes de 23 que el recinto solo alcanza por un vértice (y 3 de 7 en 1911).
    const centro = centroDeHuella(huella)
    if (enUnRecinto(centro) || huella.some(enUnRecinto) || recortadaPorUnHito(huella)) continue
    // 7: un claro vial del plano de la época pisa la casa
    if (enUnClaro(huella)) continue
    if (motivo !== 'su manzana sigue en pie') { if (motivo) sin.push({ casa, motivo }); continue }
    // de aquí abajo, la manzana sobrevive. 2: el texel de la casa dejó de ser manzana (se retiró su franja); se mira
    // su texel y no su centro crudo, porque el centro de una casa angosta contra un chaflán cae fuera de la manzana.
    if (!sigueEnPie(k)) continue
    // 3: un décimo o más de la huella perdió su suelo de manzana. Es el `ROCE` del generador leído del campo, y
    // ve tanto el núcleo de calzada como los restos que la partición descarta por angostos, que también son
    // aperturas. Va antes que la regla del núcleo porque no necesita ningún dato nuevo.
    if (fraccionQuePerdioManzana(antes, ahora, huella, suyos.get(k)) >= ROCE) continue
    // 5: cedió ante una casa nueva del frente de 1936 (recortada o retirada). Va antes de la regla del núcleo porque
    // no depende de la calzada: un release sin ella no deja sin decidir lo que esta regla sí decide.
    if (cedio()) continue
    // 4: el núcleo de calzada de una calle de 1936 le pasa encima, para la franja más angosta que un texel del
    // campo. Sin los núcleos no se da por buena ni por mala: se reporta que no se pudo decidir, que es lo único
    // honesto y lo que no apaga la guardia en silencio.
    if (calzada === null) { sin.push({ casa, motivo: SIN_CALZADA_DE_1936 }); continue }
    // Se mide sobre la unión con el suelo perdido, como `casas_sobre_franjas`: núcleo y resto suman (`fraccionAbierta`).
    if (calzada.length && fraccionAbierta(antes, ahora, huella, suyos.get(k), calzada) >= ROCE) continue
    sin.push({ casa, motivo })
  }
  return sin
}
