import { METRO } from './marco.js'

const cuerpos = [{
  // Tramo norte del alzado inicial de la lámina 2 de la BAQ.
  pol: [[-14,-9],[14,-9],[14,9],[-14,9]], alto: 14, pisos: 4,
  ejes: [5,0,0,0], estilo: 'liso',
}]

const eje = [0.164, -0.986]
const [x, y] = [11629, 7084]
// Mosaico DCN, 0,5 metros por píxel. El eje sigue el frente de calle.
const angulo = Math.atan2(eje[1], eje[0])
const u = Math.cos(angulo), v = Math.sin(angulo)
const planta = cuerpos.map(c => c.pol.map(([a, b]) => [
  x + (a * u - b * v) / METRO, y + (a * v + b * u) / METRO,
]))

export const edificio = {
  id: 'waldorf', nombre: "Hotel Waldorf", x, y, eje, nace: 6, muere: 0,
  planta, suprime: planta, sinArboles: planta,
  partes: [
    { tipo: 'sedeHistorica', cuerpos },
    // El alzado BAQ anterior a la obra dibuja tres franjas de habitaciones.
    ...[4.2, 7.6, 11].map(y => ({
      tipo: 'ventanas', a: 0, b: 9, mira: [0,1], largo: 25, n: 5,
      y, ancho: 4.3, alto: 1.4, arco: false,
    })),
    { tipo: 'ventanas', a: 0, b: 9, mira: [0,1], largo: 23, n: 4,
      y: .12, ancho: 3, alto: 2.7, arco: false },
  ],
  fuente: "https://arquitecturapanamericana.com/rehabilitacion-hotel-waldorf/ · https://www.openstreetmap.org/way/699293430",
  verificar: ["La fachada inicial ocupa el tramo norte del conjunto. La medianera y el fondo son aproximados. La torre y el estacionamiento de la ampliación son posteriores."],
}
