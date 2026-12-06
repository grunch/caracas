/**
 * Las fichas de los cementerios Británico y Alemán de Quinta Crespo (#568). Mismo formato que src/fichas-datos.js,
 * que las importa: viajan en su bloque, no en el JS de entrada. Las marcas están en src/equipamientos-1843-datos.js
 * (la del Británico) y src/cementerios-extranjeros-datos.js (la del Alemán); los hitos, en
 * src/hitos/datos/cementerios-extranjeros.js, con todas las fuentes; las lecturas de los planos, en
 * docs/cementerios-extranjeros-georreferencia.json.
 */
export const FICHAS_CEMENTERIOS_EXTRANJEROS = Object.freeze({
  'cementerio-britanico': {
    textos: [
      [2, 'El camposanto de los protestantes. Los no católicos no podían enterrarse en los cementerios de la ciudad, y en 1834 se abrió este, el primero de los cementerios extranjeros de Caracas (Revista Mañongo, Universidad de Carabobo, 2011, que sigue a Landaeta Rosales); The Saturday Magazine de Londres contó ese año la consagración de la «capilla y cementerio de los residentes protestantes británicos». El plano de Jesurún lo rotula con la q, «Cementerio Britanico», dentro de un recinto de trazo grueso al sur de la calle que después será la Oeste 18, con un cuerpo rayado pegado al muro norte. Lo que ves es ese recinto: un muro bajo, de altura estimada, y el césped.'],
      [3, 'Desde 1853 tiene enfrente, al otro lado de la calle, el cementerio de los alemanes. El 10 de julio de 1876, abierto el General del Sur, un decreto de Guzmán Blanco prohibió enterrar en los demás cementerios, este entre ellos (Fundación Arquitectura y Ciudad). Cerrado no quiere decir desaparecido: el plano de Mestre lo dibuja con su borde verde, la c «Británico».'],
      [4, 'El plano de Razetti lo sigue dibujando, en rojo, con la leyenda «Cementerios». El recinto que ves es el suyo, más chico que el de 1843.'],
    ],
    hoy: 'el sector de Quinta Crespo, en la parroquia Santa Teresa; no se halló qué ocupa hoy el lugar del recinto.',
    dudas: 'Razetti pone en 1911 su q «Ingleses» en el recinto del norte de la Oeste 18 y la r «Alemanes» en el del sur, al revés que Mestre; se sigue a Mestre, porque el británico de 1843 ya estaba al sur, el alemán se compró «frente al cementerio inglés» y el recinto del norte es el que el plano de 1936 deja libre (el alemán se demolió en 1941). Ninguna fuente escrita dice de qué lado de la calle estaba cada uno. El recinto de 1843 mide casi cinco veces el de 1911: no se sabe si era todo cementerio. El cuerpo rayado de 1843 podría ser la capilla, pero es grande para una y no se levanta. La altura del muro es estimada. No se halló cuándo desapareció ni qué se hizo con las tumbas: el plano de 1936 ya trae manzana edificada en su lugar.',
  },
  'cementerio-aleman': {
    textos: [
      [3, 'El cementerio de los comerciantes alemanes. En 1853 la «Sociedad Fraternidad» compró «un terreno al sur de la ciudad, cercano al río Guaire, frente al cementerio inglés», porque los no católicos no podían enterrarse en los cementerios de la ciudad (Fundación Arquitectura y Ciudad; Revista Mañongo, 2011). Estuvo en servicio hasta el 10 de julio de 1876, cuando un decreto de Guzmán Blanco prohibió enterrar fuera del General del Sur. El plano de Mestre lo dibuja con su borde verde y la b «Alemán», con una muesca en el muro norte. Lo que ves es un muro bajo, de altura estimada, y el césped.'],
      [4, 'Razetti dibuja los dos recintos en rojo, con la leyenda «Cementerios», pero cruza las letras: pone los alemanes al sur de la calle. Aquí se sigue a Mestre.'],
      [5, 'El plano de 1936 no lo rotula: deja libre el solar, con cuatro árboles y la muesca del muro norte que dibujaba Mestre, bajo el nombre del sector, «Quinta Crespo». En 1941 se demolió, por «el crecimiento de la ciudad hacia el sur y la afectación de los planes viales» (Fundación Arquitectura y Ciudad).'],
    ],
    hoy: 'el sector de Quinta Crespo, en la parroquia Santa Teresa; el cementerio se demolió en 1941 y no se halló qué ocupa hoy el solar.',
    dudas: 'Que el solar libre de 1936 sea todavía el cementerio es una inferencia: el plano no lo rotula, pero coincide con el b «Alemán» de Mestre y con el q de Razetti, y el cementerio se demolió en 1941. Razetti pone su r «Alemanes» al sur de la calle: se sigue a Mestre (las razones, en docs/cementerios-extranjeros-georreferencia.json). La altura del muro es estimada; ningún plano dibuja la entrada, las tumbas ni la capilla, y no se levantan.',
  },
})
