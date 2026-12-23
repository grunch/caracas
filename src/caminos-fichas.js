/**
 * Las fichas de los caminos de salida de los planos de 1843 y 1889 (#270). Mismo formato que src/fichas-datos.js, que las reúne:
 * viajan en su bloque, no en el JS de entrada. Las marcas están en src/caminos-datos.js y la franja, en
 * src/hitos/datos/caminos-1843.js y caminos-1889.js. Lo que sale de cada fuente, con cita y página, está en
 * docs/caminos-avenidas-evidencia.md.
 */
export const FICHAS_CAMINOS = Object.freeze({
  'camino-de-catia-1843': {
    textos: [
      [2, 'La leyenda del plano de Jesurún de 1843 enumera el «Camino de Catia» con un signo propio, una z con tilde. En el dibujo ese signo está al noroeste de la ciudad, en la punta de una línea punteada que baja al sureste, distinta de las líneas de la cuadrícula, que corren casi de oeste a este. Lo que ves es una franja de tierra sobre esa línea, unos 560 metros, desde el signo hasta donde el punteado se junta con la cuadrícula, antes de las primeras manzanas.'],
    ],
    dudas: 'El ancho de la franja (4 metros) no es una medida: el plano dibuja el camino con una sola línea punteada. El eje lleva el error del calce del plano (18 metros en el 90 % de los puntos de control), y fuera de la ciudad puede ser mayor. La leyenda da el signo como de lectura dudosa. No se sabe si es el camino de Catia de 1772, que el plano de ese año dibuja más al sur, ni qué relación tiene con la carretera a La Guaira, que en 1843 estaba en obra. Más allá de donde se junta con la cuadrícula, el plano no deja ver si el camino seguía esa línea.',
  },
  'camino-de-sabana-grande-1843': {
    textos: [
      [2, 'La leyenda del plano de Jesurún de 1843 enumera el «Camino de Sabana Grande» con la letra y. En el dibujo la y está en el borde este de la hoja, junto al camino que sale de la Alcabala de Candelaria, cruza el Anauco por su puente y sigue al este entre huertas, con dos líneas. Lo que ves es una franja de tierra sobre ese camino, unos 580 metros, desde el otro lado del puente hasta poco antes del borde del dibujo. En 1889 el plano de Mestre dibuja el mismo camino en el mismo lugar.'],
    ],
    dudas: 'El ancho de la franja (4 metros) no es una medida: el plano dibuja las dos líneas a unos 11 metros, que es su signo. Este tramo queda fuera de la parte del plano que se pudo calzar sobre el de 1936: su lugar es una extrapolación, que el plano de 1889 confirma a menos de 18 metros. En los últimos 50 metros antes del borde el dibujo de 1843 se curva al sureste y se aparta del de 1889, y no se dibuja. El puente no se modela, y no se sabe cómo era. Que sea el camino que el plano de 1889 llama «Camino de Petare», más al este, es una inferencia por el rumbo.',
  },
  'camino-de-la-vega-1843': {
    textos: [
      [2, 'La leyenda del plano de Jesurún de 1843 enumera el «Camino de la Vega» con una +. En el dibujo la + está en el margen oeste de la hoja, sobre un camino que sale de las manzanas de San Juan y sigue al oeste-suroeste entre dos líneas. Lo que ves es una franja de tierra sobre ese camino, unos 290 metros: el tramo más cercano a la ciudad.'],
    ],
    hoy: 'los alrededores de la avenida San Martín, entre Capuchinos y Palo Grande.',
    dudas: 'El ancho de la franja (4 metros) no es una medida. El camino seguía al oeste hasta la +, pero ahí no hay puntos que permitan ponerlo sobre el plano de 1936, y no se dibuja. El eje lleva el error del calce del plano (18 metros en el 90 % de los puntos de control).',
  },
  'camino-viejo-la-guaira': {
    textos: [
      [3, 'El plano de Mestre de 1889 dibuja con doble línea un camino recto que baja del borde norte de la hoja, entre la quebrada de Los Padrones y el Catuche, hasta La Pastora, y lo rotula «Camino viejo de la Guaira». Es el camino colonial a La Guaira: según Rogelio Altez (2008), un camino «usado por recuas de mulas y gente a pie», cuyo «nombre formal fuese el de Camino Real». No es la carretera de carruajes de 1837 a 1845, que el mismo plano rotula aparte, «Camino de la Guayra», por Las Tinajitas hacia Catia. Lo que ves es una franja de tierra sobre el eje del plano, desde el borde de la hoja hasta donde termina el dibujo del camino, junto a «la Represa», en La Pastora.'],
    ],
    hoy: 'la subida de La Pastora hacia la Puerta de Caracas; montaña arriba sigue el hoy llamado Camino de los Españoles.',
    dudas: 'El ancho de la franja (4 metros) no es una medida: el plano dibuja las dos líneas a unos 8 metros, que es su signo, y ninguna fuente da el ancho. El eje lleva el error del calce del plano (13 metros en el 90 % de los puntos de control), y al norte de La Pastora puede ser mayor. El plano de 1772 dibuja su camino de La Guaira unos 125 metros al este, y el de 1911 pone la calle de la Puerta de Caracas de 25 a 50 metros al oeste: no se sabe cuál acierta. En el dibujo de 1843 la letra v señala dos edificios rayados a ambos lados del camino junto a la z. Ese sector queda fuera del calce con la hoja de 1936.',
  },
  'camino-de-petare': {
    textos: [
      [3, 'El plano de Mestre de 1889 dibuja con doble línea la calle que sale de la ciudad al este-sureste, al sur del Ferrocarril Central, y donde se acaba el dibujo la rotula «Camino de Petare». Lo que ves es una franja de tierra en el tramo que el plano dibuja más allá de la última manzana, unos 140 metros, entera, como la dibuja el plano; hasta el borde de la hoja el plano solo pone el nombre.'],
    ],
    hoy: 'los alrededores de las avenidas Quebrada Honda y Libertador, a unos 50 metros del eje.',
    dudas: 'El ancho de la franja (4 metros) no es una medida, y el eje lleva el error del calce del plano. El agua que ves donde el camino la cruza es la quebrada Canoa del plano de 1936, puesta ahí como referencia: el plano de 1889 no dibuja ni la quebrada ni un puente, y el de Razetti de 1911 dibuja una quebrada unos 50 metros al oeste. No se sabe si había puente, vado o alcantarilla, ni por dónde corría el agua en 1889. Que sea el «Camino de Sabana Grande» que enumera la leyenda de 1843 es una inferencia por el rumbo. La fecha de la Carretera del Este es dudosa: Cilento la da inaugurada en mayo de 1875 y la Fundación Arquitectura y Ciudad, oficialmente el 12 de marzo de 1947.',
  },
})
