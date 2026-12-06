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
  const comunGaleria = { tipo: 'galeria', fondo: g, alto: galeria, subida, radio: RADIO_APOYO_M, colorApoyos: TONO.MADERA, teja: TONO.ZINC, ...vida }
  return [
    // el cuerpo cerrado, corrido hacia el noroeste lo que ocupa la galería: techo de chapa a cuatro aguas
    { tipo: 'cuerpo', a: centro - g / 2, b: -g / 2, largo: cuerpoLargo, ancho: cuerpoAncho, alto: muro, techo: 'cuatro', altoTecho: techo, teja: TONO.ZINC, ...vida },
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
    'La terminal del Gran Ferrocarril de Venezuela no es otro edificio: el informe de 1891 (no cotejado) la pone contigua a la de La Guaira, con la misma taquilla, y Cilento hace salir la línea de la estación Caracas en Caño Amarillo (docs/rieles-evidencia.md, hallazgo 11). Ningún plano calzado dibuja una segunda estación al lado.',
  ],
})

export const estaciones = Object.freeze([estacionLaGuaira])
