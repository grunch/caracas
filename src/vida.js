/**
 * La vida de un techo y de un árbol: en qué épocas está en pie.
 *
 * En los datos (ciudad.pak y arboles.bin, specs/02) es un solo tramo `[nace, muere)` empacado en un número:
 * `nace + 8 · muere`, con `muere = 0` por «no muere». Eso alcanza para lo que genera el pipeline, pero no para
 * lo que pasa al poner los hitos: un hito que **muere** tapa unas épocas del medio de la vida de la casa que lo
 * sobrevive, y con un solo tramo había que elegir entre matarla para siempre o dejar el hito dibujado encima de
 * ella (#466; lo mismo con los árboles de ribera bajo la reserva de un puente que ya no está, #448).
 *
 * Así que a esa vida empacada `src/hitos/suprimir.js` le agrega, en los bits de arriba, el **hueco**: una máscara
 * con un bit por época (la 0 en el bit 0) de las épocas que un hito le tapa. El hueco no viaja en los datos: nace
 * al poner los hitos y se resuelve en tramos antes de armar la geometría, donde cada tramo va por separado con su
 * propio `[nace, muere)` — las casas por etapas (`etapasDe`, src/techos.js) y los árboles por instancia
 * (src/hitos/suprimir-arboles.js). Al shader (`aVida`, src/shader/epocas.js) solo le llegan tramos: nunca ve un
 * hueco.
 */

export const ETAPAS_POR_VIDA = 8
/** Las épocas de la línea de tiempo: 1578 · 1772 · 1843 · 1889 · 1911 · 1936 · 1946 (AÑOS_DE_EPOCA, src/fichas.js). */
export const EPOCAS_DE_VIDA = 7

/** { nace, muere, hueco } → el número que guarda la vida. */
export const empacarVida = ({ nace, muere = 0, hueco = 0 }) => nace + ETAPAS_POR_VIDA * muere + 64 * hueco

/** El número de la vida → { nace, muere (0: no muere), hueco (máscara de épocas tapadas) }. */
export const desempacarVida = (vida) => ({ nace: vida & 7, muere: (vida >> 3) & 7, hueco: vida >>> 6 })

/** La máscara de las épocas [desde, hasta). */
export const mascaraDeEpocas = (desde, hasta) => {
  let mascara = 0
  for (let e = Math.max(0, desde); e < Math.min(EPOCAS_DE_VIDA, hasta); e++) mascara |= 1 << e
  return mascara
}

/**
 * La máscara de las épocas en que una vida está en pie: su tramo `[nace, muere)` menos su hueco. Vacía (0) si
 * no está en pie en ninguna.
 */
export function epocasEnPie(vida) {
  const { nace, muere, hueco } = desempacarVida(vida)
  return mascaraDeEpocas(nace, muere || EPOCAS_DE_VIDA) & ~hueco
}

/**
 * La vida que está en pie justo en las épocas de `mascara`, conservando «no muere» (`abierta`) si llega hasta la
 * última época. Si la máscara está vacía, `vacia` (NUNCA, en src/hitos/suprimir.js).
 */
export function vidaDeEpocas(mascaraCruda, abierta, vacia) {
  // solo las épocas que existen: un bit más allá de la última dejaría el bucle de `ultima` sin dónde parar
  const mascara = mascaraCruda & mascaraDeEpocas(0, EPOCAS_DE_VIDA)
  if (!mascara) return vacia
  let nace = 0
  while (!((mascara >> nace) & 1)) nace++
  let ultima = EPOCAS_DE_VIDA - 1
  while (!((mascara >> ultima) & 1)) ultima--
  const muere = abierta && ultima === EPOCAS_DE_VIDA - 1 ? 0 : ultima + 1
  // el hueco es lo que falta entre la primera y la última época en pie; afuera no hay nada que tapar
  return empacarVida({ nace, muere, hueco: mascaraDeEpocas(nace, ultima + 1) & ~mascara })
}

/**
 * Los tramos `[nace, muere)` que deja una vida con su hueco quitado: uno solo si no hay hueco (y entonces la vida
 * tal cual, también la que no está en pie en ninguna época). El último conserva el `muere` original, así que una
 * vida que no muere sigue sin morir y se ve con la línea de tiempo apagada (SIN_LINEA_DE_TIEMPO).
 */
export function tramosDeVida(nace, muere, hueco = 0) {
  if (!hueco) return [{ nace, muere }]
  const fin = muere || EPOCAS_DE_VIDA
  const tramos = []
  let desde = null
  for (let e = nace; e < fin; e++) {
    const tapada = (hueco >> e) & 1
    if (!tapada && desde === null) desde = e
    else if (tapada && desde !== null) {
      tramos.push({ nace: desde, muere: e })
      desde = null
    }
  }
  if (desde !== null) tramos.push({ nace: desde, muere })
  return tramos
}

/**
 * ¿Está en pie en la época `e` una vida empacada? `e` 99 (SIN_LINEA_DE_TIEMPO) es la ciudad final: lo que nació
 * y no murió, sin mirar el hueco (ninguna época lo tapa para siempre).
 */
export function enPieEn(vida, e) {
  const { nace, muere, hueco } = desempacarVida(vida)
  if (nace > e || (muere > 0 && muere <= e)) return false
  return !(e < EPOCAS_DE_VIDA && (hueco >> e) & 1)
}

/** ¿Está en pie en alguna época del tramo [desde, hasta) una vida con nace, muere (0: no muere) y hueco? */
export function enPieEntre({ nace, muere, hueco = 0 }, desde, hasta) {
  const fin = muere || Infinity
  if (nace >= hasta || fin <= desde) return false
  if (!hueco) return true
  for (let e = Math.max(nace, desde); e < Math.min(fin, hasta, EPOCAS_DE_VIDA); e++) {
    if (!((hueco >> e) & 1)) return true
  }
  // Más allá de la última época el hueco ya no tapa nada: la que no muere sigue en pie, como dice enPieEn con
  // la línea de tiempo apagada. Sin esto, un tramo [7, Infinity) (que extruirCasas arma si una vecina muere en
  // la época 7, que no existe) daba por ausente a la que tiene hueco y por presente a la que no.
  return fin === Infinity && hasta > EPOCAS_DE_VIDA
}
