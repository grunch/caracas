/**
 * La Escuela Politécnica en la esquina de El Mamey (#597), solo en la época de 1889.
 *
 * El plano de Mestre de 1889 rotula «44 Escuela Politécnica» un bloque rosado (edificio público) en el ángulo
 * noroeste de la manzana al sureste de la esquina de El Mamey. En ese borde el calce de 1889 corre la ciudad unos
 * 47 m al norte (docs/escuela-politecnica-georreferencia.json), así que el bloque no se copia en los píxeles del
 * calzado: se lee en el marco de su manzana en Mestre (la esquina noroeste y el lado norte) y se lleva al mismo
 * marco en la manzana del modelo (U1772-0062). Landaeta Rosales pone en esa cuadra la quinta La Viñeta, casa de
 * Páez, donde después «estuvo la Escuela Politécnica»; no se proyecta a 1843 ni a 1911, cuando Razetti rotula en el
 * mismo ángulo el Cuartel de Artillería.
 *
 * Lo que el plano no da (altura, cubierta, fachada) es interpretativo y va en `verificar`.
 */
import { METRO } from './marco.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre), n.º 44 «Escuela Politécnica», calzado al mosaico de 1936 (RMS LOO 7,81 m; en este borde, 47 m de desfase, corregido con la manzana)'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti), n.º 38 «Cuartel de Artillería.—S. 4.—Esquina Mamey»'
export const DECRETO = 'decreto de 14 de marzo de 1884 «por el que se crea la Escuela Politécnica Venezolana en la capital de la República» (n.º 2588), Recopilación de leyes y decretos, t. XI, p. 62 del PDF: https://cidep.online/files/recopilacion/tomo-11-1884.pdf#page=62'
export const LANDAETA = 'Manuel Landaeta Rosales, La antigua Calle del Comercio de Caracas (1907), p. 16 («De El Mamey á Dolores»): https://upload.wikimedia.org/wikipedia/commons/2/2d/La_antigua_Calle_del_Comercio_de_Caracas_%28IA_laantiguacallede00land%29.pdf#page=22'
export const FAC = 'Fundación Arquitectura y Ciudad, «¿Sabía usted…? 121» (2024), con la investigación de Suzuky Margarita Gómez: https://fundaayc.com/2024/08/25/sabia-usted-121/'

/** El marco: la esquina noroeste de la manzana del modelo (U1772-0062) y la dirección de su lado norte. */
export const MARCO_POLITECNICA = Object.freeze({ x: 8194, y: 8834, eje: Object.freeze([0.9806, 0.1961]) })

/**
 * Los vértices del bloque, [a, b] en metros del marco (a sobre el lado norte, b hacia el sur), leídos en Mestre en
 * el marco de la misma manzana. El suroeste se apoya en el lado oeste de la manzana del modelo, que corre casi
 * perpendicular: los -1,5 m de Mestre lo sacarían 1,1 m a la calle.
 */
export const VERTICES_POLITECNICA = Object.freeze({
  noroeste: [0, 0], noreste: [66.5, 0], sureste: [64.5, 35.7],
  muescaNorte: [24.1, 35.7], muescaSur: [23.7, 46], suroeste: [-0.4, 50],
})

const V = VERTICES_POLITECNICA
const enNorte = [V.muescaNorte[0], 0] // el punto del lado norte sobre el que se parte el bloque
/** Dos piezas convexas: el ala este, sobre la calle, y la del oeste, que baja hasta la esquina suroeste. */
export const PIEZAS_POLITECNICA = Object.freeze([
  Object.freeze([enNorte, V.noreste, V.sureste, V.muescaNorte]),
  Object.freeze([V.noroeste, enNorte, V.muescaNorte, V.muescaSur, V.suroeste]),
])

export const ALTO_POLITECNICA_M = 7 // estimado: ninguna fuente consultada da pisos ni alturas

const { x, y, eje: [ux, uy] } = MARCO_POLITECNICA
const aPixeles = ([a, b]) => [x + (a * ux - b * uy) / METRO, y + (a * uy + b * ux) / METRO]
const planta = PIEZAS_POLITECNICA.map((pieza) => pieza.map(aPixeles))

export const escuelaPolitecnica = Object.freeze({
  id: 'escuela-politecnica', nombre: 'Escuela Politécnica', ...MARCO_POLITECNICA, nace: 3, muere: 4,
  planta, suprime: planta, sinArboles: planta, solarCompleto: true,
  partes: [{ tipo: 'prismas', poligonos: PIEZAS_POLITECNICA, alto: ALTO_POLITECNICA_M }],
  fuente: `${P89}; ${P11}; ${DECRETO}; ${LANDAETA}; ${FAC}; ver docs/escuela-politecnica-integracion.md`,
  verificar: [
    'Planta: el bloque rosado del n.º 44 de Mestre (2.667 m², un polígono de seis lados con la muesca de unos 10 m que le hace el contorno del patio), leído a ojo a escala 1:5.000; no es mensura.',
    'Posición: en este borde el calce de 1889 corre la ciudad unos 47 m al norte (la esquina de la manzana en Mestre y en el modelo); el bloque se llevó de la esquina de su manzana en Mestre a la de la manzana del modelo, no a los píxeles del calzado.',
    `Altura estimada: ${String(ALTO_POLITECNICA_M).replace('.', ',')} m, una planta alta de casa grande. Ninguna fuente consultada da pisos, fachada ni cubierta: se levanta la envolvente de techo plano.`,
    'Landaeta Rosales dice que en la quinta La Viñeta, en la cuadra de El Mamey a Dolores, «estuvo la Escuela Politécnica»; la Fundación Arquitectura y Ciudad, que su primera sede fue una casa de Páez en la esquina de Mamey. Que el bloque de Mestre sea la casa misma, y no otra construcción del solar, no está comprobado.',
    'Solo en 1889: el plano de 1843 raya la manzana entera sin distinguir la casa, y el de 1911 rotula en el mismo ángulo el Cuartel de Artillería (n.º 38), que no se supone el mismo edificio.',
  ],
})
