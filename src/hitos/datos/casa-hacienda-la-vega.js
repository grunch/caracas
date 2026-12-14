import { rectanguloPx } from './marco.js'

// Ala norte del bloque residencial occidental, frente al jardín. Lectura del DCN de
// 1946: en grande.webp (8192 px), va de (405,5793) a (459,5778), en números redondos.
const marco = { x: 981, y: 13138, eje: [0.964, -0.266] }
const norte = { a: 0, b: 0, largo: 63, ancho: 10 }
const este = { a: 26, b: 20, largo: 30, ancho: 11, giro: Math.PI / 2 }
const sur = { a: 9, b: 41, largo: 18, ancho: 13 }
const interior = { a: 7, b: 21, largo: 32, ancho: 6, giro: Math.PI / 2 }
const ampliado = [este, sur, interior]
const huella = p => rectanguloPx(marco, p.giro ? p.ancho : p.largo, p.giro ? p.largo : p.ancho, p.a, p.b)
const reserva = ampliado.map(p => ({ nace: 5, muere: 0, poligono: huella(p) }))
const cuerpo = p => ({ tipo: 'cuerpo', alto: 4, altoTecho: 2, ...p })

export const casaHaciendaLaVega = Object.freeze({
  id: 'casa-hacienda-la-vega', nombre: 'Casa de la Hacienda La Vega', ...marco, nace: 1, muere: 0,
  planta: [huella(norte)], suprime: [huella(norte)], sinArboles: [huella(norte)],
  plantaPorEpoca: [{ nace: 5, muere: 0, poligonos: ampliado.map(huella), suprime: ampliado.map(huella) }],
  suprimePorEpoca: reserva, sinArbolesPorEpoca: reserva,
  partes: [cuerpo(norte), ...ampliado.map(p => ({ ...cuerpo(p), nace: 5 }))],
  fuente: 'H. D. Elschnig, Santiago de León de Caracas (2003), La Vega, p. 124: https://bibliodor.wordpress.com/wp-content/uploads/2012/03/parroquia-la-vega.pdf (casona de 1760). Guía de arquitectura y paisaje: https://guiaccs.com/obras/hacienda-la-vega/ (vivienda al oeste del trapiche, jardín al norte). Valoración histórico-arquitectónica, Quinta Solete: https://corporaciond1.com/wp-content/uploads/2023/06/01_QTA-SOLETE_informe-FINAL-REVISADO.pdf#page=21 (reconstrucción por Mujica en 1935). Plano DCN de 1946.',
  verificar: [
    'El bloque que mira al jardín se usa como aproximación de la casa anterior a 1935. Se desconoce su planta en 1760 y qué partes cambió Uslar después de 1899. Las alas del patio solo se representan desde la primera época posterior a la reconstrucción de 1935, sin atribuir su construcción a ese año.',
    'Dimensiones en planta aproximadas sobre el plano de 1946. La cartela del DCN de 1936 tapa parte de la finca. La altura de un piso y la pendiente de los tejados son estimadas.',
  ],
})
