import { rectanguloPx } from './marco.js'

// Frente de la casa 29 sobre Norte, al sur de la 31. Eje hacia el oeste,
// desde el zaguán hacia el fondo. Punto de apoyo en OSM, way 279828447.
const marco = { x: 9148, y: 6363, eje: [-.98,-.2] }
function crujia(a, b, largo, ancho, alto, giro = 0, techo = 'dos') {
  const pol = giro ? rectanguloPx(marco, ancho, largo, a, b) : rectanguloPx(marco, largo, ancho, a, b)
  return { pol, parte: { tipo: 'cuerpo', a, b, largo, ancho, alto, giro, techo, altoTecho: 1.15 } }
}
const frente = crujia(2.5, 0, 16, 5, 4.4, Math.PI/2)
const habitaciones = crujia(15, -5.75, 20, 4.5, 4.1)
const fondo = crujia(28, 0, 16, 6, 4.3, Math.PI/2)
// La franja norte de 4,25 × 20,5 m pasó a la casa contigua entre
// 1791 y 1820 según la hipótesis parcelaria de Marín (fig. 2.3.9).
const franja = crujia(2.5, 10.125, 5, 4.25, 4.4)
const comedor = crujia(16, 2.25, 11.5, 4, 4.3, Math.PI/2, 'plano')
const servicio = crujia(32.6, 1.7, 12.6, 3.2, 7.4, Math.PI/2, 'plano')
const fijas = [frente, habitaciones, fondo]
export const casaPrimerasLetras = {
  id: 'casas-primeras-letras', nombre: 'Casa de los Tovar (n.º 29)', ...marco, nace: 1, muere: 0,
  planta: fijas.map(c => c.pol), suprime: [rectanguloPx(marco, 31, 16, 15.5, 0)],
  plantaPorEpoca: [
    { nace: 1, muere: 2, poligonos: [franja.pol], suprime: [franja.pol] },
    { nace: 5, muere: 0, poligonos: [comedor.pol, servicio.pol], suprime: [comedor.pol, servicio.pol] },
  ],
  suprimePorEpoca: [
    { poligono: franja.pol, nace: 1, muere: 2 },
    { poligono: servicio.pol, nace: 5, muere: 0 },
  ],
  partes: [...fijas.map(c => c.parte), { ...franja.parte, nace: 1, muere: 2 },
    { ...comedor.parte, nace: 5 }, { ...servicio.parte, nace: 5 }],
  fuente: 'Orlando Marín Castañeda, Valoración histórica del patrimonio arquitectónico (2011), sección 2.3, figuras 2.3.9, 2.3.12 y 2.3.26: https://www.academia.edu/12565798/',
  verificar: ['Implantación aproximada. El plano levantado en 1992 orienta las proporciones; las alturas, aleros y crujías coloniales son estimaciones. El cuerpo de dos niveles al oeste se apoya en la foto aérea de 1936–39.'],
}
