// Sin configuración se conserva el inicio de la visita publicado en #1206.
export function inicioDetalle(modo) {
  return modo === 'manual' || modo === 'gradual' ? 'bajo' : undefined
}

// El responsable del despliegue habilita el ensayo tras comprobar el perfil.
// El límite local sigue vigente incluso si el equipo fuerza el modo pesado.
export function techoGradual({ memoria, techo, validado, ahorro }) {
  return validado && !ahorro && memoria >= 8 && techo === 'alto' ? 'medio' : 'bajo'
}
