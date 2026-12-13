import { continental } from '../../cine-continental.js'
import { rectanguloPx } from './marco.js'

// +x hacia Padre Sierra, +z hacia el Capitolio. Los dos puntos de las salas
// distan 33,96 m. Se reparte ese intervalo entre dos medios frentes y la casa.
function edificio(datos, ancho, fondo) {
  const marco = { ...datos, eje: [16, -66], nace: 5, muere: 0 }
  const planta = [rectanguloPx(marco, ancho, fondo, 0, 11 - fondo / 2)]
  return {
    ...marco, planta, suprime: planta, sinArboles: planta, solarCompleto: true,
    partes: [{ tipo: 'surCuatro', id: datos.id, ancho, fondo }],
    fuente: 'docs/cine-continental.md',
    verificar: ['Medidas estimadas.'],
  }
}

export const surCuatro = [
  edificio({ id: 'teatro-ayacucho', nombre: 'Teatro Ayacucho', x: 8516, y: 6988 }, 22, 37),
  edificio({ id: 'casa-sur-4-22', nombre: 'Casa n.º 22 de Sur 4', x: 8508, y: 7021 }, 11.9, 19),
  edificio(continental, 22, 37),
]
