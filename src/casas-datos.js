/**
 * Las marcas de cuatro casas (#371, #378, #384, #385). Dos tienen hito, con la planta de los planos DCN: la Villa
 * Santa Inés de Caño Amarillo (src/hitos/datos/villa-santa-ines.js) y la Casona Anauco Arriba de San Bernardino
 * (src/hitos/datos/anauco-arriba.js). Las otras dos van **sin volumen**, porque ningún plano del catálogo dibuja su
 * huella: el Colegio Chaves, en la casa de don Juan de Vegas, y la Casa del Vínculo de Las Gradillas; su excepción a
 * R9 queda registrada como límite «hito pendiente» en specs/reglas/limites-*.json. La casa-taller de Michelena (#382)
 * y la casa de Bello (#383) no se marcan: no se sabe en qué ángulo de su esquina estaban (docs/casas-integracion.md).
 * Mismo formato que src/marcas-datos.js; las fichas van aparte (src/casas-fichas.js).
 */
import { FAC_1943, FAC_1907, GUIA_SANTA_INES, GUIA_ANAUCO_ARRIBA } from './hitos/fuentes.js'

const P89 = 'plano de Mestre de 1889'
const P11 = 'plano de Razetti de 1911'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'

export const YERENA_CHAVES = 'Gerónimo Alberto Yerena Cabrera, «Colegio Chaves. Emblemática institución caraqueña de mediados del siglo XIX», Venezuela de Antaño (24-2-2010): http://venelib-antao.blogspot.com/2010/02/colegio-chaves-emblematica-institucion.html'
export const FAC_LLAGUNO = 'Fundación Arquitectura y Ciudad, «Algo más sobre la postal nº 255» (18-4-2021), etiqueta «casa de don Felipe de Llaguno»: https://fundaayc.com/tag/casa-de-don-felipe-de-llaguno/'
export const PAIVA = 'Carmelo Paiva, «Caracas completo», recopilación sin autor por entrada (C.P.P.), con material del Boletín Informativo de la Asociación de Jubilados del Banco Central de Venezuela: https://carmelopaiva.com/caracascompleto.htm'
export const PRENSA_LATINA = 'Prensa Latina, «Recuerdo vivo de Bolívar»: https://www.prensa-latina.cu/?p=1027327'
export const WIKI_VINCULO = 'Wikipedia en español, «Casa del Vínculo y del Retorno» (revisión 170404339): https://es.wikipedia.org/w/index.php?title=Casa_del_V%C3%ADnculo_y_del_Retorno&oldid=170404339; coordenadas de Wikidata Q10861627: https://www.wikidata.org/wiki/Q10861627'

export const MARCAS_CASAS = Object.freeze([
  { id: 'villa-santa-ines', hito: 'villa-santa-ines', nace: 3, nivel: 3, alto: 12,
    nombres: [
      [3, 'Villa Santa Inés', 'La casa de Joaquín Crespo junto a la estación de Caño Amarillo.'],
      [4, 'Villa Santa Inés', 'Del Gran Ferrocarril de Venezuela desde 1907.'],
      [6, 'Villa Santa Inés', 'Sede de Cartografía Nacional desde 1943.'],
    ],
    fuente: `${P89} («Santa Inez»); ${P11} («STA. INES», en rojo); ${P36} (bloque al sur de la «Plaza Sta. Inez»); ${P46} (el mismo bloque); ${FAC_1943}; ${FAC_1907}; ${GUIA_SANTA_INES}`,
    dudas: 'La planta es la del plano de 1936, leída a ojo y llevada a 1889 y 1911; ninguna altura está publicada. 1884 o 1885 según la fuente (docs/casas-integracion.md).' },
  { id: 'anauco-arriba', hito: 'anauco-arriba', nace: 2, nivel: 3, alto: 7,
    nombres: [[2, 'Casona Anauco Arriba', 'Casa de hacienda de una planta, de Luis García Espinoza en 1792.']],
    fuente: `${GUIA_ANAUCO_ARRIBA}; ${P36} y ${P46} (el bloque con patio del ángulo noreste del cruce de hoy, sin rótulo)`,
    dudas: 'Que el bloque sin rótulo del plano de 1936 sea la casona es lectura nuestra. La planta de 1936 se lleva hacia atrás hasta 1843: ningún plano anterior llega aquí. Fuente única para la historia (docs/casas-integracion.md).' },
  // Sin hito: ningún plano dibuja la casa (docs/casas-georreferencia.json). El punto es el del símbolo rojo 33 de
  // Razetti, del lado norte de la Oeste 1, entre Llaguno y Carmelitas, metido unos 12 m en la manzana.
  { id: 'colegio-chaves', x: 8520, y: 6345, nace: 2, muere: 0, nivel: 3,
    nombres: [[2, 'Colegio Chaves', 'En la casa de don Juan de Vegas, en la Oeste 1, desde 1842.']],
    fuente: `${P11} (símbolo rojo 33 y su leyenda: «Colegio Chaves.—O. 1.—Carmelitas á Llaguno»); ${YERENA_CHAVES} («desde su inauguración el 5 de julio de 1842 y hasta 1953, entre las esquinas de Carmelitas y Llaguno en el lado norte de la Oeste 1»; «La casa del colegio había sido construida por don Juan José de Vega y Bertodano en 1783»; «Ambas fueron demolidas para construir la actual Avenida Urdaneta»); ${FAC_LLAGUNO} (las casas «de Vegas (construida alrededor de 1716) y de Llaguno (levantada a fines de 1783)», «donde funcionaban el Colegio Chaves y el Museo de Arte Colonial respectivamente»; demolición desde 1953)`,
    dudas: 'Sin huella: el símbolo rojo de Razetti mide unos 20 × 22 m y es un símbolo, no la planta de «enorme casa»; el plano DCN de 1936 deja la manzana en blanco y el de 1843 la raya entera. Por eso va solo como marca, sin volumen, y el rótulo cae sobre las casas genéricas (límite «hito pendiente» en specs/reglas/limites-1843.json a limites-1946.json). La fecha de la casa discrepa: c. 1716 (Fundación Arquitectura y Ciudad) o 1783 (Yerena); por eso no está en 1772. Que el colegio estuviera en esta casa desde 1842 lo dice solo Yerena.' },
  // Sin hito: ningún plano dibuja la casa. El punto es el ángulo sureste del cruce de Las Gradillas, el de Wikidata
  // corrido unos 14 m hacia dentro de la manzana: a 5 m caía en la calle de los datos generados, no sobre las casas
  // de la esquina (#566, tools/solares-vacios.mjs).
  { id: 'casa-vinculo', x: 9075, y: 7001, nace: 2, muere: 6, nivel: 3,
    nombres: [[2, 'Casa del Vínculo', 'La casa del mayorazgo de Bolívar, en Las Gradillas.']],
    fuente: `${PAIVA} («La casa patrimonial de Bolivar (en el ángulo sureste de la esquina de las Gradillas)»; «Conocida como Casa del Vínculo, pasó a ser propiedad del futuro Libertador en 1788»); ${PRENSA_LATINA} («En los finales de la década del 40 del siglo XX el lugar fue casi demolido en su totalidad para levantar un inmueble de cuatro pisos»); ${WIKI_VINCULO} («un edificio de mediados del siglo XVIII», «en la esquina de Gradillas»)`,
    dudas: 'Sin huella: ningún plano del catálogo dibuja la casa (el DCN de 1936 deja en blanco ese ángulo de la manzana). Va solo como marca, sin volumen (límite «hito pendiente» en specs/reglas/limites-1843.json a limites-1936.json). Las fuentes son flojas: una recopilación sin notas, una nota de prensa y Wikipedia sin referencias. No está en 1772 porque la fecha de la casa no está documentada, ni en 1946 porque la casi demolición «a finales de la década del 40» no tiene año.' },
])
