// un worker que ya empezó tiene este múltiplo del tope para construir: con 20 s de tope, un minuto. En los
// servidores lentos del CI, llegar a 1946 tomó de 26 a 34 s en total. Más plazo retendría la época que se elija
// mientras tanto (#672)
const VECES_PARA_CONSTRUIR = 3

/**
 * Solicita al worker los arrays de edificios; deja la construcción en la página como respaldo diferido.
 * `tope` (ms): cuánto esperar a que el worker empiece, o sea a que su código baje. Lo que tarda en construir
 * depende de la máquina y no del servidor, así que tiene su propio plazo, más largo (#672).
 */
export function pedirHitos({ plano, soloSilencio = false, nivel = null, crearTrabajador = null, tope = 0, avisar = (m) => console.warn(m) }) {
  const aMano = async (motivo) => {
    if (motivo) avisar(`hitos: se construyen en el hilo de la página (${motivo})`)
    const { datosDeHitos } = await import('./hitos-pedido.js')
    return datosDeHitos(plano, soloSilencio, nivel)
  }
  return new Promise((listo, mal) => {
    let trabajador, reloj
    const plazo = (ms) => {
      clearTimeout(reloj)
      if (ms) reloj = setTimeout(() => {
        trabajador?.terminate()
        mal(Object.assign(new Error(`hitos: sin respuesta en ${ms} ms`), { vencio: true })) // como conTope
      }, ms)
    }
    plazo(tope)
    const respaldo = (motivo) => {
      trabajador?.terminate()
      aMano(motivo).then(listo, mal).finally(() => plazo(0))
    }
    if (!crearTrabajador) return respaldo(null)
    try { trabajador = crearTrabajador() } catch (e) { return respaldo(e.message) }
    trabajador.onmessage = ({ data }) => {
      if (data.empezo) return plazo(tope * VECES_PARA_CONSTRUIR)
      plazo(0)
      trabajador.terminate()
      if (data.error) mal(new Error(data.error)); else listo(data.datos)
    }
    trabajador.onerror = (e) => { e.preventDefault?.(); respaldo(e.message || 'el worker no arrancó') }
    trabajador.postMessage(soloSilencio ? { plano, soloSilencio: true, ...(nivel ? { nivel } : {}) } : { plano })
  })
}
