import { enPieEn } from '../../src/vida.js'

// Funciona tanto con la muestra publicada como con entradas sintéticas sin navegador.
export function casasSinPaleta({ vida, paletas }, epoca) {
  const faltan = []
  for (let i = 0; i < vida.length; i++) {
    if (enPieEn(vida[i], epoca) && !(paletas[i] > 0)) faltan.push(i)
  }
  return faltan
}
