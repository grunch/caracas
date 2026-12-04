/**
 * La marca de la iglesia y plaza de San Pablo (#246), en 1772 y 1843: hasta este PR era la misma entrada que la del
 * Teatro Municipal, con otro nombre, y quedaba a 19,5 m de la fachada del templo. Ahora cuelga del hito `san-pablo`
 * (src/hitos/datos/san-pablo.js) y muere con él, cuando nace el teatro (1889). Mismo formato que src/marcas-datos.js;
 * la ficha va aparte, en src/san-pablo-fichas.js.
 */
const LANDAETA = 'Manuel Landaeta Rosales, La antigua Calle del Comercio de Caracas (1907), pp. 13–14, https://upload.wikimedia.org/wikipedia/commons/2/2d/La_antigua_Calle_del_Comercio_de_Caracas_%28IA_laantiguacallede00land%29.pdf'
const GOIS = 'Tarím S. Gois C., trabajo de grado, UCV, 2007, pp. 4–13, https://saber.ucv.ve/jspui/handle/10872/1862'
const L43 = 'leyenda del plano de Jesurún de 1843 (P «San Pablo»)'

export const MARCAS_SAN_PABLO = Object.freeze([
  // el punto va sobre la nave, a 20 m del pie de la fachada: el medio de sus 41 m
  { id: 'san-pablo', hito: 'san-pablo', x: 8377, y: 7710, nace: 1, muere: 3, nivel: 2, alto: 12,
    nombres: [[1, 'Iglesia y plaza de San Pablo', 'La plaza y la iglesia de San Pablo.']],
    fuente: `templo de 1580 y demolición de 1876: ${LANDAETA}; forma del templo (visita de Martí de 1772 según Otaduy, Gasparini y plano de 1757): ${GOIS}; plaza de San Pablo: grabado de ~1860 (fuentes/imagenes); su pila de piedra (1771–1845) y la de mármol (1847–1876): Manuel Landaeta Rosales, Estatuas y pilas antiguas de Caracas (1907), https://archive.org/details/estatuasypilasan00land; linderos del Hospital de San Pablo: Escalona, «Los hospitales de Caracas hasta 1891», SVHM (2006), https://revista.svhm.org.ve/ediciones/2006/1-2/art-3; iglesia en 1843: ${L43}` },
])
