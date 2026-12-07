/**
 * El contexto WebGL perdido (#614, fase 4.1). Un teléfono sin memoria gráfica le quita el contexto a la página.
 * Antes el sitio recargaba igual que estaba y lo volvía a perder: un bucle. Ahora cada pérdida queda anotada en
 * la pestaña (sessionStorage) y la recarga arranca un nivel de calidad más abajo (completo → liviano → mínimo,
 * src/calidad.js). En el mínimo ya no hay a dónde bajar: se avisa y no se recarga sola.
 *
 * Es también la única señal que hay para un iPhone: Safari no da `navigator.deviceMemory`, así que por sí solo
 * nunca entraba al nivel mínimo. Lógica pura, salvo `mostrarAviso`.
 */

/** Clave de sessionStorage: cuántas veces perdió el contexto esta pestaña. */
export const CLAVE_PERDIDAS = 'caracas:contextos-perdidos'

/** Lo que se espera a que el navegador devuelva el contexto antes de avisar. */
export const ESPERA_DEL_CONTEXTO_MS = 4000

export const AVISO_SIN_MEMORIA = 'Tu equipo se quedó sin memoria para dibujar la ciudad. Cierra otras pestañas y recarga la página.'

/** Las pérdidas anotadas; `almacen()` devuelve el sessionStorage o lanza (modo privado, cookies bloqueadas): cero. */
export function leerPerdidas(almacen) {
  try {
    const n = Number(almacen().getItem(CLAVE_PERDIDAS) || 0)
    return Number.isInteger(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

/** El nivel del equipo (`{ liviano, minimo }`) después de `perdidas` contextos perdidos: un escalón por cada una. */
export function bajarNivel({ liviano, minimo }, perdidas) {
  if (perdidas <= 0) return { liviano, minimo }
  return { liviano: true, minimo: minimo || liviano || perdidas >= 2 }
}

/**
 * Se perdió el contexto. Qué hacer cuando vuelva: 'recargar' (la pérdida queda anotada desde ya, así la recarga
 * arranca más abajo también si el contexto no vuelve y la persona recarga a mano) o 'avisar' si ya estaba en el
 * mínimo o la pérdida no se puede anotar (recargaría al mismo nivel, y otra vez).
 */
export function alPerder({ minimo, almacen, perdidas }) {
  if (minimo) return 'avisar'
  try {
    almacen().setItem(CLAVE_PERDIDAS, String(perdidas + 1))
    return 'recargar'
  } catch {
    return 'avisar'
  }
}

/** El aviso, con un botón para recargar a mano. Si ya está puesto, no hace nada. */
export function mostrarAviso(documento, recargar) {
  if (documento.getElementById('sin-memoria')) return
  const aviso = documento.createElement('div')
  aviso.id = 'sin-memoria'
  aviso.setAttribute('role', 'alert')
  const texto = documento.createElement('p')
  texto.textContent = AVISO_SIN_MEMORIA
  const boton = documento.createElement('button')
  boton.type = 'button'
  boton.textContent = 'Recargar'
  boton.addEventListener('click', recargar)
  aviso.append(texto, boton)
  documento.body.appendChild(aviso)
}
