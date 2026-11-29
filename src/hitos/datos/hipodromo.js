/**
 * El hipódromo de El Paraíso (issue #266): el Hipódromo del Paraíso de 1908, Hipódromo Nacional en los planos de
 * 1936 y 1946. No es un edificio: es **solo la pista**, un anillo a ras del suelo con la forma de estadio (dos rectas y
 * dos semicírculos) que dibuja cada plano, levantado como prismas de 15 cm en color tierra. Dos trazados, porque
 * los planos dibujan dos pistas distintas: la de Razetti (1911), de unos 415 × 220 m, y la del DCN (1936 y 1946), de
 * unos 690 × 185 m, más larga y corrida al oeste (docs/paraiso-georreferencia.json). Las tribunas, las caballerizas,
 * los edificios rojos de 1911 y el rectángulo del norte de 1936 no se dibujan: ninguna fuente da su volumen.
 * Lo que no tiene fuente queda en `verificar` (docs/issue-266-el-paraiso.md).
 *
 * El marco: el origen es el centro de la pista de 1936; el eje corre a lo largo de ella hacia el este-noreste.
 * La pista de 1911 se escribe en ese mismo marco, con su propio centro y su propio ángulo.
 */
import { METRO } from './marco.js'

const grados = (g) => (g * Math.PI) / 180
/** Centro y eje de la pista del plano DCN de 1936: seis puntos leídos a ojo (dos por recta y los dos extremos) ajustados a un estadio. */
export const MARCO_1936 = Object.freeze({ x: 5534, y: 9985, eje: Object.freeze([Math.cos(grados(-21.5)), Math.sin(grados(-21.5))]) })
/** Las dos pistas: largo y ancho totales del óvalo exterior (m), ancho nominal de la pista y centro/ángulo en píxeles. */
export const PISTAS = Object.freeze({
  // Razetti 1911: «Hipódromo del Paraíso»; rectángulo mínimo de la línea interior 409 × 214 m, ángulo −25,4°
  1911: Object.freeze({ centroPx: Object.freeze([5731, 9904]), angulo: -25.4, largo: 415, ancho: 220, pista: 12, tramos: 32, nace: 4, muere: 5 }),
  // DCN 1936 y 1946: «Hipódromo Nacional»; rectas a ±91 m del eje y extremos a ±345 m (docs/paraiso-georreferencia.json)
  1936: Object.freeze({ centroPx: Object.freeze([MARCO_1936.x, MARCO_1936.y]), angulo: -21.5, largo: 690, ancho: 185, pista: 12, tramos: 40, nace: 5, muere: 0 }),
})
export const ALTO_PISTA_M = 0.15 // una losa a ras: lo justo para que el suelo no la tape; cada vértice sigue el terreno (sobreTerreno)
const TIERRA = 0xb39a72 // TONO.TIERRA de src/hitos/piezas.js (este módulo lo carga también el hilo principal)

/** Un punto del contorno de un estadio, en metros respecto de su centro y de su eje: t recorre [0, 1). */
function puntoDeEstadio({ largo, ancho }, radio, t) {
  const recta = largo - ancho // largo de cada recta; los extremos son semicírculos de radio ancho / 2
  const perimetro = 2 * recta + 2 * Math.PI * (ancho / 2)
  let s = t * perimetro
  if (s < recta) return [-recta / 2 + s, -radio] // recta de arriba (b < 0), de oeste a este
  s -= recta
  if (s < Math.PI * (ancho / 2)) { const g = -Math.PI / 2 + s / (ancho / 2); return [recta / 2 + radio * Math.cos(g), radio * Math.sin(g)] }
  s -= Math.PI * (ancho / 2)
  if (s < recta) return [recta / 2 - s, radio] // recta de abajo, de este a oeste
  s -= recta
  const g = Math.PI / 2 + s / (ancho / 2)
  return [-recta / 2 + radio * Math.cos(g), radio * Math.sin(g)]
}

/** Del marco propio de una pista (metros, eje en su ángulo) a píxeles del mosaico. */
const aPixeles = ({ centroPx: [cx, cy], angulo }) => ([a, b]) => {
  const [ux, uy] = [Math.cos(grados(angulo)), Math.sin(grados(angulo))]
  return [cx + (a * ux - b * uy) / METRO, cy + (a * uy + b * ux) / METRO]
}
/** De píxeles del mosaico a metros del marco del hito (a sobre el eje, b a su derecha). */
const aMarco = ([px, py]) => {
  const [ux, uy] = MARCO_1936.eje
  const [dx, dy] = [(px - MARCO_1936.x) * METRO, (py - MARCO_1936.y) * METRO]
  return [dx * ux + dy * uy, -dx * uy + dy * ux]
}

/** El anillo de una pista como cuadriláteros convexos, en píxeles; y su contorno exterior, un polígono convexo. */
export function anilloDePista(pista) {
  const n = pista.tramos
  const exterior = Array.from({ length: n }, (_, i) => puntoDeEstadio(pista, pista.ancho / 2, i / n))
  const interior = Array.from({ length: n }, (_, i) => puntoDeEstadio(pista, pista.ancho / 2 - pista.pista, i / n))
  const px = aPixeles(pista)
  const cuadros = exterior.map((e, i) => [e, exterior[(i + 1) % n], interior[(i + 1) % n], interior[i]].map(px))
  return { cuadros, contorno: exterior.map(px) }
}

const anillos = Object.values(PISTAS).map((pista) => ({ pista, ...anilloDePista(pista) }))
const conVida = ({ pista }, poligono) => ({ nace: pista.nace, muere: pista.muere, poligono })

export const hipodromo = Object.freeze({
  // Nace en 1911: inaugurado en 1908 (FAC; cronología de la Fundación Polar). No muere dentro de las épocas del
  // mapa: el plano de 1946 sigue dibujando la pista y las caballerizas.
  id: 'hipodromo', nombre: 'Hipódromo de El Paraíso', ...MARCO_1936, nace: 4, muere: 0,
  // Sin planta: la pista se cruza a pie. Cada etapa reserva el óvalo entero de su pista (casas) y el anillo (árboles).
  planta: Object.freeze([]),
  suprimePorEpoca: Object.freeze(anillos.map((a) => conVida(a, a.contorno))),
  sinArbolesPorEpoca: Object.freeze(anillos.flatMap((a) => a.cuadros.map((c) => conVida(a, c)))),
  // Solo el suelo de la pista, una etapa por plano. Sin tribunas, caballerizas, cercas ni el campo interior.
  // `sobreTerreno`: el terreno bajo los óvalos va de 882 a 886,7 m según el DEM; una losa horizontal flotaba 3 m en el
  // lado bajo y se enterraba en el alto (revisión de #402). Cada vértice toma su propia cota.
  partes: anillos.map(({ pista, cuadros }) => ({ tipo: 'prismas', nace: pista.nace, muere: pista.muere, poligonos: cuadros.map((c) => c.map(aMarco)), alto: ALTO_PISTA_M, color: TIERRA, sobreTerreno: true })),
  fuente: 'Fundación Arquitectura y Ciudad, «1908• Inauguración del Hipódromo de El Paraíso» (31-1-2018): https://fundaayc.com/2018/01/31/1908-inauguracion-del-hipodromo-de-el-paraiso/ (inaugurado en 1908 por el Jockey Club; unas 10 ha compradas a los hermanos García Prim; gradería del hipódromo de Las Delicias, columnas del mercado de San Jacinto, rejas de la Escuela de Artes y Oficios); Fundación Empresas Polar, cronología de 1908: https://bibliofep.fundacionempresaspolar.org/_custom/static/cronologia_hv/zoom/s20/1908-1.html («Se inaugura oficialmente el Hipódromo Nacional en El Paraíso»; 10 ha a 22 mil bolívares); plano de Razetti de 1911 («Hipódromo del Paraíso», óvalo de doble línea); plano DCN de 1936 («Hipódromo Nacional», pista de línea continua y discontinua, campo interior, rectángulo al norte y edificios al sur); plano DCN de 1946 («Hipódromo Nacional», «Caballerizas»)',
  verificar: [
    'Dos pistas porque los planos dibujan dos: la de Razetti (1911), de unos 415 × 220 m, y la del DCN (1936), de unos 690 × 185 m, 100 m más al oeste. No se halló fuente escrita de la ampliación o el traslado de la pista entre 1911 y 1936; el plano de Razetti es esquemático lejos del centro (su calce da 6,7 m RMS, pero aquí no hay anclas).',
    'Forma de estadio (dos rectas y dos semicírculos) ajustada al rectángulo mínimo de cada óvalo: ±10 m en los extremos y ±2° en el eje; la de 1911 sale del ajuste de su línea interior, la de 1936 de seis puntos leídos a ojo (los dos extremos y dos por recta), que caen a menos de 6 m del estadio salvo el extremo oeste (leído 40 m fuera del eje). No es un calco de la curva de cada plano.',
    'El ancho de la pista (12 m) es nominal: los planos dibujan la doble línea a escala de símbolo (3 a 7 m). La altura de 15 cm es solo para que el suelo no la tape; la pista sigue el terreno vértice a vértice (el DEM da de 882 a 886,7 m bajo los óvalos), así que no es plana como lo sería una pista real nivelada.',
    'No se dibujan las tribunas (gradería de Las Delicias y columnas de San Jacinto, según FAC, sin medidas ni vista con licencia), las caballerizas de 1946, los edificios rojos del sur de 1911 ni el rectángulo sin rótulo del norte de 1936: ninguna fuente da su volumen. La foto del artículo de FAC está cuestionada en sus comentarios como del hipódromo de Maracay.',
    'Fecha de cierre sin fuente leída: los planos del catálogo lo traen hasta 1946 y el mapa no lo apaga.',
    'La reserva es el óvalo de cada pista: dentro del campo no quedan casas genéricas; los árboles solo se quitan de la pista.',
  ],
})
