import { sueloDeCapa } from './trazado-suelo.js'

const marco = { x: 15408, y: 8783, eje: [.914, .406] }
// Orillas del cruce en el recorte DCN de docs/plaza-venezuela-georreferencia.json.
// Cortamos cada salida antes de la siguiente bifurcación.
const calzada = [
  [396, 289], [438, 310], [451, 312], [460, 301], [466, 276],
  [439, 227], [456, 217], [477, 252], [498, 268], [514, 261],
  [545, 244], [541, 184], [570, 186], [563, 267], [568, 300],
  [578, 311], [594, 310], [644, 291], [665, 252], [697, 263],
  [674, 292], [720, 270], [733, 295], [684, 311], [632, 323],
  [584, 339], [588, 356], [581, 370], [635, 400], [624, 418],
  [536, 377], [504, 363], [474, 396], [450, 417], [431, 405],
  [450, 389], [462, 355], [445, 346], [389, 328],
].map(([x, y]) => [marco.x + (x - 522) * 1.514, marco.y + (y - 330) * 1.514])
const isla = Array.from({ length: 24 }, (_, i) => {
  const a = 32 * Math.cos(i * Math.PI / 12)
  const b = 16 * Math.sin(i * Math.PI / 12)
  const [u, v] = marco.eje
  return [marco.x + u * a - v * b, marco.y + v * a + u * b]
})

export const plazaVenezuela = {
  id: 'plaza-venezuela', nombre: 'Plaza Monumental', ...marco, nace: 6, muere: 0,
  // Los edificios heredados de 1936 en la calzada dejan paso en 1946.
  planta: [isla], choque: [isla], suprime: [calzada], poligonoConcavo: true, sinArboles: [calzada],
  partes: [
    { tipo: 'fuentesVenezuela' },
    sueloDeCapa(marco, [[calzada.flat()]], { color: 0xab9984 }),
  ],
  fuente: 'DCN 1946, memoria de Roche y fotografía de la plaza (docs/plaza-venezuela-georreferencia.json).',
  verificar: ['Medidas estimadas. Se conserva por hipótesis el grupo de venados de la inauguración.'],
}
