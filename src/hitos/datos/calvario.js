/**
 * El Calvario (#251): la capilla de Lourdes y el Arco de la Federación. Las dos plantas son las del plano DCN de
 * 1936 (docs/calvario-georreferencia.json); las épocas, las de los planos y las fuentes escritas
 * (docs/calvario-integracion.md). El paseo —terrazas, caminos, escalinata, estatuas— no se modela: no hay
 * diseño fechado. Lo que no tiene fuente no se dibuja y queda en `verificar`.
 */
import { rectanguloPx } from './marco.js'

const P36 = 'planta del plano DCN de 1936, contrastada con el de 1946'
const CCS_CAPILLA = 'CCS Guía de arquitectura, ficha 48 «Capilla Nuestra Señora de Lourdes»: https://guiaccs.com/en/obras/nuestra-senora-de-lourdes-chapel/'
const CCS_PARQUE = 'CCS Guía de arquitectura, ficha 47 «Parque El Calvario»: https://guiaccs.com/en/obras/el-calvario-park/'
const ALMANDOZ = 'Arturo Almandoz Marte, «Retratos, hitos y bastidores: obras públicas e impresiones viajeras en la Caracas guzmancista, I» (2021): https://elarchivo.org/retratos-hitos-y-bastidores-obras-publicas-e-impresiones-viajeras-en-la-caracas-guzmancista-i/'
const FOTO_ARCO = 'foto «Monument to the Venezuelian (sic) Federation», Detroit Publishing Co., hacia 1900–1906, Library of Congress det.4a05488, dominio público: https://commons.wikimedia.org/wiki/File:Monument_to_the_Venezuelian_(sic)_Federation,_Caracas,_Venezuela.tif'

// --- Capilla de Lourdes: el origen es el pie de la cabecera, al sur, que es el lado alto de la cuesta (así los muros
// bajan hasta el terreno y no quedan enterrados); el eje corre hacia el norte, hasta la fachada que mira al viaducto ---
const capilla = { x: 7366.4, y: 6944.4, eje: [0.191, -0.982] }
/** Los tres cuerpos que dibuja el plano de 1936, en metros del marco: [a0, a1, ancho]. */
export const CUERPOS_CAPILLA = Object.freeze({
  cabecera: Object.freeze([0, 4, 7]),
  crucero: Object.freeze([4, 8, 13.5]),
  nave: Object.freeze([8, 16.5, 7]),
})
export const ALTO_CAPILLA_M = 9 // «9 m de altura desde el piso de la nave» (guía CCS, ficha 48)
export const LARGO_CAPILLA_M = 16.5
// La aguja sobre la cabecera: su alto sale de la proporción con el muro en fotos de 2013 a 2016, no de una medida
const TORRE_CAPILLA = { lado: 5, a: 2, sobreElMuro: 0.6, aguja: 7.5 }
const PUERTA_CAPILLA = { ancho: 2.4, alto: 4.5 }

const rectCapilla = ([a0, a1, ancho]) => rectanguloPx(capilla, a1 - a0, ancho, (a0 + a1) / 2, 0)
const cuerpoCapilla = ([a0, a1, ancho]) => ({ tipo: 'cuerpo', a: (a0 + a1) / 2, largo: a1 - a0, ancho, alto: ALTO_CAPILLA_M, techo: 'plano' })
// lo que el hito reserva: los tres cuerpos con 1 m de holgura (el pórtico del norte y los contrafuertes)
const recintoCapilla = [rectanguloPx(capilla, LARGO_CAPILLA_M + 3, 14.5, LARGO_CAPILLA_M / 2 + 0.5, 0)]

export const capillaLourdes = Object.freeze({
  // Nace en 1889: el plano de Mestre la dibuja y la rotula («Nª Srª de Lourdes», templo XIII). La fecha de la obra
  // está en disputa entre las fuentes (1883, 1885, 1896): todas menos la última caben antes de ese plano.
  id: 'capilla-lourdes', nombre: 'Capilla de Lourdes', ...capilla, nace: 3, muere: 0,
  planta: Object.values(CUERPOS_CAPILLA).map(rectCapilla),
  suprime: recintoCapilla, sinArboles: recintoCapilla, solarCompleto: true,
  // Una envolvente de dos volúmenes con su aguja: sin ojivas, rosetones, pináculos ni contrafuertes.
  partes: [
    ...Object.values(CUERPOS_CAPILLA).map(cuerpoCapilla),
    { tipo: 'ventanas', a: LARGO_CAPILLA_M, b: 0, mira: [1, 0], largo: PUERTA_CAPILLA.ancho, n: 1, y: 0, ...PUERTA_CAPILLA },
    {
      tipo: 'torre', a: TORRE_CAPILLA.a, lado: TORRE_CAPILLA.lado,
      cuerpos: [{ alto: ALTO_CAPILLA_M + TORRE_CAPILLA.sobreElMuro, vanos: 'ciego' }], remate: { tipo: 'aguja', alto: TORRE_CAPILLA.aguja },
    },
  ],
  fuente: `${CCS_CAPILLA} (neogótica; dos volúmenes unidos; unos 20 m de largo, 14 m de ancho en el crucero y 9 m de alto desde el piso de la nave; campanario de planta cuadrada con aguja; cornisa con pináculos); ${ALMANDOZ} (capilla de Lourdes de Juan Hurtado Manrique, de 1883); ${CCS_PARQUE} (la fecha en 1885); plano de Mestre de 1889 (templo XIII «Nª Srª de Lourdes»); ${P36} (rótulo «Capilla del Calvario»)`,
  verificar: [
    'Fecha en disputa: 1883 según Almandoz (2021), 1885 según la ficha 47 de la guía CCS y 1896 en el título de la ficha 48 de la misma guía. El plano de Mestre de 1889 ya la dibuja y la nombra, lo que descarta 1896 como fecha de la primera capilla; no se sabe si esa fecha es de una reforma.',
    'Planta de 16,5 m de largo, 7 m de nave y 13,5 m en el crucero: lados leídos en el plano de 1936 (0,5 m por píxel), no mensura. La guía CCS da «unos 20 m» y «14 m»: la diferencia de largo es el pórtico del norte (1,5 m en el plano) y lo que no se lee.',
    'Alturas: solo los 9 m de la guía CCS están publicados, y describen el edificio actual, restaurado en 2010. El alto de la aguja (7,5 m sobre el muro) sale de la proporción en fotos de 2013 a 2016 (Commons: Edprada, CC BY-SA 3.0; Alexrosales5577, CC BY 4.0), que no prueban el aspecto antiguo.',
    'La aguja va sobre la cabecera, al sur, por esas mismas fotos actuales; la guía CCS habla de un campanario de planta cuadrada sin decir dónde. No hay vista fechada anterior a 1946 con licencia que lo confirme.',
    'Fachada al norte, hacia el viaducto: por el pórtico que el plano de 1936 dibuja de ese lado. La guía CCS dice que tiene dos fachadas simétricas con acceso; solo se dibuja una puerta, de medio punto y no ojival.',
    'El plano de Mestre de 1889 pone el templo XIII unos 25 m al norte de este lugar y el de Razetti de 1911, unos 20 m (edificio rojo n.º 14): más que el error declarado de sus calces. Se lleva hacia atrás la huella de 1936, sin prueba de que la capilla no cambió de planta.',
    'No se modelan ojivas, rosetones, vitrales, pináculos, contrafuertes ni el color: sin vista de época con licencia.',
  ],
})

// --- Arco de la Federación: el centro de la planta; el eje corre a lo largo del frente y el camino lo cruza ---
const arco = { x: 7568.5, y: 6834.7, eje: [0.986, -0.167] }
// El plano de 1936 dibuja dos rectángulos, uno dentro del otro: el de afuera se toma por el basamento con los
// pedestales de las figuras; el de adentro, por el cuerpo del arco.
export const BASAMENTO_ARCO_M = Object.freeze({ ancho: 18, fondo: 6.9 })
export const ANCHO_ARCO_M = 12.9
/** Proporciones medidas sobre la foto frontal de hacia 1903, como fracción del ancho del cuerpo. */
export const PROPORCIONES_ARCO = Object.freeze({ luz: 0.36, clave: 0.81, cornisa: 1.04, cima: 1.4 })
const ALTO_LOSA_ARCO_M = 0.4
export const MEDIDAS_ARCO = Object.freeze({
  ancho: ANCHO_ARCO_M,
  fondo: 4.5, // entre los 2 m del rectángulo de adentro y los 6,9 m del de afuera: la foto no lo deja medir
  luz: Math.round(ANCHO_ARCO_M * PROPORCIONES_ARCO.luz * 10) / 10,
  altoArco: Math.round(ANCHO_ARCO_M * PROPORCIONES_ARCO.clave * 10) / 10,
  altoCornisa: Math.round(ANCHO_ARCO_M * PROPORCIONES_ARCO.cornisa * 10) / 10,
  altoAtico: Math.round((ANCHO_ARCO_M * (PROPORCIONES_ARCO.cima - PROPORCIONES_ARCO.cornisa) - ALTO_LOSA_ARCO_M) * 10) / 10,
})
const recintoArco = [rectanguloPx(arco, BASAMENTO_ARCO_M.ancho, BASAMENTO_ARCO_M.fondo)]
// La colisión son los dos machones: el vano queda libre y se cruza a pie, como el camino de la foto
const machonesArco = [-1, 1].map(lado => {
  const interior=MEDIDAS_ARCO.luz/2, exterior=MEDIDAS_ARCO.ancho/2;
  const puntos=[[interior,-2.25],[exterior,-2.25],[exterior,2.25],[5.65,2.25],[5.65,3],[3.15,3],[3.15,2.25],[interior,2.25]];
  const [ux,uy]=arco.eje.map(v=>v/Math.hypot(...arco.eje));
  return puntos.map(([a,b])=>[arco.x+2*(lado*a*ux-b*uy),arco.y+2*(lado*a*uy+b*ux)]);
})

export const arcoFederacion = Object.freeze({
  // Inaugurado el 28 de octubre de 1895: no existe en 1889. Nace en 1911, la primera época posterior.
  id: 'arco-federacion', nombre: 'Arco de la Federación', ...arco, nace: 4, muere: 0,
  planta: machonesArco,
  suprime: recintoArco, sinArboles: recintoArco, solarCompleto: true,
  // Receta Sculta de Miraflores adaptada a este marco; conserva el vano y las reservas.
  partes: [{ tipo: 'arcoFederacionSculta', ...MEDIDAS_ARCO }],
  fuente: `${FOTO_ARCO} (un vano de medio punto entre dos machones, cornisa con la inscripción «FEDERACION», ático, grupo escultórico y dos figuras al pie); https://es.wikipedia.org/wiki/Arco_de_la_Federación (inaugurado el 28 de octubre de 1895 por Joaquín Crespo; cita a Veloso Saad, 1976, y a Schael, 1985, que no se leyeron); Fundación Arquitectura y Ciudad, «Algo más sobre la postal n.º 279» (2021): https://fundaayc.com/2021/10/03/algo-mas-sobre-la-postal-no-279/ (1895; Alejandro Chataing con Juan Hurtado Manrique); ${P36}; posición contrastada con el nodo «Arco de la Federación» de OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0), a 6 m`,
  verificar: [
    'El MPPC publica 22 × 17 m (https://www.mincultura.gob.ve/eventos/28-de-octubre-se-inaugura-el-arco-de-la-federacion-en-caracas/), sin método de medición. Aquí se conserva el calce previo: El ancho de 12,9 m es el del rectángulo interior que dibuja el plano de 1936; el exterior mide 18 × 6,9 m y se toma por el basamento. Si el cuerpo fuera el rectángulo exterior, todo el arco sería un 40 % mayor. Con 12,9 m las figuras del pie miden unos 3 m en la foto; con 18 m, más de 4.',
    'Alturas por proporción sobre la foto de hacia 1903, que es casi frontal: clave del vano a 0,81 del ancho, cornisa a 1,04 y cima del ático a 1,40 (18,1 m). Tolerancia: ±2,5 m en el ancho, que arrastra ±3,5 m en la cima.',
    'El fondo de 4,5 m no sale de ninguna fuente: la foto es frontal y el plano da 2 m (adentro) y 6,9 m (afuera).',
    'El plano de 1936 no rotula el arco: se lo identifica con el doble rectángulo porque el nodo «Arco de la Federación» de OpenStreetMap cae a 6 m y la foto lo muestra en el borde norte del cerro, con la ciudad y el Ávila detrás del vano. El plano de 1946 dibuja el mismo símbolo. La coordenada de Wikipedia, redondeada al segundo, cae 35 m al sureste.',
    'El plano de Razetti de 1911 no lo dibuja ni lo nombra en ese lugar: la presencia en 1911 sale de la fecha de 1895 y de la foto de hacia 1903, no de ese plano.',
    'El estudio Sculta de grunch/miraflores agrega grupo escultórico, figuras al pie, pedestales, relieves, escudos e inscripción, todos esquemáticos. Referencia moderna: Muago, 2021, CC0, https://commons.wikimedia.org/wiki/File:Arco_de_la_Federaci%C3%B3n_3.jpg. El reverso es una hipótesis; no se afirma fidelidad escultórica ni que la foto moderna pruebe el acabado antiguo.',
    'Según EcuRed, el arco fue reconstruido en su sitio y reinaugurado en 1997, y Wikipedia da una restauración en 2010: es posterior a las épocas del mapa y no se cotejó.',
  ],
})

export const calvario = Object.freeze([capillaLourdes, arcoFederacion])
