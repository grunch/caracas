/**
 * La marca de la Quinta Guzmán del plano de 1889 (#603). Mismo formato que src/marcas-datos.js; la ficha va aparte
 * (src/quinta-guzman-fichas.js) y el hito, en src/hitos/datos/quinta-guzman.js. En 1936 no hay marca: el rótulo de
 * ese plano no se asocia a un edificio.
 */
const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'
const LOVERA = 'R. J. Lovera De Sola, Boletín de la Academia Nacional de la Historia 68 (270), 1985, p. 489: https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/1985/vol68/no270/15.pdf#page=13'

export const MARCAS_QUINTA_GUZMAN = Object.freeze([
  { id: 'quinta-guzman', hito: 'quinta-guzman', nace: 3, muere: 4, nivel: 3, alto: 8,
    nombre: 'Quinta Guzmán',
    nota: 'La casa de los últimos años de Antonio Leocadio Guzmán, cerca del Cuartel San Carlos.',
    fuente: `${P89} (rótulo «Quinta Guzman» y la planta exenta a su sureste); ${LOVERA}`,
    dudas: 'La planta es la del plano de 1889; la altura (5 m) y el techo son estimados. El plano de 1936 escribe el nombre unos 140 m más al norte, sin un edificio que se le pueda atribuir: ese rótulo no se marca.' },
])
