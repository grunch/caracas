/**
 * La marca de la sede del Museo Boliviano en Pajaritos (#368), de Carlos Raúl Villanueva. En 1936 la obra está por
 * terminar (se inauguró el 19 de abril, un mes después del plano) y el plano deja el solar en blanco: va el nombre
 * sin volumen, con su límite «hito pendiente» en specs/reglas/limites-1936.json. En 1946 la sostiene su hito
 * (src/hitos/datos/museo-pajaritos.js). Mismo formato que src/marcas-datos.js; la ficha va aparte
 * (src/museo-pajaritos-fichas.js) y las fuentes de cada frase, en docs/museo-pajaritos-integracion.md.
 */
import { FAC_PAJARITOS } from './hitos/datos/museo-pajaritos.js'

export const MARCAS_MUSEO_PAJARITOS = Object.freeze([
  // El punto es el medio de la franja del hito (a 58, b 84,25 del marco de la Universidad), no el origen del marco.
  { id: 'museo-pajaritos', hito: 'museo-pajaritos', x: 8731, y: 7377, nace: 5, nivel: 3, alto: 12,
    nombres: [
      [5, 'Nueva sede del Museo Boliviano', 'En obras: se inauguró el 19 de abril de 1936, un mes después de este plano.'],
      [6, 'Museo Boliviano', 'La sede de Pajaritos, de Carlos Raúl Villanueva, abierta en 1936.'],
    ],
    fuente: `${FAC_PAJARITOS}; plano DCN de 1936 (el solar en blanco, al sur de la «Iglesia San Francisco»); plano DCN de 1946 (la franja rayada de la iglesia a la esquina de Pajaritos)`,
    dudas: 'En qué estado estaba la obra en marzo de 1936 no lo dice ninguna fuente: el plano deja el solar en blanco y la Fundación solo da el decreto (1934) y la inauguración (19-4-1936). La planta de 1946 no se separa de la Universidad en el plano; el alto sale de las dos plantas de una foto sin licencia (docs/museo-pajaritos-integracion.md).' },
])
