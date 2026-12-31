// Sin configuración se conserva el inicio de la visita publicado en #1206.
export function inicioDetalle(modo) {
  return modo === 'manual' ? 'bajo' : undefined
}
