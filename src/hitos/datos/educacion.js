/**
 * Tres edificios de la educación que los planos calzados sí dibujan (#356, #360, #375): el Colegio San José de
 * Tarbes de El Paraíso (desde 1911), el Liceo Fermín Toro (en 1946) y el Palacio de Educación Nacional de la esquina
 * del Conde (en 1946). Cada planta es la de un plano, leída a ojo sobre el mosaico de 1936 o sobre el plano de 1946
 * ya calzado (docs/educacion-georreferencia.json); los pisos salen de las fuentes escritas y la altura de cada piso
 * es una estimación (docs/educacion-integracion.md). Son envolventes de techo plano: lo que no tiene fuente no se
 * dibuja y queda en `verificar`.
 *
 * Cada marco lleva su eje: `a` son metros a lo largo del eje y `b` metros a su derecha. Las piezas son rectángulos
 * del marco (los prismas solo aceptan polígonos convexos).
 */
import { METRO, rectanguloPx } from './marco.js'

const GUIACCS_TARBES = 'Guía de Arquitectura de Caracas, «Colegio San José de Tarbes, 1895-1961»: https://guiaccs.com/obras/colegio-san-jose-de-tarbes/'
const FAC_TARBES = 'Fundación Arquitectura y Ciudad, «1902 Colegio San José de Tarbes El Paraíso» (21-7-2025): https://fundaayc.com/2025/07/21/1902-colegio-san-jose-de-tarbes-el-paraiso/'
const GUIACCS_FT = 'Guía de Arquitectura de Caracas, «Liceo Fermín Toro, 1946»: https://guiaccs.com/obras/liceo-fermin-toro/'
const FAC_FT = 'Fundación Arquitectura y Ciudad, «1946 Inauguración del Liceo Fermín Toro» (27-5-2019): https://fundaayc.com/2019/05/27/1946-inauguracion-del-liceo-fermin-toro/'
const FAC_PEN = 'Fundación Arquitectura y Ciudad, «1938 Palacio de Educación Nacional» (7-10-2016): https://fundaayc.com/2016/10/07/1938-palacio-de-educacion-nacional/'

/** Un rectángulo del marco, de a0 a a1 y de b0 a b1 metros. */
const caja = (a0, a1, b0, b1) => Object.freeze({ a0, a1, b0, b1 })
const enMetros = ({ a0, a1, b0, b1 }) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]
const enPixeles = (marco, { a0, a1, b0, b1 }) => rectanguloPx(marco, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)

// --- Colegio San José de Tarbes (#356) ------------------------------------------------------------------------------

/** La esquina de referencia del marco y el eje del frente sobre la avenida, en píxeles del mosaico de 1936. */
export const MARCO_TARBES = Object.freeze({ x: 6215, y: 10372, eje: Object.freeze([0.919, 0.395]) })
/** Desde 1936, el cuerpo con patio que dibuja el plano DCN: el contorno y el patio. */
export const CUERPO_TARBES = caja(29, 92, 22.5, 59.5)
export const PATIO_TARBES = caja(53, 68, 33.5, 47)
/**
 * En 1911, la masa roja n.º 35 de Razetti tal como la deja el calce de 1911: un cuerpo de 60 × 27,5 m con un resalto
 * de 21 m de ancho a cada lado, en cruz. Va en su propio marco (el centro de la masa y su eje).
 */
export const MARCO_TARBES_1911 = Object.freeze({ x: 6436.6, y: 10398.3, eje: Object.freeze([0.958, 0.288]) })
export const BLOQUE_TARBES_1911 = Object.freeze({
  cuerpo: caja(-30, 30, -14.5, 13),
  norte: caja(-12, 9, -21.5, -14.5),
  sur: caja(-12, 9, 13, 22),
})
export const PLANTAS_TARBES = 2 // «El cuerpo de dos plantas» (guiaccs)
export const ALTO_PLANTA_TARBES_M = 4.5 // estimado: sin medida publicada
// las cuatro crujías alrededor del patio
const crujiasTarbes = [
  caja(CUERPO_TARBES.a0, CUERPO_TARBES.a1, CUERPO_TARBES.b0, PATIO_TARBES.b0),
  caja(CUERPO_TARBES.a0, CUERPO_TARBES.a1, PATIO_TARBES.b1, CUERPO_TARBES.b1),
  caja(CUERPO_TARBES.a0, PATIO_TARBES.a0, PATIO_TARBES.b0, PATIO_TARBES.b1),
  caja(PATIO_TARBES.a1, CUERPO_TARBES.a1, PATIO_TARBES.b0, PATIO_TARBES.b1),
]
/** De píxeles a metros del marco de un hito. */
const aMarco = ({ x, y, eje }) => ([px, py]) => {
  const n = Math.hypot(eje[0], eje[1])
  const [ux, uy] = [eje[0] / n, eje[1] / n]
  const [dx, dy] = [(px - x) * METRO, (py - y) * METRO]
  return [dx * ux + dy * uy, -dx * uy + dy * ux]
}
const piezas1911Px = Object.values(BLOQUE_TARBES_1911).map((c) => enPixeles(MARCO_TARBES_1911, c))
const piezas1936Px = crujiasTarbes.map((c) => enPixeles(MARCO_TARBES, c))
const recinto1911 = [enPixeles(MARCO_TARBES_1911, caja(-30.5, 30.5, -22, 22.5))]
const recinto1936 = [enPixeles(MARCO_TARBES, CUERPO_TARBES)]
const porEpoca = (poligonos, nace, muere) => poligonos.map((poligono) => ({ nace, muere, poligono }))
const altoTarbes = PLANTAS_TARBES * ALTO_PLANTA_TARBES_M

export const colegioTarbes = Object.freeze({
  // Nace en 1911: es el n.º 35 del plano de Razetti. El plano de Mestre de 1889 no llega hasta El Paraíso.
  id: 'colegio-tarbes', nombre: 'Colegio San José de Tarbes', ...MARCO_TARBES, nace: 4, muere: 0,
  planta: [], // cada plano trae la suya: van en plantaPorEpoca
  plantaPorEpoca: [
    { nace: 4, muere: 5, poligonos: piezas1911Px, suprime: recinto1911 },
    { nace: 5, muere: 0, poligonos: piezas1936Px, suprime: recinto1936 },
  ],
  suprimePorEpoca: [...porEpoca(recinto1911, 4, 5), ...porEpoca(recinto1936, 5, 0)],
  sinArbolesPorEpoca: [...porEpoca(recinto1911, 4, 5), ...porEpoca(recinto1936, 5, 0)],
  solarCompleto: true,
  partes: [
    { tipo: 'prismas', poligonos: piezas1911Px.map((pol) => pol.map(aMarco(MARCO_TARBES))), alto: altoTarbes, nace: 4, muere: 5 },
    { tipo: 'prismas', poligonos: crujiasTarbes.map(enMetros), alto: altoTarbes, nace: 5, muere: 0 },
  ],
  fuente: `plano de Razetti de 1911 (n.º 35 «Colegio San José de Tarbes.—Av. de El Paraíso», masa roja en cruz); plano DCN de 1936 (cuerpo con patio en la avenida de El Paraíso) y plano DCN de 1946 (el mismo cuerpo); ${GUIACCS_TARBES} (Juan Hurtado Manrique, 1895; «El cuerpo de dos plantas, organizadas alrededor de un patio interior»); ${FAC_TARBES} (Palacio de la Exposición «concluida en 1889», entregado a las Hermanas de San José de Tarbes en 1902)`,
  verificar: [
    'Alturas sin fuente: guiaccs dice «dos plantas» y no da medidas. Los 9 m son dos plantas de 4,5 m estimados; tolerancia ±3 m.',
    'Desde 1936, planta de unos 63 × 37 m con un patio de unos 15 × 13,5 m, leída a ojo en el plano de 1936 (0,5 m por píxel). No es mensura. Los corredores perimetrales, el balcón con frontis y las columnas pareadas que describe guiaccs no se dibujan.',
    'En 1911 va la masa roja n.º 35 de Razetti donde la deja el calce de 1911, en cruz y sin patio (el plano la pinta maciza): su centro cae unos 86 m al noreste del cuerpo de 1936, dentro del lote que ese mismo plano dibuja, y ahí el mapa ya levantaba casas genéricas sobre la masa roja. El salto entre 1911 y 1936 es del calce, no del edificio: las fuentes dicen que es el mismo de 1889 o 1895.',
    'La fecha de la obra no está clara: la Fundación Arquitectura y Ciudad dice que estaba «concluida en 1889» y guiaccs fecha el colegio en 1895. El plano de 1889 no cubre El Paraíso, así que el mapa lo muestra desde 1911.',
    'Las alas angostas y los cuerpos sueltos que el plano de 1936 dibuja al oeste y al sur no se modelan: no se sabe qué eran ni si eran del colegio. El recinto ocupa el 52 % de la manzana del plano (M5-6771-A0), así que R13 la retira entera en 1936 y 1946 y esas alas dejan de verse. La capilla de 1961 y las aulas de los cincuenta son posteriores.',
  ],
})

// --- Liceo Fermín Toro (#360) -----------------------------------------------------------------------------------------

/** La esquina noreste del cuerpo longitudinal y el eje de las alas (de oeste a este), en píxeles del mosaico. */
export const MARCO_FERMIN_TORO = Object.freeze({ x: 7994, y: 6772, eje: Object.freeze([0.978, 0.207]) })
/** Lo que dibuja el plano de 1946: el cuerpo longitudinal al este, tres alas al oeste y el cuerpo del auditorio al sur. */
export const PIEZAS_FERMIN_TORO = Object.freeze({
  cabeza: caja(-31, -3, -5, 4.5),
  longitudinal: caja(-44, -3, 4.5, 77.5),
  ala1: caja(-72, -44, 4.5, 18.5),
  ala2: caja(-72, -44, 25.5, 41.5),
  ala3: caja(-72, -44, 50.5, 69),
  sur: caja(-66, -3, 77.5, 97),
})
export const PISOS_AULAS = 3 // «tres pisos en los cuerpos de aulas» (guiaccs)
export const PISOS_COMPLEMENTARIOS = 2 // «y dos en las áreas complementarias» (guiaccs)
export const ALTO_PISO_FT_M = 4 // estimado: sin medida publicada
const { sur, ...aulas } = PIEZAS_FERMIN_TORO
const recintoFerminToro = [enPixeles(MARCO_FERMIN_TORO, caja(-73, -2, -6, 98))]

export const liceoFerminToro = Object.freeze({
  // Nace en 1946: el plano de 1946 (fotos aéreas de ese año) ya lo dibuja entero; se inauguró el 15-12-1946.
  id: 'liceo-fermin-toro', nombre: 'Liceo Fermín Toro', ...MARCO_FERMIN_TORO, nace: 6, muere: 0,
  planta: Object.values(PIEZAS_FERMIN_TORO).map((c) => enPixeles(MARCO_FERMIN_TORO, c)),
  suprime: recintoFerminToro, sinArboles: recintoFerminToro, solarCompleto: true,
  partes: [
    { tipo: 'prismas', poligonos: Object.values(aulas).map(enMetros), alto: PISOS_AULAS * ALTO_PISO_FT_M },
    { tipo: 'prismas', poligonos: [enMetros(sur)], alto: PISOS_COMPLEMENTARIOS * ALTO_PISO_FT_M },
  ],
  fuente: `plano DCN de 1946 (contorno rayado de un cuerpo longitudinal con tres alas al oeste y un cuerpo redondeado al sur, entre Marcos Parra y Solís); ${GUIACCS_FT} (Cipriano Domínguez; «un cuerpo longitudinal, del cual se desprenden tres cuerpos perpendiculares y paralelos, que forman patios»; auditorio al sur; tres pisos en las aulas y dos en las áreas complementarias); ${FAC_FT} (construido entre 1943 y 1946, inaugurado el 15 de diciembre de 1946)`,
  verificar: [
    'Alturas sin fuente: las dos páginas dan tres pisos en las aulas y dos en lo complementario, sin medidas. Los 12 m y 8 m son pisos de 4 m estimados; tolerancia ±3 m.',
    'Qué cuerpo tiene dos pisos no lo dice ninguna fuente: el mapa pone dos pisos al cuerpo del sur, el del auditorio, y tres a todo lo demás.',
    'Planta leída a ojo sobre el plano de 1946 calzado (el escaneo original, unos 0,64 m por píxel; calce de 2,07 m RMS). No es mensura. Los resaltos del frente este y el remate redondo del auditorio no se dibujan: van como rectángulos.',
    'El plano de 1946 sale de fotos aéreas de ese año y el liceo se inauguró el 15 de diciembre: no se sabe en qué mes se tomaron las fotos ni si la obra estaba terminada. El plano lo dibuja entero.',
  ],
})

// --- Palacio de Educación Nacional (#375) -----------------------------------------------------------------------------

/** El rectángulo rayado que el plano de 1936 rotula «MIN. DE EDUCACION», en el ángulo noreste de la esquina del Conde. */
export const CONTORNO_PALACIO_PX = Object.freeze([[8647, 6601], [8707, 6613], [8695, 6673], [8646, 6662]].map((v) => Object.freeze(v)))
const centro = CONTORNO_PALACIO_PX.reduce(([sx, sy], [x, y]) => [sx + x / 4, sy + y / 4], [0, 0])
export const MARCO_PALACIO = Object.freeze({ x: centro[0], y: centro[1], eje: Object.freeze([1, 0]) })
export const PISOS_PALACIO = 4 // «cuatro pisos» (Fundación Arquitectura y Ciudad)
export const ALTO_PISO_PALACIO_M = 4 // estimado: sin medida publicada
const aMetros = ([px, py]) => [(px - MARCO_PALACIO.x) * METRO, (py - MARCO_PALACIO.y) * METRO]
const recintoPalacio = [CONTORNO_PALACIO_PX]

export const palacioEducacion = Object.freeze({
  // Nace en 1946: la obra va de 1935 a 1938. En 1936 el plano dibuja ahí un edificio rayado que puede ser la casona del
  // Conde de San Javier o la obra empezada: no se modela (límite R9 de 1936, specs/reglas/limites-1936.json).
  id: 'palacio-educacion', nombre: 'Palacio de Educación Nacional', ...MARCO_PALACIO, nace: 6, muere: 0,
  planta: [CONTORNO_PALACIO_PX],
  suprime: recintoPalacio, sinArboles: recintoPalacio, solarCompleto: true,
  partes: [{ tipo: 'prismas', poligonos: [CONTORNO_PALACIO_PX.map(aMetros)], alto: PISOS_PALACIO * ALTO_PISO_PALACIO_M }],
  fuente: `plano DCN de 1936 (rectángulo rayado con el rótulo «MIN. DE EDUCACION» en el ángulo noreste de la esquina del Conde); ${FAC_PEN} (obra «iniciada en 1935» y completada en 1938; ingenieros Guillermo Salas y Armando Vegas; «cuatro pisos»; patio central «techado por una gran cubierta de vidrio»; fachadas art déco)`,
  verificar: [
    'Alturas sin fuente: la Fundación dice «cuatro pisos» sin medidas. Los 16 m son cuatro pisos de 4 m estimados; tolerancia ±4 m.',
    'La planta es el cuadrilátero rayado del plano de 1936 (lados de 30,6, 30,6, 25,1 y 30,5 m; 843 m²), leído a ojo sobre una rejilla de 10 m, con unos 2 px de error por vértice. El plano de 1946 no dibuja ningún contorno en esa esquina: solo el color liso de la manzana. Que el rectángulo de 1936 sea la planta del palacio terminado no está probado: el edificio de hoy, según OpenStreetMap (way 221407680, © colaboradores de OpenStreetMap, ODbL 1.0, solo para comparar), mide unos 36 × 32,5 m (1.185 m²): coincide con el rectángulo por el oeste, el norte y el sur, y se extiende unos 10 m más al este.',
    'El patio central techado con vidrio no se ve desde fuera y no se dibuja: el bloque es macizo. Las fachadas art déco tampoco.',
  ],
})

export const EDUCACION = Object.freeze([colegioTarbes, liceoFerminToro, palacioEducacion])
