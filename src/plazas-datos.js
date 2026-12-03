/**
 * Marcas y fichas de tres plazas de iglesia (#386, #387, #388): la del Panteón, la de La Pastora y la de La
 * Candelaria. Mismo formato que src/marcas-datos.js; las fichas van aparte (src/plazas-fichas.js), para que su texto
 * viaje en el bloque de las fichas y no en el JS de entrada. Los hitos de suelo están en
 * src/hitos/datos/plazas-historicas.js y las lecturas de los planos, en docs/plazas-historicas-georreferencia.json.
 */
const P72 = 'plano de 1772, «Exato mapa de la ciudad de Caracas» (AGI, MP-VENEZUELA,174)'
const P43 = 'plano de Jesurún de 1843 (texto al pie: «8 plazas que son la plaza Bolívar, Catedral, Candelaria, Sn Pablo, la Trinidad, San Jacinto, San Lázaro, la Pastora i la de San Juan», transcripción en specs/auditoria-1843/leyenda.json)'
const P89 = 'plano de Mestre de 1889'
const P11 = 'plano de Razetti de 1911, leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS» y su columna «MONUMENTOS»'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'
const IAM_MIRANDA = 'https://iamvenezuela.org/2017/09/monumento-al-generalisimo-francisco-de-miranda/'
const CAMARA = 'https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/el-ballet-de-las-estatuas/'
const WIKI_PASTORA = 'https://es.wikipedia.org/wiki/Plaza_La_Pastora'
const LANDAETA = 'Manuel Landaeta Rosales, La iglesia y plaza de la Candelaria de Caracas (1908), pp. 17–19: https://archive.org/details/laiglesiayplazad00land'
const GUIACCS_CANDELARIA = 'https://guiaccs.com/obras/plaza-la-candelaria-o-plaza-urdaneta-2/'

export const MARCAS_PLAZAS = Object.freeze([
  { id: 'plaza-panteon', clase: 'espacio', hito: 'plaza-panteon', nace: 3, nivel: 2,
    nombres: [[3, 'Plaza del Panteón', 'La plaza al pie del Panteón, con la estatua de Miranda desde 1883.'],
      [4, 'Plaza Panteón y Parque Miranda', 'Así la lista el plano de 1911: la plaza y, al este, el parque con la estatua de Miranda.'],
      [5, 'Plaza del Panteón', 'Nueve canteros verdes al pie del Panteón.']],
    fuente: `${P89} (plaza C «Plaza del Panteón»); ${P11} («K ” Panteón y Parque Miranda — Av. N.», con «” de Miranda»); ${P36} («Plaza del Panteón»); ${P46} (los mismos canteros); estatua de 1883: IAM Venezuela, ${IAM_MIRANDA}; su traslado a la Plaza Miranda: Cámara de Caracas, «El ballet de las estatuas», ${CAMARA}`,
    dudas: 'Solo se dibuja el suelo, con el cuadro de 1936 en todas las épocas. La estatua de Miranda no se levanta: no hay medidas publicadas ni vista de época con licencia. No se sabe cuándo se llevó a la Plaza Miranda de El Silencio, que es otra plaza.' },
  { id: 'plaza-la-pastora', clase: 'espacio', hito: 'plaza-la-pastora', nace: 3, nivel: 3,
    nombres: [[3, 'Plaza de La Pastora', 'Cuatro canteros frente a la iglesia de La Pastora.'],
      [5, 'Plaza La Pastora', 'La plaza frente a la iglesia, con su X de caminos.']],
    fuente: `${P89} (plaza L «de la Pastora»); ${P11} (el cuadro con su X y el monumento en rojo; «T ” Ribas — N 10.», con «” de J. F. Ribas»); ${P36} («Plaza la Pastora»); ${P46} («PLAZA LA PASTORA»); busto de Ribas del 3-6-1911: Wikipedia, ${WIKI_PASTORA}`,
    dudas: 'Solo se dibuja el suelo. El busto de José Félix Ribas de 1911 no se levanta (sin medidas ni vista con licencia). Que la «T Ribas» del plano de 1911 sea esta plaza es probable, no seguro: la letra no está sobre el plano.' },
  { id: 'plaza-candelaria', clase: 'espacio', hito: 'plaza-candelaria', nace: 1, nivel: 2,
    nombres: [[1, 'Plaza de La Candelaria', 'La plaza de tierra frente a la iglesia, cercada de pilastras de ladrillo.'],
      [3, 'Plaza de Candelaria', 'Llamada también Carabobo desde la obra de 1877; con la estatua de José Gregorio Monagas desde 1881.']],
    fuente: `${P72} (el cuadro blanco cercado con trazos al oeste de la iglesia); ${P43}; ${P89} (plaza D «de Candelaria»); ${P11} («L ” Candelaria — Av. E.», con «” de J. G. Monagas»); ${P36} («Plaza de Candelaria»); ${P46}; ${LANDAETA}; Caracas del valle al mar: ${GUIACCS_CANDELARIA}`,
    dudas: 'Solo se dibuja el suelo: de tierra hasta 1843 y jardín desde 1889. No se dibujan las pilastras (sin número, alto ni forma), la pila de 1877, las barandas ni la estatua de Monagas, cuya retirada las fuentes no fechan igual. El cuadro deja fuera el ensanche que el plano de 1936 dibuja al sureste, delante de la iglesia.' },
])
