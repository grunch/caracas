// Misma escala que las figuras simples. Altura en píxeles CSS.
export const tallaDe = a => .93 + .025 * (a.k % 5)
export function altoEnPantalla({a,x,y,z},camara,altoPx) {
  if(a.tipo!=='persona') return 0
  const ojo=camara.position
  const focal=altoPx*camara.projectionMatrix.elements[5]/2
  return tallaDe(a)*1.77*focal/Math.max(.01,Math.hypot(x-ojo.x,y+.85-ojo.y,z-ojo.z))
}

// El primer candidato debe activar la carga a la misma distancia a la
// que se dibuja. Mantenerlo un 20 % más pequeño evita parpadeos al caminar.
export function umbralFigura(nivel, presente=false) {
  const entrada=nivel===2 ? 60 : 100
  return presente ? .8*entrada : entrada
}
