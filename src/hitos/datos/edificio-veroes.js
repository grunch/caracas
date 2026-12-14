import { METRO } from './marco.js'

// Curva en el ángulo suroeste, donde se encuentran las dos fachadas.
const arco = Array.from({ length: 6 }, (_, i) => {
  const angulo = Math.PI / 2 + i * Math.PI / 10
  return [-7 + 5 * Math.cos(angulo), 4 + 5 * Math.sin(angulo)]
})
const cuerpos = [{
  pol: [[-12,-9],[12,-9],[12,9], ...arco], alto: 20, pisos: 6,
  estilo: 'liso', ejes: [3,3,7,1,1,1,1,1,4],
}]

const eje = [0.986, 0.166]
const [x, y] = [9164, 6468]
// Mosaico DCN, 0,5 metros por píxel. El eje sigue el frente de calle.
const angulo = Math.atan2(eje[1], eje[0])
const u = Math.cos(angulo), v = Math.sin(angulo)
const planta = cuerpos.map(c => c.pol.map(([a, b]) => [
  x + (a * u - b * v) / METRO, y + (a * v + b * u) / METRO,
]))

export const edificio = {
  id: 'edificio-veroes', nombre: "Edificio Veroes", x, y, eje, nace: 6, muere: 0,
  planta, suprime: planta, sinArboles: planta,
  partes: [{ tipo: 'sedeHistorica', cuerpos }],
  fuente: "https://fundaayc.com/2017/04/17/1940-edificio-veroes/ · https://www.icomos.org/images/DOCUMENTS/18_April/2017/venezuela.pdf#page=9",
  verificar: ["La posición en el ángulo nordeste es interpretativa a partir de la foto, del damero y del plano DCN. La fotografía sustenta los niveles y la curva; el fondo y las alturas se estiman. ICOMOS propone hacia 1935 para el hotel. Aquí se adopta la terminación del edificio publicada por FAC."],
}
