/**
 * Un pedido que se guarda mientras sale bien y se olvida si falla: `conReintento(pedir)` devuelve una función que
 * hace el pedido la primera vez y después da la misma promesa, salvo que haya fallado; entonces el siguiente llamado
 * lo vuelve a hacer. Quien ya esperaba el pedido fallido recibe el error. Lo usa src/main.js para las huellas de los
 * hitos (src/hitos/huellas.js): si el import() falla, elegir otra vez 1946 vuelve a pedirlas.
 */
export function conReintento(pedir) {
  let pedido = null
  return () => (pedido ??= pedir().catch((error) => {
    pedido = null
    throw error
  }))
}

/** Cuánto se espera antes de cada nuevo intento de `conInsistencia`; la última espera se repite. */
export const ESPERAS_MS = Object.freeze([2000, 5000, 15000, 30000])

/**
 * Como `conReintento`, pero si el pedido falla lo repite solo, después de cada una de `esperas` (y desde ahí,
 * cada vez que pasa la última), mientras `sigue()` diga que todavía hace falta. La función que devuelve nunca falla: cada error va a `alFallar`. La usa src/main.js
 * con las plantas de los hitos: si no llegan al entrar a un modo, llegan sin tener que salir y volver a entrar.
 */
export function conInsistencia(pedir, { sigue, alFallar = () => {}, esperas = ESPERAS_MS, esperar = (ms) => new Promise((ok) => setTimeout(ok, ms)) }) {
  const pedirUnaVez = conReintento(pedir)
  let insistiendo = false
  async function insistir() {
    if (insistiendo) return
    insistiendo = true
    try {
      for (let i = 0; ; i++) {
        await esperar(esperas[Math.min(i, esperas.length - 1)])
        if (!sigue()) return
        try {
          await pedirUnaVez()
          return
        } catch (error) {
          alFallar(error)
        }
      }
    } finally {
      insistiendo = false
    }
  }
  return () => pedirUnaVez().catch((error) => {
    alFallar(error)
    insistir()
  })
}
