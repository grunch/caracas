/**
 * Por dónde el modo a pie (src/a-pie-modo.js) encuentra los tranvías: los dos llegan con un import() distinto y en
 * cualquier orden, así que la capa se anota aquí al crearse. Así no pasa por el JS de entrada.
 */
let capa = null
export const ofrecerTranvias = (nueva) => { capa = nueva }
export const tranviasAPie = () => capa
