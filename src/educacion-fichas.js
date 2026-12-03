/**
 * Las fichas de tres edificios de la educación (#356, #360, #375). Mismo formato que src/fichas-datos.js, que las
 * importa: viajan en su bloque, no en el JS de entrada. Las marcas están en src/educacion-datos.js.
 */
export const FICHAS_EDUCACION = Object.freeze({
  'colegio-tarbes': {
    textos: [
      [4, 'El Colegio San José de Tarbes, en El Paraíso. El edificio lo diseñó el ingeniero y arquitecto Juan Hurtado Manrique como Palacio de la Exposición del Concurso Agrícola e Industrial, y en 1902 se lo entregaron a las Hermanas de San José de Tarbes para su colegio de niñas, que desde 1891 funcionaba en un local de la plaza Capuchinos. El plano de Razetti de 1911 lo marca en rojo con el número 35, «Colegio San José de Tarbes.—Av. de El Paraíso». Lo que ves es la planta del plano de 1936, un cuerpo de dos plantas alrededor de un patio: en esta zona el plano de 1911 está tan corrido que su bloque cae al otro lado de la avenida.'],
      [5, 'El plano del DCN dibuja el colegio entero: un cuerpo de unos 63 por 37 m con un patio en el medio, y alas y cuerpos sueltos al oeste y al sur que no se modelan, porque no se sabe qué eran. Como el colegio ocupa más de la mitad de la manzana que dibuja el plano, la regla de que ningún edificio quede sobre una manzana la retira entera, y con ella esas alas. La Guía de Arquitectura de Caracas lo describe con corredores perimetrales, rodeado de jardines, con columnas toscanas pareadas en el corredor alto; nada de eso se dibuja, y las alturas son una estimación.'],
    ],
    hoy: 'En el mismo solar funciona hoy un Colegio San José de Tarbes, según OpenStreetMap, y la Guía de Arquitectura de Caracas lo tiene fichado como obra de Hurtado Manrique con una capilla de Carlos Guinand Sandoz de 1961. No se verificó aparte en qué estado está el edificio.',
    dudas: 'La fecha de la obra no está clara: la Fundación Arquitectura y Ciudad dice que estaba concluida en 1889, que se diseñó «una década antes» de 1902 y que se construyó durante el gobierno de Joaquín Crespo; la Guía de Arquitectura de Caracas la fecha en 1895. El plano de 1889 no llega hasta El Paraíso, así que el mapa lo muestra desde 1911. En 1911 va la planta de 1936: el bloque de Razetti tiene un tamaño parecido pero cae unos 86 m al noreste, y que el edificio ya tuviera esa planta no está probado. No se halló ninguna altura publicada.',
  },
  'liceo-fermin-toro': {
    textos: [
      [6, 'El Liceo Fermín Toro, entre las esquinas de Marcos Parra y Solís, sobre la quebrada de Caroata. Lo proyectó el arquitecto Cipriano Domínguez y se construyó entre 1943 y 1946; se inauguró el 15 de diciembre de 1946. Antes el liceo funcionaba en una casona remodelada entre Reducto y Glorieta. El plano del DCN de 1946 lo dibuja como lo describe la Guía de Arquitectura de Caracas: un cuerpo largo al este, del que salen tres cuerpos paralelos hacia el oeste con patios entre ellos, y al sur el del auditorio. Tres pisos en las aulas y dos en lo complementario: el mapa pone los dos pisos en el cuerpo del sur, porque ninguna fuente dice cuál es.'],
    ],
    hoy: 'Restaurado en 2006, según la Guía de Arquitectura de Caracas, que lo cuenta entre el patrimonio arquitectónico moderno de la ciudad.',
    dudas: 'El plano de 1946 sale de fotos aéreas de ese año y el liceo se inauguró en diciembre: no se sabe si la obra estaba terminada cuando se tomaron. La planta se leyó a ojo sobre el plano y va en rectángulos, sin los resaltos del frente ni el remate redondo del auditorio. Ninguna fuente da alturas ni dice qué cuerpo tiene dos pisos.',
  },
  'palacio-educacion': {
    textos: [
      [5, 'En el ángulo noreste de la esquina del Conde, donde estuvo la casona del Conde de San Javier, el plano de 1936 raya un edificio de unos 30 m de lado y lo rotula «MIN. DE EDUCACION». La obra del palacio nuevo empezó en 1935, y su primera fase fue demoler la casona: el plano no dice si lo que dibuja es la casona o la obra empezada, así que aquí no ves ningún edificio, solo el nombre.'],
      [6, 'El Palacio de Educación Nacional, terminado en 1938, de los ingenieros Guillermo Salas y Armando Vegas: cuatro pisos alrededor de un patio central techado con una gran cubierta de vidrio, con fachadas art déco. Lo que ves es un bloque de cuatro pisos sobre el rectángulo que el plano de 1936 dibuja en la esquina, porque el plano de 1946 no lo dibuja; el patio y las fachadas no se modelan.'],
    ],
    hoy: 'La Biblioteca Metropolitana «Simón Rodríguez», que abrió allí en 1983 según la Fundación Arquitectura y Ciudad.',
    dudas: 'Que el rectángulo rayado de 1936 sea la planta del palacio no está probado: el edificio de hoy, en OpenStreetMap, mide unos 36 por 32,5 m y se extiende unos 10 m más al este. Según la Guía de Arquitectura de Caracas, la obra se decretó en 1934 como Palacio de Agricultura y después se destinó al Ministerio de Educación Nacional, y el edificio se reformó entre 1981 y 1983 para la biblioteca: la planta de hoy puede no ser la de 1938. De la demolición de la casona no se sabe el mes. Ninguna fuente da alturas.',
  },
})
