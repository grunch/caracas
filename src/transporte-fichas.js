import { MARCAS_ALCABALAS, MARCAS_AVENIDAS } from './caminos-datos.js'

export const FICHAS_TRANSPORTE = {
  ...Object.fromEntries(MARCAS_AVENIDAS.map(m=>[m.id,{textos:[[5,m.nota]],dudas:m.dudas}])),
  ...Object.fromEntries(
    MARCAS_ALCABALAS.map((m) => [
      m.id,
      {
        textos: m.nombres.map(([e, n]) => [
          e,
          e === 2
            ? 'Jesurún señala la alcabala con la letra x en la salida hacia el puente de Anauco. La esquina que después lleva su nombre está unos 55 metros al oeste.'
            : 'El plano conserva el nombre «' +
              n +
              '». El punto sigue la esquina del plano de 1936 para comparar los distintos rótulos.',
        ]),
        hoy: 'El punto indica el entorno de la antigua salida de la ciudad.',
        dudas: m.dudas,
      },
    ]),
  ),
  'viaducto-union': {
    textos: [
      [
        3,
        'El Gran Viaducto Unión enlazaba el pie de El Calvario con la ciudad por encima del Caroata. Mestre lo identifica con el número 13.',
      ],
      [4, 'Razetti lo enumera con el IX entre los puentes del Caroata. La hoja de 1936 conserva su nombre.'],
    ],
    hoy: 'El entorno de El Calvario y Caño Amarillo.',
    dudas:
      '1886 es una fecha publicada en fuentes secundarias. El mapa prueba su existencia en 1889. Faltan cotas de las cabezas y del tablero.',
  },
}
