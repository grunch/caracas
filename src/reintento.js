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
