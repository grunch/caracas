import { ejesJesurun } from './ejes-jesurun.js'
import { ANCHO_CAMINO_M, contornoDeEje } from './caminos-1889.js'
import { franjaDeEje, MARCO_TRANVIAS } from './tranvias.js'
import { ALTO_SUELO_M, TIERRA } from './trazado-suelo.js'

// Cinco tramos del damero están despejados también en la rejilla de las casas del visor.
const despejados = new Set(['B4-B5', 'C4-D4', 'C5-D5', 'D1-D2', 'D2-D3'])
const calles = ejesJesurun.filter(e => despejados.has(e.id))
export const callesJesurun = {
  id: 'salida-damero-jesurun', nombre: 'Calles del damero en el plano de Jesurún', ...MARCO_TRANVIAS,
  nace: 2, muere: 3, planta: [], transitable: true,
  sinArboles: calles.map(e => contornoDeEje(e.puntos, ANCHO_CAMINO_M / 2)),
  partes: [{ tipo: 'suelo', alto: ALTO_SUELO_M, color: TIERRA,
    triangulos: calles.flatMap(e => franjaDeEje(MARCO_TRANVIAS, e.puntos, ANCHO_CAMINO_M)) }],
  fuente: 'Facsímil del plano de Jesurún (1843), NYPL. https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas_(NYPL_b13925947-5382478).tiff',
  verificar: ['Ancho gráfico de 4 m. Los demás tramos medidos se reservan en el registro para resolver sus interferencias con las casas.'],
}
