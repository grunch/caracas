/**
 * Lo que había en la Plaza El Venezolano cuando era la prolongación al aire libre del mercado (#639): la estatua de
 * Antonio Leocadio Guzmán de pie sobre su pedestal, los mesones de frutas y flores junto al mercado y las jaulas de
 * los pajareros. En metros del marco de la plaza (src/hitos/datos/plaza-venezolano.js): a hacia el sur, b hacia el
 * oeste; la plaza de 1936 va de a = −38,2 (la calle del norte) a 8,6, y de b = −16,9 (el mercado; −6,9 en su escalón)
 * a 14,5. Los objetos, en src/hitos/objetos-plaza-mercado.js.
 *
 * La estatua: el decreto n.º 2408 del 2-5-1882 pide una figura de bronce de pie, en traje civil, con *El Venezolano*
 * en una mano y la Constitución en la otra, sobre un pedestal de granito «con la altura proporcional» e inscripciones
 * en sus caras; no da medidas. Las medidas son de la fig. 4 de la Fundación Arquitectura y Ciudad (sin fecha; la
 * plaza con jaulas al pie del pedestal), con un hombre de pie junto a la grada de abajo como escala (1,70 m): todo
 * el monumento, unos 5,4 m; la figura, unos 2 m; tres gradas (la de abajo, de unos 6 m de frente), una basa en
 * talud, un dado con placas, cornisa y plinto. Cada cota, ±20 %: la foto es chica (400 px), la escala es una persona
 * y la profundidad no se puede medir; el fondo de las gradas se supone igual a su frente. La vista de la plaza con el
 * mercado de hierro (sin fecha, «Caracas en Retrospectiva») muestra el mismo pedestal de gradas anchas.
 */
import { aMetrosDelMarco } from './trazado-suelo.js'
import { rectanguloPx } from './marco.js'

/** La estatua: lados y altos en metros (ver arriba). */
export const ESTATUA_GUZMAN = Object.freeze({
  gradas: Object.freeze([Object.freeze([6, 0.25]), Object.freeze([4.6, 0.45]), Object.freeze([3.6, 0.4])]),
  basa: Object.freeze({ abajo: 2.4, arriba: 1.8, alto: 0.5 }),
  dado: Object.freeze({ lado: 1.5, alto: 1.3 }),
  cornisa: 0.25,
  plinto: Object.freeze({ lado: 1.1, alto: 0.3 }),
  figura: 2,
})

/** Del pie de la grada de abajo a la cabeza de la figura. */
export const altoDeLaEstatua = ({ gradas, basa, dado, cornisa, plinto, figura }) =>
  gradas.reduce((h, [, alto]) => h + alto, 0) + basa.alto + dado.alto + cornisa + plinto.alto + figura

const congelar = (puntos) => Object.freeze(puntos.map((p) => Object.freeze(p)))

/**
 * Los mesones de frutas y flores: [a, b, giro], en hilera a metro y medio del borde del mercado, en sus tres tramos
 * (el cuerpo norte, el escalón y el cuerpo sur). Las fotos de la Revista Élite de 1933 muestran mesones y cajones de
 * fruta bajo los árboles, sin toldo; dónde estaba cada uno no se puede leer: la hilera junto al mercado es una
 * decisión (la plaza era su «prolongación al aire libre»), no una posición medida.
 */
export const MESONES = congelar([
  [-31, -15.3, 0.05], [-27.5, -15.4, -0.04],
  [-21.5, -5.4, 0.03], [-18.2, -5.4, -0.06], [-10.5, -5.4, 0.04],
  [-5, -15.4, -0.03], [-1.5, -15.3, 0.06], [2, -15.4, -0.05], [5.5, -15.3, 0.02],
])

/** Las jaulas de 1936: [a, b, pisos], al pie de la estatua, por el norte y por el este (Veloso Saad, la foto de la FAC). */
export const JAULAS_1936 = congelar([
  [-18.4, -1.2, 2], [-18.6, 0.3, 1], [-18.3, 1.8, 3], [-18.7, 3.1, 1], [-15.5, -3.1, 2], [-13.2, -3, 1],
])

/** La esquina noreste de la plaza de 1936, en el marco. */
export const ESQUINA_NORESTE = Object.freeze([-38.2, -15.76])

/** Las jaulas de 1946: en el ángulo noreste de la plaza (Cilento Sarli, años cuarenta). */
export const JAULAS_1946 = congelar([
  [-36.5, -14.5, 2], [-36.6, -12.8, 1], [-36.4, -11.2, 3],
  [-35.2, -14.3, 1], [-35.1, -12.6, 2], [-35.3, -11, 1],
  [-33.8, -14.4, 3], [-33.9, -12.7, 1], [-33.7, -11.1, 2],
])

/**
 * Las partes de la plaza del mercado para el hito: la estatua en el cuadrado del pedestal del plano de 1936, mirando
 * al norte (en la vista con el mercado de hierro, el frente del pedestal da a la cámara y el mercado queda a la
 * izquierda, detrás: se mira desde el norte; la orientación es una lectura, no un dato), de 1911 en adelante; los
 * mesones, de 1936 en adelante; las jaulas al pie de la estatua en 1936 y en el ángulo noreste en 1946.
 */
export function partesDeLaPlazaDelMercado(marco, pedestalPx) {
  const [a, b] = aMetrosDelMarco(marco)(pedestalPx)
  return [
    // la estatua, desde 1911: Razetti la lista entre los monumentos («de A. L. Guzmán») y su plaza es la de 1936
    { tipo: 'estatuaDePie', nace: 4, a, b, mira: [-1, 0], ...ESTATUA_GUZMAN },
    { tipo: 'mesones', nace: 5, puntos: MESONES },
    { tipo: 'jaulas', nace: 5, muere: 6, puntos: JAULAS_1936 },
    { tipo: 'jaulas', nace: 6, puntos: JAULAS_1946 },
  ]
}

const MESON_CHOQUE = Object.freeze({ largo: 2, fondo: 1.6, corrido: 0.3 }) // el mesón con su cajón, a lo largo de a

/**
 * Lo que choca a pie dentro de la plaza, que se camina (src/hitos/plantas.js, `chocanPorEpoca`): la grada de abajo de
 * la estatua y cada mesón con su cajón, desde que están. Las jaulas no: son chicas y se rodean a pie.
 */
export function chocanEnLaPlazaDelMercado(marco, pedestalPx) {
  const [a, b] = aMetrosDelMarco(marco)(pedestalPx)
  const [estatua, mesones] = partesDeLaPlazaDelMercado(marco, pedestalPx)
  const [lado] = ESTATUA_GUZMAN.gradas[0]
  const { largo, fondo, corrido } = MESON_CHOQUE
  return [
    { nace: estatua.nace, poligonos: [rectanguloPx(marco, lado, lado, a, b)] },
    { nace: mesones.nace, poligonos: MESONES.map(([am, bm]) => rectanguloPx(marco, largo, fondo, am, bm + corrido)) },
  ]
}

