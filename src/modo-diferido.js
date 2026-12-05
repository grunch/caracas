/**
 * Los modos de recorrido (a pie, en avión, en coche) fuera del JS de entrada (#422, Fase A4): cada uno llega
 * con un import() la primera vez que se pide, al abrir «Recorrer» o al tocar su botón. Hasta entonces el
 * envoltorio contesta lo que pregunta el bucle de render: no está activo y salir no hace nada.
 */

/**
 * `cargar()` devuelve (o promete) el modo ya creado. → { pedir(), modo, activo, salir() }. Si la carga falla
 * no queda guardada: el pedido siguiente la vuelve a intentar.
 */
export function crearModoDiferido(cargar) {
  let modo = null
  let pedido = null
  function pedir() {
    pedido ??= new Promise((ok) => ok(cargar())).then(
      (m) => (modo = m),
      (e) => { pedido = null; throw e },
    )
    return pedido
  }
  return Object.freeze({
    pedir,
    get modo() { return modo },
    get activo() { return Boolean(modo?.activo) },
    salir() { modo?.salir() },
  })
}

/**
 * Los toques a los botones de los modos mientras uno baja. `turno(nombre)` abre un turno nuevo (el anterior deja de
 * valer) y devuelve { vigente(), cerrar() }; `cerrar()` se llama cuando el modo ya entró (o no pudo). Si `nombre`
 * es el modo que todavía está bajando, ese toque es para cancelarlo, como el que lo saca cuando ya entró: devuelve
 * null y el turno pendiente deja de valer.
 */
export function crearTurnos() {
  let actual = 0
  let pendiente = null
  return (nombre) => {
    const mio = ++actual
    if (nombre === pendiente) {
      pendiente = null
      return null
    }
    pendiente = nombre
    return Object.freeze({
      vigente: () => mio === actual,
      cerrar() { if (mio === actual) pendiente = null },
    })
  }
}

const REPARTIDOS = Object.freeze({ keydown: true, keyup: true, blur: false }) // tipo → en captura

/**
 * Los modos escuchan el teclado en la ventana, en captura, para tomar sus teclas antes que los atajos del mapa
 * y que la ficha (src/ficha-panel.js). Creados tarde, quedarían detrás de los oyentes que se registraron
 * mientras tanto: esta ventana se engancha ya, en el lugar de siempre, y les reparte cada evento. Hay un solo
 * modo activo a la vez y los demás no hacen nada con el teclado, así que el orden entre ellos no cambia nada.
 */
export function crearVentanaDeModos(ventana = globalThis) {
  const oyentes = Object.fromEntries(Object.keys(REPARTIDOS).map((tipo) => [tipo, []]))
  for (const [tipo, capture] of Object.entries(REPARTIDOS)) {
    ventana.addEventListener(tipo, (e) => { for (const f of oyentes[tipo]) f(e) }, { capture })
  }
  return Object.freeze({
    addEventListener(tipo, f) {
      if (!oyentes[tipo]) throw new Error(`la ventana de los modos no reparte «${tipo}»`)
      oyentes[tipo].push(f)
    },
  })
}
