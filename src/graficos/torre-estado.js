const capas = ['materiales', 'volumen', 'suelo', 'ambiente']

export function crearComparacion(modo) {
  let estado = Object.freeze({
    modo: modo === 'experimental' ? modo : 'clasico',
    materiales: true, volumen: true, suelo: true, ambiente: true,
  })
  return {
    get estado() { return estado },
    configurar(cambios) {
      const nuevo = { ...estado }
      if (['experimental', 'clasico'].includes(cambios.modo)) nuevo.modo = cambios.modo
      for (const clave of capas) {
        if (typeof cambios[clave] === 'boolean') nuevo[clave] = cambios[clave]
      }
      estado = Object.freeze(nuevo)
    },
  }
}

export function capasActivas(estado, { epoca, color, hoy, estable }) {
  const activo = estado.modo === 'experimental' && (epoca === 1 || epoca === 5)
    && estable && color === 1 && hoy === 0
  return {
    materiales: activo && estado.materiales,
    volumen: activo && estado.volumen,
    suelo: activo && estado.suelo,
    ambiente: activo && estado.ambiente,
  }
}
