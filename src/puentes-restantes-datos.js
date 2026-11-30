/**
 * Marcas y fichas de los cinco cruces del Guaire que faltaban (#272): El Paraíso, Bolívar, San Agustín, Mohedano y
 * Lara. Mismo formato que src/puentes-cruces-datos.js. Ninguno tiene hito: el estudio de Miraflores no trae modelo
 * con fuentes para ninguno, así que la marca nombra el cruce y la ficha dice lo que consta y lo que no.
 *
 * Posición: el centro adoptado en docs/puentes-guaire-calce.json, en píxeles del mosaico de 1936 (el centro del
 * símbolo en El Paraíso y en Mohedano; el cruce del eje de la calzada con el río en los demás).
 * Nombres: el rótulo del plano de cada época. Lo que las fuentes no resuelven va en `dudas`.
 */
const P11 = 'plano de Razetti de 1911, leyenda de puentes sobre el Guaire'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'
const SILVA = 'https://saber.ucv.ve/ojs/index.php/rev_tc/article/view/2916'
const FAC_98 = 'https://fundaayc.com/2023/04/02/sabia-usted-98/'
const FAC_104 = 'https://fundaayc.com/2023/08/06/sabia-usted-104/'
const FAC_120 = 'https://fundaayc.com/2024/08/04/sabia-usted-120/'
const FAC_MOHEDANO = 'https://fundaayc.com/2014/07/25/1940%e2%80%a2-puente-mohedano/'
const FAC_AYACUCHO = 'https://fundaayc.com/2022/09/08/1924-inauguracion-del-puente-ayacucho/'
const silva = (paginas) => `Silva Contreras (2004), ${paginas}: ${SILVA}`
const SIN_ALZADO = 'El puente no se dibuja en ninguna época: ninguna fuente consultada da su forma con medidas.'

export const MARCAS_PUENTES_RESTANTES = Object.freeze([
  { id: 'puente-paraiso', clase: 'obra-vial', x: 6985.5, y: 9281, nace: 4, nivel: 3, alto: 4,
    nombres: [[4, 'Puente El Paraíso', 'Armadura metálica de origen ferroviario, de poco más de 24 m, inaugurada en 1895 al final de la calle Sur 12.'],
      [5, 'Puente Paraíso', 'Así lo rotula el plano de 1936, con el símbolo de una armadura.']],
    fuente: `${P11} (V «El Paraíso», S 12); ${P36} («Puente Paraíso», símbolo cruzado en X); ${P46} («Puente Paraíso»); ${silva('pp. 35–36 y nota 12')}`,
    dudas: `La marca es el cruce, no una estructura. La fecha del primer paso difiere: FAC dice «aproximadamente el año 1890» (${FAC_98}) y habla de otro puente de 1891 (${FAC_104}); Silva Contreras documenta un primer puente de 60 m destrozado por la crecida de 1892 antes de inaugurarse y el segundo, de poco más de 24 m, inaugurado el 28 de octubre de 1895. Qué estructura había en 1946 no consta. El punto es el centro del símbolo de 1936; el plano de 1911 dibuja el cruce 4 m al norte, dentro del error de su calce.` },
  { id: 'puente-bolivar', clase: 'obra-vial', nombre: 'Puente Bolívar', x: 1447.75, y: 12110, nace: 5, nivel: 3, alto: 4,
    nota: 'Arco metálico de cincuenta metros, inaugurado en 1933 con la avenida La Paz.',
    fuente: `${P36} («Puente Bolívar»); ${P46} («Puente Bolívar»); ${silva('p. 40')} (MOP, Memoria 1932, pp. 162–164, citada por ella)`,
    dudas: 'El nombre popular, Puente de Los Leones, no lo rotula ningún plano de la línea de tiempo: no se usa. Ancho, flecha y despiece de la baranda no constan; el punto es el cruce del eje de la avenida de 1936 con el río y las cabezas están sin medir. El plano de 1911 no llega a este lugar.' },
  { id: 'puente-san-agustin', clase: 'obra-vial', x: 10444, y: 9280, nace: 5, nivel: 3, alto: 4,
    // en 1936 el plano no lo rotula: el nombre de esa época es descriptivo, no un rótulo
    nombres: [[5, 'Puente de San Agustín', 'El plano de 1936 dibuja el cruce de la calle Sur 11 sin rótulo; el nombre es descriptivo.'],
      [6, 'Puente San Agustín', 'Así lo rotula el plano de 1946: «Puente Sn. Agustín».']],
    fuente: `${P36} (calzada que cruza el río al final de la calle Sur 11, dibujada sin rótulo); ${P46} («Puente Sn. Agustín»); ${silva('pp. 38–39 y nota 16')} (MOP, Memorias 1932, p. 197, y 1933, p. 234, citadas por ella)`,
    dudas: `El plano de 1936 dibuja el cruce sin nombre: el nombre sale del plano de 1946 y de Silva Contreras. FAC dice que el plano de Razetti de 1929 ya muestra un puente entre «los dos sanagustines» (${FAC_120}); el de 1911 no dibuja ninguno y el de 1929 no está en el catálogo: desde cuándo hay paso queda sin resolver. El punto es el cruce del eje de la calzada de 1936 con el río; las cabezas están sin medir.` },
  { id: 'puente-mohedano', clase: 'obra-vial', nombre: 'Puente Mohedano', x: 12317, y: 8903, nace: 5, nivel: 3, alto: 4,
    nota: 'En el extremo este de San Agustín, junto a la desembocadura del Anauco.',
    fuente: `${P36} («Puente Mohedano», con estribos dibujados); ${P46} («Puente Mohedano»); FAC: ${FAC_120} y ${FAC_MOHEDANO}`,
    dudas: `Contradicción sin resolver: el plano DCN, fotografiado en marzo de 1936, ya dibuja y rotula el puente, y FAC dice que «en 1940 se construye y pone en servicio», de concreto armado, y que el plano de Sosa de 1936 no lo trae (${FAC_120}). O había un puente anterior con el mismo nombre, o la fecha de 1940 es la de una reconstrucción. El punto es el centro del símbolo de 1936; en 1946 el eje de la calzada, más ancha, queda unos 4 m al oeste.` },
  { id: 'puente-lara', clase: 'obra-vial', nombre: 'Puente Lara', x: 4438, y: 10140, nace: 5, nivel: 3, alto: 4,
    nota: 'Sobre la avenida del Trabajo, al oeste del Hipódromo.',
    fuente: `${P36} («Puente Lara», en la «Avenida del Trabajo»): https://archive.org/details/WCWdb_18053; ${P46} («Puente Lara», en la «Avenida Santander»): https://archive.org/details/WCWdb_18051`,
    dudas: `Ninguna fuente consultada nombra este puente: solo los rótulos de los planos. Hipótesis sin verificar, del informe documental de #272: podría ser el «Puente Gómez» de arco de concreto que FAC atribuye a Hernán Ayala en 1925 (${FAC_AYACUCHO}), renombrado tras 1935 como el 19 de Diciembre; ningún plano rotula un Puente Gómez. El punto es el cruce del eje de la avenida de 1936 con el río; las cabezas están sin medir.` },
].map((marca) => Object.freeze(marca)))

export const FICHAS_PUENTES_RESTANTES = Object.freeze({
  'puente-paraiso': {
    textos: [
      [4, 'Prolonga la calle Sur 12 hasta la avenida de El Paraíso. El primer puente, de 60 m, lo montaba Manuel Felipe Herrera Tovar para la empresa urbanizadora cuando la crecida de 1892 lo destrozó poco antes de inaugurarlo. Para reponerlo se aprovechó una armadura que estaba en la línea del Ferrocarril Central, de poco más de 24 m de abertura, colocada más al sur e inaugurada el 28 de octubre de 1895. La leyenda del plano de 1911 lo numera V. El puente no se dibuja: no se halló imagen de la armadura.'],
      [5, 'El plano de 1936 lo rotula «Puente Paraíso» y lo dibuja con el mismo símbolo cruzado que el Puente Dolores: en 1933 el ingeniero Teunis Stolk llamaba a los dos «de armadura superior». La armadura de 1895 no se dibuja: sin imagen ni medidas más allá de su abertura.'],
      [6, 'El plano de 1946 rotula «Puente Paraíso» sobre una calzada de unos 11 m, sin detalle. Silva Contreras dice que la armadura permaneció en su lugar «durante cincuenta años»: si en 1946 seguía en pie o ya la habían reemplazado, no consta.'],
    ],
    dudas: `Historia y medidas: ${silva('pp. 35–36 y nota 12')} (MOP, Memorias 1892, 1894 y 1896, y El Cojo Ilustrado n.º 16, citados por ella). FAC fecha el primer paso «aproximadamente el año 1890» (${FAC_98}) y en 1891 (${FAC_104}): se cita como contradicción. El símbolo del plano de 1936 mide 38 m y la abertura documentada es de poco más de 24 m: el símbolo no está a escala y no se toma por la luz. El puente no se dibuja en ninguna época: no hay imagen de la armadura de 1895 ni del reemplazo; la foto que FAC rotula «Puente El Paraíso a comienzos del siglo XX» muestra una calzada sin armadura y no sirve de prueba (${FAC_104}).`,
  },
  'puente-bolivar': {
    textos: [
      [5, 'Decretado en 1929 como Puente de las Barrancas e inaugurado en 1933 con la avenida La Paz, une El Paraíso y La Vega con la Gran Carretera Occidental. Es un puente metálico de cincuenta metros, un «arco de tres articulaciones» según los planos del fabricante, montado por Pedro Bernardo Pérez Barrios; los leones que presiden sus extremos le dieron el nombre popular. Los planos de 1936 y 1946 lo rotulan «Puente Bolívar». El puente no se dibuja: faltan el ancho, la flecha y el despiece.'],
    ],
    dudas: `Historia y estructura: ${silva('pp. 39–40')} (MOP, Memoria 1932, pp. 162–164, y Revista Técnica MOP n.º 52, abril de 1933, citadas por ella). ${SIN_ALZADO} Las fotos de la Revista Técnica MOP n.º 52 que reproduce Silva Contreras no tienen licencia establecida y no entran al repo. La estructura metálica se descartó cuando pasó la autopista por debajo; la fecha no consta en la fuente.`,
  },
  'puente-san-agustin': {
    textos: [
      [5, 'Une San Agustín del Norte con San Agustín del Sur, como prolongación de la calle Sur 11. Su proyectista, José Sanabria, descartó las armaduras superiores «por motivos de estética» y las vigas inferiores por el perfil del cauce, y propuso un arco central de unos treinta metros; la estructura terminó siendo un puente de tres tramos de concreto armado con 24 vigas doble T que tenía el Ministerio de Obras Públicas, con barandas de la Fábrica Nacional de Mosaicos M. A. Chelini. El plano de 1936 dibuja el cruce sin rótulo. El puente no se dibuja: sin imagen ni medidas.'],
      [6, 'El plano de 1946 lo rotula «Puente Sn. Agustín», sobre una calzada de unos 15 m.'],
    ],
    dudas: `Proyecto y estructura: ${silva('pp. 38–39 y nota 16')} (MOP, Memorias 1932, p. 197, y 1933, p. 234, citadas por ella). FAC sitúa un puente entre «los dos sanagustines» ya en el plano de Razetti de 1929 y dice que el original se demolió al prolongar la autopista (${FAC_120}): el de 1929 no está en el catálogo y no se pudo cotejar. ${SIN_ALZADO}`,
  },
  'puente-mohedano': {
    textos: [
      [5, 'El plano DCN, fotografiado en marzo de 1936, rotula «Puente Mohedano» un símbolo de unos 43 m en el plano, con estribos (los símbolos no están a escala), en el extremo este de San Agustín, donde el Anauco entra al Guaire. Según FAC, el Puente Mohedano se construyó y puso en servicio en 1940, y el plano de Sosa de 1936 no lo trae: qué estructura es la que dibuja el plano de 1936 no consta. El puente no se dibuja.'],
      [6, 'El plano de 1946 rotula «Puente Mohedano» una calzada de unos 16 m, más ancha que la de 1936 y con el eje unos 4 m al oeste. FAC lo describe construido en concreto armado, muy cerca de la confluencia del Anauco; desapareció en 1970 con la avenida Lecuna. El puente no se dibuja: la foto de hacia 1940 que reproduce FAC no tiene licencia ni medidas.'],
    ],
    dudas: `FAC: «en 1940 se construye y pone en servicio el Puente Mohedano», «construido en concreto armado», el plano de Sosa de 1936 «sin presencia aún» del puente y un puente anterior «más al este» en el plano de Razetti de 1929 (${FAC_120}; también ${FAC_MOHEDANO}). El plano DCN de 1936 lo contradice en la fecha: ya lo dibuja y rotula. No se resuelve acá. En 1946 el eje de la calzada queda 4,2 m al oeste del símbolo de 1936, con un calce de 2 m de error: puede ser la obra nueva. ${SIN_ALZADO}`,
  },
  'puente-lara': {
    textos: [
      [5, 'Los planos de 1936 y 1946 rotulan «Puente Lara» el cruce de la avenida del Trabajo, llamada Santander en 1946, al oeste del Hipódromo. Ninguna fuente consultada lo nombra: no consta cuándo se construyó, quién lo proyectó ni de qué estaba hecho. El puente no se dibuja.'],
    ],
    dudas: `Solo los rótulos de los planos de 1936 y 1946 (https://archive.org/details/WCWdb_18053 y https://archive.org/details/WCWdb_18051). Hipótesis sin verificar, del informe documental de #272: podría ser el «Puente Gómez» que FAC, citando a Granier-Doyeux, fecha en 1925 y atribuye a Hernán Ayala (${FAC_AYACUCHO}), renombrado tras la muerte de Gómez como el 19 de Diciembre; ningún plano rotula un Puente Gómez y no se halló fuente que lo confirme ni lo descarte. ${SIN_ALZADO}`,
  },
})
