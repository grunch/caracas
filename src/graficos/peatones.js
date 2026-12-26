// frentesVivos solo entrega paredes que dan a la calle y galerías de patio.
// Una franja a cada lado de la calzada, dejando el centro libre para circular.
export function peatonesDeFrente({ origen, eje, normal, desde, hasta, semilla, patio }) {
  const largo = hasta - desde
  if (patio || largo < 6) return []
  const n = Math.max(1, Math.round(largo / 15))
  const tramo = largo / n
  const giro = Math.atan2(eje[0], eje[1])
  const gente = []
  for (let i = 0; i < n; i++) {
    // No dependen del orden de carga ni de la cámara. Al volver a una cuadra
    // se conservan la ropa, la velocidad y la fase de cada caminante.
    const inicio = desde + i * tramo + 1.2
    const x = origen[0] + eje[0] * inicio
    const z = origen[1] + eje[1] * inicio
    const k = Math.abs(Math.round(13*x + 31*z + semilla)) % 997
    const retiro = 1.15 + (k % 6) * .1
    gente.push({ x:x + retiro * normal[0], z:z + retiro * normal[1],
      largo:tramo - 2.4, giro, k, tipo:'persona' })
  }
  return gente
}

// La rejilla se renueva con la época y al llegar las plantas de los hitos.
// Validar todo el trayecto una vez, para que nadie aparezca y desaparezca
// a cada paso frente a una columna o al pasar junto a un cauce.
export function pasoLibre(a, paso) {
  if (!paso) return false
  if (a.validadoEn === paso.id) return a.libre
  a.validadoEn = paso.id
  const n = Math.ceil(a.largo / .75)
  const dx = Math.sin(a.giro) * a.largo / n
  const dz = Math.cos(a.giro) * a.largo / n
  a.libre = true
  for (let i = 0; i <= n; i++) {
    if (!paso.libre(a.x + i*dx, a.z + i*dz)) {
      a.libre = false
      break
    }
  }
  return a.libre
}
