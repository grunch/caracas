/**
 * La marca del conjunto salesiano de Sarría (#338): el templo de María Auxiliadora, con su hito
 * (src/hitos/datos/maria-auxiliadora.js). El Colegio Salesiano no lleva marca propia: es tejido genérico levantado
 * del plano, y una marca sobre casas genéricas abriría un límite R9 (specs/13); su ficha lo cuenta. Mismo formato que src/marcas-datos.js; las fichas van aparte (src/salesianos-fichas.js). Las
 * lecturas de los planos están en docs/maria-auxiliadora-georreferencia.json.
 */
const P11 = 'plano de Razetti de 1911'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'
const ESTIMULO = 'El Estímulo, «Iglesias de Caracas» (25-7-2026): https://elestimulo.com/terremoto-en-venezuela/2026-07-25/iglesias-de-caracas/'

export const MARCAS_SALESIANOS = Object.freeze([
  { id: 'maria-auxiliadora', hito: 'maria-auxiliadora', nace: 4, nivel: 3, alto: 12,
    nombres: [
      [4, 'María Auxiliadora', 'El templo de los salesianos en Sarría: Razetti lo marca en rojo con el número 17.'],
      [5, 'Basílica de María Auxiliadora', 'Basílica menor desde 1926; el plano de 1936 la rotula «Capilla Salesianos».'],
    ],
    fuente: `${P11} (templo «(17) María Auxiliadora (Salecianos) N 17», bloque rojo junto a la calle N. 17); ${P36} (contorno en cruz con el símbolo de iglesia, rótulo «Capilla Salesianos»); ${P46} (la misma cruz, rótulo «Salesianos»); ${ESTIMULO} (fundada en 1897, basílica menor en 1926)`,
    dudas: 'Las plantas son lecturas a ojo de los planos de 1911 y 1936, sin mensura, y ninguna altura está publicada. Razetti dibuja un bloque macizo: que el templo de 1911 sea el mismo que el plano de 1936 dibuja en cruz no está probado. No se encontró ninguna vista fechada de la fachada (docs/maria-auxiliadora-integracion.md).' },
])
