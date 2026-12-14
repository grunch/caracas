import { rectanguloPx } from './marco.js'

// El Teatro Ávila sustituyó al Gran Hotel en Sur 4 n.º 50 (#701).
// El eje longitudinal de la fachada sigue la calle, con +b hacia ella.
const marco = { x: 8465, y: 7247, eje: [.19, -1] }
const frente = rectanguloPx(marco, 22, 8, 0, 4)
const alas = [-8.5, 8.5].map(a => rectanguloPx(marco, 5, 13, a, -6.5))
const fachada = { pol: [[-11,0],[11,0],[11,8],[-11,8]], alto: 8, pisos: 2, ejes: [3,0,5,0] }
const galerias = [-11, 6].map(a => ({
  pol: [[a,-13],[a+5,-13],[a+5,0],[a,0]], alto: 7, pisos: 2, ejes: [0,2,0,2], estilo: 'casa',
}))
export const granHotel = {
  id: 'gran-hotel-caracas', nombre: 'Gran Hotel Caracas', ...marco, nace: 3, muere: 6,
  planta: [frente], suprime: [frente], sinArboles: [frente],
  plantaPorEpoca: [{ poligonos: alas, nace: 4, muere: 6 }],
  suprimePorEpoca: [{ poligono: rectanguloPx(marco, 22, 13, 0, -6.5), nace: 4, muere: 6 }],
  partes: [
    { tipo: 'sedeHistorica', nace: 3, muere: 4, cuerpos: [{ ...fachada, pisos: 0, alto: 5 }] },
    { tipo: 'sedeHistorica', nace: 4, muere: 6, cuerpos: [{ ...fachada, estilo: 'balcon' }, ...galerias] },
  ],
  fuente: 'Fundación Arquitectura y Ciudad, fotografías de fachada y patio: https://fundaayc.com/2026/06/17/1909-gran-hotel-caracas/',
  verificar: ['Volumen indicativo en 1889. En las fotografías se distinguen dos niveles, balcones y un patio con galería. Las medidas y la longitud de las alas se estiman. Se desconoce qué elementos de la remodelación de 1921 alteraron el exterior.'],
}
