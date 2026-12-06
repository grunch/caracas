/**
 * Las marcas de las cocheras de tranvía (#570): el n.º 40 «Tranvías Bolívar» del plano de 1889 y las oficinas y la
 * cochera de los Tranvías Eléctricos de Caracas de 1911, las dos en la avenida Este. Mismo formato que
 * src/marcas-datos.js; los hitos están en src/hitos/datos/cocheras-tranvia.js, la ficha en
 * src/cocheras-tranvia-fichas.js y las fuentes de cada frase en docs/cocheras-tranvia-integracion.md.
 */
const P89 = 'plano de Mestre de 1889 (lista de edificios: «40 Tranvías Bolívar»)'
const P11 = 'plano de Razetti de 1911 (mancha roja sin número al norte de la avenida Este)'
const MORRISON = 'https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'
const GOMEZ = 'http://hanniagomez.blogspot.com/2019/03/primera-fila.html'

export const MARCAS_COCHERAS_TRANVIA = Object.freeze([
  { id: 'tranvias-bolivar', hito: 'tranvias-bolivar', nace: 3, muere: 4, nivel: 3, alto: 8,
    nombre: 'Tranvías Bolívar',
    nota: 'El edificio de la empresa del tranvía de caballos que iba a las dos estaciones de ferrocarril.',
    fuente: `${P89}; Allen Morrison, «Los tranvías de Caracas»: ${MORRISON}; Hannia Gómez, «Primera fila» (2019): ${GOMEZ}`,
    dudas: 'El plano solo da la planta y el número: la forma de las naves, el alto y los portones son estimados, y no se sabe si había caballerizas. La otra empresa, Tranvías de Caracas (n.º 39 de la misma lista), no se encontró en el plano.' },
  { id: 'tranvias-electricos-cochera', hito: 'tranvias-electricos-cochera', nace: 4, muere: 5, nivel: 3, alto: 10,
    nombre: 'Tranvías Eléctricos de Caracas',
    nota: 'Las oficinas y la cochera de la empresa de tranvías eléctricos, en la avenida Este esquina avenida Vollmer.',
    fuente: `${P11}; Allen Morrison, «Los tranvías de Caracas» (oficinas y cobertizos «en el costado norte de la Av. Este esquina Av. Vollmer»): ${MORRISON}`,
    dudas: 'El plano de 1911 pinta el edificio pero no lo numera: se le asigna a la empresa por la ubicación que da Morrison. Las medidas de cada cuerpo y las alturas son estimadas. Funcionó hasta 1947, pero el plano de 1936 no lo rotula y desde 1936 el mapa no lo marca.' },
])
