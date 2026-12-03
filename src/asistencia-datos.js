/**
 * Marcas y fichas de las casas de asistencia (#348, #349, #353, #355): la Casa de Beneficencia de Salas, el Asilo
 * de Huérfanos de La Pastora, el Asilo de Mendigos de Cotiza y el Manicomio de Catia. Mismo formato que
 * src/marcas-datos.js y src/fichas-datos.js; los hitos están en src/hitos/datos/asistencia.js y el dossier, en
 * docs/asistencia-integracion.md.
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
  // el n.º 22 bis de Mestre, 40 m al este de la casa que dibuja Razetti, sin hito (docs/asistencia-integracion.md)
  { id: 'asilo-huerfanos-1889', x: 8538, y: 4648, nace: 3, muere: 4, nivel: 3,
    nombre: 'Asilo de Huérfanos',
    nota: 'El orfanato que fundó Agustín Aveledo en 1878, entre las esquinas de Portillo y Dos Pilitas.',
    fuente: `${P89} (n.º 22 bis «Asilo de Huérfanos», una mancha de unos 23 × 15 m al norte de la calle, entre Portillo y Dos Pilitas); ${SVHM53}; ${SIGILLO}`,
    dudas: 'Sin volumen en 1889: la mancha de Mestre no se parece al núcleo de 28 × 28 m de la casa propia, que el blog de Sigillo relaciona con una compra de 1892 (El Cojo Ilustrado). El punto va 17 m al norte del centro de la mancha, del lado de la cuadra: el calce corre la mancha sobre la calle del plano de 1936.' },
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

export const FICHAS_ASISTENCIA = Object.freeze({
  'casa-beneficencia': {
    textos: [
      [3, 'Cuando Guzmán Blanco destinó el oratorio de San Felipe Neri al templo de Santa Teresa, para los pobres «se eligió el inmueble situado en la calle Oeste 5, entre las esquinas de Mercedes y Salas» (Escalona). La Casa Nacional de Beneficencia recogía inválidos y pobres: en 1876 tenía «64 mujeres y 10 hombres todos inválidos; su local era propio» (SVHM, 1953). El plano de Mestre de 1889 la dibuja con el n.º 19 en la esquina noreste de Salas: es el cuadro que ves.'],
      [4, 'El plano de Razetti de 1911 la pone entre los hospitales con la g «Beneficencia», en la misma esquina, pintada en dos cuerpos que llegan más al este que el cuadro de 1889. El mapa sigue mostrando la huella de Mestre.'],
      [5, 'El plano de 1936 dibuja en la esquina un conjunto con patios, sin rótulo; la vista de Ramón Sosa, de esos años, rotula «Beneficencia» el edificio de la esquina de Salas.'],
    ],
    hoy: 'en el solar funcionó después el Puesto de Socorro de Salas, y hoy se levanta el Ministerio de Educación (Escalona).',
    dudas: 'La huella es el cuadro de Mestre en las tres épocas; las crujías alrededor del patio, la altura y los tejados son interpretativos. Las manchas de 1911 y 1936 son mayores y no se sabe qué parte era la casa. La fundación tiene tres fechas en las fuentes (decreto del 14-12-1865, 20-2-1870 y 1874). No se sabe hasta cuándo funcionó ahí: no va en 1946.',
  },
  'asilo-huerfanos-1889': {
    textos: [
      [3, '«El 24 de julio de 1878 el doctor Agustín Aveledo fundó el Primer Orfelinato en Venezuela», primero en la casa n.º 58, de Portillo a Terrero (Sigillo). El plano de Mestre de 1889 pone el n.º 22 bis «Asilo de Huérfanos» al norte de la calle que va de Portillo a Dos Pilitas, como una mancha chica. No se dibuja volumen.'],
    ],
    hoy: 'el Asilo de Huérfanos sigue en la misma cuadra, en su casa propia, unos 40 m al oeste.',
    dudas: 'La mancha de Mestre (unos 23 × 15 m) no se parece al núcleo de 28 × 28 m de la casa propia, y El Cojo Ilustrado del 15-3-1892, citado por Sigillo, habla de la compra de una casa para el Asilo: puede ser otra casa de la misma cuadra. El punto va del lado de la cuadra, 17 m al norte del centro de la mancha.',
  },
  'asilo-huerfanos': {
    textos: [
      [4, 'El orfanato de Agustín Aveledo «llegó con el tiempo a tener casa propia», entre las esquinas de Dos Pilitas y Portillo (Sigillo). El plano de Razetti de 1911 la pinta con la m «Asilo de Huérfanos» al norte de la calle. Lo que ves es el núcleo original del edificio, «de planta cuadrada de aproximadamente 28 m por 28 m» con un patio de «unos 11 m por 7 m», de un piso.'],
      [5, 'En 1953 el asilo seguía «entre las esquinas de Portillo y Dos Pilitas, donde actualmente se haya aún» (SVHM). Los planos de 1936 y 1946 no lo rotulan: va por continuidad.'],
    ],
    hoy: 'sigue en pie, con una segunda planta en U agregada hacia 1993 (Sigillo).',
    dudas: 'La planta es la que Sigillo describe para el núcleo de hoy, no una lectura de época; la orientación del patio no la dice. Altura y tejados son interpretativos, y el pórtico de tres arcos con la escultura de San Vicente de Paúl no se modela. El año de la mudanza a la casa propia no está verificado.',
  },
  'asilo-mendigos-cotiza': {
    textos: [
      [5, '«En 1934 comienza la construcción del Asilo de Mendigos de Caracas en Cotiza», con proyecto de Luis Eduardo Chataing (IAM Venezuela). El plano de 1936 raya ya el edificio entero, pero en marzo estaba en obras y no se sabe qué parte estaba hecha: por eso no se dibuja.'],
      [6, 'El asilo «estuvo listo para 1938. Nunca se abrió»: fue la Escuela Nacional de Enfermeras «desde 1940 hasta 1954» (IAM Venezuela), y así lo rotula el plano de 1946. Una «construcción neocolonial» de «dos pisos y un patio central»; lo que ves es la envolvente del contorno del plano.'],
    ],
    hoy: 'desde 1956, el Instituto de Oncología Luis Razetti (IAM Venezuela; Fundación Arquitectura y Ciudad).',
    dudas: 'La envolvente es de techo plano, sin los patios ni los tejados; los 9 m son dos pisos estimados. Una tesis de 2024 lista un «Asilo de Mendigos» funcionando en 1936–1956: es probablemente el «Viejo Asilo de Mendigos» que el plano de 1936 rotula unos 430 m al sur-sureste, que no se modela.',
  },
  'hospital-psiquiatrico': {
    textos: [
      [4, 'En 1892, los enfermos mentales de Los Teques «fueron alojados en el edificio del antiguo Hospital Militar u Hospital de Sangre en Catia, fundándose así el “Asilo de Enajenados” de Caracas» (SVHM, 1953). El plano de Razetti de 1911 lo marca con la k «Manicomio»: una mancha esquemática al borde de la hoja. No se dibuja volumen.'],
      [5, 'Se dispuso «construir dicho manicomio en el sitio del antiguo asilo» (SVHM, 1953): el hospital nuevo de Carlos Raúl Villanueva y Herman Blasser, proyectado entre 1931 y 1933. El plano de 1936 rotula «MANICOMIO» un conjunto rayado, pero la obra terminó en 1938 y no se sabe qué parte estaba hecha ni cuál era el asilo viejo.'],
      [6, '«Luego de seis años de trabajos se concluye la construcción» (Fundación Arquitectura y Ciudad). El plano de 1946 lo rotula «HOSPITAL PSIQUIATRICO»: lo que ves es la envolvente de sus contornos, con el asilo viejo y el hospital nuevo juntos.'],
    ],
    hoy: 'el Hospital Psiquiátrico de Caracas, en Lídice.',
    dudas: 'Envolvente de techo plano, sin patios ni la capilla curva con campanario; los 8 m no tienen fuente. Las fuentes no coinciden en cuándo salieron los militares del edificio (Escalona dice 1910; el asilo estaba ahí desde 1892). La k de Razetti cae unos 90 m al sureste del rótulo de 1936.',
  },
})
