// Los núcleos de calzada de las calles del plano de 1936, como los publica tools/calles-nucleos.mjs para que la
// guardia de continuidad de R13 (tests/e2e/continuidad-r13.js) mida las muertes por calle contra el mismo dato que
// el generador y no contra las calles de OpenStreetMap de hoy (issue #442). Lógica pura, sin efectos: no lee ni
// escribe nada y no toca lo que recibe.

/** Decimales de píxel con que se publican los vértices. Un píxel del plano es 0,5 m: dos decimales son 5 mm. */
export const DECIMALES = 2

/** Los tramos del plano de 1936 que forman la calzada: los que el plano dibuja y tienen al menos dos puntos. */
export const tramosDe1936 = (tramos) => tramos.filter((t) => t.en1936 && (t.linea?.length ?? 0) > 1)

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

const redondear = (v) => Number(v.toFixed(DECIMALES))
const anillo = (puntos) => puntos.map(([x, y]) => [redondear(x), redondear(y)])

/**
 * Las piezas listas para publicar: los mismos polígonos con sus huecos, con los vértices redondeados. Redondear
 * baja el archivo de 0,91 MB a 0,44 MB (0,16 MB con gzip) sin mover ningún vértice más de 5 mm.
 */
export const piezasPublicables = (nucleos) => nucleos.map(({ poligono, huecos = [] }) => ({
  poligono: anillo(poligono),
  huecos: huecos.map(anillo),
}))

/** Cuántos vértices tienen las piezas en total, contando los de los huecos. */
export const verticesDe = (piezas) => piezas.reduce((n, p) => n + p.poligono.length + p.huecos.reduce((m, h) => m + h.length, 0), 0)

/**
 * El archivo que publica el paso (`public/datos/calles-1936.json`), con su procedencia: de qué tramos salió y con
 * qué ancho, para que un release viejo se reconozca en vez de pasar por bueno.
 */
export const datosDeNucleos = ({ piezas, tramos, nucleoM, metro, fuente, tramosSha256 }) => ({
  año: 1936,
  nucleo_m: nucleoM,
  m_por_px: metro,
  piezas_total: piezas.length,
  vertices: verticesDe(piezas),
  tramos,
  fuente,
  tramos_sha256: tramosSha256,
  nota: `Núcleos de calzada de las calles que el plano de 1936 dibuja (${tramos} polilíneas con «en1936»), `
    + `engordadas por la mitad de ${nucleoM} m y unidas: lo mismo que tools/solar-hitos.mjs::nucleosDeCalzada le `
    + 'da a tools/geo/calles_manzanas.py para partir las manzanas heredadas (specs/13, R13, mecanismo 3 de #245). '
    + `Píxeles del plano base, con ${DECIMALES} decimales. Cada pieza va con sus huecos: el terreno que encierra un `
    + 'circuito de calles no es calzada.',
  piezas,
})
