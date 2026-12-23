import { Color } from 'three'

// Hipótesis cromática para las viviendas comunes. Las fichas no documentan
// pigmentos por parcela. Los hitos conservan sus recetas (docs/color-calle.md).
export const CARPINTERIA = Object.freeze({ cedro: 0x85351e, verde: 0x126042, azul: 0x1d577b })
const colonial = [0.54, 0.84]
const posterior = [0.34, 0.71]
const { cedro, verde, azul } = CARPINTERIA

export function paletaDeCalle(k, inicial) {
  const [a, b] = inicial ? colonial : posterior
  return k < a ? cedro : k < b ? verde : azul
}

// GLSL recibe luz lineal. La semilla del edificio se comparte entre los pisos y los paños.
const rgb = color => 'vec3(' + new Color(color).toArray().map(c => c.toFixed(4)).join(',') + ')'
export const GLSL_CARPINTERIA = `
    bool inicial = es(estilo, ESTILO_COLONIAL) || es(estilo, ESTILO_ORILLAS);
    if (k < (inicial ? ${colonial[0]} : ${posterior[0]})) return ${rgb(cedro)};
    if (k < (inicial ? ${colonial[1]} : ${posterior[1]})) return ${rgb(verde)};
    return ${rgb(azul)};`
