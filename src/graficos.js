/** La visita normal usa los acabados nuevos. Los comparadores conservan su punto de partida. */
export function elegirGraficos(params, minimo) {
  const visita = params.get('torre') !== '1' && params.get('laboratorio') !== '1'
  const experimental = params.has('graficos') ? params.get('graficos') === 'experimental' : visita
  const detalle = params.has('detallecasas') ? params.get('detallecasas') === '1' : visita && experimental
  return Object.freeze({
    modo: experimental ? 'experimental' : 'clasico',
    detalleColonial: !minimo && detalle,
  })
}
