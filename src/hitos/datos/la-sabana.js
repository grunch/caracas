/** Plaza La Sabana (#681). Lectura en píxeles del mosaico de 1936 y límites del calce en
 * docs/plazuelas-templos-georreferencia.json. El ancla común cae en las dos plazas. */
import { sueloDeCapa, TIERRA, CESPED, MAT_JARDIN } from './trazado-suelo.js'

const marco = { x: 7640, y: 5220, eje: [1, 0] }
const mestre = { nace: 3, muere: 4 }
const razetti = { nace: 4, muere: 5 }
const jardin = [[7584, 5100], [7817, 5135], [7772, 5366], [7499, 5323]]
// Se sigue la entrante del costado este. Al norte y al sur se deja el fondo de los
// solares que el visor reconstruye en los frentes edificados de Gobernador y Concordia.
const claro = [[7598, 5162], [7665, 5175], [7665, 5197], [7694, 5201],
  [7690, 5227], [7710, 5232], [7702, 5300], [7656, 5292], [7652, 5270], [7585, 5256]]

// Canteros leídos sobre el verde, de norte a sur. Las curvas junto a la K se aproximan
// con segmentos. Los pasos son el propio suelo de la plaza que queda entre ellos.
const canteros = [
  [[7585, 5118], [7662, 5128], [7653, 5177], [7569, 5165]],
  [[7691, 5119], [7722, 5124], [7712, 5173], [7681, 5168]],
  [[7740, 5127], [7809, 5138], [7803, 5171], [7734, 5160]],
  [[7561, 5183], [7650, 5194], [7637, 5213], [7634, 5234], [7639, 5254], [7540, 5242]],
  [[7729, 5178], [7800, 5190], [7783, 5282], [7726, 5270], [7740, 5251], [7744, 5226], [7726, 5200]],
  [[7598, 5267], [7675, 5277], [7663, 5344], [7580, 5331]],
  [[7704, 5282], [7780, 5297], [7774, 5327], [7698, 5310]],
  [[7694, 5323], [7771, 5339], [7767, 5358], [7689, 5344]],
]
const redondel = Array.from({ length: 20 }, (_, i) => {
  const angulo = i * Math.PI / 10
  return [7689 + 32 * Math.cos(angulo), 5228 + 30 * Math.sin(angulo)]
})
const suelo = (anillo, medidas) => sueloDeCapa(marco, [[anillo.flat()]], medidas)
const fases = [{ ...mestre, poligono: jardin }, { ...razetti, poligono: claro }]

export const plazaLaSabana = Object.freeze({
  id: 'plaza-la-sabana', nombre: 'Plaza La Sabana', ...marco, nace: 3, muere: 5, transitable: true,
  planta: [], plantaPorEpoca: fases.map(({ poligono, ...vida }) => ({ ...vida, poligonos: [poligono], suprime: [poligono] })),
  suprimePorEpoca: fases, solarCompleto: true,
  partes: [
    suelo(jardin, { ...mestre, alto: 0.55, color: TIERRA }),
    ...[...canteros, redondel].map(anillo => suelo(anillo, {
      ...mestre, alto: 0.95, color: CESPED, mat: MAT_JARDIN,
    })),
    suelo(claro, { ...razetti, alto: 0.35, color: TIERRA }),
  ],
  fuente: 'Mestre (1889, K) y Razetti (1911, A1). DCN de 1936 y 1946 sin plaza. Véase docs/plazuelas-templos-georreferencia.json.',
  verificar: [
    'La cuadra de Mestre es más ancha. Se conserva la lectura del jardín de su plano, sin trasladar la manzana posterior.',
    'En 1911 el blanco no tiene borde propio. El contorno interior y la tierra son interpretativos.',
  ],
})
