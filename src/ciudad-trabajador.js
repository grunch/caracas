/** El worker que levanta las casas (src/ciudad-pedido.js, src/ciudad-partes.js): recibe su parte del pak y contesta con la geometría. */
import { atenderPedido } from './ciudad-partes.js'

import { registrarFrentes } from './graficos/frentes.js'

self.onmessage = ({ data }) => atenderPedido(data, (mensaje, transferir = []) => {
  if (data.conFrentes && mensaje.baldosa) {
    const { paquete } = mensaje.baldosa
    const frentes = new Map()
    registrarFrentes(frentes, paquete)
    paquete.frentes = frentes
    for (const { bloques } of frentes.values()) for (const b of bloques) transferir.push(b.buffer)
  }
  self.postMessage(mensaje, transferir)
})
