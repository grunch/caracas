// Un metro de fachada necesita seis píxeles para distinguir las dos jambas.
// Usamos píxeles de la pantalla, independientes de la resolución dinámica.
export function radiosDeFachada({ fov = 35, zoom = 1 }, altoPx, liviano) {
  const focal = altoPx * zoom / (2 * Math.tan(fov * Math.PI / 360))
  return {
    medio: Math.round(liviano ? Math.max(64, Math.min(180, focal / 9))
      : Math.max(160, Math.min(340, focal / 6))),
    fino: liviano ? 0 : 40,
  }
}

// Medir solo al crear o redimensionar el lienzo, nunca en el bucle de dibujo.
export const alturaDeFachadas = canvas => canvas.clientHeight
