// Los ejes de las calles del plano de 1936, como los publica tools/calles-nucleos.mjs para que la guardia de
// continuidad de R13 (tests/e2e/continuidad-r13.js) mida las muertes por calle contra el mismo dato que el
// generador y no contra las calles de OpenStreetMap de hoy (issue #442). Lógica pura, sin efectos: no lee ni
// escribe nada y no toca lo que recibe.
//
// **Por qué los ejes y no los polígonos del núcleo.** El núcleo de calzada es, por definición,
// `tools/solar-hitos.mjs::nucleosDeCalzada`: cada polilínea con `en1936` engordada por la mitad de
// NUCLEO_DE_CALZADA_M y todas unidas. O sea que «el punto está en el núcleo» es exactamente «el punto está a esa
// media anchura o menos de algún eje», y publicar los ejes dice lo mismo con tres ventajas medidas (1-12-2026):
//
//  - **pesa un tercio**: 9.133 puntos en 0,15 MB (0,049 MB con gzip) contra 23.986 vértices en 0,44 MB (0,159 MB);
//  - **no necesita Python**: el paso deja de llamar a Shapely y es JavaScript puro;
//  - **es el único que corre rápido**: la unión deja piezas enormes —la red conectada de la ciudad es una sola
//    pieza de miles de vértices y caja de ciudad entera—, así que un punto-en-polígono por muestra costaba 7,6 s
//    por casa (medido sobre la casa 105 de la muestra) y descartar piezas por su caja solo lo bajaba 3 veces. La
//    distancia a los segmentos cercanos cuesta 18,9 ms en esa misma casa, 400 veces menos.
//
// Y de paso sale gratis lo que los polígonos necesitaban declarar aparte: lo que un circuito de calles encierra no
// es calzada, y con la distancia a los ejes ese terreno queda fuera por construcción, sin huecos que respetar.

/** Decimales de píxel con que se publican los vértices. Un píxel del plano es 0,5 m: dos decimales son 5 mm. */
export const DECIMALES = 2

/** Los tramos del plano de 1936 que forman la calzada: los que el plano dibuja y tienen al menos dos puntos. */
export const tramosDe1936 = (tramos) => tramos.filter((t) => t.en1936 && (t.linea?.length ?? 0) > 1)

const redondear = (v) => Number(v.toFixed(DECIMALES))

/** Los ejes listos para publicar: la polilínea de cada tramo, con los vértices redondeados. */
export const ejesPublicables = (tramos) => tramos.map(({ linea }) => linea.map(([x, y]) => [redondear(x), redondear(y)]))

/** Cuántos puntos tienen los ejes en total. */
export const puntosDe = (ejes) => ejes.reduce((n, e) => n + e.length, 0)

/**
 * La ruta de la fuente tal como se publica: relativa a la raíz del repositorio. El archivo se publica, así que no
 * lleva la ruta absoluta de la máquina que lo generó (que trae el nombre de quien la usa); y relativa sirve igual
 * para rastrear de dónde salió. `raiz` sin barra final.
 */
export const fuenteRelativa = (ruta, raiz) => {
  const limpia = ruta.replace(/\\/g, '/')
  const base = `${raiz.replace(/\\/g, '/').replace(/\/+$/, '')}/`
  return limpia.startsWith(base) ? limpia.slice(base.length) : limpia.replace(/^.*\/(?=fuentes\/)/, '')
}

/**
 * El archivo que publica el paso (`public/datos/calles-1936.json`), con su procedencia: de qué tramos salió y con
 * qué ancho, para que un release viejo se reconozca en vez de pasar por bueno.
 */
export const datosDeNucleos = ({ ejes, nucleoM, metro, fuente, tramosSha256 }) => ({
  año: 1936,
  nucleo_m: nucleoM,
  m_por_px: metro,
  tramos: ejes.length,
  puntos: puntosDe(ejes),
  fuente,
  tramos_sha256: tramosSha256,
  nota: `Ejes de las calles que el plano de 1936 dibuja (las ${ejes.length} polilíneas con «en1936» de la fuente), `
    + `en píxeles del plano base y con ${DECIMALES} decimales. El núcleo de calzada es lo que queda a `
    + `${nucleoM / 2} m o menos de un eje: es lo mismo que tools/solar-hitos.mjs::nucleosDeCalzada le da a `
    + 'tools/geo/calles_manzanas.py para partir las manzanas heredadas (specs/13, R13, mecanismo 3 de #245), '
    + 'escrito como ejes y no como la unión engordada. La única diferencia es el remate de las puntas sueltas de '
    + 'la red: la unión las corta a ras (cap_style «flat») y la distancia les deja un semicírculo de '
    + `${nucleoM / 2} m.`,
  ejes,
})
