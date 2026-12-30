// sinFranjaAlPie altera solo la parte interior y los primeros 1,5 m de
// calle. El tramo exterior sigue midiendo la distancia al borde. Desde
// ese lado de la calle, sin cruzar el eje, se extrapola la recta del frente.
export const SONDA_M = -3
export function bordeDelFrente(distanciaFirmada) {
  return distanciaFirmada - SONDA_M
}
