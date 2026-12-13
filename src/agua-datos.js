/**
 * Las marcas del abastecimiento de agua (#596). Mismo formato que src/marcas-datos.js; las fichas van en
 * src/agua-fichas.js y lo que se sabe de cada obra, por fuente y fecha, en docs/abastecimiento-agua.md.
 *
 * Por ahora, el estanque del acueducto en El Calvario, con su hito por época (src/hitos/datos/estanque-calvario.js). Su
 * punto va dentro del contorno de las cuatro épocas (tests/unit/abastecimiento-agua.test.js lo comprueba). La Caja de
 * Agua del Catuche, el «Estanque de Agua» de 1843 y el 38 «Acueducto de Catuche» de 1889 no tienen marca: sus formas
 * no se conocen o caen fuera del calce (docs/abastecimiento-agua.md).
 */
const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti)'
const P36 = 'plano DCN de 1936'

export const MARCAS_AGUA = Object.freeze([
  { id: 'estanque-calvario', hito: 'estanque-calvario', x: 6920, y: 7255, nivel: 3,
    nombres: [[3, 'Estanque del acueducto', 'El depósito de distribución del acueducto de Macarao, en la ladera oeste de El Calvario.']],
    fuente: `${P89} (rótulo «Estanque»); ${P11} (rótulo «ESTANQUE», letra B); ${P36} (el depósito en V, sin rótulo); Molina (2010), Anales del Museo de América 18, p. 134: https://dialnet.unirioja.es/descarga/articulo/3792929.pdf; cubierta de 1919–1921 según Hernández Mantellini (p. 102) y Figueroa (Élite, 1935), citados en docs/abastecimiento-agua.md`,
    dudas: 'Ningún plano lo nombra como parte del acueducto: eso lo dicen Molina (2010) y la guía CCS. Los contornos de 1889 y 1911 llevan el error del calce local del cerro (15 y 108 m dejando fuera la punta del estanque).' },
])
