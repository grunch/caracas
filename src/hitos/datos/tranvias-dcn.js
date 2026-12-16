/** Recorridos de Cilento sobre las calles del DCN (#274). Las líneas se dibujan una vez
 * por calle compartida, sin repetir el tramo Gradillas–Jesuitas de La Pastora.
 * Los desvíos nombrados indican calles, no la separación de los dos rieles.
 * Evidencias y extremos provisionales en docs/tranvias-dcn.md.
 */
import { HIERRO, MARCO_TRANVIAS, rielesElectricos } from './tranvias.js'
import { ALTO_SUELO_M } from './trazado-suelo.js'
import { ESQUINAS_LA_PASTORA } from './tranvia-la-pastora.js'

const { gradillas, laTorre, jesuitas } = ESQUINAS_LA_PASTORA
const salvador = [9838.7, 7134.2]
const coliseo = [9786, 7396]
const perico = [10306.1, 7513.7]
const monjas = [8846, 6914]
const jesus = [7158, 8061]

export const ejesDCN = Object.freeze({
  // El primer cruce hacia el norte es Tienda Honda (#358). La vía acaba junto al hospital.
  vargas: [jesuitas.px, [9244.3, 5976], [9318.4, 5636.6], [9347, 5374],
    [9368, 5180], [9413.2, 5046], [9488, 4681.8], [9526.6, 4465.4]],
  // Parque Carabobo, Nuevo Circo y Puente de Hierro. El paradero de El Valle
  // entre Cují y Salvador de León ya pertenece a este tramo.
  este: [laTorre.px, [9347.7, 6805.5], [9608.4, 6850.6], [9881, 6901], salvador, coliseo],
  regreso: [salvador, [9559, 7070], [9301, 7011], gradillas.px],
  parque: [coliseo, [10038, 7459], perico, [10623.8, 7579.3], [10970.4, 7641.6]],
  circo: [perico, [10262, 7783.9], [10226, 7960]],
  hierro: [coliseo, [9734.5, 7656.6], [9641.5, 7933.8], [9597.5, 8193.7],
    [9552.5, 8522], [9522.9, 8809.9], [9485.4, 9070.8], [9448, 9371]],
  // Avenida Sur hasta Las Piedras. El origen hasta Monjas también sirve al oeste.
  sur: [gradillas.px, monjas, [8798, 7182], [8782, 7328], [8691.7, 7711], [8898, 7754], [8846, 8024],
    [8781, 8379.5], [8733, 8647.5], [8681, 8921.5], [8635.1, 9188.3]],
  oeste: [monjas, [8581.6, 6865.4], [8518, 7127], [8472.8, 7391.1], [8405.9, 7644.1],
    [8366, 7922.8], [8116, 7859], [7823.5, 7796], [7565, 7732], jesus],
  paloGrande: [jesus, [6948.5, 8187.5], [6850, 8230], [6700, 8310], [6550, 8410], [6460, 8520],
    [6230, 8690], [6110, 8740], [5820, 8805]],
  paraiso: [jesus, [7137, 8187], [7104.1, 8330.1], [7065, 8608], [7009, 9132], [6995, 9272]],
})

const franja = eje => rielesElectricos(MARCO_TRANVIAS, eje)
const mismo = (p, q) => p[0] === q[0] && p[1] === q[1]
/**
 * Encadena los ejes de una misma parte donde uno sigue a otro sin desvío: el que acaba donde empieza solo otro (y a
 * ese punto no llega ningún eje más). Dibujados por separado, cada extremo corta los rieles en su propia normal y por
 * fuera del giro queda una abertura (7,3 cm entre oeste y paloGrande en Jesús, #764); seguidos, la junta es un inglete.
 * Donde nacen dos ramales (El Coliseo) se dejan como están: ahí los rieles se separan.
 */
function encadenar(ejes) {
  const siguiente = a => {
    const llegan = ejes.filter(e => mismo(e.at(-1), a.at(-1))).length
    const salen = ejes.filter(e => e !== a && mismo(e[0], a.at(-1)))
    return llegan === 1 && salen.length === 1 ? salen[0] : null
  }
  const seguidos = new Set(ejes.map(siguiente).filter(Boolean))
  const usados = new Set()
  // primero los que no siguen a nadie; después lo que quede (un anillo no tiene primero)
  return [...ejes.filter(e => !seguidos.has(e)), ...ejes].flatMap(primero => {
    if (usados.has(primero)) return []
    const cadena = []
    for (let e = primero; e && !usados.has(e); e = siguiente(e)) {
      usados.add(e)
      cadena.push(e)
    }
    return [cadena.reduce((eje, e) => [...eje, ...e.slice(1)])]
  })
}
const parte = (ejes, muere) => ({
  tipo: 'suelo', soloCaraSuperior: true, alto: ALTO_SUELO_M, color: HIERRO, nace: 5, muere,
  triangulos: encadenar(ejes).flatMap(franja),
})
const { paraiso, ...comunes } = ejesDCN
export const tranviasDCN = Object.freeze({
  id: 'tranvias-dcn', nombre: 'Tranvías de las avenidas Norte y Sur y ramales de la plaza Bolívar',
  ...MARCO_TRANVIAS, nace: 5, muere: 0, planta: [], transitable: true,
  partes: [parte(Object.values(comunes), 0), parte([paraiso], 6)],
  fuente: 'Alfredo Cilento Sarli, 2021, Tranvías hacia el Norte y hacia el Sur, https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5. Callejero DCN de 1936 https://archive.org/details/WCWdb_18053. Allen Morrison, https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html.',
  verificar: [
    'Cilento no fecha cada recorrido. El DCN fija las calles. El trazado de 1936 es probable y su continuidad en 1946 es provisional.',
    'El Paraíso cerró en 1941. En 1946 se mantiene el tramo común hasta Jesús por la línea de Palo Grande.',
    'No se sitúan postes, cambios ni terminales exactos sin evidencia localizable. Los límites de cada eje se explican en docs/tranvias-dcn.md.',
  ],
})
