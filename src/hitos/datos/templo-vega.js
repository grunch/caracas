import { rectanguloPx } from './marco.js'

// La Guía de arquitectura sitúa el templo de 1970 en el lugar del antiguo.
// Centro aproximado al norte de la plaza, calzado con geo1936 y el punto
// de GCatholic. El largo de la nave sigue la perpendicular al borde de la plaza.
const marco = { x: 1624, y: 14480, eje: [-.5, -.866] }
const naves = [
  { b: 0, ancho: 6.4, alto: 5.7, altoTecho: 1.75 },
  { b: -5.2, ancho: 4, alto: 3.9, altoTecho: 1.1 },
  { b: 5.2, ancho: 4, alto: 3.9, altoTecho: 1.1 },
]
const planta = naves.map(n => rectanguloPx(marco, 25, n.ancho, 0, n.b))
export const temploVega = {
  id: 'templo-vega', nombre: 'Iglesia de La Vega', ...marco, nace: 1, muere: 0,
  planta, suprime: planta, sinArboles: planta,
  partes: [
    ...naves.map(n => ({ tipo: 'cuerpo', largo: 25, techo: 'dos', ...n })),
    // Acceso hacia la plaza; vano esquemático sin atribuir ornamento a la portada.
    { tipo: 'ventanas', a: -12.5, b: 0, mira: [-1,0], largo: 3, n: 1, y: .05, ancho: 1.9, alto: 2.9, arco: false },
  ],
  fuente: 'Visita de Martí de 1772, expediente de 1812 y continuidad del solar en la Guía de arquitectura y paisaje: https://guiaccs.com/obras/plaza-bolivar-de-la-vega/ . Referencias completas en docs/santo-cristo-la-vega.md.',
  verificar: ['Posición aproximada en el margen de impresión de la hoja. Las tres naves están documentadas. Largo, alturas, pendiente, orientación y ancho son estimaciones. Para las etapas posteriores a 1812 se muestra el tipo del templo que antecedió al de 1970. Se desconocen las fechas y alzados de las reconstrucciones.'],
}
