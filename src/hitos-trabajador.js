/** El worker que construye los hitos (src/pedir-hitos.js). Avisa que empezó: su código ya bajó y falta construir. */
import { atenderHitos } from './hitos-pedido.js'

self.onmessage = ({ data }) => {
  self.postMessage({ empezo: true })
  atenderHitos(data, (mensaje, transferir = []) => self.postMessage(mensaje, transferir))
}
