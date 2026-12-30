/**
 * Las fichas de las plazas Aclamación, Guzmán Blanco / 5 de Julio, Macuro / López y Santa Ana / España (#392, #393,
 * #394). Mismo formato que src/fichas-datos.js, que las importa: viajan en su bloque, no en el JS de entrada. Las
 * marcas están en src/plazas-estatuas-datos.js.
 */
export const FICHAS_PLAZAS_ESTATUAS = Object.freeze({
  'plaza-aclamacion': {
    textos: [
      [3, 'La plazuela de la esquina de San Lázaro. El plano de Mestre de 1889 la rotula «F Aclamación» y la pinta de verde, el color de todas sus plazas, como un rectángulo de unos 58 por 38 metros. Lo que ves es el suelo ajardinado genérico de las plazas del mapa, con el cuadro de la plaza de 1936.'],
      [4, 'El plano de Razetti de 1911 la lista como «N Aclamación», en la calle Este 6, y en la columna de monumentos pone en esa línea la estatua «de Girardot y Ricaurte». La crónica «El ballet de las estatuas» cuenta que «en la minúscula y desaparecida Plaza de San Lázaro» los dos próceres neogranadinos «coronaban un pedestal de mármol blanco». El grupo no se levanta: no hay medidas publicadas.'],
      [5, 'El plano DCN de 1936 le dibuja árboles y un rectángulo blanco en el medio, sin rótulo. La terraza que ves es el mayor rectángulo que cabe en ese cuadro, de 33 por 29,5 metros.'],
      [6, 'El plano DCN de 1946 dibuja el mismo cuadro verde.'],
    ],
    dudas: 'Ningún plano la rotula San Lázaro: que sea la Plaza de San Lázaro de la crónica sale de que el grupo de Girardot y Ricaurte está en la Aclamación de 1911. No se hallaron las fechas de la plaza, del grupo ni de su traslado a la avenida Nueva Granada que cuenta la crónica. En 1889 el rectángulo verde es más ancho y más bajo; el mapa usa el cuadro de 1936 en todas las épocas.',
  },
  'plaza-guzman-blanco': {
    textos: [
      [3, 'El espacio entre el Capitolio y la Universidad. Según Landaeta Rosales (1907), antes había ahí una calle angosta y una hilera de casas; la plaza «se llamó Plaza Guzmán Blanco y después de la Ley», y en ella estuvo la estatua ecuestre de Guzmán Blanco. El plano de 1889 lo pinta de verde, como un óvalo con un rectángulo en el medio, sin letra. Lo que ves es el suelo ajardinado genérico de las plazas del mapa, de 102 por 18,5 metros, entre los dos edificios; la estatua no se levanta.'],
      [4, 'El plano de Razetti de 1911 pone en este espacio la J de su leyenda: «Plaza 5 de Julio», en la calle Oeste 4. Landaeta Rosales contaba en 1907 que se construía en la plaza «una fuente eléctrica donde estuvo la estatua ecuestre». El nombre 5 de Julio ya está en el plano de Razetti de 1897. El 7 de diciembre de 1924, en el centenario de la batalla de Ayacucho, se inauguró en su lugar una calle de concreto entre las esquinas de La Bolsa y San Francisco, para facilitar el tráfico, según Beatriz Meza Suinaga (2015).'],
    ],
    dudas: 'Desde 1936 no se dibuja: el plano DCN ya pone ahí la calle de 1924. El libro oficial del centenario (1925) confirma la fecha y las esquinas; que fuera de concreto lo dice Meza, que cita la Memoria de Obras Públicas de 1925, no cotejada. El plano de Razetti de 1929 todavía lista la plaza en su leyenda. Las fechas de la estatua ecuestre y de sus derribos no concuerdan entre las fuentes, y el plano de 1889 no dice de qué mes es. Que la 5 de Julio sea la antigua Guzmán Blanco sale de la posición de la J. El óvalo de 1889 cae unos 15 metros más al sur que el espacio del mapa, dentro del error de ese calce. El Boulevard del Capitolio (H) y la Plaza Universidad (C1) del plano de 1911 no se marcan: son las calles alrededor del Capitolio y el frente sur de la Universidad, que ese plano no dibuja como plaza.',
  },
  'plaza-macuro': {
    textos: [
      [4, 'La plaza-bulevar Macuro, en la calle Norte 7 entre las esquinas de López y de Romualda. Según la Fundación Arquitectura y Ciudad, se inauguró el 28 de octubre de 1904 con la escultura de bronce «Colón en el Golfo Triste» sobre un pedestal; la estatua había llegado en 1898 para la plaza de La Alameda. El plano de Razetti de 1911 la lista como «F1 Macuro», con el monumento «de Colón». Lo que ves es el suelo ajardinado genérico de las plazas del mapa; el monumento no se levanta.'],
      [5, 'En 1934 el monumento a Colón se reubicó, según la Fundación Arquitectura y Ciudad; la crónica «El ballet de las estatuas» cuenta que fue a Los Caobos. El plano DCN de 1936 rotula el lugar «Plaza López» y le dibuja un jardín con árboles al sur del Cuartel de Bomberos, que se inauguró en 1937 donde estaba Colón. La terraza que ves es el mayor rectángulo que cabe en ese jardín, de 20 por 31,5 metros.'],
      [6, 'El plano DCN de 1946 dibuja el mismo jardín, al sur del cuartel.'],
    ],
    hoy: 'el paso a nivel de la avenida Fuerzas Armadas sobre la avenida Urdaneta, según la Fundación Arquitectura y Ciudad.',
    dudas: 'El monumento a Colón no se dibuja: ninguna fuente da sus medidas. En 1911 el espacio empezaba unos metros más al norte, donde el plano dibuja el monumento y donde después se levantó el cuartel. No se halló cuándo se llamó Plaza López. No hay que confundirla con la plaza Juan Pedro López de hoy, detrás del Banco Central, ni con el Colón de El Calvario.',
  },
  'plaza-espana': {
    textos: [
      [4, 'El plano de Razetti de 1911 dibuja aquí una cuña cerrada con el rótulo D1, que su leyenda lista como «Santa Ana», en la calle Este 1. Lo que ves es un suelo de tierra con el cuadro de la plaza de 1936.'],
      [5, 'El plano DCN de 1936 la rotula «Plaza España»: una isla alargada con canteros y un círculo en su punta oeste. La crónica «El ballet de las estatuas» recuerda que en la triangular Plaza España «estuvo el busto de Cervantes». La terraza que ves es el mayor rectángulo que cabe en la isla, de 53,5 por 10 metros.'],
      [6, 'El plano DCN de 1946 dibuja la misma isla verde, y ya llama «Plaza España» a la esquina.'],
    ],
    dudas: 'Que la Santa Ana de 1911 y la España de 1936 sean el mismo lugar sale de la posición del D1 y de la isla; no se halló cuándo cambió el nombre. El busto de Cervantes no se dibuja: no se halló su fecha ni sus medidas, y no se sabe si es el círculo del plano de 1936.',
  },
})
