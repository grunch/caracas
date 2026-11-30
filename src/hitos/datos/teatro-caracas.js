/**
 * El Teatro Caracas, el «Coliseo de Veroes» (#256, #440): inaugurado el 22 de octubre de 1854 en la calle de
 * Margarita, entre las esquinas de Veroes e Ibarras (la Este 1), y quemado el 1 de abril de 1919. Va en 1889 y
 * en 1911, las dos épocas del mapa en que estuvo en pie y los dos planos que lo dibujan.
 *
 * **El alzado está medido**, y es el único hito del mapa cuyas cotas salen de prensa de época. Mariano de
 * Briceño describió el teatro recién terminado en el Diario de Avisos y Semanario de las Provincias del
 * 25-10-1854: «Se compone su fachada de un cuerpo de 23 piés medidos horizontalmente y de 30 en direccion
 * vertical, cerrando el frente dos azoteas con cornizas y barandas de hierro á una altura desde el pavimento de
 * 18 y medio piés, y corridas como á 8 piés de distancia hacia adentro de la línea del frente de la calle: el
 * espacio descubierto en este frente por la proyeccion vertical de las azoteas hacia tierra, presenta dos
 * pretiles con balaustradas de hierro. Dan luz á cada extremo lateral del corredor de entrada, dos ventanillas
 * ovaladas por la parte superior y cerradas con hojas de madera». En pies ingleses, los del solar del mismo
 * artículo: 7,01 × 9,14 m el cuerpo central, 5,64 m las azoteas, retranqueadas 2,44 m.
 *
 * La huella: el solar escrito (83 × 116 pies ingleses = 25,3 × 35,4 m) es el recinto, y el edificio es el
 * recuadro del plano de Razetti de 1911 (22 × 31 m), que cabe dentro dejando los «dos callejones laterales
 * descubiertos […] unidos por la parte posterior» que describe la misma reseña
 * (docs/teatro-caracas-georreferencia.json). Lo que no está documentado —la altura de la sala, el reparto
 * interior, cómo quedó la fachada después del derrumbe del techo de 1857 y de la reforma de hacia 1884— queda en
 * `verificar`.
 */
import { rectanguloPx } from './marco.js'

const ZINC = 0x9aa3a6 // TONO.ZINC (src/hitos/piezas.js): los datos no cargan las piezas
const PIE = 0.3048 // el pie inglés: el mismo artículo mide el solar en «pies ingleses»
const RELEA = 'http://web.archive.org/web/20181103173123/http://eprints.ucm.es/15888/1/JMSG_Edificios_teatrales_Monagas_RELEA_29.pdf'
const TACCONI = 'https://argus-a.org/archivos-dinamicas/los-edificios-teatrales-en-la-caracas.pdf'
const AZPARREN = 'https://tropicoabsoluto.com/2019/08/24/panorama-del-teatro-venezolano-en-el-siglo-xix-i/'

/** Lo que dice Briceño (DASP, 25-10-1854), en metros, y lo que no dice, marcado. */
export const TEATRO_CARACAS = Object.freeze({
  solarFrente: 83 * PIE, solarFondo: 116 * PIE, // 25,30 × 35,36 m: el solar del contrato, en el mismo artículo
  ancho: 22, fondo: 30.5, // el recuadro del plano de Razetti de 1911: el edificio dentro del solar
  altoCentral: 30 * PIE, anchoCentral: 23 * PIE, // 9,14 × 7,01 m: «un cuerpo de 23 piés […] y de 30 en direccion vertical»
  altoAzotea: 18.5 * PIE, retranqueo: 8 * PIE, // 5,64 m y 2,44 m: las dos azoteas que «cierran el frente»
  fondoEntrada: 7, // el corredor de entrada bajo las azoteas: sin fuente, es reparto del modelador
  altoPretil: 1.1, // los «dos pretiles con balaustradas de hierro» del frente descubierto: alto sin fuente
})
const T = TEATRO_CARACAS
// el fondo construido empieza detrás del frente descubierto (el retranqueo de las azoteas) y llega al fondo del edificio
const fondoSala = T.fondo - T.retranqueo - T.fondoEntrada
// La línea de fachada sur de la manzana del mapa (U1772-0096), de oeste a este: de (9142,7 · 6483,6) a
// (9390,8 · 6529,4). +a corre al este por esa calle y +b entra hacia el sur, a la calzada de la Este 1.
const marco = { x: 9278.7, y: 6471.7, eje: [0.98338, 0.18154] }
const SUR = [0, 1] // la fachada mira a la calle Este 1, al sur

const bFrente = T.solarFondo / 2 // el borde sur del solar: la línea de fachada
const bEntrada = bFrente - T.retranqueo - T.fondoEntrada / 2
const bSala = bFrente - T.retranqueo - T.fondoEntrada - fondoSala / 2
const fondoCentral = 2.9
const bCentral = bFrente - fondoCentral / 2 // el cuerpo central avanza hasta la línea de la calle

const solar = [rectanguloPx(marco, T.solarFrente, T.solarFondo)]

export const teatroCaracas = Object.freeze({
  id: 'teatro-caracas', nombre: 'Teatro Caracas', ...marco, nace: 3, muere: 5,
  planta: [rectanguloPx(marco, T.ancho, T.fondo, 0, bFrente - T.fondo / 2)],
  suprime: solar, sinArboles: solar, solarCompleto: true, conservaLoQueLoSobrevive: true,
  partes: [
    // «dos azoteas con cornizas y barandas de hierro á una altura desde el pavimento de 18 y medio piés»
    { tipo: 'cuerpo', a: 0, b: bEntrada, largo: T.ancho, ancho: T.fondoEntrada, alto: T.altoAzotea, techo: 'plano' },
    // la sala y el escenario, bajo «una estructura de hierro circular» con «planchas acanaladas de hierro»
    { tipo: 'cuerpo', a: 0, b: bSala, largo: T.ancho, ancho: fondoSala, alto: T.altoCentral, altoTecho: 3.4, techo: 'cuatro', teja: ZINC },
    // «un cuerpo de 23 piés medidos horizontalmente y de 30 en direccion vertical», sobre la línea de la calle
    { tipo: 'cuerpo', a: 0, b: bCentral, largo: T.anchoCentral, ancho: fondoCentral, alto: T.altoCentral, techo: 'plano' },
    // «tres altas puertas de cedro dan acceso al edificio»
    { tipo: 'ventanas', a: 0, b: bFrente, mira: SUR, largo: 6.2, n: 3, y: 0, ancho: 1.5, alto: 4.2, arco: false },
    // «dos ventanillas ovaladas por la parte superior» a cada extremo del corredor de entrada
    ...[-1, 1].map((lado) => ({
      tipo: 'ventanas', a: lado * (T.ancho / 2 - 2.6), b: bFrente - T.retranqueo, mira: SUR,
      largo: 1.6, n: 1, y: 2.4, ancho: 1.3, alto: 1.6, arco: true,
    })),
    // «dos pretiles con balaustradas de hierro» en el frente descubierto, a los lados del cuerpo central
    ...[-1, 1].map((lado) => ({
      tipo: 'cuerpo', a: lado * (T.anchoCentral / 2 + (T.ancho / 2 - T.anchoCentral / 2) / 2), b: bFrente - 0.3,
      largo: T.ancho / 2 - T.anchoCentral / 2, ancho: 0.4, alto: T.altoPretil, techo: 'plano',
    })),
  ],
  fuente: `Alzado y solar: Mariano de Briceño, «Teatro de Caracas», Diario de Avisos y Semanario de las Provincias, 25-10-1854, p. 2, 1.ª-2.ª col., transcrito por José María Salvador González, «Edificios teatrales en Venezuela durante el gobierno de los hermanos Monagas», RELEA 29 (2009), pp. 94-96 (${RELEA}): fachada de «un cuerpo de 23 piés medidos horizontalmente y de 30 en direccion vertical», dos azoteas con cornisas y barandas de hierro a 18 y medio pies del pavimento y corridas 8 pies hacia adentro de la línea de la calle, dos pretiles con balaustradas de hierro en el frente descubierto, dos ventanillas ovaladas y tres altas puertas de cedro, techo de la sala de estructura de hierro circular con planchas acanaladas sobre 16 pilastras de mampostería, y solar de 83 × 116 pies ingleses; el solar coincide con Bruno Tacconi Botter, Argus-a (2014) (${TACCONI}); huella: recuadro n.º 35 del plano de Mestre de 1889 y recuadro rojo «Teatro Caracas — E. 1 — Veroes á Ibarra» del plano de Razetti de 1911, leídos sobre los planos calzados del repositorio (docs/teatro-caracas-georreferencia.json); inauguración el 22-10-1854 e incendio del 1-4-1919: Leonardo Azparren Giménez (${AZPARREN})`,
  verificar: [
    'La descripción de Briceño es del edificio RECIÉN TERMINADO, en 1854, y el hito va en 1889 y 1911. En medio pasaron dos cosas: el 25-9-1857 se derrumbó el techo de hierro sobre la platea, las galerías y los sofás (Salvador González, que cita el DASP del 26-9-1857), y hacia 1884 o 1886 hubo una reforma «en su totalidad» (Peñín da 1884; un blog, la reapertura el 14-3-1886). No se halló ninguna descripción del edificio después de esas obras: lo que se dibuja es el estado de 1854.',
    'Las cotas están en «piés». El mismo artículo mide el solar en «pies ingleses» (83 × 116), así que se toman todas como pies ingleses de 0,3048 m. Si fueran pies castellanos (0,2786 m), el cuerpo central mediría 8,36 m y no 9,14: una diferencia de 0,8 m que ninguna fuente resuelve.',
    'La altura de la sala NO está documentada. Se le da la del cuerpo central de la fachada (9,14 m), que es la cota más alta que sí está medida, más un techo de 3,4 m por la «estructura de hierro circular». Por dentro había cuatro niveles de público (platea, dos órdenes de sofás con una tercera hilera, 26 palcos y una galería semicircular sobre doce columnitas de hierro), que no se modelan.',
    'La huella: las tres medidas no coinciden y el criterio escrito es este. El solar del contrato (83 × 116 pies ingleses = 25,3 × 35,4 m) es dato escrito y se toma como RECINTO. El recuadro de Razetti de 1911 (21,9 × 30,4 m leídos, 22 × 30,5 en el modelo) se toma como EDIFICIO, porque cabe dentro del solar dejando los callejones laterales que la reseña describe («dos callejones laterales descubiertos para desahogo del auditorio, unidos por la parte posterior»): quedan 1,65 m a cada lado y 4,9 m al fondo. El recuadro de Mestre de 1889 (31 × 34 m leídos) es MAYOR que el solar escrito y no se usa para la planta: el calce de 1889 cierra con p90 de 12,9 m, del orden de la diferencia.',
    'El ancho de los callejones (1,65 m) sale de la resta, no de una fuente; Briceño no los mide.',
    'Lugar: el solar se apoya a 0,5 m de la línea de fachada sur de la manzana del mapa (U1772-0096), la de la calle Este 1, centrado donde los dos planos ponen el teatro. Su centro queda en (9278,7 · 6471,7), a 1,0 m del punto que la marca tenía desde #256.',
    'La fachada mira al sur, a la Este 1: lo dicen las dos leyendas («sobre la acera norte de la Este 1» en 1889; «E. 1 — Veroes á Ibarra» en 1911) y el retranqueo de las azoteas «hacia adentro de la línea del frente de la calle».',
    'El reparto en corredor de entrada (7 m) y sala (24 m) es del modelador: Briceño da la platea (54 × 44 pies, en forma de lira) y el escenario (48 × 21 pies), no el fondo del vestíbulo.',
    'No se halló NINGUNA imagen del exterior con autoría, fecha y licencia establecidas. El propio Salvador González escribe en 2009 «a falta de otros documentos visuales y escritos sobre ese desaparecido Teatro de Caracas». Circula un grabado rotulado «Teatro de Caracas 1877» en un blog, sin autor ni licencia y sin que ninguna fuente independiente lo identifique: no se usa y no se sube.',
    'Las balaustradas y barandas de hierro van como pretiles macizos; las puertas de cedro y las ventanillas ovaladas, como vanos rectos y de medio punto. El color es la cal de los demás hitos; de qué color era el teatro no lo dice ninguna fuente.',
    'Muere en la época de 1936: el incendio fue el 1-4-1919 y el plano de 1936 ya no lo dibuja. Lleva conservaLoQueLoSobrevive para que las casas genéricas que le sobreviven no desaparezcan para siempre al quitarle sus épocas.',
    'No se dibuja nada de lo que hubo antes de 1854 ni de lo que quedó después de 1919: en 1772 y 1843 no hay teatro, y qué se hizo en el solar después del incendio no se halló.',
  ],
})
