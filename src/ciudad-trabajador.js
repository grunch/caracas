/** El worker que levanta las casas (src/ciudad-pedido.js, src/ciudad-partes.js): recibe su parte del pak y contesta con la geometría. */
import { atenderPedido } from './ciudad-partes.js'

self.onmessage = ({ data }) => atenderPedido(data, (mensaje, transferir = []) => self.postMessage(mensaje, transferir))
