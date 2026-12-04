/**
 * La marca del Monumento a Carabobo («La India») de El Paraíso (#266). Mismo formato que src/marcas-datos.js; la ficha
 * va aparte (src/paraiso-fichas.js) y el hito (el pedestal a ras y, desde 1936, las dos plazas), en
 * src/hitos/datos/parques.js.
 */
const P11 = 'plano de Razetti de 1911 (https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P19 = 'plano de Razetti de 1919 (https://umedia.lib.umn.edu/item/p16022coll205:239)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'
const FAC = 'Fundación Arquitectura y Ciudad, «¿Sabía usted… 104?» (6-8-2023): https://fundaayc.com/2023/08/06/sabia-usted-104/'

export const MARCAS_PARAISO = Object.freeze([
  { id: 'la-india', hito: 'plazas-india', nace: 4, nivel: 3,
    nombres: [[4, 'Monumento Carabobo', 'La India, de Eloy Palacios, en la redoma de la avenida de La Vega, entre las plazas Petión y Camilo Torres.']],
    fuente: `${P11} («D Avenida de La Vega — Monumento Carabobo»; «E Plaza Camilo Torres», «F ” Petión»; la redoma con un círculo rojo entre la E y la F); ${P19} («(3) Avenida Carabobo. Plaza Camilo Torres. Plaza Petión. — Monumento Carabobo»); ${P36} (el pedestal entre las dos plazas); ${FAC} (develado el 21-8-1911; en la redoma actual desde 1966)`,
    dudas: 'Los planos de 1911, 1919 y 1936 lo ponen en el mismo sitio; FAC dice que en 1911 estaba en el cruce de La Vega con la 19 de Diciembre y que llegó aquí en 1921: no se reconcilia. La estatua y el pedestal no se levantan (sin medidas): solo la huella del pedestal a ras.' },
])
