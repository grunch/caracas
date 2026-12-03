/**
 * El Mercado de San Pablo (issue #364): el mercado del solar de la actual plaza Miranda, entre el Puente San
 * Pablo y el Puente Miranda, junto a la quebrada Caroata y al oeste del Teatro Municipal. Solo existe en la
 * época de 1889: lo dibuja el plano de Mestre (n.º 26 «Mercado San Pablo») como un bloque rosado de 70 × 41 m,
 * y para 1911 ya no está (Razetti dibuja en el solar el «Edificio San Pablo», n.º 44, dentro de una plaza).
 * La planta es ese bloque, leído sobre el plano de 1889 calzado al mosaico base
 * (docs/mercado-san-pablo-georreferencia.json). El volumen es una envolvente a ojo de la única imagen hallada,
 * la de El Cojo Ilustrado del 1-8-1893 (reproducida por la FAC): un cuerpo bajo y ancho con una crujía central
 * más alta, corrida a lo largo, con una hilera de vanos (una linterna de ventilación). Ninguna medida en alzado
 * está publicada: todo lo estimado queda en `verificar`.
 *
 * El marco: el origen es el centro del bloque; el eje corre a lo largo, hacia el norte del damero (9,5° al este
 * del norte del mosaico); a = metros sobre el eje, b = metros a su derecha (el este). Sin constructor propio:
 * tres partes `cuerpo` de src/hitos/partes.js, como el mercado de San Jacinto.
 */
import { EJE_DAMERO, rectanguloPx } from './marco.js'

const ZINC = 0x9aa3a6 // TONO.ZINC (src/hitos/piezas.js): los datos no cargan las piezas

const METRO_POR_PX = 0.5
const EJE = Object.freeze([EJE_DAMERO[1], -EJE_DAMERO[0]]) // el norte del damero, 9,5° al este del norte del mosaico
/** El centro del bloque 26, leído en el plano de Mestre calzado (0,5 m por píxel del mosaico). */
export const CENTRO_LEIDO_PX = Object.freeze([8055.8, 7696])
/**
 * El bloque se corre 8 m hacia el norte (por el eje) para que quede entero dentro de la manzana del modelo
 * (V1772-36534-0-0, del plano de 1772): donde el plano de Mestre lo pone, el extremo sur pisaba 257 m² de la
 * calle del modelo. El calce de 1889 cierra con RMS de 7,6 m: el corrimiento es de ese orden, y queda declarado
 * en la ficha y en `verificar`.
 *
 * Qué haría falta para quitarlo, medido el 1-12-2026 sobre el release `datos-2026-12-01-1bc80d4` (#438): el
 * mecanismo 1 de #404 (`tools/geo/solar_hitos.py`) **no alcanza**. Con `CORRIMIENTO_M` en 0 el mecanismo le
 * suma a `V1772-36534-0-0` los 327,99 m² del recinto que quedan fuera de toda manzana, y nada toca el núcleo
 * de calzada (0 m², igual que con el corrimiento). Pero pasan dos cosas: el bloque sobresaldría hasta 6,74 m
 * del borde que la manzana tiene hoy (256,8 m² de los 2.869,8 de su planta, que son los 257 m² que ya citaba
 * el dossier), y R13 lo baja de «grande» (ocupación 0,5234) a «chico» (0,4636), con lo que la manzana deja de
 * retirarse en 1889 y vuelve a llenarse de casas genéricas justo donde el plano de Mestre dibuja el bloque 26
 * solo, en un solar vacío (R7: «0 casas en lugares libres»). Lo que lo quita es un calce de 1889 mejor en
 * este sector (el de hoy cierra con RMS 7,64 m y p90 12,93 m) o retirar la manzana por lo que dibuja el plano
 * y no por el umbral del 50 % de R13.
 */
export const CORRIMIENTO_M = 8
export const MARCO = Object.freeze({
  x: CENTRO_LEIDO_PX[0] + (CORRIMIENTO_M * EJE[0]) / METRO_POR_PX,
  y: CENTRO_LEIDO_PX[1] + (CORRIMIENTO_M * EJE[1]) / METRO_POR_PX,
  eje: EJE,
})
/** El bloque que dibuja el plano de 1889 (el relleno mide 69,9 × 41,1 m; el trazo, 1 a 2 px). */
export const BLOQUE = Object.freeze({ largo: 70, ancho: 41 })
export const ALTO_LATERAL = 5.5 // estimado: el alero bajo de la foto de 1893; sin medida
export const ALTO_CENTRAL = 8 // estimado: la crujía central sube una banda de vanos sobre los faldones laterales

/** Tres crujías a lo largo del bloque: la central más alta, con la hilera de vanos de la foto. */
export const CRUJIAS = Object.freeze([
  { nombre: 'oeste', ancho: 14, alto: ALTO_LATERAL },
  { nombre: 'central', ancho: 13, alto: ALTO_CENTRAL },
  { nombre: 'este', ancho: 14, alto: ALTO_LATERAL },
].map(Object.freeze))

let borde = -BLOQUE.ancho / 2
const franjas = CRUJIAS.map(({ nombre, ancho, alto }) => {
  const b = borde + ancho / 2
  borde += ancho
  return { nombre, b, ancho, alto }
})

const planta = franjas.map(({ b, ancho }) => rectanguloPx(MARCO, BLOQUE.largo, ancho, 0, b))
// lo que el hito reserva: el bloque mismo, sin holgura; la plazoleta de alrededor y los puentes son ajenos
const bloque = [rectanguloPx(MARCO, BLOQUE.largo, BLOQUE.ancho)]

const FAC = 'Fundación Arquitectura y Ciudad, «¿Sabía usted… que en 1945 se reinaugura la Plaza Miranda…?» (19-2-2023): https://fundaayc.com/2023/02/19/sabia-usted-96/'

export const mercadoSanPablo = Object.freeze({
  // Solo 1889: el plano de Mestre lo dibuja y lo nombra; en el de Razetti de 1911 el solar es una plaza con el
  // «Edificio San Pablo» (44), que este mapa no modela. Construcción y demolición sin fecha hallada.
  id: 'mercado-san-pablo', nombre: 'Mercado de San Pablo', ...MARCO, nace: 3, muere: 4,
  // El mercado muere en 1911 y su reserva se queda solo 1889: las casas y los árboles que lo sobreviven faltan
  // mientras él está en pie y vuelven después (el hueco de src/vida.js, #466).
  planta, suprime: bloque, sinArboles: bloque, solarCompleto: true,
  partes: franjas.map(({ b, ancho, alto, nombre }) => ({
    tipo: 'cuerpo', a: 0, b, largo: BLOQUE.largo, ancho, alto, altoTecho: ancho * 0.13, teja: ZINC,
    ...(nombre === 'central' ? { ventanas: { n: 16, y: ALTO_LATERAL + 0.6, ancho: 1.6, alto: 1.3, arco: false } } : {}),
  })),
  fuente: `plano de Mestre de 1889 (n.º 26 «Mercado San Pablo»: el bloque entre el Puente San Pablo y el Puente Miranda, junto a la quebrada Caroata); leyenda del plano de Razetti de 1897, leída en fuentes/mapas/1897-guiaccs-razetti-ciudad-y-parroquias (n.º 33 «” de San Pablo — S. 6», debajo del 32 «Mercado Principal»: sigue siendo mercado); leyenda del plano de Razetti de 1906, leída en fuentes/mapas/1906-guiaccs-razetti-plano-de-caracas (n.º 33 «Colegio Municipal “San Pablo” — S 6, Puente San Pablo á Puente Miranda»: ya es colegio); ${FAC} (la imagen del mercado «aparecida en nº39 de El Cojo Ilustrado del 1 de agosto de 1893», con el apodo de «Molino Rojo»); plano de Razetti de 1911 (n.º 44 «Edificio San Pablo», dentro de una plaza: el mercado ya no está)`,
  verificar: [
    'Fechas sin hallar: ni la construcción ni la demolición (o reconversión) están fechadas. Solo las encadenan los planos, leídos aquí: mercado en 1889 (Mestre, n.º 26) y en 1897 (Razetti, n.º 33), colegio en 1906 (Razetti, el mismo n.º 33). Va solo en la época de 1889; en la de 1911 el solar queda como en main (el Edificio San Pablo de Razetti no se modela).',
    'Los planos de 1897 y 1906 del catálogo son reproducciones fotográficas de guiaccs.com a 1:10.000 que no dibujan el interior de las manzanas (así lo declara su ficha): de ellos se leyó la leyenda (el nombre y la esquina), nunca la huella. La planta sale solo del plano de Mestre de 1889 calzado.',
    'Alturas sin fuente: ninguna está medida ni publicada. Los 5,5 m de los cuerpos laterales y los 8 m del central son una lectura a ojo de la imagen de El Cojo Ilustrado de 1893 (pequeña y sin escala), que muestra un volumen bajo con una crujía central más alta con vanos corridos.',
    'El reparto en tres crujías (14 + 13 + 14 m) es del modelador: el plano solo da el bloque de 70 × 41 m, y la foto, la silueta. La hilera de 16 vanos de la linterna es ilustrativa, no contada.',
    'La cubierta va en gris de metal: la foto muestra faldones lisos, sin el grano de la teja (lectura a ojo de una imagen pequeña); el material no está documentado.',
    'La foto muestra además un basamento con escalinatas en la esquina y un kiosco vecino, que no se modelan: sin planta ni medidas.',
    'El bloque del plano se toma como el edificio (relleno rosado de edificación pública, como el 25 del Teatro Municipal); su centro queda a 147 m del teatro. El trazo del plano mide 1 a 2 px (0,5 a 1 m) y el calce de 1889 cierra con RMS de 7,6 m: el lugar tiene ese orden de error.',
    'El bloque está corrido 8 m hacia el norte de donde lo pone el plano de Mestre: donde el plano lo dibuja, su extremo sur pisaba 257 m² de la calle del modelo (la manzana V1772-36534-0-0, del plano de 1772, discrepa del de 1889). El corrimiento es del orden del error del calce (RMS 7,6 m). Medido el 1-12-2026 con los datos publicados: el mecanismo que reparte el solar de un hito (#404) no alcanza para quitarlo. Sin corrimiento nada toca el núcleo de calzada, pero el bloque sobresaldría hasta 6,74 m del borde que la manzana tiene hoy y R13 lo bajaría de «grande» a «chico», con lo que la manzana volvería a llenarse de casas genéricas donde el plano de Mestre dibuja el bloque solo, en un solar vacío.',
    'La manzana del modelo bajo el bloque (V1772-36534-0-0) cubre también parte de la plazoleta. Al abrir el PR #411, R13 lo medía «a caballo» —56 % del recinto dentro de la manzana con su retiro de fachada, 100 % dentro de la cruda, la manzana al 38 % bajo el recinto— y la conservaba, y el hito escondía al cargar las casas genéricas y los árboles de debajo. Con los datos de hoy (release datos-2026-12-01-1bc80d4) esa fila ya no es esa: la manzana mide 5.483,6 m², el recinto le ocupa el 52,34 % y R13 la retira entera en 1889, así que no hay casas que esconder. La manzana cambió con los mecanismos 1 a 3 del generador y las regeneraciones posteriores, no el mercado (#438).',
  ],
})
