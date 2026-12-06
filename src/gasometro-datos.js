/**
 * La marca del gasómetro de la Compañía del Gas (#567), entre las esquinas del Hoyo y Castán. Mismo formato que
 * src/marcas-datos.js; la ficha va aparte (src/gasometro-fichas.js) y el hito, en src/hitos/datos/gasometro.js.
 */
const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'
const P11 = 'plano de Razetti de 1911'
const FIGUERA = 'Luisa Figuera, Tiempo y Espacio 19 (51), 2009: http://ve.scielo.org/scielo.php?pid=S1315-94962009000100007&script=sci_arttext'
const DHV = 'Diccionario de Historia de Venezuela, «Alumbrado público»: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/a/alumbrado-publico/'

export const MARCAS_GASOMETRO = Object.freeze([
  { id: 'gasometro', hito: 'gasometro', nace: 3, muere: 4, nivel: 3, alto: 10,
    nombre: 'Gasómetro',
    nota: 'El depósito de gas de la Compañía del Gas, entre las esquinas del Hoyo y Castán.',
    fuente: `${P89} (n.º 31 «Gasómetro»); ${P11} (n.º 49 «Oficina de la Luz Eléctrica.—Av. Sur.—Hoyo á Castán», sin círculo); ${FIGUERA}; ${DHV}`,
    dudas: 'La altura y la forma de la campana son estimadas: el plano solo da el círculo. La altura del cuerpo de la esquina (5 m) y su tejado también son estimados. No se sabe hasta cuándo funcionó; el plano de 1911 ya no lo dibuja.' },
])
