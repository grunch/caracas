/**
 * El Hotel Majestic (issue #103): abierto el 30-12-1930 frente al Teatro Municipal y la antigua plaza de San
 * Pablo (plaza José Gregorio Monagas), demolido el 8-3-1949 para el Centro Simón Bolívar. Va en 1936 y 1946.
 *
 * El solar sale de tres fuentes que coinciden (docs/issue-103-caracas.md § El solar):
 * - la FAC («Hoteles Nacionales») da el lote: 473 m², 33,96 m de frente a la plaza Monagas y 13,93 m sobre la
 *   calle Sur 4, con la torre en la esquina del lote, en diagonal con el Teatro Municipal;
 * - el plano de 1946 (fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn, calzado con tools/geo/mapa_1946.py)
 *   dibuja en esa manzana un volumen de ese mismo ancho que sobresale hacia la plaza en la esquina de la
 *   calle Sur 4 (el brazo sureste del polígono «resto-sur» de tools/geo/referencias/1946-avenida-bolivar.json);
 * - la fotografía de Van de Poll (1948), tomada desde el pórtico del teatro, muestra la fachada larga sobre la
 *   plaza, la estatua de Monagas delante y la torre cupulada en el extremo de la calle Sur 4.
 *
 * El marco: el origen es el centro del lote; el eje es el del damero; a corre por el frente (al este) y b
 * hacia el sur (la plaza). Alturas sin fuente: lo no medido queda en `verificar`.
 */
import { EJE_DAMERO, rectanguloPx } from './marco.js'

export const MARCO = Object.freeze({ x: 8388, y: 7557, eje: EJE_DAMERO })
/** El lote de la FAC, en metros. */
export const LOTE = Object.freeze({ frente: 33.96, fondo: 13.93 })

const solar = [rectanguloPx(MARCO, LOTE.frente, LOTE.fondo)]

export const hotelMajestic = Object.freeze({
  id: 'hotel-majestic', nombre: 'Hotel Majestic', ...MARCO, nace: 5, muere: 0,
  planta: solar, suprime: solar, sinArboles: solar, solarCompleto: true,
  partes: [{ tipo: 'hotelMajestic', frente: LOTE.frente - 0.46, fondo: LOTE.fondo - 0.43 }],
  fuente: 'FAC, Hoteles Nacionales (lote de 473 m², 33,96 m de frente a la plaza Monagas y 13,93 m sobre la calle Sur 4; adaptación de dos edificios por Manuel Mujica Millán; cuatro pisos y un quinto parcial): https://fundaayc.com/2019/11/17/hoteles-nacionales-2/; inauguración 30-12-1930: https://fundaayc.com/2013/09/14/1930-inauguracion-del-hotel-majestic/; demolición 8-3-1949: https://fundaayc.com/2013/11/04/1949%E2%80%A2-demolicion-del-hotel-majestic/; volumen que sobresale hacia la plaza en el plano de 1946 (fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn); fotografía de Willem van de Poll, 1948, CC0 (fuentes/imagenes/1948-commons-hotel-majestic)',
  verificar: [
    'El lote mide lo que publica la FAC; su posición exacta se fijó sobre el brazo sureste del polígono «resto-sur» del plano de 1946 (leído a ±5 px, unos 3 m) y la esquina de la calle Sur 4. No hay plano parcelario.',
    'Ninguna altura está medida: la planta baja de 4,4 m, los cuatro pisos de 3,3 m y la torre son interpretativos, a partir de los cinco niveles y las proporciones de la foto de 1948.',
    'La composición de los dos edificios adaptados no se diferencia: las fachadas se unificaron (FAC) y la foto muestra un frente continuo. El quinto piso parcial no se modela aparte: no hay fecha ni planta de ese añadido.',
    'Balcones, toldos, la figura del remate de la cúpula y las fachadas norte y oeste (sin fotografía) no se modelan; esas caras van lisas.',
    'El hotel sigue en pie en la época de 1946: las fotos de 1948 lo muestran intacto y la demolición es de 1949 (docs/issue-276-avenida-bolivar.md). La ficha cuenta la demolición.',
    'El lote asoma un poco del contorno de su manzana (U1772-0052) por el lado de la calle Sur 4: las dos esquinas de ese costado quedan 0,5 m y 1,8 m fuera del contorno con el que mide R13, que ya está retirado 1 m de la línea de calle, o sea unos 0,8 m fuera de la línea de calle en la esquina peor. Es menos que el ±3 m de la lectura del plano de 1946 y menos que el grosor del trazo de la manzana en el escaneo de 1936; correrlo hacia el oeste sacaría la torre de la esquina de Sur 4 que describe la FAC. R13 lo mide igual como «chico» y la manzana se conserva.',
  ],
})
