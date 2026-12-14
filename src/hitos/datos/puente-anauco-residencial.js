import { METRO } from './marco.js'

// La esquina suroriental de la manzana gira hacia el puente. El primer
// tramo de la planta del conjunto (BAQ, planta del lobby) conserva esa curva.
const arco = Array.from({ length: 6 }, (_, i) => {
  const angulo = Math.PI / 2 + i * Math.PI / 10
  return [-4 + 5 * Math.cos(angulo), 3 + 5 * Math.sin(angulo)]
})
const cuerpos = [{
  pol: [[-9,-10],[9,-10],[9,8], ...arco], alto: 12.5, pisos: 4,
  estilo: 'balcon', ejes: [3,0,4,1,1,1,1,1,2],
}]

const eje = [0.164, -0.986]
const [x, y] = [11616, 7160]
// Mosaico DCN, 0,5 metros por píxel. El eje sigue el frente de calle.
const angulo = Math.atan2(eje[1], eje[0])
const u = Math.cos(angulo), v = Math.sin(angulo)
const planta = cuerpos.map(c => c.pol.map(([a, b]) => [
  x + (a * u - b * v) / METRO, y + (a * v + b * u) / METRO,
]))

export const edificio = {
  id: 'edificio-anauco-residencial', nombre: "Edificio Puente Anauco", x, y, eje, nace: 6, muere: 0,
  planta, suprime: planta, sinArboles: planta,
  partes: [{ tipo: 'sedeHistorica', cuerpos }],
  fuente: "https://arquitecturapanamericana.com/rehabilitacion-hotel-waldorf/ · https://banesco-prod-2020.s3.amazonaws.com/wp-content/uploads/Caracas-en-450.pdf#page=260",
  verificar: ["Las fuentes sitúan el edificio entre 1940 y 1944. Se estima la profundidad de la parcela en la lámina de conjunto; el local intermedio sigue separado del Waldorf."],
}
