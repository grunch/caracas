import { rectanguloPx } from './marco.js'

// Centro del ala oeste. Eje hacia el sur-sureste, +z hacia Santander.
// Metros estimados sobre el DCN de 1936 (docs/club-paraiso.md).
const marco = { x: 4756, y: 10620, eje: [.35, .937] }
const rect = (...args) => rectanguloPx(marco, ...args)
const planta = [
  rect(32, 8), rect(32, 8, 0, -22),
  rect(8, 14, -12, -11), rect(8, 14, 12, -11),
  // Ala baja en L que vuelve hacia el este en ambos planos.
  rect(12, 8, 22, -22), rect(6, 21, 25, -36.5),
  rect(8, 6, 0, 7),
]
// El patio queda libre de casas. Los árboles se retiran solo bajo cubierta.
export const clubParaiso = {
  id: 'club-paraiso', nombre: 'Club Paraíso', ...marco, nace: 5, muere: 0,
  // Bajo el acceso solo chocan los cuatro pilares.
  choque: [...planta.slice(0, -1), ...[-3.5, 3.5].flatMap(x => [5, 9.5].map(z => rect(1, 1, x, z)))],
  planta, sinArboles: planta, suprime: [rect(32, 30, 0, -11), ...planta.slice(4)], solarCompleto: true,
  partes: [{ tipo: 'clubParaiso' }],
  fuente: 'FAC, figs. 1, 4 y 7. DCN 1936 y 1946 (docs/club-paraiso.md).',
  verificar: ['Medidas y colores estimados. Contorno de 1946 incierto.'],
}
