import { rectanguloPx } from './marco.js'

// Cuerpo aislado de la ladera, detrás de Páez y Santander. Los ejes de la
// huella en el DCN de 1936 forman unos 45 grados con la cuadrícula.
const marco = { x: 4872, y: 11323, eje: [-.7071,.7071] }
const rect = (...dim) => rectanguloPx(marco, ...dim)
const principal = rect(14, 12)
const lateral = rect(5, 9, -9.5, -1.5)
const frente = rect(19, 4.5, 2.5, 8.25)
const retorno = rect(5, 12, 9.5, 0)
const reserva = [principal, lateral, frente, retorno]
// La foto de 1912 muestra dos órdenes superpuestos de postes y una terraza.
// Los pilares coinciden en las dos alturas. Un entrepiso delgado los separa.
const apoyos = [
  ...[-6.5, -3, .5, 4, 7.5, 11].map(a => [a, 10]),
  ...[-5.4, -1.8, 1.8, 5.4].map(b => [11.4, b]),
]
const pilares = apoyos.map(([a,b]) => rect(.55, .55, a, b))
const secciones = apoyos.map(([a,b]) => [
  [a-.275,b-.275],[a+.275,b-.275],[a+.275,b+.275],[a-.275,b+.275],
])
const terrazas = [
  [[-7,6],[12,6],[12,10.5],[-7,10.5]],
  [[7,-6],[12,-6],[12,6],[7,6]],
]
const ventanas = { n: 4, y: 8.4, alto: 1.2, ancho: 1.05 }
export const amparito = {
  id: 'granja-amparito', nombre: 'Granja Amparito (White Hall)', ...marco, nace: 5, muere: 0,
  planta: reserva, suprime: reserva, sinArboles: reserva, choque: [principal, lateral, ...pilares],
  partes: [
    { tipo: 'cuerpo', largo: 14, ancho: 12, alto: 11.4, techo: 'plano', ventanas },
    { tipo: 'cuerpo', a: -9.5, b: -1.5, largo: 5, ancho: 9, alto: 8.2, techo: 'plano' },
    { tipo: 'prismas', poligonos: secciones, alto: 7.5 },
    { tipo: 'prismas', poligonos: terrazas, h: 3.55, alto: .28 },
    { tipo: 'prismas', poligonos: terrazas, h: 7.5, alto: .28 },
  ],
  fuente: 'FAC, foto de Luis Felipe Toro en El Cojo Ilustrado de julio de 1912: https://fundaayc.com/2018/01/31/1912-granja-amparito/',
  verificar: ['Solar probable. El DCN de 1936 dibuja esta villa sin rótulo detrás de la esquina del terreno donado por los Phelps para la Sociedad de Ciencias Naturales. El recorrido de La Caracas que conocí ubica la casa en la ladera detrás del museo. Faltan deslinde y mensura. Las proporciones se estiman a partir de la foto.'],
}
