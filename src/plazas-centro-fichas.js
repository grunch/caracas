/**
 * Las fichas de las plazas de Capuchinos, Washington y Falcón (#389, #390, #391). Mismo formato que
 * src/fichas-datos.js, que las importa: viajan en su bloque, no en el JS de entrada. Las marcas están en
 * src/plazas-centro-datos.js.
 */
export const FICHAS_PLAZAS_CENTRO = Object.freeze({
  'plaza-capuchinos': {
    textos: [
      [2, 'La plaza frente al solar de San Juan. Según Landaeta Rosales (1907), se llamó primero del León, por una pila de piedra en forma de columna con un león grabado; después de Capuchinos, por el hospicio de los frailes, y desde 1834 de San Juan, por el templo. El texto al pie del plano de 1843 la cuenta entre las plazas, «mas grande que las anteriores pero de una forma irregular i sin empedrado», y el plano la deja abierta, con un círculo donde estaba la pila. Lo que ves es un suelo de tierra con el cuadro de la plaza de 1936.'],
      [3, 'Desde 1875, cuando se le puso baranda, se llamó de Abril; la pila de mármol del fauno, montada en 1858 y rota en 1869, volvió a su sitio con la baranda (Landaeta Rosales). El 28 de octubre de 1881 se inauguró en ella la estatua del general Ezequiel Zamora. El plano de 1889 la rotula «27 de Abril» (H) y la pinta de verde, el color de todas sus plazas. Lo que ves es el suelo ajardinado genérico de las plazas del mapa; la estatua no se levanta.'],
      [4, 'El plano de Razetti de 1911 la lista como «R Abril», en la calle Sur 8, con el monumento «de Zamora», y la dibuja como un triángulo verde entre la avenida y la iglesia.'],
      [5, 'El plano DCN de 1936 la rotula «Plaza de Capuchinos» y le dibuja canteros alrededor de un redondel central, en un trapecio con la punta al norte. La Fundación Arquitectura y Ciudad cuenta que entre 1929 y 1930 se taló parte de su vegetación, se le pusieron pérgolas, una pequeña torre (el «palomar») y la primera estatua de Andrés Bello en Caracas. La terraza que ves es el mayor rectángulo que cabe en ese trapecio, de 57,75 por 26,4 metros, apoyado en su borde sur: la punta norte y la cuña del este quedan como calle.'],
      [6, 'El plano DCN de 1946 la rotula «PLAZA DE CAPUCHINOS», con la misma forma.'],
    ],
    hoy: 'la Plaza Capuchinos, frente a la iglesia de San Juan Bautista, más chica desde que se abrió la avenida San Martín en los años cincuenta.',
    dudas: 'La terraza no cubre toda la plaza: es un rectángulo y la plaza de 1936 es un trapecio, así que quedan fuera la punta norte y la cuña del este (el 40 %). En 1889 el triángulo verde es más grande y llega más al este; el mapa usa la forma de 1936 en todas las épocas. No se dibujan la pila del León, la fuente del fauno, la baranda, la estatua de Zamora, el «palomar» ni la estatua de Bello: ninguna fuente da sus medidas. La plaza no se marca en 1772: el plano deja abierto un espacio más grande y sin forma, y la Fundación Arquitectura y Ciudad fecha en 1776 su primer nombre. Esa misma fuente dice que desde 1881 se llamó Plaza Zamora, pero los planos de 1889 y 1911 la siguen llamando de Abril. Las fechas de la avenida San Martín no coinciden (1952 según la guía «Caracas del valle al mar»; 1954–1955 según la Fundación).',
  },
  'plaza-washington': {
    textos: [
      [3, 'La plaza al sur de la iglesia de Santa Teresa. Según Wikipedia, la estatua de George Washington, obra de William Rudolf O’Donovan, se levantó en 1883, en el centenario de Bolívar, y el lugar se llamó oficialmente Plaza Washington desde 1888. El plano de 1889 la rotula «Washington» (G) y le dibuja caminos en cruz y en X desde un centro, hasta la calle de Cipreses. Lo que ves es el suelo ajardinado genérico de las plazas del mapa, con el cuadro de la plaza de 1936; la estatua no se levanta.'],
      [4, 'En 1905 se inauguró al sur el Teatro Nacional, y en 1911 el teatro ocupa la franja sur que el plano de 1889 pintaba como plaza. El plano de Razetti de 1911 la lista como «O Washington», en la avenida Sur, con el monumento «de Washington», y la dibuja como un cuadro verde con el monumento en rojo entre la iglesia y el teatro.'],
    ],
    hoy: 'la plaza entre la basílica de Santa Teresa y el Teatro Nacional. La estatua de Washington está en la Plaza Washington de El Paraíso.',
    dudas: 'La estatua de Washington no se dibuja: ninguna fuente consultada publica su altura ni la del pedestal, y no se halló vista de época con licencia. En 1889 la plaza llegaba hasta la calle de Cipreses, donde en 1905 se levantó el teatro: esa franja no se dibuja, porque el mapa usa el cuadro de 1936 en todas las épocas. No hay que confundirla con la Plaza Washington de El Paraíso, adonde se llevó la estatua en 1921.',
  },
  // la misma plaza desde 1936, con el nombre del rótulo de ese plano (la marca está en src/marcas-datos.js)
  'plaza-henry-clay': {
    textos: [
      [5, 'La que fue Plaza Washington: el 19 de abril de 1921 la estatua se llevó a El Paraíso (Wikipedia; Fundación Arquitectura y Ciudad). El plano DCN de 1936 rotula el lugar «Plaza Henry Clay» y le dibuja canteros verdes entre la iglesia de Santa Teresa y el Teatro Nacional. De ahí sale el cuadro que ves: el hueco entre el muro sur de la iglesia, el frente del teatro, la manzana del oeste y la calle del este, de 44 por 60,5 metros.'],
      [6, 'El plano DCN de 1946 dibuja el mismo verde, con el contorno a trazos y sin nombre.'],
    ],
    hoy: 'la plaza entre la basílica de Santa Teresa y el Teatro Nacional.',
    dudas: 'El nombre «Henry Clay» sale solo del rótulo del plano de 1936: no se halló cuándo ni por qué se le dio, y el plano de 1946 no la rotula. Lo que ves es el suelo ajardinado genérico de las plazas del mapa; el círculo que el plano de 1936 dibuja en el centro no se levanta, porque no se sabe si es un pedestal o una fuente.',
  },
  'plaza-falcon': {
    textos: [
      [3, 'La plaza al costado de la iglesia de Las Mercedes. El 14 de octubre de 1880 Guzmán Blanco decretó levantar una estatua «al Mariscal Juan C. Falcón, en la plaza de las Mercedes ó Falcón», inaugurada el 28 de octubre de 1881 (Landaeta Rosales, 1908). El plano de 1889 la rotula «Falcón» (M) y la pinta de verde, el color de todas sus plazas. Lo que ves es un suelo de tierra; la estatua no se levanta.'],
      [4, 'El plano de Razetti de 1911 la lista como «P Falcón», en la calle Oeste 5, con el monumento «de Falcón», y pone la P y el monumento en rojo en la franja de plaza al este y al sur de la iglesia.'],
      [5, 'El plano DCN de 1936 la deja en blanco, sin canteros ni nombre: una L al este de la iglesia, con un cuadrito negro de monumento. La terraza que ves es su brazo largo, de 81,5 por 33 metros, del costado de la iglesia a la esquina de la manzana del este; el brazo corto, junto a la iglesia, queda fuera.'],
      [6, 'El plano DCN de 1946 dibuja la misma L con el contorno a trazos, canteros verdes y un círculo: desde aquí el suelo es ajardinado.'],
    ],
    hoy: 'la plaza junto a la iglesia de Nuestra Señora de las Mercedes.',
    dudas: 'La estatua de Falcón no se dibuja: ninguna fuente da su altura, y no se sabe si es el monumento que dibujan los planos de 1936 y 1946. La terraza es un rectángulo: el brazo corto de la L, de unos 37 por 22 metros junto a la iglesia, queda fuera. El piso es de tierra hasta 1936, porque ese plano no le dibuja canteros, y ajardinado en 1946; el verde de 1889 es el color de todas las plazas de Mestre y no prueba un jardín. Los planos de 1936 y 1946 no la rotulan: se deja el nombre de 1911. El plano de 1843 pone ahí una manzana rayada; no se sabe cuándo se abrió la plaza.',
  },
})
