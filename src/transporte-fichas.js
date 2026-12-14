import { MARCAS_AVENIDAS } from './caminos-datos.js'

export const FICHAS_TRANSPORTE = {
  ...Object.fromEntries(MARCAS_AVENIDAS.map(m=>[m.id,{textos:[[5,m.nota]],dudas:m.dudas}])),
  'alcabala-candelaria-1843': {
    textos: [[2, 'La x en el plano de Jesurún identifica la Alcabala de Candelaria sobre la salida oriental de la ciudad. La letra f del puente de Anauco está unos 65 metros más al este.']],
    dudas: 'El signo localiza el puesto. El plano carece de una planta que permita reconstruir su edificio.',
  },
  'alcabala-candelaria': {
    textos: [[3, 'Alcabala es el nombre de esta esquina en los planos posteriores. La x con la que Jesurún situó el antiguo puesto de Candelaria en 1843 cae unos 55 metros más al este.']],
    dudas: 'El topónimo por sí solo no demuestra que siguiera funcionando un puesto de cobro.',
  },
  'alcabala-sur': {
    textos: [[3, 'Mestre rotula la esquina Alcabala Sur.'], [4, 'Razetti conserva el topónimo Alcabala.'],
      [5, 'La hoja de 1936 registra Alcabala Vieja.'], [6, 'La hoja de 1946 vuelve a rotularla Alcabala.']],
    dudas: 'El cambio de nombre no permite fechar el traslado de un puesto fiscal.',
  },
  'alcabala-vega': {
    textos: [[4, 'La salida occidental pasa por la esquina que Razetti llama Alcabala Palo Grande.'], [5, 'En la hoja de 1936 la esquina figura como Alcabala, en el corredor de San Martín.']],
    dudas: 'La marca sigue el nombre de la esquina a través de las hojas. La arquitectura de la alcabala se desconoce.',
  },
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
