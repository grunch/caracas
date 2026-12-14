/**
 * Las fichas de los caminos de salida del plano de 1889 (#270). Mismo formato que src/fichas-datos.js, que las reúne:
 * viajan en su bloque, no en el JS de entrada. Las marcas están en src/caminos-datos.js y la franja, en
 * src/hitos/datos/caminos-1889.js. Lo que sale de cada fuente, con cita y página, está en
 * docs/caminos-avenidas-evidencia.md.
 */
export const FICHAS_CAMINOS = Object.freeze({
  'camino-viejo-la-guaira': {
    textos: [
      [3, 'El plano de Mestre de 1889 dibuja con doble línea un camino recto que baja del borde norte de la hoja, entre la quebrada de Los Padrones y el Catuche, hasta La Pastora, y lo rotula «Camino viejo de la Guaira». Es el camino colonial a La Guaira: según Rogelio Altez (2008), un camino «usado por recuas de mulas y gente a pie», cuyo «nombre formal fuese el de Camino Real». No es la carretera de carruajes de 1837 a 1845, que el mismo plano rotula aparte, «Camino de la Guayra», por Las Tinajitas hacia Catia. Lo que ves es una franja de tierra sobre el eje del plano, desde el borde de la hoja hasta donde empiezan las casas de La Pastora.'],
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
