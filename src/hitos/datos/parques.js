/**
 * El Parque Carabobo (issue #265): la plaza de Guzmán Blanco de 1881, reformada en 1911, 1924 y 1934, al este del
 * casco. No es un edificio: es un suelo propio, la terraza ajardinada que ya usan las plazas del mapa (parte
 * `terraza`, piso `jardin`: caminos en cruz y en X, vuelta del borde y redondel central). Ese dibujo genérico coincide
 * con lo que trazan los tres planos que la dibujan (Mestre 1889, Razetti 1911 y el DCN de 1936:
 * docs/parques-georreferencia.json); el anillo interior de 1911 y 1936, los cuatro recuadros rojos de 1911 y la
 * fuente de Narváez de 1934 no se dibujan, porque ninguna fuente con licencia da su forma. El cuadro es el de los
 * canteros del plano de 1936 más la vuelta del borde; el de 1889 coincide a menos de 3 m. Lo que no tiene fuente
 * queda en `verificar` (docs/issue-265-parques.md).
 *
 * Los Caobos no lleva hito: el plano de 1936 solo dibuja caminos y árboles sueltos, que el mapa ya trae del propio
 * plano (datos/arboles.bin); su marca y su ficha quedan en src/marcas-datos.js y src/fichas-datos.js.
 */
import { rectanguloPx } from './marco.js'

/** El centro de los canteros en el plano de 1936 y el eje de su lado largo, de oeste a este (10,8° al sur del este). */
export const MARCO_CARABOBO = Object.freeze({ x: 11086.4, y: 7809, eje: Object.freeze([0.9821, 0.1882]) })
/** Los canteros del plano de 1936 (rectángulo mínimo del verde) y la vuelta del borde que los rodea. */
export const CANTEROS_M = Object.freeze({ ancho: 107, fondo: 100.6 })
export const BORDE_M = 4 // la acera perimetral del plano, de 3 a 5 m según el lado
/** La terraza: el cuadro completo, en metros (ancho a lo largo del eje, de oeste a este). */
export const CUADRO_M = Object.freeze({ ancho: CANTEROS_M.ancho + 2 * BORDE_M, fondo: CANTEROS_M.fondo + 2 * BORDE_M })

const cuadro = [rectanguloPx(MARCO_CARABOBO, CUADRO_M.ancho, CUADRO_M.fondo)]

const IAM = 'IAM Venezuela, «Fuente Parque Carabobo» (25-11-2015): https://iamvenezuela.org/2015/11/fuente-parque-carabobo/'

export const parqueCarabobo = Object.freeze({
  // Nace en 1889: inaugurada en 1881 como Plaza Carabobo (IAM Venezuela); el plano de Mestre de 1889 la dibuja con
  // sus caminos (plaza E «de Carabobo»). No muere: los planos de 1911, 1936 y 1946 la traen en el mismo cuadro.
  id: 'parque-carabobo', nombre: 'Parque Carabobo', ...MARCO_CARABOBO, nace: 3, muere: 0,
  planta: cuadro,
  // la plaza se camina: en el modo a pie no choca su planta (T33j.7a)
  transitable: true,
  // sin `terraza` de relieve (el shader admite cinco y las cinco están tomadas): la losa de la parte sigue el terreno
  // por su cuenta (plana donde baja, pegada donde sube; src/hitos/partes.js) y el cuadro baja 4 m hacia el sureste
  // lo que el hito reserva: el cuadro mismo. Los árboles no se quitan: es un parque.
  suprime: cuadro,
  // Solo el suelo: la terraza ajardinada genérica de las plazas, sin verja, estatuas, bustos, bancos ni la fuente.
  partes: [{ tipo: 'terraza', nace: 3, ancho: CUADRO_M.ancho, fondo: CUADRO_M.fondo, piso: 'jardin' }],
  fuente: `${IAM} (inaugurada por Guzmán Blanco en 1881 como Plaza Carabobo; remodelada en 1911, 1924 y 1934; en 1934 Carlos Raúl Villanueva añadió caminos intermedios, bustos, 32 bancos y 24 luminarias, y la fuente se encargó a Francisco Narváez); plano de Mestre de 1889 (plaza E «de Carabobo»: ocho caminos radiales desde un redondel central); plano de Razetti de 1911 (plaza Z: diagonales, cruz y anillo interior; cuatro recuadros rojos sin rótulo); plano DCN de 1936 (rótulo «Parque Carabobo»: diagonales, cruz, anillo y redondel central; canteros de 107 × 100,6 m); plano DCN de 1946 (el mismo cuadro, en verde)`,
  verificar: [
    'El piso es el dibujo genérico de las plazas del mapa (caminos en cruz y en X, vuelta del borde y redondel central de 9,5 m), no un calco de cada plano: coincide con los ocho radiales de 1889 y con las diagonales y la cruz de 1911 y 1936, pero no dibuja el anillo interior de 1911 y 1936 ni distingue las tres reformas.',
    'La fuente de Francisco Narváez (1934) no se dibuja: no hay imagen con licencia establecida ni medidas publicadas; en 1936 y 1946 el redondel central queda vacío. Tampoco los bustos, los bancos ni las luminarias de 1934, ni lo que hubiera en el centro antes (IAM Venezuela no lo dice).',
    'Landaeta Rosales (1908) dice que la plaza de la Candelaria se llamó Carabobo desde 1877 y tuvo la estatua de José Gregorio Monagas desde 1881: se cotejó (#388) y habla de la plaza de la iglesia («esta plaza de Carabobo ó de Candelaria»), no de este parque, así que no se usa aquí.',
    'Los cuatro recuadros rojos que el plano de 1911 dibuja en los canteros no están identificados (el rojo es el color de los edificios públicos de ese plano): no se dibujan.',
    'El cuadro es el rectángulo mínimo de los canteros del plano de 1936 (107 × 100,6 m) más una vuelta de 4 m; el plano de 1889 da 99,9 × 108,9 m centrado 3 m más al sur. No es mensura. El eje (10,8° al sur del este) difiere 1,3° del damero del centro.',
    'Terraza a nivel con zócalo, como la Plaza Bolívar: ninguna fuente dice si la plaza tenía desnivel, escalinatas o verja.',
    'La reforma de 1924 no deja rastro en los planos del catálogo (no hay plano entre 1919 y 1935 calzado): el mapa pasa del trazado de 1911 al de 1936 sin etapa intermedia.',
  ],
})

export const parques = Object.freeze([parqueCarabobo])
