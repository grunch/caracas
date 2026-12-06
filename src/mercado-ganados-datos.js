/**
 * La marca del Mercado de Ganados de San Martín (#598). Mismo formato que src/marcas-datos.js; la ficha va aparte
 * (src/mercado-ganados-fichas.js) y el hito, en src/hitos/datos/mercado-ganados.js. La del matadero vecino sigue en
 * src/industria-datos.js.
 */
const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'

export const MARCAS_MERCADO_GANADOS = Object.freeze([
  { id: 'mercado-ganados', hito: 'mercado-ganados', clase: 'espacio', nace: 3, muere: 4, nivel: 3,
    nombre: 'Mercado de Ganados',
    nota: 'El solar donde se vendía el ganado, al norte del matadero, del otro lado de la calle.',
    fuente: `${P89} (n.º 33 «Mercado de ganados», entre el 32 «Escuela de artes y oficios» y el 34 «Matadero»); docs/mercado-ganados-georreferencia.json`,
    dudas: 'El plano solo da el solar: cercas, corrales y cobertizos no se conocen y no se dibujan. No se sabe hasta cuándo funcionó.' },
])
