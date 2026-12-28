import { elegirGraficos } from '../graficos.js'

// Un perfil por visita. Los ejes del mundo siguen siendo este, arriba y sur.
// Es una decisión de composición, sin asociarla a una hora o fecha histórica.
export function usarLuzFisica(params, minimo) {
  return !minimo && (params.get('luz') ?? 'fisica') === 'fisica' && params.get('torre') !== '1'
    && params.get('laboratorio') !== '1' && elegirGraficos(params, minimo).modo === 'experimental'
}

export function configurarSol(U, sol) {
  const direccion = U.uSol.value.set(1.38, .62, .72).normalize()
  sol.position.copy(direccion).multiplyScalar(2500)
  sol.color.setHex(0xffe2b0)
  sol.intensity = 3.38
  U.uLuzSol = { value: sol.color.clone().multiplyScalar(sol.intensity) }
  U.uReflejos = { value: 1 }
  return {
    uReflejos: U.uReflejos,
    estado: () => ({ direccion: direccion.toArray(), intensidad: sol.intensity }),
  }
}
