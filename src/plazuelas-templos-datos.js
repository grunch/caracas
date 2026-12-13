/**
 * Marcas de las plazuelas de Altagracia y Santa Rosalía (#569). Mismo formato que src/marcas-datos.js; las fichas
 * van aparte (src/plazuelas-templos-fichas.js). Los hitos de suelo están en src/hitos/datos/plazuelas-templos.js y
 * las lecturas de los planos, en docs/plazuelas-templos-georreferencia.json.
 */
const P11 = 'plano de Razetti de 1911, leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS»'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946'
const SIGILLO = 'http://mariafsigillo.blogspot.com/2011/11/esquina-de-altagracia.html'

export const MARCAS_PLAZUELAS_TEMPLOS = Object.freeze([
  { id: 'plaza-la-sabana', clase: 'espacio', hito: 'plaza-la-sabana', nace: 3, muere: 5, nivel: 3,
    nombres: [[3, 'Plaza La Sabana', 'El jardín de Mestre y el claro de Razetti.']],
    fuente: `Mestre 1889 (K), ${P11} (A1), ${P36} y ${P46}.`,
    dudas: 'Calce incierto en 1889 y borde impreciso en 1911.' },
  { id: 'plaza-altagracia', clase: 'espacio', hito: 'plaza-altagracia', nace: 4, nivel: 3,
    nombres: [[4, 'Plaza de Altagracia', 'La plazuela al norte de la iglesia de Altagracia.']],
    fuente: `${P11} («V ” Altagracia — N 4.»); ${P36} (la franja verde al norte de la iglesia); ${P46}; el monumento a Martí de 1921: Caracas en Retrospectiva, ${SIGILLO}`,
    dudas: 'Solo se dibuja el suelo, con el cuadro de 1936 en las tres épocas. El monumento a José Martí de 1921 no se levanta: no hay medidas publicadas.' },
  { id: 'plaza-santa-rosalia', clase: 'espacio', hito: 'plaza-santa-rosalia', nace: 4, nivel: 3,
    nombres: [[4, 'Plaza de Santa Rosalía', 'El atrio delante de la fachada de Santa Rosalía, sobre la calle Sur 1.']],
    fuente: `${P11} («W ” Santa Rosalía — S 1.»); ${P36} (el atrio con tres canteros); ${P46} (los canteros en verde)`,
    dudas: 'Solo se dibuja el suelo, con el atrio de 1936 en las tres épocas; los canteros no se dibujan.' },
])
