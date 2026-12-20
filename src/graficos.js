/**
 * La variante gráfica es independiente del perfil del equipo y del modo tinta/color.
 * El piloto existente sigue siendo explícito y usa una sola capa en ambas variantes.
 */
export function elegirGraficos(params, minimo) {
  return Object.freeze({
    modo: params.get('graficos') === 'experimental' ? 'experimental' : 'clasico',
    detalleColonial: !minimo && params.get('detallecasas') === '1',
  })
}
