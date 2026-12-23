// page.evaluate serializa esta función sin su módulo. Antes del primer cuadro puede faltar todo.
export function estadoCorte(epoca, visor = globalThis.lab) {
  const u = visor?.ciudad?.U
  return {
    listo: Boolean(visor?.ready),
    casas: Boolean(visor?.casasListas),
    linea: Boolean(visor?.lineaDeTiempo),
    epoca: u?.uEpocaA?.value,
    ola: u?.uOlaEpoca?.value,
    canal: u?.uManzanasModernasCanales?.value?.toArray()[epoca - 4],
    mallas: visor?.detalleColonial?.cuenta?.mallas,
  }
}
