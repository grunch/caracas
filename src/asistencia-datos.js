/**
 * Marcas de las casas de asistencia (#348, #349, #353, #355): la Casa de Beneficencia de Salas, el Asilo
 * de Huérfanos de La Pastora, el Asilo de Mendigos de Cotiza y el Manicomio de Catia. Mismo formato que
 * src/marcas-datos.js. Las fichas van en src/asistencia-fichas.js, los hitos en src/hitos/datos/asistencia.js y
 * el dossier en docs/asistencia-integracion.md.
 */
const P89 = 'plano de Mestre de 1889'
const P11 = 'plano de Razetti de 1911'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'
const SOSA = 'plano «Caracas Monumental» de Ramón Sosa B. (fechado 1935 en el repo, con sello del 25-10-1937)'
const ESCALONA = 'Roger Escalona, «Los hospitales de Caracas hasta 1891», SVHM (2006): https://revista.svhm.org.ve/ediciones/2006/1-2/art-3'
const SVHM53 = '«Hospitales del Distrito Federal», SVHM 1(1), 1953: https://revista.svhm.org.ve/ediciones/1953/1/art-3/'
const SIGILLO = 'María F. Sigillo, «El Asilo de Huérfanos de Caracas» (2013): http://mariafsigillo.blogspot.com/2013/03/el-asilo-de-huerfanos-de-caracas.html'
const IAM_COTIZA = 'IAM Venezuela, «Oncológico Luis Razetti» (2016): https://iamvenezuela.org/2016/09/oncologico-luis-razzetti/'
const FAC_ONCO = 'Fundación Arquitectura y Ciudad, «1936• Instituto de Oncología Luis Razetti»: https://fundaayc.com/2018/06/13/1936-instituto-de-oncologia-luis-razetti/'
const FAC_PSIQ = 'Fundación Arquitectura y Ciudad, «1938• Hospital Municipal Psiquiátrico, Lídice»: https://fundaayc.com/2018/11/29/1938-hospital-municipal-psiquiatrico-lidice/'
const GUIA_PSIQ = 'Caracas del valle al mar, ficha 84: https://guiaccs.com/en/obras/psychiatric-hospital/'

export const MARCAS_ASISTENCIA = Object.freeze([
  { id: 'casa-beneficencia', hito: 'casa-beneficencia', nace: 3, muere: 6, nivel: 3, alto: 8,
    nombre: 'Casa Nacional de Beneficencia',
    nota: 'El asilo de inválidos y pobres de la calle Oeste 5, entre las esquinas de Salas y Las Mercedes.',
    fuente: `${P89} (n.º 19 «Casa de Beneficencia»); ${P11} (g «Beneficencia»); ${SOSA} («Beneficencia», en la esquina de Salas); ${ESCALONA}; ${SVHM53}`,
    dudas: 'La fundación tiene tres fechas en las fuentes (1865, 1870 y 1874). La huella es el cuadro de Mestre en las tres épocas; las manchas de 1911 y 1936 son mayores. No se sabe hasta cuándo funcionó ahí: no va en 1946.' },
  // el n.º 22 bis de Mestre, 38 m al este de la casa que dibuja Razetti, sin hito (docs/asistencia-integracion.md)
  { id: 'asilo-huerfanos-1889', x: 8538.5, y: 4683, nace: 3, muere: 4, nivel: 3,
    nombre: 'Asilo de Huérfanos',
    nota: 'El orfanato que fundó Agustín Aveledo en 1878, entre las esquinas de Portillo y Dos Pilitas.',
    fuente: `${P89} (n.º 22 bis «Asilo de Huérfanos», una mancha de unos 23 × 15 m al norte de la calle, entre Portillo y Dos Pilitas); ${SVHM53}; ${SIGILLO}`,
    dudas: 'Sin volumen en 1889: la mancha de Mestre no se parece al núcleo de 28 × 28 m de la casa propia, que el blog de Sigillo relaciona con una compra de 1892 (El Cojo Ilustrado). El punto es el centro de la mancha, calzada; cae al norte de la calle del plano de 1936.' },
  { id: 'asilo-huerfanos', hito: 'asilo-huerfanos', nace: 4, nivel: 3, alto: 8,
    nombre: 'Asilo de Huérfanos',
    nota: 'El orfanato de Agustín Aveledo, en su casa propia de La Pastora, entre Portillo y Dos Pilitas.',
    fuente: `${P11} (m «Asilo de Huérfanos»); ${SVHM53} («entre las esquinas de Portillo y Dos Pilitas, donde actualmente se haya aún»); ${SIGILLO}`,
    dudas: 'La planta es el núcleo de 28 × 28 m que describe Sigillo para el edificio de hoy, no una lectura de época. En 1936 y 1946 va por continuidad: ningún plano de esos años lo rotula.' },
  { id: 'asilo-mendigos-cotiza', hito: 'asilo-mendigos-cotiza', nace: 5, nivel: 3, alto: 11,
    nombres: [[5, 'Asilo de Mendigos', 'En construcción en Cotiza desde 1934, obra de Luis Eduardo Chataing.'],
      [6, 'Escuela Nacional de Enfermeras', 'El Asilo de Mendigos de Cotiza, terminado en 1938 y nunca abierto como asilo.']],
    fuente: `${P36} («ASILO DE MENDIGOS», rayado); ${P46} («ESCUELA NAC. DE ENFERMERAS»); ${IAM_COTIZA}; ${FAC_ONCO}`,
    dudas: 'En 1936 va solo la marca: la obra duró de 1934 a 1938 y no se sabe qué estaba hecho en marzo. No es el «Viejo Asilo de Mendigos» que el plano de 1936 rotula unos 430 m al sur-sureste, y que en 1946 sigue como «Asilo de Mendigos».' },
  // el punto es el rótulo «MANICOMIO» del plano de 1936, dentro del contorno de 1946
  { id: 'hospital-psiquiatrico', hito: 'hospital-psiquiatrico', x: 5543, y: 2946, nace: 4, nivel: 3, alto: 10,
    nombres: [[4, 'Manicomio', 'El Asilo de Enajenados, abierto en 1892 en el antiguo Hospital Militar de Catia.'],
      [6, 'Hospital Psiquiátrico', 'El de Villanueva y Blasser, terminado en 1938 junto al antiguo asilo.']],
    fuente: `${P11} (k «Manicomio», Catia); ${P36} («MANICOMIO», rayado); ${P46} («HOSPITAL PSIQUIATRICO»); ${SVHM53}; ${ESCALONA}; ${FAC_PSIQ}; ${GUIA_PSIQ}`,
    dudas: 'En 1911 y 1936 va solo la marca: Razetti dibuja una mancha esquemática al borde de su hoja y en 1936 la obra nueva estaba a medias, sin saberse qué parte. La k de Razetti cae unos 90 m al sureste del rótulo de 1936.' },
])
