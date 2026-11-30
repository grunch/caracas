/**
 * La Escuela de Música (#267, #440): el edificio que el plano DCN de 1936 rotula «ESCUELA DE MÚSICA»,
 * pegado al costado este de la cuadra de la Santa Capilla, sobre la antigua calle Oeste 1.
 *
 * Es la sede de la **Academia Nacional de Bellas Artes**, cuya segunda sección era la de música y
 * declamación, después Escuela Superior de Música José Ángel Lamas. El decreto del 4-8-1887 le asignó
 * «como sede propia la casa n° 1 de la calle Oeste 1» y en octubre de 1887 la Academia se instaló allí,
 * «adyacente a la Santa Capilla». No es un edificio hecho para la escuela: es un palacio colonial
 * reutilizado, al que Alejandro Chataing le rehízo la fachada y le agregó la Sala de Actos en 1903-1904.
 *
 * La planta es el recuadro rayado del plano de 1936, leído sobre el mosaico del repo
 * (docs/escuela-musica-georreferencia.json) y apoyado en la línea de fachada de su manzana. El volumen
 * son las dos plantas que dan tres fuentes independientes (la prensa de 1887, la ficha del IPC y el
 * estudio histórico de 1996). **Ninguna altura en metros está publicada**: los 4,5 m por nivel son
 * proporción, como en los demás hitos civiles del mapa. Va desde 1936, la época del plano que lo dibuja.
 */
import { rectanguloPx } from './marco.js'

const BORDE = 0.5 // m que se dejan entre el hito y la línea de fachada de la manzana
const GUIA = 'https://guiaccs.com/obras/escuela-superior-de-musica-jose-angel-lamas/'
const BLOG_IPC = 'https://portaldelahistoriadecaracas.blogspot.com/2010/06/academia-de-musica-jose-angel-lamas.html'
const ANBA = 'https://dialnet.unirioja.es/descarga/articulo/6972603.pdf'
const SALVADOR = 'https://ia600106.us.archive.org/14/items/la-ensenanza-artistica-en-venezuela-bajo/La_ensenanza_artistica_en_Venezuela_bajo.pdf'
const TFM = 'https://saber.ucv.ve/jspui/handle/10872/24360'
const FOTO = 'https://commons.wikimedia.org/wiki/File:Escuela_Jos%C3%A9_%C3%81ngel_Lamas.jpg'

/**
 * El recuadro rayado del plano de 1936 (lados leídos: 24,3, 30,6, 23,0 y 32,2 m): el rectángulo medio.
 * `niveles` y `altoPiso` son el alzado; el cuerpo de atrás («patio trasero») va de una sola planta.
 */
export const ESCUELA_MUSICA = Object.freeze({
  ancho: 23.5, fondo: 31.5, // a lo largo de la calle (de oeste a este) y hacia adentro de la manzana
  fondoDelantero: 23, // el cuerpo principal a la calle más el claustro: dos plantas
  niveles: 2, altoPiso: 4.5, // «dos plantas más sótano» (IPC); el alto por planta, proporción
  anchoCentral: 8, // la sección central de la fachada, la del frontón y los tres bustos
})
const E = ESCUELA_MUSICA
const ALTO = E.niveles * E.altoPiso
const fondoTrasero = E.fondo - E.fondoDelantero
// El lado norte de la manzana del mapa (U1772-0081), de oeste a este: de (8932,5 · 6462) a (9124,2 · 6494,8).
// +a corre al este por el frente de la calle y +b entra hacia el sur, adentro de la manzana.
const marco = { x: 9028.2, y: 6511.3, eje: [0.98568, 0.16865] }
const NORTE = [0, -1] // la fachada mira a la calle Oeste 1, al norte

const solar = [rectanguloPx(marco, E.ancho, E.fondo)]
const bDelantero = -(E.fondo - E.fondoDelantero) / 2
const bTrasero = E.fondoDelantero + fondoTrasero / 2 - E.fondo / 2
const bFachada = -E.fondo / 2

/** Una hilera de vanos sobre la fachada norte, en una de las dos secciones laterales. */
const lateral = (lado, piso) => ({
  tipo: 'ventanas', a: lado * (E.anchoCentral / 2 + 3.6), b: bFachada, mira: NORTE,
  largo: 6.2, n: 2, y: piso * E.altoPiso + 0.9, ancho: 1.5, alto: E.altoPiso * 0.6, arco: piso === 0,
})

export const escuelaMusica = Object.freeze({
  id: 'escuela-musica', nombre: 'Escuela de Música', ...marco, nace: 5, muere: 0,
  planta: solar, suprime: solar, sinArboles: solar, solarCompleto: true,
  partes: [
    // «dos plantas más sótano»: el cuerpo principal a la calle y, detrás, el claustro, bajo una azotea
    { tipo: 'cuerpo', a: 0, b: bDelantero, largo: E.ancho, ancho: E.fondoDelantero, alto: ALTO, techo: 'plano' },
    // «el patio trasero […] de una sola planta, cuadrado, con corredores y salones alrededor de un patio»
    { tipo: 'cuerpo', a: 0, b: bTrasero, largo: E.ancho, ancho: fondoTrasero, alto: E.altoPiso, techo: 'plano' },
    // la fachada de Chataing (1904), «organizada en tres secciones»: la central, «marcada por un frontón»
    { tipo: 'portico', a: 0, b: bFachada, mira: NORTE, ancho: E.anchoCentral, alto: ALTO, columnas: 4, fondo: 1.2 },
    // y las dos secciones laterales, con sus vanos: de medio punto abajo y adintelados arriba
    ...[-1, 1].flatMap((lado) => [0, 1].map((piso) => lateral(lado, piso))),
  ],
  fuente: `Recuadro rayado «Escuela de Música» del plano DCN de 1936 (lectura propia sobre el mosaico del repositorio, docs/escuela-musica-georreferencia.json); sede desde 1887: decreto del 4-8-1887 que asigna a la Academia Nacional de Bellas Artes «como sede propia la casa n° 1 de la calle Oeste 1» (Memoria del Ministerio de Instrucción Pública 1888, t. II, pp. 485-489, doc. 147) y La Opinión Nacional del 3-10-1887 («se establece en su sede propia del n° 1 de la calle Oeste 1: adyacente a la Santa Capilla»), los dos citados por José María Salvador González, «La enseñanza artística en Venezuela bajo la égida de Guzmán Blanco (1870-1887)» (${SALVADOR}); obras de 1903-1904 y presupuesto de Alejandro Chataing del 16-3-1904, en los oficios de la propia Academia transcritos por J. R. Maldonado, «Academia Nacional de Bellas Artes. 1887-1910. Documentos», Sociedad Venezolana de Musicología, 2018 (${ANBA}); «dos plantas más sótano», claustro de planta cuadrada con patio central y arcadas en los dos pisos, y patio trasero de una sola planta: Catálogo del Patrimonio Cultural Venezolano 2004-2007 del IPC (Municipio Libertador, p. 80), citado por el blog Portal de la historia de Caracas (${BLOG_IPC}); fachada «organizada en tres secciones», cuerpo central «marcado por un frontón» con «tres bustos» de las bellas artes, y monumento histórico nacional en 1976: Caracas del valle al mar. Guía de arquitectura y paisaje (${GUIA})`,
  verificar: [
    'Alturas sin fuente: ninguna está medida ni publicada. Las dos plantas del cuerpo a la calle son las del IPC (leído en el blog que lo transcribe, no en el catálogo) y las confirma la prensa de 1887, que pone los salones de música en la planta baja y los de arquitectura y dibujo «en la alta»; los 4,5 m por planta son proporción, los mismos del Palacio de la Gobernación.',
    'Planta de 23,5 × 31,5 m (740 m²): el rectángulo medio del recuadro rayado de 1936, cuyos lados leídos son 24,3, 30,6, 23,0 y 32,2 m. docs/issue-267-equipamientos.md y el límite R9 del #444 decían «unos 28 × 35 m»: esa lectura sobra un 15 % y se corrige acá, con las cuatro esquinas.',
    'El edificio se modela como dos cuerpos (23 m de fondo a dos plantas y 8,5 m a una), porque el IPC lo divide en tres partes —edificio principal, claustro y patio trasero— y solo la última es de una planta. El reparto 23 + 8,5 m es del modelador: el plano solo da el contorno.',
    'El claustro tiene «patio central y arcadas en ambos pisos», pero en 1936 ese patio ya estaba techado: la Sala de Actos de Chataing (1904) ocupa «el espacio que ocupaba el patio de la vieja casa colonial» (Sanoja y otros, Arqueología de Caracas, 1998, citado en el TFM de la UCV). Por eso no se abre ningún patio.',
    `La cubierta va plana (azotea): ninguna fuente escrita dice de qué es. La única vista con licencia es de 2025 (JoseGre12, CC BY-SA 4.0, ${FOTO}) y muestra cornisa con modillones y pretil, sin teja a la vista.`,
    `OJO con esa foto: la fachada de hoy NO está donde estaba en 1936. Al abrirse la avenida Urdaneta (Erasmo Calvani, 1951-1952) hubo «un retiro de la fachada de escuela de más de 3 metros», perdiendo dos salas en planta baja y dos salones arriba, y Calvani «levanta rigurosamente los detalles de la edificación a demoler» para restituirlos en el nuevo alineamiento (Dobrudcha González, Cinco siglos de una manzana y una parcela inconclusa, IPC, 1996, p. 207, citada en el TFM de la UCV, ${TFM}). El plano de 1936 muestra el estado anterior a ese corte: por eso la huella sale del plano y no de la parcela de hoy.`,
    'Los tres bustos de las bellas artes, las columnas pareadas y los vanos de medio punto que se ven en la foto de 2025 no se cuentan ni se esculpen: el pórtico va con cuatro pilares y su frontón, y los vanos laterales son ilustrativos. Que la fachada de hoy sea la de 1904 lo dice la restitución de Calvani, no una vista fechada de antes de 1951.',
    'Lugar: pegado a la línea de fachada norte de la manzana del mapa (U1772-0081), la misma del Palacio de la Gobernación, a 0,5 m de ella. El centro queda en el píxel (9028,2 · 6511,3), a 0,12 m del centro de las cuatro esquinas leídas.',
    'El pórtico de la sección central sobresale 1,2 m del muro, o sea 0,7 m de la línea de fachada de la manzana. Es menos que lo que el propio recuadro del plano sobresale de esa línea (0,7 m en sus dos esquinas del norte) y no llega ni de lejos al núcleo de calzada que mide R2, que corre por el medio de la calle.',
    'Va solo desde 1936, la época del plano que lo dibuja y lo rotula. El edificio ya estaba (la sede es de 1887 y la reforma de Chataing, de 1904), y el plano de Razetti de 1911 dibuja un recuadro rojo numerado en el mismo solar, pero su leyenda no se leyó acá: hasta leerla, no nace antes.',
    'El sótano que nombra el IPC no se modela: no se ve desde la calle y no hay cota.',
  ],
})
