/**
 * Marcas de cuatro plazas de estatuas (#392, #393, #394): Aclamación, Guzmán Blanco / 5 de Julio, Macuro / López y
 * Santa Ana / España. Mismo formato que src/marcas-datos.js; las fichas van aparte (src/plazas-estatuas-fichas.js),
 * para que su texto viaje en el bloque de las fichas y no en el JS de entrada. Los hitos de suelo están en
 * src/hitos/datos/plazas-estatuas.js y las lecturas de los planos, en docs/plazas-estatuas-georreferencia.json.
 */
const P89 = 'plano de Mestre de 1889, leyenda «Plazas Alamedas»'
const P11 = 'plano de Razetti de 1911, leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS» y su columna «MONUMENTOS»'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'
const BALLET = 'Cámara de Caracas, «El ballet de las estatuas»: https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/el-ballet-de-las-estatuas/'
const LANDAETA_COMERCIO = 'Manuel Landaeta Rosales, La antigua calle del Comercio de Caracas (1907): https://archive.org/details/laantiguacallede00land'
const FAC_COLON = 'Fundación Arquitectura y Ciudad: https://fundaayc.com/2026/05/25/971/'
const MEZA = 'Beatriz Meza Suinaga, El Palacio Federal Legislativo de Caracas (2015), pp. 150-151: https://es.scribd.com/document/697491205/Capitolio-Federal-de-Venezuela'

export const MARCAS_PLAZAS_ESTATUAS = Object.freeze([
  { id: 'plaza-aclamacion', clase: 'espacio', hito: 'plaza-aclamacion', nace: 3, nivel: 3,
    nombres: [[3, 'Plaza Aclamación', 'En la esquina de San Lázaro.'],
      [4, 'Plaza Aclamación', 'Con el grupo de Girardot y Ricaurte.'],
      [5, 'Plaza Aclamación', 'El cuadro con árboles de la esquina de San Lázaro.']],
    fuente: `${P89} («F ” Aclamación»); ${P11} («N ” Aclamación — E 6.», con «” de Girardot y Ricaurte»); ${P36} y ${P46} (el cuadro verde, sin rótulo); la Plaza de San Lázaro y el grupo: ${BALLET}`,
    dudas: 'Solo se dibuja el suelo, con el cuadro de 1936 en todas las épocas. El grupo de Girardot y Ricaurte no se levanta (sin medidas). Los planos de 1936 y 1946 no la rotulan: se deja el nombre de 1889 y 1911.' },
  { id: 'plaza-guzman-blanco', clase: 'espacio', hito: 'plaza-guzman-blanco', nace: 3, muere: 5, nivel: 3,
    nombres: [[3, 'Plaza Guzmán Blanco', 'Entre el Capitolio y la Universidad, con la estatua ecuestre de Guzmán Blanco.'],
      [4, 'Plaza 5 de Julio', 'La antigua plaza Guzmán Blanco, después de la Ley.']],
    fuente: `${P89} (el óvalo verde entre el Capitolio y la Universidad); ${P11} («J Plaza 5 de Julio — O 4.»); los nombres Guzmán Blanco y de la Ley y la estatua ecuestre: ${LANDAETA_COMERCIO}; la calle de 1924: ${MEZA}`,
    dudas: 'Solo se dibuja el suelo: el espacio entre el Capitolio y la Universidad. La estatua ecuestre y la fuente de 1907 no se levantan (sin medidas). En 1924 la reemplazó una calle, y desde 1936 no se marca.' },
  { id: 'plaza-macuro', clase: 'espacio', hito: 'plaza-macuro', nace: 4, nivel: 3,
    nombres: [[4, 'Plaza Macuro', 'La plaza-bulevar de 1904, con el monumento a Colón.'],
      [5, 'Plaza López', 'El jardín al sur del Cuartel de Bomberos.']],
    fuente: `${P11} («F1 ” Macuro — N 7.», con «” de Colón»); ${P36} («Plaza López»); ${P46}; la inauguración de 1904 y el traslado de 1934: ${FAC_COLON}; Colón desplazado por el cuartel de bomberos: ${BALLET}`,
    dudas: 'Solo se dibuja el suelo: el jardín de 1936 al sur del Cuartel de Bomberos. El monumento a Colón (1904–1934) no se levanta (sin medidas).' },
  { id: 'plaza-espana', clase: 'espacio', hito: 'plaza-espana', nace: 4, nivel: 3,
    nombres: [[4, 'Plaza Santa Ana', 'La cuña al oeste de la esquina de Plaza López.'],
      [5, 'Plaza España', 'La isla de canteros al oeste de la esquina.']],
    fuente: `${P11} («D1 ” Santa Ana — E 1.»); ${P36} («Plaza España»); ${P46}; la Plaza España triangular y el busto de Cervantes: ${BALLET}`,
    dudas: 'Solo se dibuja el suelo: la isla de 1936. El busto de Cervantes no se levanta (sin fecha ni medidas). Que Santa Ana y España sean el mismo lugar sale de los planos; no se halló cuándo cambió el nombre.' },
])
