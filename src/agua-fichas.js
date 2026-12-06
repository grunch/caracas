/**
 * Las fichas del abastecimiento de agua (#596). Mismo formato que src/fichas-datos.js, que las reúne. Las marcas están
 * en src/agua-datos.js; el estanque, en src/hitos/datos/estanque-calvario.js; las fuentes con cita y página, en
 * docs/abastecimiento-agua.md.
 */
export const FICHAS_AGUA = Object.freeze({
  'estanque-calvario': {
    textos: [
      [3, 'Es el depósito de distribución del acueducto de Macarao, la obra de Guzmán Blanco que trajo agua del río Macarao a Caracas: según el arqueólogo Luis Enrique Molina (2010), se inició en 1873, funciona desde 1876 y su estanque se emplazó en el cerro de El Calvario, donde antes estuvo una ermita. La Memoria de Obras Públicas de 1876 cuenta que en 1875 sus aguas regaban la arboleda del paseo y servían «para los trabajos de mampostería del gran Estanque». El plano de Mestre lo rotula «Estanque»: un depósito en V en la ladera oeste, que ves como agua a ras, y un canal que sigue al suroeste. No es el agua del Catuche, la quebrada de la que bebía la ciudad antes de Macarao.'],
      [4, 'El plano de Razetti de 1911 lo rotula «ESTANQUE», con la letra B, y lo dibuja más largo hacia el oeste que el de 1889. Lo que ves es el contorno de ese plano.'],
      [5, 'El plano de 1936 dibuja el depósito en V con líneas azules, sin rótulo, al oeste del Paseo Independencia. Lo que ves es su contorno.'],
      [6, 'El plano de 1946 lo dibuja igual, con borde gris. Lo que ves es su contorno, leído en ese plano.'],
    ],
    hoy: 'el tanque del antiguo acueducto Macarao-Caracas, en el Parque El Calvario.',
    dudas: 'No se sabe cuán hondo era ni hasta dónde llegaba el agua: el estanque va a ras del suelo, sin muros. El contorno de cada época es el de su plano, y los de 1889 y 1911 llevan el error del calce del cerro, grande en esta punta. No se sabe si el estanque creció entre 1889 y 1911 o si los dos planos lo dibujan distinto. La guía CCS lo llama un lago artificial que servía al acueducto y regaba el parque; que la ermita desapareciera con el estanque en 1873 lo recoge Molina de Zawisa (1988), que no se leyó.',
  },
})
