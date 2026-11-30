/**
 * La Plaza La República de El Paraíso (issue #396; #418 era el mismo lugar). No es un edificio: es un suelo
 * propio, la terraza ajardinada que ya usan las plazas del mapa (parte `terraza`, piso `jardin`: caminos en
 * cruz y en X, vuelta del borde y redondel central). Ese dibujo genérico es el que trazan los tres planos que
 * la dibujan: el de Razetti de 1911, el DCN de 1936 y el DCN de 1946 le ponen una estrella de ocho caminos
 * radiales desde un redondel central, y la bibliografía la describe «con caminerías en diagonal formando una
 * cruz» (docs/plaza-republica-paraiso-georreferencia.json). El plano de Razetti de enero de 1906, que el repo ya
 * tenía en el catálogo, la dibuja igual y la lista como «B1 La República», con «de Páez» en su columna de
 * monumentos: es el documento más antiguo del catálogo que la prueba, y corrobora las fechas de 1903 y 1905 que
 * solo estaban en fuentes secundarias.
 *
 * La estatua ecuestre de Páez, que ocupa el redondel central desde 1905, NO se levanta: ninguna fuente publica
 * su altura ni la del pedestal, y no se halló vista de época con licencia comprobable
 * (docs/plaza-republica-paraiso-integracion.md). El redondel queda vacío, como el de la fuente de Narváez en
 * el Parque Carabobo.
 *
 * El cuadro es el rectángulo mínimo del verde del plano DCN de 1936 (82,3 × 58,5 m), medido sobre el escaneo
 * base; el plano de 1946 lo repite a menos de 7 m. La acera perimetral que los dos planos dibujan alrededor no
 * se suma al cuadro: por el noreste deja menos de 3 m hasta la calle.
 */
import { rectanguloPx } from './marco.js'

/** El centro del jardín en el plano de 1936 y el eje de su lado largo, de oeste a este (23,2° al sur del este). */
export const MARCO_REPUBLICA = Object.freeze({ x: 6649.75, y: 10429.25, eje: Object.freeze([0.91936, 0.39349]) })
/** El cuadro del jardín: el rectángulo mínimo del verde del plano DCN de 1936, en metros. */
export const CUADRO_M = Object.freeze({ ancho: 82.3, fondo: 58.5 })

const cuadro = [rectanguloPx(MARCO_REPUBLICA, CUADRO_M.ancho, CUADRO_M.fondo)]

const P06 = 'plano de Razetti de enero de 1906 (fuentes/mapas/1906-guiaccs-razetti-plano-de-caracas): leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS», «B1 ” La República — S 12.», y en la columna «MONUMENTOS», en esa misma línea, «” de Páez»; dibuja el cuadro con la estrella de ocho puntas y un punto en el centro, con la letra B1 al lado'
const IPC = 'Catálogo del Patrimonio Cultural Venezolano 2004–2007, Municipio Libertador, «La Creación Individual» (Instituto del Patrimonio Cultural, 2008): https://albaciudad.org/wp-content/uploads/2017/01/Libertador-CreacionIndividual.pdf'
const IAM = 'Herminia Gutiérrez, «Páez, Páez, Páez», IAM Venezuela (8-7-2023): https://iamvenezuela.org/2023/07/paez-paez-paez/'
const CCS = '«Caracas del valle al mar», ficha 101 «Plaza Páez»: http://guiaccs.com/en/obras/plaza-paez-2/'

export const plazaRepublicaParaiso = Object.freeze({
  // Nace en 1911: la plaza es de 1903 y la estatua de 1905 (IAM Venezuela), y el plano de Razetti de 1911 ya la
  // lista en su leyenda («G1 La República — S 12. / Av. El Paraíso»). No muere: los planos de 1936 y 1946 la
  // traen en el mismo cuadro, y hoy sigue como Plaza Páez.
  id: 'plaza-republica-paraiso', nombre: 'Plaza La República', ...MARCO_REPUBLICA, nace: 4, muere: 0,
  planta: cuadro,
  // la plaza se camina: en el modo a pie no choca su planta
  transitable: true,
  // lo que el hito reserva: el cuadro mismo. Los árboles no se quitan: el plano los dibuja dentro del jardín.
  suprime: cuadro,
  // Solo el suelo: la terraza ajardinada genérica de las plazas, sin estatua, pedestal, reloj, bancas ni verja.
  partes: [{ tipo: 'terraza', nace: 4, ancho: CUADRO_M.ancho, fondo: CUADRO_M.fondo, piso: 'jardin' }],
  fuente: `${P06}; plano de Razetti de 1911 (leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS»: «G1 ” La República — S 12. / Av. El Paraíso», y en la columna «MONUMENTOS», en esa misma línea, «” de Páez»; dibuja el cuadro con ocho caminos radiales y el monumento en rojo en el redondel central); plano DCN de 1936 (rótulo «Plaza la República»: el mismo jardín de ocho puntas, rectángulo mínimo del verde de 82,3 × 58,5 m); plano DCN de 1946 (rótulo «PLAZA DE LA REPUBLICA»: el mismo cuadro, en verde y con los caminos a trazos); ${IAM} (la plaza «fue edificada en 1903», la estatua «fue entregada e inaugurada en 1905», planta rectangular «sembrada de jabillos y samanes», caminerías diagonales en cruz); ${IPC} (la escultura ecuestre de Páez, «realizada en 1904 por Andrés Pérez Mujica y vaciada en bronce por Eloy Palacios», sobre «un pedestal de mármol rojo», en «Avenida José Antonio Páez, plaza Páez, parroquia El Paraíso»); ${CCS} («the former Plaza República, today Plaza Páez», «cross shaped diagonal walkways»)`,
  verificar: [
    'El piso es el dibujo genérico de las plazas del mapa (caminos en cruz y en X, vuelta del borde y redondel central), no un calco de cada plano: coincide con la estrella de ocho puntas que trazan los planos de 1911, 1936 y 1946, pero no distingue una época de otra ni dibuja los canteros uno a uno.',
    'La estatua ecuestre de Páez no se dibuja. Está en el redondel central desde el 23 de mayo de 1905, pero ninguna fuente publica su altura ni la del pedestal, y no se halló vista de época con licencia comprobable: el redondel queda vacío. Tampoco el reloj público que la plaza tenía hacia 1910 ni las bancas y jardineras.',
    'El cuadro es el rectángulo mínimo del verde del plano de 1936 (82,3 × 58,5 m), medido por segmentación del color sobre el escaneo base, no mensura catastral; el plano de 1946 repite el mismo cuadro con diferencias de hasta 7 m en las esquinas sur y este (su calce mide 2,07 m RMS).',
    'El plano de Razetti de 1911 dibuja el cuadro unos 46 m al noreste y más chico (unos 2.900 m² contra 4.815): en ese sector su calce no tiene anclas (6,71 m RMS, 12,04 m p90, 19,84 m máx.) y se desconoce cuánto es error de calce y cuánto una ampliación real. El mapa usa el cuadro de 1936 también en 1911.',
    'La acera perimetral que los planos de 1936 y 1946 dibujan alrededor del jardín no se suma al cuadro: por el noreste deja menos de 3 m hasta la calle y sumarla metería la plaza en la calzada.',
    'La remodelación de los años cincuenta (pavimentos nuevos y un espejo de agua, según la Guía de Arquitectura de Caracas) es posterior a todas las épocas del mapa y no se representa.',
    'Las fuentes discrepan en la ciudad donde se fundió la estatua (Berlín según el Catálogo del IPC, Múnich según Correo de Lara, que cita la Memoria del Ministerio de Obras Públicas de 1905) y en el material del pedestal (mármol rojo según el IPC, pórfido y granito según el contrato citado por Correo de Lara). Nada de eso se dibuja, así que no cambia el modelo.',
    'Quién trazó la plaza no está documentado: IAM Venezuela solo conjetura que «es muy probable» que saliera de los trabajos de Alejandro Chataing.',
  ],
})

export const plazasParaiso = Object.freeze([plazaRepublicaParaiso])
