/**
 * La marca del Santuario de San José del Ávila (#343), con su hito (src/hitos/datos/san-jose-del-avila.js). Mismo
 * formato que src/marcas-datos.js; la ficha va aparte (src/san-jose-del-avila-fichas.js). Las lecturas de los
 * planos están en docs/san-jose-del-avila-georreferencia.json.
 */
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'
const BLOG = 'Caracas Arquitectura e Historia, «Santuario San José del Ávila» (10-4-2017): https://caracasarquitecturaehistoria.wordpress.com/2017/04/10/santuario-san-jose-del-avila/'

export const MARCAS_SAN_JOSE_DEL_AVILA = Object.freeze([
  { id: 'san-jose-del-avila', hito: 'san-jose-del-avila', nace: 5, nivel: 3, alto: 12,
    nombres: [
      [5, 'San José del Ávila', 'El santuario de los benedictinos, al pie del cerro; así lo rotula el plano de 1936.'],
      [6, 'Santuario San José del Ávila', 'Con el templo nuevo que los benedictinos inauguraron en diciembre de 1945.'],
    ],
    fuente: `${P36} (rótulo «San José del Ávila» sobre la casa del claustro e iglesia en blanco con el símbolo de iglesia al norte); ${P46} (cruz latina rotulada «SN. JOSE DEL AVILA»); ${BLOG} (benedictinos desde 1923; obra de los años 40 inaugurada en diciembre de 1945)`,
    dudas: 'Las dos plantas son lecturas a ojo, sin mensura, y ninguna altura está publicada. Qué era la iglesia que dibuja el plano de 1936 no está probado: el templo empezado en 1918 se paralizó al poco tiempo. No se usa la fecha de 1889 de la guía CCS (docs/san-jose-del-avila-integracion.md).' },
])
