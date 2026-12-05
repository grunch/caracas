/**
 * El botón «Ver el plano de <año>» del panel de la línea de tiempo (T25b), con el visor diferido (#422, Fase
 * A4): el botón está desde el principio y el panel del visor (src/visor-plano-panel.js, el <dialog>, el
 * arrastre y el pellizco) llega con un import() aparte: src/main.js lo pide en cuanto pone el botón, y si esa
 * bajada falló, se reintenta al acercarle el puntero o el foco, o al tocarlo.
 */

const SIN_ESTADO = Object.freeze({ k: 1, x: 0, y: 0 })

/** Pone en el botón el año de la época (o lo esconde sin época) y si el visor está abierto. */
export function rotularBoton(boton, epoca, abierto) {
  boton.hidden = !epoca
  if (!epoca) return
  boton.textContent = `Ver el plano de ${epoca.año}`
  boton.title = `Ver el plano de ${epoca.año}, aparte (P)`
  boton.setAttribute('aria-haspopup', 'dialog')
  boton.setAttribute('aria-expanded', String(Boolean(abierto)))
}

/** El botón, todavía sin época (escondido). */
export function crearBotonDelPlano() {
  return Object.assign(document.createElement('button'), { type: 'button', id: 'ver-plano', className: 'ver-plano', hidden: true })
}

/**
 * `contenedor`: donde va el botón. `cargar()`: promesa del módulo del panel. El resto (`indice`, `base`,
 * `añoBase`, `liviano`) pasa tal cual a `crearVisorDePlano`. Devuelve lo mismo que el panel:
 * { elegir(epoca), abrir(), precargar(), cerrar(), boton, abierto, estado }; `abrir()` es una promesa.
 */
export function crearVisorDiferido({ contenedor, cargar = () => import('./visor-plano-panel.js'), ...opciones }) {
  const boton = crearBotonDelPlano()
  contenedor.append(boton)
  let epoca = null
  let visor = null
  let pedido = null

  function pedir() {
    pedido ??= new Promise((ok) => ok(cargar())).then(
      (m) => (visor = m.crearVisorDePlano({ ...opciones, boton })),
      (e) => { pedido = null; throw e },
    )
    return pedido
  }
  async function abrir() {
    if (!epoca) return
    try {
      const v = await pedir()
      v.elegir(epoca) // la de ahora: el ▶ pudo cambiarla mientras bajaba
      v.abrir()
    } catch (e) {
      boton.title = 'No se pudo abrir el plano. Prueba de nuevo en un momento.'
      console.warn(`visor del plano: ${e.message}`)
    }
  }
  const adelantar = () => { pedir().catch(() => {}) } // el error lo dice el toque, si llega
  boton.addEventListener('click', () => abrir())
  boton.addEventListener('pointerenter', adelantar)
  boton.addEventListener('focus', adelantar)

  return {
    elegir(nueva) {
      epoca = nueva
      if (visor) visor.elegir(nueva)
      else rotularBoton(boton, nueva, false)
    },
    abrir,
    /** Baja el panel sin abrirlo (src/main.js lo pide en cuanto pone el botón). */
    precargar: adelantar,
    cerrar() { visor?.cerrar() },
    boton,
    get abierto() { return Boolean(visor?.abierto) },
    get estado() { return visor?.estado ?? SIN_ESTADO },
  }
}
