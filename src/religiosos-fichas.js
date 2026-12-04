/**
 * Las fichas del Convento de Dominicas (#333), de la Casona de San Lázaro (#334) y del Santuario Nacional
 * Expiatorio (#339). Mismo formato que src/fichas-datos.js; viajan en su propio bloque. Las marcas están en
 * src/religiosos-datos.js y las fuentes, en docs/religiosos-integracion.md.
 */
export const FICHAS_RELIGIOSOS = Object.freeze({
  'convento-dominicas': {
    textos: [
      [2, 'El Convento de Dominicas, junto a la esquina de Salas. El plano de Jesurún de 1843 lo pone entre las iglesias de su leyenda, con la letra D, «Conv. de Domínicas», sobre un cuerpo pequeño en blanco, de unos 22 × 12 m, en el frente de la manzana. Desde 1778 había fondos destinados a fundar un convento de dominicas «con cargo de educar y enseñar niñas», y el convento se creó el 19 de julio de 1810, unido a la Casa de Niñas Educandas. Lo que ves es la envolvente de ese cuerpo, con un tejado: ninguna fuente da su forma ni su altura.'],
    ],
    hoy: 'No se sabe qué queda: en la misma esquina estuvo después la Casa de Beneficencia.',
    dudas: 'Solo el plano de 1843 lo nombra. No se sabe si el cuerpo en blanco era la iglesia o la casa de las monjas, si ya estaban en ese solar en 1810, ni qué pasó con el convento después del decreto de 1874 que extinguió los conventos de monjas. Que la Casa de Beneficencia ocupara el antiguo convento lo dice una referencia que no se pudo consultar.',
  },
  'san-lazaro': {
    textos: [
      [2, 'La casona del antiguo hospital de San Lázaro, en el ángulo sureste de la esquina que todavía lleva su nombre. El hospital de lázaros se ordenó en 1752 y su iglesia se levantó en 1757; el oratorio estaba dentro de la casona, con la puerta hacia la plazuela del oeste. El terremoto de 1812 la dañó y los enfermos volvieron a ella en 1824, ya reparada. El plano de 1843 rotula la manzana con la n, «Parque»: la casona fue cuartel de artillería y maestranza. Lo que ves es la casona que dibuja el plano de 1936, sin el edificio del este, porque la fuente dice que cambió poco: un cuerpo macizo al oeste y alas de un piso alrededor del patio arbolado.'],
      [3, 'La Escuela de Artes y Oficios, en los antiguos claustros de San Lázaro: el plano de Mestre la numera 32. Los enfermos ya no estaban aquí: el lazareto quedaba en Sarría.'],
      [4, 'Razetti la marca en rojo con el número 32, «Escuela de Artes y Oficios.—E. 6, esquina San Lázaro».'],
      [5, 'El plano de 1936 rotula el conjunto «Liceo Andrés Bello». En 1932 el liceo funcionaba en una edificación levantada en los jardines de la casona, y en la casona seguía la Escuela de Artes y Oficios, que en julio de 1936 pasó a llamarse Escuela Técnica Industrial. El edificio nuevo son las dos alas del este, de dos pisos: el plano de 1911 todavía no las incluye.'],
      [6, 'En 1945 el liceo ya estaba en su sede de la avenida México, y el Instituto de Medicina Experimental de la UCV se mudó al edificio del este, donde estuvo hasta 1950. La Escuela Técnica Industrial seguía en la casona vieja.'],
    ],
    hoy: 'No existe: la derribaron en la década de 1950 para abrir la avenida Bolívar. Queda el nombre de la esquina.',
    dudas: 'La planta sale de leer a ojo el plano de 1936; los de 1843, 1889 y 1911 dibujan solo un bloque lleno. Que la casona de 1843 tuviera esa planta, y qué parte es el edificio nuevo, son inferencias de las fuentes. Las alturas salen de dos fotos sin licencia establecida (la fachada modernizada hacia 1940 y la del Instituto hasta 1952). En 1772 no se dibuja: ese plano pone un recinto sin edificar donde iría el cuerpo del oeste. La fundación tiene cuatro fechas en las fuentes (1751, 1752, 1753 y 1757).',
  },
  'santuario-expiatorio': {
    textos: [
      [6, 'El Santuario Nacional Expiatorio, en el costado sur de la calle Oeste 12, de Hospital a Glorieta. Se ordenó en 1909, con un proyecto neogótico de los ingenieros Pedro y Luis Castillo; Alejandro Chataing retomó la obra en 1923 y levantó muros, pilares y el ábside, y volvió a pararse cuando murió, en 1928. En marzo de 1936 estaba parada: el plano de ese año la dibuja rayada en rojo y no se levanta. Manuel Mujica Millán la llevó a tres naves en cruz latina y en 1941 la torre, a los pies, estaba en obra. Lo que ves es la envolvente de la planta en cruz, con la cabecera del deambulatorio: sin torre ni cimborrio, porque ninguna fuente da sus alturas.'],
    ],
    hoy: 'Sigue en pie; fue declarado Monumento Histórico Nacional en 1994. La aguja del cimborrio y el remate de la torre nunca se hicieron.',
    dudas: 'Cuándo se terminó: una tesis dice 1942 y otras fuentes, entre 1946 y 1948. Ninguna altura está publicada, y el plano de 1946 lo dibuja corrido unos 18 m al oeste: se sigue el contorno del plano de 1936, que coincide con el edificio de hoy. Lo que Chataing dejó en pie en 1936 no tiene medidas.',
  },
})
