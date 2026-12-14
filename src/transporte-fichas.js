import { MARCAS_ALCABALAS } from './caminos-datos.js'

export const FICHAS_TRANSPORTE = {
  'avenida-sucre-catia': {
    textos: [[5, 'En el tramo occidental de Catia la hoja de 1936 dibuja una calzada de unos 9,5 metros. Las casas quedan separadas del borde. Las Tinajitas tiene otra sección, de unos 12 a 13 metros.'],
      [6, 'El visor conserva como estimación la sección anterior. El ensanche a 26 metros corresponde a 1952.']],
    dudas: 'La anchura cambia a lo largo de la avenida. Se desconoce la fecha de construcción de sus dos primeros tramos.',
  },
  'avenida-san-martin': {
    textos: [[5, 'Al suroeste de Alcabala se midieron unos 16 metros entre los bordes en el plano de 1936. Hacia Capuchinos la hoja rotula Sur Ocho, de unos 13 metros. El tranvía ya recorría este corredor en el plano de 1911.'],
      [6, 'La reconstrucción conserva la sección estimada del plano anterior. Las fuentes sitúan en 1954 el ensanche a 30 metros y difieren sobre sus extremos.']],
    dudas: 'La inscripción Sur Ocho impide extender con seguridad el nombre San Martín a toda la travesía en 1936.',
  },
  'avenida-espana-catia': {
    textos: [[5, 'La avenida España recorre de norte a sur el damero del Banco Obrero, trazado en 1928, y enlaza dos plazas de Nueva Caracas.'],
      [6, 'La hoja de 1946 conserva el damero y registra más casas. La hoja anterior rotula la plaza como La Libertad. Una cronología posterior recoge también el nombre de Agustín Codazzi y fecha el de plaza Sucre en 1941.']],
    dudas: 'El eje se identifica en los planos. En dos cuadras interiores del plano de 1936 la separación normal entre bordes ronda 12,7 m. Es una medida gráfica local.',
  },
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
