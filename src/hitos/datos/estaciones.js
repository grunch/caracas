/**
 * Los edificios de pasajeros de las estaciones de ferrocarril (#563, #564), aparte de los patios (las vías, en
 * src/hitos/datos/ferrocarriles.js) y de los galpones, que siguen siendo casas del generador
 * (tools/geo/estilos.py, `ESTACIONES`). Cada planta es la que dibuja el plano, leída a ojo sobre el plano calzado
 * (docs/estaciones-integracion.md); las alturas y la galería salen de una foto de época y van como estimación.
 *
 * El marco va con el edificio, girado como lo dibuja el plano: a = metros a lo largo del frente (hacia el este),
 * b = metros hacia el frente de la plaza (al sur). El origen es el centro de la planta.
 */
import { rectanguloPx } from './marco.js'
import { TONO } from '../piezas.js'
import { apoyosDeGaleria } from '../galeria.js'

const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P11 = 'plano de Razetti de 1911 (https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'
const P46 = 'plano DCN de 1946 (https://archive.org/details/WCWdb_18051)'
export const FOTO_DEGOLYER = '«[Estacion del Ferrocarril de la Guaira, Caracas]», fotografía de autor desconocido, hacia 1890–1896, álbum Photographs of Jamaica, Trinidad, and Venezuela, DeGolyer Library, Southern Methodist University, Ag1982.0037: https://digitalcollections.smu.edu/digital/collection/lat/id/204'
const ENGINEER = 'The Engineer, 26-11-1909, p. 545: https://graces-guide-s3-live.s3.amazonaws.com/gracesguide/a/a1/Er19091126.pdf#page=2'
const CILENTO = 'Alfredo Cilento Sarli, Infraestructura petrolera y comunicaciones, siglos XIX y XX (Academia Nacional de la Ingeniería y el Hábitat), p. 12: https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf'

const HOLGURA_M = 1

// --- La estación del ferrocarril de La Guaira, en Caño Amarillo (#563) ---

/**
 * El edificio de cabecera hacia la plaza Santa Inés, leído en el plano de 1936: esquina suroeste (6915, 6555),
 * sureste (7030, 6575,5) y noreste (7033, 6546), píxeles del mosaico. Unos 58,4 × 14,8 m, girado unos 10° del este.
 */
export const MARCO_LA_GUAIRA = Object.freeze({ x: 6975.1, y: 6550.6, eje: Object.freeze([0.9845, 0.1754]) })
export const PLANTA_LA_GUAIRA = Object.freeze({ largo: 58.4, ancho: 14.8 })
/** La galería sobre postes del frente (sur) y del lado este, dentro de la planta: el fondo es estimado de la foto. */
export const GALERIA_M = 3
/** Alturas estimadas de la foto DeGolyer, por la escala de la gente y las carretas: no son medidas. */
export const ALTOS_LA_GUAIRA = Object.freeze({ muro: 5, techo: 2, galeria: 3.5, subida: 0.8 })
/** Apoyos de la galería: la foto deja contar unos 12 a 14 vanos en el frente. */
export const APOYOS_LA_GUAIRA = Object.freeze({ frente: 14, lado: 4 })
/** El radio de los postes de la galería (el de src/hitos/galeria.js): de él salen dónde van y lo que chocan a pie. */
export const RADIO_APOYO_M = 0.12

/**
 * Antes de 1936 el edificio va 4 m más corto por el oeste, con el largo de la barra roja de Razetti (1911), que empieza
 * en (6925, 6539): la vía del Gran Ferrocarril de ese plano pasa justo al oeste de ella, por donde el plano de 1936
 * pone la punta oeste del edificio.
 */
export const RECORTE_OESTE_M = 4

/** La planta y la reserva (con su holgura) del edificio, recortado `recorte` metros por el oeste. */
const plantaLaGuaira = (recorte, holgura = 0) => rectanguloPx(MARCO_LA_GUAIRA, PLANTA_LA_GUAIRA.largo - recorte + 2 * holgura, PLANTA_LA_GUAIRA.ancho + 2 * holgura, recorte / 2)

const partesLaGuaira = (recorte, vida) => {
  const { ancho } = PLANTA_LA_GUAIRA
  const largo = PLANTA_LA_GUAIRA.largo - recorte
  const centro = recorte / 2
  const g = GALERIA_M
  const [cuerpoLargo, cuerpoAncho] = [largo - g, ancho - g]
  const { muro, techo, galeria, subida } = ALTOS_LA_GUAIRA
  // Una sola recta para la cubierta, el muro y los capiteles. Se toma
  // el terreno hasta el vuelo mayor para que el recorte de la rasante
  // no cambie la pendiente del tejado respecto de los capiteles.
  const frente = (ancho - g) / 2
  const alero = 0.45, extremo = largo / 2 + alero
  const rasanteFrente = { desde: [centro - extremo, frente], hasta: [centro + extremo, frente],
    zocalo: RADIO_APOYO_M * 0.9 } // base del poste en columna()
  const comunGaleria = { tipo: 'galeria', rasanteFrente, fondo: g, alto: galeria, subida, radio: RADIO_APOYO_M, colorApoyos: TONO.MADERA, teja: TONO.ZINC, ...vida }
  return [
    // el cuerpo cerrado, corrido hacia el noroeste lo que ocupa la galería: techo de chapa a cuatro aguas
    { tipo: 'cuerpo', rasanteFrente, alero, a: centro - g / 2, b: -g / 2, largo: cuerpoLargo, ancho: cuerpoAncho, alto: muro, techo: 'cuatro', altoTecho: techo, teja: TONO.ZINC, ...vida },
    // la galería del frente, a todo lo largo (dobla la esquina sureste), y la del lado este
    { ...comunGaleria, a: centro, b: ancho / 2 - g / 2, largo, apoyos: APOYOS_LA_GUAIRA.frente },
    { ...comunGaleria, a: centro + largo / 2 - g / 2, b: -g / 2, giro: Math.PI / 2, largo: cuerpoAncho, apoyos: APOYOS_LA_GUAIRA.lado },
  ]
}

/**
 * Lo que choca a pie (src/a-pie.js): el cuerpo cerrado y los postes de las galerías, no la planta entera, que dejaría
 * maciza la galería abierta. Cada poste, un cuadrado del ancho de su capitel. Con `vida`, cada pieza la lleva.
 */
const choqueLaGuaira = (recorte, vida = null) => {
  const { ancho } = PLANTA_LA_GUAIRA
  const largo = PLANTA_LA_GUAIRA.largo - recorte
  const centro = recorte / 2
  const g = GALERIA_M
  const [cuerpoLargo, cuerpoAncho] = [largo - g, ancho - g]
  const [r, lado] = [RADIO_APOYO_M * 1.4, RADIO_APOYO_M * 2.8]
  const poste = (a, b) => rectanguloPx(MARCO_LA_GUAIRA, lado, lado, a, b)
  const piezas = [
    rectanguloPx(MARCO_LA_GUAIRA, cuerpoLargo, cuerpoAncho, centro - g / 2, -g / 2),
    ...apoyosDeGaleria(largo, APOYOS_LA_GUAIRA.frente, r).map((x) => poste(centro + x, ancho / 2 - r)),
    ...apoyosDeGaleria(cuerpoAncho, APOYOS_LA_GUAIRA.lado, r).map((x) => poste(centro + largo / 2 - r, -g / 2 + x)),
  ]
  return vida ? piezas.map((poligono) => ({ ...vida, poligono })) : piezas
}

const ANTES_DE_1936 = Object.freeze({ nace: 3, muere: 5 })
const DESDE_1936 = Object.freeze({ nace: 5, muere: 0 })
const reservaLaGuaira = plantaLaGuaira(0, HOLGURA_M) // la reserva es la de 1936 en las cuatro épocas: la corta cabe en ella

export const estacionLaGuaira = Object.freeze({
  // Nace en 1889: la línea abre en 1883 y el plano de Mestre ya dibuja el edificio de cabecera. No muere: la línea
  // cierra en 1951 o 1952, después de la última época.
  id: 'estacion-la-guaira', nombre: 'Estación del ferrocarril de La Guaira', ...MARCO_LA_GUAIRA, nace: 3, muere: 0,
  // la corta, en las cuatro épocas (cabe en la de 1936); desde 1936, también la entera
  planta: [plantaLaGuaira(RECORTE_OESTE_M)],
  plantaPorEpoca: [{ ...DESDE_1936, poligonos: [plantaLaGuaira(0)], choque: choqueLaGuaira(0) }],
  // a pie choca el cuerpo y los postes, no la galería: la corta antes de 1936, y desde 1936 la de su etapa
  choque: choqueLaGuaira(RECORTE_OESTE_M, ANTES_DE_1936),
  suprime: [reservaLaGuaira], sinArboles: [reservaLaGuaira], solarCompleto: true,
  partes: [...partesLaGuaira(RECORTE_OESTE_M, ANTES_DE_1936), ...partesLaGuaira(0, DESDE_1936)],
  fuente: `${P89} («Estación»: el edificio de cabecera, de unos 57 × 20 m, que cierra por el sur los dos galpones del patio); ${P11} («Estación Caracas»: la barra roja de unos 56 m al sur de los dos galpones); ${P36} («Estación del F.C. de La Guaira»: el cuerpo de unos 58 × 15 m que cierra el patio frente a la «Plaza Sta. Inez»); ${P46} (el mismo frente sur del patio, sin el edificio distinguible); ${FOTO_DEGOLYER} (el edificio de pasajeros de un piso, con galería corrida sobre postes en el frente y en el lado este y techos de chapa, con los galpones detrás); ${ENGINEER} (en 1909 la estación de Caracas era de madera); ${CILENTO} (la estación Caracas en Santa Inés, Caño Amarillo)`,
  verificar: [
    'Planta del plano DCN de 1936 leída a ojo, girada unos 10° (no es mensura): unos 58,4 × 14,8 m. La barra roja de Razetti (1911) mide lo mismo de largo y cae unos 5 m al sur, dentro de su calce; su punta oeste empieza unos 4 m más al este, donde la vía del Gran Ferrocarril de ese plano pasa al oeste de ella, y antes de 1936 el edificio va con ese largo (54,4 m). El plano de Mestre (1889) dibuja un cuerpo de unos 57 × 20 m unos 40 m al oeste-noroeste, como la vía férrea de ese mismo plano: se toma como el error del calce en el borde de la hoja y va la planta de 1936 (o la de 1911) en las cuatro épocas.',
    'Que el edificio de 1936 sea el mismo de 1890 no está probado: The Engineer (1909) lo da de madera y cuenta un proyecto para ampliarlo o rehacerlo en concreto armado, sin decir si se hizo. Los planos de 1911 y 1936 dibujan un cuerpo del mismo largo en el mismo sitio. El plano de 1946 (4 m por píxel) no distingue el edificio del resto del patio: se sigue por continuidad hasta el cierre de la línea, en 1951 o 1952.',
    'Alturas, galería y techo salen de la foto DeGolyer (hacia 1890–1896), estimados por la escala de la gente y las carretas, no medidos: muros de 5 m, galería de 3,5 m al alero y 3 m de fondo, techo de chapa a cuatro aguas. La foto no tiene licencia registrada en el repo: va como referencia de consulta citada, no se copia en fuentes/imagenes.',
    'Los galpones y las naves de andén detrás del edificio siguen siendo casas genéricas del generador (tools/geo/estilos.py, ESTACIONES), con su techo de teja. Los andenes no se dibujan: ningún plano los dibuja ni hay medida.',
    'La terminal del Gran Ferrocarril de Venezuela no es otro edificio: el informe de 1891 la pone contigua a la de La Guaira, con la misma taquilla, y Cilento hace salir la línea de la estación Caracas en Caño Amarillo (docs/rieles-evidencia.md, hallazgo 11). Ningún plano calzado dibuja una segunda estación al lado.',
  ],
})

// --- La estación Santa Rosa del Ferrocarril Central (#564) ---

const GOMEZ = 'Hannia Gómez, «Primera fila», 2019 («En 1887 se construye la hermosa Estación del Ferrocarril Central, con sus cinco columnas toscanas y su gran terraza sur. Su simétrica arquitectura es perpendicular a una calle que baja desde el Lazareto por Sarría»; reproduce la postal «Estación del Ferrocarril Central», 1915, Archivo Fundación de la Memoria Urbana): http://hanniagomez.blogspot.com/2019/03/primera-fila.html'
const FAC_SANTA_ROSA = 'Fundación Arquitectura y Ciudad, «1959• Se demuele la Estación Santa Rosa» (2018) («la Estación Santa Rosa, también llamada Caracas»; «diagonal a la Capilla Santa Rosa y a la Plaza frente a ésta»; el tren «había circulado hasta 1953»): https://fundaayc.com/2018/04/15/1959-se-demuele-la-estacion-santa-rosa/'
const MORRISON_TR = 'Allen Morrison, «Los tranvías de Caracas» (copia de 2025): https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'

/**
 * Desde 1911, el edificio que el plano DCN de 1936 dibuja al sur del haz de vías, bajo «Estación del F.C. Central»:
 * esquinas noroeste (13291, 7666), noreste (13387, 7690), sureste (13385, 7712) y suroeste (13286, 7690), con un
 * resalto centrado en el frente sur de (13311, 7697) a (13361, 7708) que baja unos 5 m. Unos 50 × 11,6 m, girado unos
 * 13,3° del este. Es el de los dos edificios rojos de Razetti (1911) que tiene el mismo resalto, el del oeste.
 */
export const MARCO_CENTRAL = Object.freeze({ x: 13337.25, y: 7689.5, eje: Object.freeze([0.9732, 0.23]) })
export const PLANTA_CENTRAL = Object.freeze({ largo: 50, ancho: 11.6, resalto: Object.freeze({ largo: 25, fondo: 5 }) })
/**
 * En 1889, el edificio rosado que el plano de Mestre dibuja bajo «Estacion», donde la vía empieza: esquinas noroeste
 * (13510, 7599), noreste (13666, 7628), sureste (13659, 7684) y suroeste (13501, 7654), con un resalto en el frente
 * sur de (13542, 7663) a (13610, 7694). Unos 79,5 × 28 m, girado unos 10,6°, y el resalto de unos 37 × 9,3 m.
 */
export const MARCO_CENTRAL_1889 = Object.freeze({ x: 13584, y: 7641.25, eje: Object.freeze([0.9829, 0.1840]) })
export const PLANTA_CENTRAL_1889 = Object.freeze({ largo: 79.5, ancho: 28, resalto: Object.freeze({ largo: 37, fondo: 9.3, a: -3.5 }) })
/**
 * Alturas estimadas de la postal de 1915 (consulta, sin licencia): planta baja con las columnas toscanas del pórtico
 * y un piso alto encima, con techo a cuatro aguas. Por la escala de la gente, no medidas.
 */
export const ALTOS_CENTRAL = Object.freeze({ bajo: 5, alto: 4.2, techo: 2.5, subida: 0.6 })
/** Las «cinco columnas toscanas» de Gómez, en el frente del resalto sur. */
export const COLUMNAS_CENTRAL = 5
const RADIO_COLUMNA_M = 0.3

/** El cuerpo de dos pisos y el pórtico de columnas con el piso alto encima, en el marco de su plano. */
function partesCentral({ largo, ancho, resalto }) {
  const { bajo, alto, techo, subida } = ALTOS_CENTRAL
  const muro = bajo + 0.3 + alto // el entrepiso de la galería (src/hitos/galeria.js) a la misma altura
  return [
    { tipo: 'cuerpo', largo, ancho, alto: muro, techo: 'cuatro', altoTecho: techo, teja: TONO.ZINC },
    {
      tipo: 'galeria', a: resalto.a ?? 0, b: ancho / 2 + resalto.fondo / 2, largo: resalto.largo, fondo: resalto.fondo,
      alto: bajo, piso: alto, subida, apoyos: COLUMNAS_CENTRAL, radio: RADIO_COLUMNA_M, colorApoyos: TONO.CAL, teja: TONO.ZINC,
    },
  ]
}

/** La planta (cuerpo y resalto) en píxeles del marco de su plano. */
const plantaDe = (marco, { largo, ancho, resalto }, holgura = 0) => [
  rectanguloPx(marco, largo + 2 * holgura, ancho + 2 * holgura),
  rectanguloPx(marco, resalto.largo + 2 * holgura, resalto.fondo + 2 * holgura, resalto.a ?? 0, ancho / 2 + resalto.fondo / 2),
]

/**
 * Lo que choca a pie (src/a-pie.js): el cuerpo y las columnas del pórtico, no el resalto entero, que dejaría macizo el
 * corredor bajo el piso alto. Cada columna, un cuadrado del ancho de su capitel, donde la pone src/hitos/galeria.js.
 */
const choqueCentral = (marco, { largo, ancho, resalto }) => {
  const [r, lado] = [RADIO_COLUMNA_M * 1.4, RADIO_COLUMNA_M * 2.8]
  const b = ancho / 2 + resalto.fondo - r
  return [
    rectanguloPx(marco, largo, ancho),
    ...apoyosDeGaleria(resalto.largo, COLUMNAS_CENTRAL, r).map((x) => rectanguloPx(marco, lado, lado, (resalto.a ?? 0) + x, b)),
  ]
}

const FUENTE_CENTRAL = `${GOMEZ}; ${FAC_SANTA_ROSA}; ${MORRISON_TR} (abre en septiembre de 1886 de la estación Santa Rosa a Petare)`
const VERIFICAR_CENTRAL = [
  'Alturas y pisos: la postal «Estación del Ferrocarril Central» de 1915 (Archivo Fundación de la Memoria Urbana, reproducida por Gómez; sin licencia, solo consulta) muestra una planta baja con columnas toscanas y un piso alto encima, de madera, con techo a cuatro aguas y una linterna. Los altos (5 m la planta baja, 4,2 m el piso alto y 2,5 m de techo) son estimados por la escala de la gente, no medidos; el color del techo (zinc) y el de los muros no se saben. La linterna no se modela.',
  'Las cinco columnas toscanas (Gómez) van como pórtico en el resalto sur, con el piso alto encima, como en la postal; que el resalto del plano sea ese pórtico es una interpretación. La «gran terraza sur» y el espacio semicircular al sur no se modelan: ningún plano les da forma.',
  'El nombre «Santa Rosa» (o «Caracas») es de la FAC, que la ubica «diagonal a la Capilla Santa Rosa»; ningún plano lo rotula. El de «Quebrada Honda» sigue sin fuente. Los andenes no se dibujan.',
]
const conHolgura = (marco, planta) => plantaDe(marco, planta, HOLGURA_M)

// La lámina de la primera estación mira desde las vías. La planta y su resalto sur
// son de Mestre. La sección de la cubierta de andén se estima dentro de esa planta.
const ADAMS = 'Carmen Adams, tomo II, lámina 174, vista de la primera estación al este de Caracas, catalogada en 1888 (https://digibuo.uniovi.es/dspace/bitstream/handle/10651/28708/Tesis_Carmen_Adams_V_II.pdf?isAllowed=y&sequence=3#page=174)'
const WEIR = 'Informe del ingeniero residente al MOP, 14 de agosto de 1891, Estadística del Estado Miranda, pp. 282–283 (https://es.scribd.com/document/844582373/Estadistica-del-estado-Miranda)'
const anden = { tipo: 'galeria', largo: 48, fondo: 5, alto: 4.2, apoyos: 6, radio: 0.14, piso: 0, giro: Math.PI, b: -11.5, teja: TONO.ZINC }
const cuerpoBajo = { tipo: 'cuerpo', largo: PLANTA_CENTRAL_1889.largo, ancho: 23, b: 2.5, alto: 4.8, techo: 'dos', altoTecho: 1.4, teja: TONO.TEJA }
const resalto89 = PLANTA_CENTRAL_1889.resalto
const piezas1889 = [
  cuerpoBajo,
  { tipo: 'cuerpo', a: resalto89.a, b: 14 + resalto89.fondo / 2, largo: resalto89.largo, ancho: resalto89.fondo, alto: 4.8, techo: 'dos', altoTecho: 1.2, teja: TONO.TEJA },
  { tipo: 'cuerpo', largo: 33, ancho: 18, b: 2.5, alto: 9, techo: 'cuatro', altoTecho: 2.6, teja: TONO.TEJA, ventanas: { n: 6, y: 6, alto: 1.8 } },
  { tipo: 'cuerpo', largo: 4.2, ancho: 4.2, b: 2.5, alto: 12.5, techo: 'cuatro', altoTecho: 2.5, teja: TONO.TEJA },
  anden,
]
const poste89 = anden.radio * 1.4
const choque1889 = [
  rectanguloPx(MARCO_CENTRAL_1889, cuerpoBajo.largo, cuerpoBajo.ancho, 0, cuerpoBajo.b),
  plantaDe(MARCO_CENTRAL_1889, PLANTA_CENTRAL_1889)[1],
  ...apoyosDeGaleria(anden.largo, anden.apoyos, poste89).map(a =>
    rectanguloPx(MARCO_CENTRAL_1889, 2 * poste89, 2 * poste89, a, anden.b - anden.fondo / 2 + poste89)),
]

export const estacionCentral1889 = Object.freeze({
  // Solo en 1889: es el edificio que dibuja Mestre, donde lo pone su calce. Gómez fecha la estación en 1887.
  id: 'estacion-central-1889', nombre: 'Estación del Ferrocarril Central (plano de 1889)', ...MARCO_CENTRAL_1889, nace: 3, muere: 4,
  planta: plantaDe(MARCO_CENTRAL_1889, PLANTA_CENTRAL_1889),
  choque: choque1889,
  suprime: conHolgura(MARCO_CENTRAL_1889, PLANTA_CENTRAL_1889), sinArboles: conHolgura(MARCO_CENTRAL_1889, PLANTA_CENTRAL_1889), solarCompleto: true,
  partes: piezas1889,
  fuente: `${P89} («Estacion»: el edificio rosado de unos 79,5 × 28 m con un resalto al sur, del que sale la vía «Ferrocarril Central» hacia «Petare»); ${ADAMS}; ${WEIR}; ${FUENTE_CENTRAL}`,
  verificar: [
    'Es el edificio que dibuja Mestre, donde lo pone el calce de su plano: unos 79,5 × 28 m con un resalto de unos 37 × 9,3 m, más grande que el de 1936 (estacion-central) y unos 125 m al este y 25 m al norte de él, en el extremo de la vía de 1889 (que el mismo calce corre unos 52 m al norte de la de 1936). No se sabe si es el mismo edificio dibujado más grande, otro edificio o el error del calce en el borde de la hoja: se levanta lo que dibuja el plano de la época, con las manzanas de su época, como la vía. Va como hito aparte porque cada hito se apoya en el terreno de su origen.',
    'La vista catalogada en 1888, sin licencia, solo consulta, muestra un pabellón dominante con torre y un andén cubierto del lado de la vía. El informe de Weir confirma dos pisos, mampostería y tejas. Posición de la torre sobre la cumbrera, altura de 15 m y cubierta de 48 × 5 m del andén son estimadas. El interior no se modela.',
    'Cilento sitúa la estación en Quebrada Honda. Mestre identifica el edificio como estación, sin nombrar el barrio.',

  ],
})

export const estacionCentral = Object.freeze({
  // Desde 1911. No muere en el mapa: el tren corre hasta 1953 y el edificio se demuele en 1959 (FAC).
  id: 'estacion-central', nombre: 'Estación Santa Rosa del Ferrocarril Central', ...MARCO_CENTRAL, nace: 4, muere: 0,
  planta: plantaDe(MARCO_CENTRAL, PLANTA_CENTRAL),
  choque: choqueCentral(MARCO_CENTRAL, PLANTA_CENTRAL),
  suprime: conHolgura(MARCO_CENTRAL, PLANTA_CENTRAL), sinArboles: conHolgura(MARCO_CENTRAL, PLANTA_CENTRAL), solarCompleto: true,
  partes: partesCentral(PLANTA_CENTRAL),
  fuente: `${P11} («Estación del F.C.»: dos edificios rojos; el del oeste, de unos 55 m, con el mismo resalto al sur); ${P36} («Estación del F.C. Central»: el edificio de unos 50 × 11,6 m con su resalto al sur, junto al abanico de vías); ${P46} (el mismo sitio); ${FUENTE_CENTRAL}`,
  verificar: [
    'Planta del plano DCN de 1936 leída a ojo (no mensura): un cuerpo de unos 50 × 11,6 m girado unos 13,3° y un resalto de unos 25 × 5 m centrado en el frente sur. El edificio rojo del oeste de Razetti (1911) tiene el mismo largo y el mismo resalto y cae unos 13 m al sur, dentro de su calce. El cuerpo chico que el plano de 1936 dibuja pegado al este (unos 5 × 10 m) y el segundo edificio rojo de 1911, al este (unos 85 m de largo, que en 1936 es una barra de unos 114 m), no se modelan: no se sabe qué eran.',
    'En 1946 sigue la misma planta: el plano DCN de 1946 dibuja en el mismo sitio un cuerpo con el mismo escalón en el frente sur, pegado a la barra del este; la estación se demolió en 1959 (FAC).',
    ...VERIFICAR_CENTRAL,
  ],
})

export const estaciones = Object.freeze([estacionLaGuaira, estacionCentral1889, estacionCentral])
