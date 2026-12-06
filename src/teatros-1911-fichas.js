/**
 * Las fichas del Teatro Calcaño, el Circo Teatro Olimpia y el Salón Apolo de 1911 (#571). Mismo formato que
 * src/fichas-datos.js, que las toma por el nombre del archivo: viajan en su bloque, no en el JS de entrada. Las marcas
 * están en src/teatros-1911-datos.js.
 */
const SALAS_1911 = 'Yolanda Sueiro cuenta que en 1911 la ciudad tenía estos locales: los teatros Municipal y Nacional, «bien acondicionados y administrados por la municipalidad»; el Teatro Caracas, «dedicado a la presentación de variedades»; el Teatro Calcaño; el Circo Teatro Olimpia, y el Circo Metropolitano, «espacioso coliseo edificado para corridas taurinas y espectáculos circenses».'

export const FICHAS_TEATROS_1911 = Object.freeze({
  'teatro-calcano': {
    textos: [
      [4, `El plano de Razetti de 1911 lo pone en la Este 6, de Camejo a Colón, y lo pinta como una franja roja en el lado sur de la calle. En 1898 Manuel Landaeta Rosales lo anotó «en construcción», como teatro «del Dr. Eduardo Calcaño». ${SALAS_1911} Del Calcaño dice que era un «local pequeño, de funcionamiento esporádico y ambiente modesto». Desde 1912 se reunió aquí el Círculo de Bellas Artes, que se fue en 1916.`],
    ],
    hoy: 'la cuadra al sur de la calle de Camejo a Colón.',
    dudas: 'No se dibuja el edificio: ninguna fuente da su altura ni describe su fachada, y el plano tapa el fondo de la franja con las letras de la parroquia, así que tampoco se sabe su largo. Bruno Tacconi lo fecha en 1894, pero cita a Landaeta, que en 1898 lo daba en construcción. Según Tacconi cerró en 1929, así que el mapa no lo pone en 1936.',
  },
  'circo-teatro-olimpia': {
    textos: [
      [4, `El plano de Razetti de 1911 lo pone en la Sur 4, de El Reducto a La Glorieta, y lo dibuja como un recuadro rojo de unos 52,5 por 32,5 metros con un círculo adentro. Yolanda Sueiro lo describe como «un barracón sin techo con asientos de madera». Lo que ves es su huella: el recinto en color de losa y, de tierra, el círculo de unos 16 metros que dibuja el plano. ${SALAS_1911}`],
    ],
    hoy: 'la cuadra al este de la calle de El Reducto a La Glorieta.',
    dudas: 'No se levantan el muro ni las gradas: ninguna fuente da su altura. El círculo puede ser un símbolo del plano y no el ruedo medido. Bruno Tacconi lista un «Olimpia» de 1890, sin dirección, y un «Circo Olimpia» de 1917 en la esquina de Glorieta, con 2.000 butacas; que el de 1917 estuviera en este mismo solar no se comprobó, y el plano de 1936 no dibuja nada aquí.',
  },
  'salon-apolo': {
    textos: [
      [4, 'El plano de Razetti de 1911 lo pone en la Sur 4, de Mercaderes a San Pablo, cerca del Teatro Municipal. Bruno Tacconi lo registra con la dirección «Esquina de Mercaderes a Teatro Municipal» y la fecha del 20 de abril de 1910. En ese tramo, el plano solo pinta de rojo una franja larga que cruza la cuadra desde la Sur 4 hasta la Sur 2: ahí va el nombre.'],
    ],
    hoy: 'la cuadra al este de la calle de Mercaderes a San Pablo.',
    dudas: 'Que esa franja roja sea el salón es inferencia: es lo único rojo y sin número en ese tramo, y la leyenda del plano deja sin número a los teatros. No se dibuja el edificio, porque ninguna fuente da su altura ni su fachada. No es el Teatro Apolo de 1853, que estaba en el antiguo convento de San Francisco. No se sabe hasta cuándo funcionó.',
  },
})
