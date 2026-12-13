// Se carga junto con las esquinas, sin arrastrar todas las marcas a la entrada.
import { continental } from '../cine-continental.js'
export { default as esquinas } from '../../tools/geo/esquinas/1936-esquinas.json' with { type: 'json' }

const { id, nombre, nace, x, y } = continental
export const sala = {
  id, nombre, nace, px: [x, y], corto: 'el Cine Continental',
  alias: ['Metro’s Continental'], aproximado: true,
}
