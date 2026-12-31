// Ambos comparten el reloj de la conversación, con dos silencios por ciclo.
// La respiración y la transferencia de peso siguen el reloj de cada cuerpo.
export function charla(k, t, semilla = 1101) {
  if (!Number.isFinite(semilla)) semilla = 1101
  const turno = k % 2, pareja = Math.floor(k / 2)
  const periodo = 5.6 + .29 * (pareja % 3)
  const inicio = .87 * pareja + ((semilla - 1101) % 31) * 1.43
  const u = ((t + inicio) / periodo + turno * .5) % 1
  const faseDeTurno = (u + 1) % 1
  const palabra = faseDeTurno < .4 ? Math.sin(Math.PI * faseDeTurno / .4) ** 2 : 0
  const fase = t * 2.2 + k * 1.37 + inicio
  return {
    gesto: palabra * (.64 + .24*Math.sin(1.6*fase)),
    mirada: .09*Math.sin(.67*fase) + .16*palabra*(turno ? 1 : -1),
    inclinacion: .044*Math.sin(fase) * (1-palabra),
    hombros: .043*Math.sin(.76*fase),
    peso: .019*Math.sin(.41*fase),
    respirar: .0035*Math.sin(fase),
  }
}

export function conversar(a, p, t, semilla) {
  if (a.estacion !== false || a.largo || ![4,5,10,11].includes(a.k)) return p
  return { ...p, ...charla(a.k, t, semilla) }
}
