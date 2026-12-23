/**
 * Pedidos que pueden quedarse sin respuesta (#663): un servidor que acepta la conexión y no contesta deja
 * una promesa que no termina ni falla. Con esto, quien espera pone un tope, abandona el intento y lo puede
 * repetir; lo que el intento abandonado conteste después ya no se instala.
 */

/**
 * Llama a `mal` a los `ms`, contados en diez turnos del hilo, con `mensaje` y un error marcado `vencio` (así se
 * distingue del fallo propio del pedido); devuelve cómo soltar el plazo. Con el hilo libre es un reloj común. Con
 * cuadros que lo ocupan segundos (render por software), cada turno espera su hueco, y en esos huecos se atiende lo
 * que ya llegó: un reloj de pared vencía con la respuesta en la cola (#672).
 */
export function plazo(ms, mal, mensaje) {
  let reloj
  const turno = (faltan) => {
    reloj = setTimeout(() => (faltan ? turno(faltan - 1) : mal(Object.assign(new Error(mensaje), { vencio: true }))), ms / 10)
  }
  turno(9)
  return () => clearTimeout(reloj)
}

/**
 * La misma promesa, con un tope: si no termina en `ms`, rechaza como `plazo`. No cancela el
 * pedido: eso es de quien lo lanzó.
 */
export function conTope(promesa, ms, mensaje) {
  let soltar
  const tope = new Promise((_, mal) => { soltar = plazo(ms, mal, mensaje) })
  return Promise.race([promesa, tope]).finally(soltar)
}

/**
 * Un pedido que se hace una sola vez y se puede repetir: `pedir()` devuelve el mismo intento mientras esté
 * pendiente o ya haya llegado, y lanza uno nuevo si el anterior falló o lo abandonaron (`abandonar()`, que
 * no toca lo que ya llegó). `lanzar(señal)` recibe la `AbortSignal` de su intento: abandonarlo la aborta,
 * así corta los pedidos de red que la lleven y sabe (`señal.aborted`) que, si contesta tarde, su resultado
 * ya no se instala.
 */
export function crearPedidoReintentable(lanzar) {
  let intento = null
  return {
    pedir() {
      if (intento) return intento.promesa
      const este = { llego: false, control: new AbortController(), promesa: null }
      intento = este
      // (dentro de una promesa: si `lanzar` falla al llamarlo, también es un intento fallido que se puede repetir)
      este.promesa = new Promise((ok) => ok(lanzar(este.control.signal))).then(
        (valor) => { este.llego = true; return valor },
        (e) => { if (intento === este) intento = null; throw e },
      )
      return este.promesa
    },
    abandonar() {
      if (!intento || intento.llego) return
      intento.control.abort()
      intento = null
    },
  }
}

/**
 * La URL de un blob con lo que hay en `url`, pedido con `fetch` y la `señal` dada: una imagen que se puede
 * cancelar de verdad. Dos `<img>` con la misma URL comparten el pedido en curso, así que el reintento de una
 * imagen que no contesta esperaría al mismo pedido retenido. Quien la usa la suelta con `URL.revokeObjectURL`.
 */
export function urlCancelable(url, señal, { pedir = fetch, crearUrl = URL.createObjectURL } = {}) {
  return pedir(url, { signal: señal })
    .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${url}: ${r.status}`))))
    .then((blob) => crearUrl(blob))
}
