/**
 * Las marcas del Convento de Dominicas (#333), de la Casona de San Lázaro (#334) y del Santuario Nacional
 * Expiatorio (#339), cada una con su hito (src/hitos/datos/dominicas.js, san-lazaro.js y santuario-expiatorio.js).
 * La de San Lázaro reemplaza a la marca «liceo-andres-bello» de 1936, que era la misma casona. Mismo formato que
 * src/marcas-datos.js; las fichas van aparte (src/religiosos-fichas.js).
 */
import { LEAL, L43_D } from './hitos/datos/dominicas.js'
import { GRANIER, CALVO, UCV_IME, FII } from './hitos/datos/san-lazaro.js'
import { IAM } from './hitos/datos/santuario-expiatorio.js'

const P43 = 'plano de Jesurún de 1843'
const P89 = 'plano de Mestre de 1889'
const P11 = 'plano de Razetti de 1911'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'

export const MARCAS_RELIGIOSOS = Object.freeze([
  { id: 'convento-dominicas', hito: 'convento-dominicas', nace: 2, muere: 3, nivel: 3, alto: 12,
    nombres: [[2, 'Convento de Dominicas', 'La D del plano de Jesurún, sobre un cuerpo en blanco junto a la esquina de Salas.']],
    fuente: `${L43_D}; ${P43} (la D sobre un cuerpo en blanco en la manzana de la esquina 13 «de Salas»); ${LEAL} (convento creado el 19-7-1810)`,
    dudas: 'Solo el plano de 1843 lo nombra. La forma y la altura no tienen fuente: es la envolvente del cuerpo en blanco del plano (docs/religiosos-integracion.md).' },
  { id: 'san-lazaro', hito: 'san-lazaro', nace: 2, nivel: 3, alto: 10,
    nombres: [
      [2, 'Parque (antiguo hospital de San Lázaro)', 'El plano de Jesurún rotula la manzana con la n, «Parque»: la casona del hospital de lázaros, entonces de la artillería.'],
      [3, 'Escuela de Artes y Oficios', 'En la casona del antiguo hospital de San Lázaro: Mestre la numera 32.'],
      [5, 'Liceo Andrés Bello', 'Así rotula el plano de 1936 la casona de San Lázaro, donde también estaba la Escuela de Artes y Oficios.'],
      [6, 'San Lázaro: Escuela Técnica Industrial', 'La casona vieja; el Instituto de Medicina Experimental ocupaba el edificio del este desde 1945.'],
    ],
    fuente: `leyenda del ${P43} (n «Parque»); ${P89} (n.º 32 «Escuela de artes y oficios»); ${P11} (n.º 32 «Escuela de Artes y Oficios.—E. 6, esquina San Lázaro»); ${P36} («Liceo Andrés Bello»); ${P46} (el solar, sin rótulo legible); ${GRANIER}; ${CALVO}; ${UCV_IME}; ${FII}`,
    dudas: 'La planta es la del plano de 1936, leída a ojo; antes de 1936 va la casona sin el edificio del este, porque la fuente dice que cambió poco. Las alturas salen de dos fotos sin licencia establecida. En 1772 no se dibuja: el plano de ese año no coincide con la casona (docs/religiosos-integracion.md).' },
  { id: 'santuario-expiatorio', hito: 'santuario-expiatorio', nace: 6, nivel: 3, alto: 16,
    nombres: [[6, 'Santuario Nacional Expiatorio', 'Ordenado en 1909, con la obra parada y retomada varias veces; la torre estaba en obra en 1941.']],
    fuente: `${P36} (contorno en cruz rotulado «Capilla del Santísimo», con partes rayadas en rojo); ${P46} (la cruz con el símbolo de iglesia); ${IAM}`,
    dudas: 'Ninguna altura está publicada; no se dibujan la torre ni el cimborrio. La fecha en que se terminó varía entre 1942 y 1948. En 1936 no se levanta: la obra estaba parada (docs/religiosos-integracion.md).' },
])
