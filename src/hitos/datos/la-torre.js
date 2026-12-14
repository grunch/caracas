import { EJE_DAMERO, METRO } from './marco.js'

// El vértice suroeste de U1772-0095 mira a la plaza, con la Catedral al otro lado de la calle.
const esquina = [9095, 6749]
const [ux, uy] = EJE_DAMERO
const chaflan = [[0,-14],[18,-14],[18,0],[3,0],[0,-3]]
const curva = Array.from({ length: 7 }, (_, i) => {
  const angulo = Math.PI / 2 + i * Math.PI / 12
  return [4 + 4 * Math.cos(angulo), -4 + 4 * Math.sin(angulo)]
})
const redondeada = [[0,-14],[18,-14],[18,0], ...curva]

function edificio(id, nombre, nace, muere, pol, alto, pisos, balcones, fuente) {
  const planta = [pol.map(([a,b]) => [
    esquina[0] + (a*ux - b*uy)/METRO, esquina[1] + (a*uy + b*ux)/METRO,
  ])]
  return {
    id, nombre, x: esquina[0], y: esquina[1], eje: EJE_DAMERO, nace, muere,
    planta, suprime: planta, sinArboles: planta,
    partes: [{ tipo: 'sedeHistorica', cuerpos: [{
      pol, alto, pisos, balcones, estilo: 'balcon', ejes: pol.map((_, i) => i < 2 ? 0 : i === 2 ? 4 : i === pol.length-1 ? 3 : 1),
    }] }],
    fuente, verificar: ['Parcela y alturas métricas estimadas. La foto del hotel corta el remate.'],
  }
}

export const edificiosLaTorre = [
  edificio('casa-escofet','Casa de Jaime Escofet',4,5,chaflan,8,2,1,'https://mariafsigillo.blogspot.com/2010/09/nuevo-edificio-de-jaime-escofet.html'),
  edificio('hotel-madrid','Hotel Madrid',5,0,redondeada,14,4,2,'https://mariafsigillo.blogspot.com/2011/07/la-torre.html'),
]
