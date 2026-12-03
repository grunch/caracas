/**
 * Marcas de tres plazas (#389, #390, #391): la de Capuchinos, la Plaza Washington y la Plaza Falcón. Mismo formato
 * que src/marcas-datos.js; las fichas van aparte (src/plazas-centro-fichas.js), para que su texto viaje en el bloque
 * de las fichas y no en el JS de entrada. Los hitos de suelo están en src/hitos/datos/plazas-centro.js y las
 * lecturas de los planos, en docs/plazas-centro-georreferencia.json.
 */
const P43 = 'plano de Jesurún de 1843 (texto al pie: «8 plazas que son la plaza Bolívar, Catedral, Candelaria, Sn Pablo, la Trinidad, San Jacinto, San Lázaro, la Pastora i la de San Juan», transcripción en specs/auditoria-1843/leyenda.json)'
const P89 = 'plano de Mestre de 1889, leyenda «Plazas Alamedas»'
const P11 = 'plano de Razetti de 1911, leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS» y su columna «MONUMENTOS»'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'
const LANDAETA_PILAS = 'Manuel Landaeta Rosales, Estatuas y pilas antiguas de Caracas (1907): https://archive.org/details/estatuasypilasan00land'
const LANDAETA_DECRETO = 'Manuel Landaeta Rosales, La iglesia y plaza de la Candelaria de Caracas (1908): https://archive.org/details/laiglesiayplazad00land'
const WIKI_WASHINGTON = 'https://es.wikipedia.org/wiki/Plaza_Washington_(Caracas)'
const FAC_104 = 'https://fundaayc.com/2023/08/06/sabia-usted-104/'
const FAC_109 = 'https://fundaayc.com/2023/12/03/sabia-usted-109/'

export const MARCAS_PLAZAS_CENTRO = Object.freeze([
  { id: 'plaza-capuchinos', clase: 'espacio', hito: 'plaza-capuchinos', nace: 2, nivel: 3,
    nombres: [[2, 'Plaza de San Juan', 'Antes del León y de Capuchinos; de San Juan desde 1834, por el templo.'],
      [3, 'Plaza 27 de Abril', 'Embarandada en 1875; con la estatua de Ezequiel Zamora desde 1881.'],
      [4, 'Plaza Abril', 'Así la lista el plano de 1911, con el monumento a Zamora.'],
      [5, 'Plaza de Capuchinos', 'La plaza ajardinada frente a la iglesia de San Juan.']],
    fuente: `${P43}; ${P89} («H ” 27 de Abril»); ${P11} («R ” Abril — S 8.», con «” de Zamora»); ${P36} («Plaza de Capuchinos»); ${P46} («PLAZA DE CAPUCHINOS»); los nombres y la baranda de 1875: ${LANDAETA_PILAS}; la estatua de Zamora de 1881: ${LANDAETA_DECRETO}; el nombre de 1776 y la obra de 1929–1930: Fundación Arquitectura y Ciudad, ${FAC_109}`,
    dudas: 'Solo se dibuja el suelo, y no entero: la terraza es el mayor rectángulo que cabe en el trapecio de 1936 y deja fuera la punta norte y la cuña del este. La pila del León, la fuente del fauno, la baranda, la estatua de Zamora y la torre y la estatua de Bello de 1929–1930 no se levantan: no hay medidas publicadas. En 1772 no se marca: el espacio está abierto en el plano, pero su primer nombre es de 1776. La Fundación Arquitectura y Ciudad dice que desde 1881 se llamó Plaza Zamora; los planos de 1889 y 1911 todavía la llaman de Abril.' },
  // Desde 1936 la nombra la marca «plaza-henry-clay» de src/marcas-datos.js (el rótulo del plano de 1936), que ya
  // estaba; el hito de suelo es el mismo y su ficha va en src/plazas-centro-fichas.js.
  { id: 'plaza-washington', clase: 'espacio', hito: 'plaza-washington', nace: 3, muere: 5, nivel: 3,
    nombres: [[3, 'Plaza Washington', 'Entre Santa Teresa y la calle de Cipreses, con la estatua de Washington desde 1883.'],
      [4, 'Plaza Washington', 'Entre Santa Teresa y el Teatro Nacional de 1905, con la estatua de Washington.']],
    fuente: `${P89} («G ” Washington»); ${P11} («O ” Washington — Av. S.», con «” de Washington»); la estatua de 1883, el nombre de 1888 y el traslado de 1921: Wikipedia, ${WIKI_WASHINGTON}; su lugar entre Santa Teresa y el Teatro Nacional: Fundación Arquitectura y Ciudad, ${FAC_104}`,
    dudas: 'Solo se dibuja el suelo, con el cuadro de 1936 en todas las épocas: en 1889 la plaza llegaba hasta la calle de Cipreses, donde después se levantó el teatro. La estatua de Washington no se levanta (sin medidas ni vista con licencia). Desde 1936 la plaza sigue con el nombre que le da el plano, Plaza Henry Clay.' },
  { id: 'plaza-falcon', clase: 'espacio', hito: 'plaza-falcon', nace: 3, nivel: 3,
    nombres: [[3, 'Plaza Falcón', 'La plaza de Las Mercedes, con la estatua del mariscal Juan Crisóstomo Falcón desde 1881.']],
    fuente: `${P89} («M ” Falcón»); ${P11} («P ” Falcón — O. 5.», con «” de Falcón»); ${P36} (la L en blanco al este de la «Iglesia Las Mercedes», sin rótulo); ${P46} (la misma L, con canteros); la estatua de 1881: ${LANDAETA_DECRETO}`,
    dudas: 'Solo se dibuja el suelo: el brazo largo de la L que el plano de 1936 dibuja al este de la iglesia, de tierra hasta 1936 y ajardinado en 1946; el brazo corto, junto a la iglesia, queda fuera. La estatua de Falcón no se levanta (sin medidas). Los planos de 1936 y 1946 no la rotulan: se deja el nombre de 1911.' },
])
