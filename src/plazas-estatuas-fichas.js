/**
 * Las fichas de las plazas Aclamación, Guzmán Blanco / 5 de Julio, Macuro / López y Santa Ana / España (#392, #393,
 * #394). Mismo formato que src/fichas-datos.js, que las importa: viajan en su bloque, no en el JS de entrada. Las
 * marcas están en src/plazas-estatuas-datos.js. Textos cortos a propósito: el bloque de las fichas está al tope.
 */
export const FICHAS_PLAZAS_ESTATUAS = Object.freeze({
  'plaza-aclamacion': {
    textos: [
      [3, 'El plano de 1889 la rotula «F Aclamación». Lo que ves es el suelo ajardinado de las plazas del mapa, con el cuadro de 1936.'],
      [4, 'Razetti (1911) la lista como «N Aclamación», con la estatua «de Girardot y Ricaurte». Según «El ballet de las estatuas», los dos próceres «coronaban un pedestal de mármol blanco». El grupo no se levanta: no hay medidas publicadas.'],
      [5, 'En 1936, sin rótulo, la terraza es el mayor rectángulo que cabe en ese cuadro, de 33 por 29,5 metros.'],
      [6, 'El plano de 1946 dibuja el mismo cuadro.'],
    ],
    dudas: 'Que sea la Plaza de San Lázaro de la crónica sale del grupo de 1911. En 1889 el verde es más ancho.',
  },
  'plaza-guzman-blanco': {
    textos: [
      [3, 'Entre el Capitolio y la Universidad. Según Landaeta Rosales (1907), «se llamó Plaza Guzmán Blanco y después de la Ley», con la estatua ecuestre de Guzmán Blanco, que no se levanta. Lo que ves es el suelo ajardinado de las plazas del mapa, de 102 por 18,5 metros.'],
      [4, 'Razetti (1911) la rotula J: «Plaza 5 de Julio».'],
    ],
    dudas: 'Desde 1936 es una calle. El Boulevard del Capitolio (H) y la Plaza Universidad (C1) de 1911 no se marcan: son calles.',
  },
  'plaza-macuro': {
    textos: [
      [4, 'Entre López y Romualda. Según la Fundación Arquitectura y Ciudad, se inauguró el 28 de octubre de 1904 con el bronce «Colón en el Golfo Triste». Razetti (1911) la lista como «F1 Macuro». Lo que ves es el suelo ajardinado de las plazas del mapa; el monumento no se levanta.'],
      [5, 'En 1934 Colón se llevó a Los Caobos. En 1936 es la «Plaza López», al sur del Cuartel de Bomberos. La terraza es el mayor rectángulo que cabe en su jardín, de 20 por 31,5 metros.'],
      [6, 'El plano de 1946 dibuja el mismo jardín.'],
    ],
    hoy: 'el paso a nivel de la avenida Fuerzas Armadas sobre la avenida Urdaneta.',
    dudas: 'Ninguna fuente da las medidas del monumento.',
  },
  'plaza-espana': {
    textos: [
      [4, 'Razetti (1911) dibuja aquí una cuña con el rótulo D1: «Santa Ana». Lo que ves es suelo de tierra con el cuadro de 1936.'],
      [5, 'El plano DCN de 1936 la rotula «Plaza España». Según «El ballet de las estatuas», ahí «estuvo el busto de Cervantes», que no se levanta. La terraza es el mayor rectángulo que cabe en la isla, de 53,5 por 10 metros.'],
      [6, 'El plano de 1946 dibuja la misma isla.'],
    ],
    dudas: 'Que Santa Ana y España sean el mismo lugar sale de la posición del D1.',
  },
})
