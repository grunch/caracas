/**
 * El Hotel Ávila de San Bernardino (issue #372): el hotel de Wallace K. Harrison inaugurado el 11 de agosto de
 * 1942 al final de la avenida Jorge Washington, al pie del Ávila, ampliado en 1944 por Clifford Wendehack
 * (docs/hotel-avila-integracion.md). Solo existe en 1946: en marzo de 1936 el plano DCN dibuja ahí otro edificio,
 * la casa grande con patios del sector Gamboa, de planta distinta, que este hito no modela.
 *
 * La planta es el contorno que el plano DCN de 1946 dibuja bajo el rótulo «HOTEL AVILA»
 * (docs/hotel-avila-georreferencia.json), leído sobre el escaneo original con la máscara de relleno y partido en
 * seis piezas convexas, que es lo que el constructor `prismas` admite. Es una envolvente de techo plano: ninguna
 * fuente da pisos ni medidas, y la teja criolla, las romanillas de los corredores y las balaustradas de madera
 * que describe la Guía de Arquitectura de Caracas no se dibujan. Lo que no tiene fuente queda en `verificar`.
 *
 * El marco va derecho con el plano (eje hacia el este): a = metros al este del origen, b = metros al sur. El
 * contorno se escribe en píxeles del mosaico de 1936, tal como se leyó sobre el plano de 1946 ya calzado.
 */
import { METRO } from './marco.js'

const GUIACCS = 'Guía de Arquitectura de Caracas, ficha 183 «Hotel Ávila, 1942» (Iván González Viso, Federico Vegas y María Isabel Peña): https://guiaccs.com/obras/hotel-avila/'
const ENTRERAYAS = 'Nikolajs Sidorkovs, «Los tiempos hoteleros de Caracas», revista entre rayas n.º 113, junio de 2016, extracto de su Historia de San Bernardino: https://entrerayas.com/los-tiempos-hoteleros-de-caracas-en-la-memoria-de-nikolajs-sidorkovs/'

/** El origen del marco: el centroide del contorno leído, en píxeles del mosaico de 1936 (0,5 m por píxel). */
const hotelAvilaMarco = { x: 12241, y: 4474, eje: [1, 0] }

/**
 * El contorno del hotel en el plano de 1946, en píxeles del mosaico: 19 vértices, de la punta noroeste en el
 * sentido del reloj. Unos 119 × 73 m de extensión y 4.043 m² de huella.
 */
export const CONTORNO_HOTEL_AVILA_PX = Object.freeze([
  [12133, 4423], [12132, 4450], [12180, 4475], [12182, 4503], [12166.5, 4526], [12202.5, 4550],
  [12220, 4520], [12267.5, 4547.5], [12308.5, 4545], [12305.5, 4532], [12261.5, 4508.5], [12277, 4473],
  [12359.5, 4467], [12371, 4452.5], [12371, 4432.5], [12239, 4435.5], [12224, 4404.5], [12198, 4414], [12192.5, 4439.5],
].map(Object.freeze))

/**
 * Las seis piezas convexas en que se parte el contorno (`prismas` rechaza los cóncavos): cada una es una lista de
 * índices de `CONTORNO_HOTEL_AVILA_PX`. Juntas lo cubren entero, sin solaparse ni salirse (lo mide el test).
 * Los nombres describen dónde cae cada pieza, no un uso: ninguna fuente dice qué había en cada ala.
 */
export const PIEZAS_HOTEL_AVILA = Object.freeze({
  noroeste: Object.freeze([0, 1, 2, 18]),
  norte: Object.freeze([16, 17, 18, 15]),
  centro: Object.freeze([18, 2, 3, 6, 10, 11, 15]),
  suroeste: Object.freeze([3, 4, 5, 6]),
  sureste: Object.freeze([6, 7, 8, 9, 10]),
  este: Object.freeze([11, 12, 13, 14, 15]),
})
/** Los polígonos de las piezas, en píxeles del mosaico. */
export const PIEZAS_HOTEL_AVILA_PX = Object.freeze(
  Object.values(PIEZAS_HOTEL_AVILA).map((indices) => Object.freeze(indices.map((i) => CONTORNO_HOTEL_AVILA_PX[i]))),
)

export const NIVELES_HOTEL_AVILA = 3 // estimado: ninguna fuente da pisos
export const ALTO_NIVEL_M = 3.5 // estimado
export const ALTO_HOTEL_AVILA_M = NIVELES_HOTEL_AVILA * ALTO_NIVEL_M

const aMetros = ([px, py]) => [(px - hotelAvilaMarco.x) * METRO, (py - hotelAvilaMarco.y) * METRO]
// lo que el hito reserva: su propia huella, sin holgura. Los jardines, la vuelta del acceso y el edificio chico
// que el plano dibuja al sureste no son de este hito.
const recinto = PIEZAS_HOTEL_AVILA_PX

export const hotelAvila = Object.freeze({
  // Nace en 1946: se inauguró el 11 de agosto de 1942 (entre rayas) y la Guía de Arquitectura de Caracas lo fecha
  // en 1942, con la ampliación de 1944. No muere en el mapa: sigue en pie después de 1946.
  id: 'hotel-avila', nombre: 'Hotel Ávila', ...hotelAvilaMarco, nace: 6, muere: 0,
  planta: PIEZAS_HOTEL_AVILA_PX,
  suprime: recinto, sinArboles: recinto, solarCompleto: true,
  // Una envolvente: las seis piezas del contorno levantadas a una altura pareja, con techo plano. Sin tejados,
  // romanillas, balaustradas, balcones, corredores ni lobby: ninguna vista de época con licencia identificada.
  partes: [{ tipo: 'prismas', poligonos: PIEZAS_HOTEL_AVILA_PX.map((pieza) => pieza.map(aMetros)), alto: ALTO_HOTEL_AVILA_M }],
  fuente: `${GUIACCS} («183. Hotel Ávila, 1942»; «Su proyectista, Wallace K. Harrison (autor del Rockefeller Center en Nueva York, 1930)»; «fue construido por iniciativa de la Corporación Venezolana de Fomento, subsidiada por el Grupo Rockefeller»; «El edificio de 120 habitaciones se implanta como remate de una avenida arbolada», «oculto entre la vegetación»; «romanillas en los corredores exteriores», «balaustradas de madera torneadas en los balcones», «un amplio corredor previo al lobby central del hotel, todos cubiertos de teja criolla»; «En 1944 Clifford Wendehack realiza su ampliación, reformulada y construida por la firma Hegeman-Harris»; dirección «E9 Final de la avenida Jorge Washington, urbanización San Bernardino»); ${ENTRERAYAS} («El proyecto piloto de la compañía resultó ser el Hotel Ávila, inaugurado el 11 de agosto de 1942»; Nelson Rockefeller «fundó en 1940 la Compañía de Fomento Venezolana»); plano DCN de 1946 (rótulo «HOTEL AVILA» sobre el contorno que da la planta); plano DCN de 1936 (en el mismo cerro, otro edificio, de planta distinta, sin rótulo)`,
  verificar: [
    'Alturas sin fuente: ninguna de las dos páginas dice pisos, niveles ni medidas, y no se halló planta ni alzado con licencia. Los 10,5 m son tres niveles de 3,5 m estimados (±3,5 m, o sea de dos a cuatro niveles): las «balaustradas de madera torneadas en los balcones» de la Guía prueban más de un nivel, y las 120 habitaciones sobre 4.043 m² de huella caben en dos o tres con las áreas comunes. Es una estimación nuestra.',
    'La planta es el contorno de relleno que el plano DCN de 1946 dibuja bajo el rótulo «HOTEL AVILA», leído sobre el escaneo original (unos 0,62 m por píxel) y simplificado a 6 m; el calce de ese plano sobre el mosaico de 1936 mide 2,07 m RMS y 5,06 m de error máximo. No es mensura, y el contorno recoge el edificio ampliado en 1944, no el de 1942.',
    'La máscara general del pipeline (mascara_edificado de tools/geo/mapa_1946.py) no separa aquí el relleno del edificio del fondo verde pálido de la hoja: los dos pasan sus umbrales. El contorno se sacó con un umbral propio sobre el canal verde y se comprobó a ojo contra una ampliación con rejilla (docs/hotel-avila-georreferencia.json).',
    'El contorno va partido en seis piezas convexas porque `prismas` no admite cóncavos. Las piezas no son cuerpos del edificio: el plano no dibuja su interior y ninguna fuente dice qué había en cada ala.',
    'La teja criolla, las romanillas de los corredores exteriores, las balaustradas de madera de los balcones y el corredor previo al lobby que describe la Guía no se dibujan: ninguna fuente da su forma, su altura ni dónde iban, y no se halló ninguna vista de época con licencia identificada. El criterio de referencias visuales del issue #372 queda sin cumplir.',
    'En 1936 no se dibuja nada: el hotel es de 1942. El plano de ese año sí dibuja en el mismo cerro un edificio grande con patios, de planta distinta y sin rótulo, dentro del sector que la hoja llama Gamboa; qué era y qué fue de él no se averiguó, y no lo pide este issue. El retiro de 1946 quita la manzana que el generador había levantado sobre él (docs/hotel-avila-integracion.md).',
    'El promotor no coincide entre las dos fuentes: la Guía dice «Corporación Venezolana de Fomento» y entre rayas, «Compañía de Fomento Venezolana». La ficha nombra a las dos y no decide.',
    'Qué había antes en el solar no lo dice ninguna de las dos páginas; que el edificio de 1936 fuese una hacienda es conjetura nuestra y no se afirma.',
    'La relación con la urbanización San Bernardino (#103) queda fuera: este hito es solo el edificio del hotel.',
  ],
})
