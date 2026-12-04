/**
 * La sede del Museo Boliviano en la esquina de Pajaritos (#368), de Carlos Raúl Villanueva, inaugurada el 19 de abril
 * de 1936, «al Sur del templo de San Francisco» (Fundación Arquitectura y Ciudad). Solo en 1946: el plano DCN de 1936
 * (marzo, un mes antes de la inauguración) deja en blanco la franja entre la Universidad y la calle, al sur de la
 * iglesia; el de 1946 la raya entera, de la iglesia a la esquina, como edificio público
 * (docs/museo-pajaritos-georreferencia.json).
 *
 * La franja se lee en el marco de la Universidad (src/hitos/datos/universidad.js: el origen en el medio de su frente
 * norte, +a al este a lo largo del damero y +b al sur): va del borde de la reserva de la Universidad (a = 50) hacia la
 * calle del este, y del pie de la iglesia del plano de 1946 hasta la calle de Pajaritos (b = 104,5, la misma calle en
 * la que termina la Universidad). El hito lleva su propio marco, con el mismo eje y el origen en el medio de la
 * franja, porque su x/y es donde el buscador pone el pin y la cámara (src/buscador/lugares.js).
 */
import { EJE_DAMERO, METRO, rectanguloPx } from './marco.js'

const UNIVERSIDAD = Object.freeze({ x: 8645, y: 7192 })
/** La franja rayada del plano de 1946, [a0, a1, b0, b1] en metros del marco de la Universidad. */
export const FRANJA = Object.freeze([50.5, 65.5, 64, 104.5])
const [a0, a1, b0, b1] = FRANJA
const [ac, bc] = [(a0 + a1) / 2, (b0 + b1) / 2]
const n = Math.hypot(...EJE_DAMERO)
const [ux, uy] = [EJE_DAMERO[0] / n, EJE_DAMERO[1] / n]
/** El marco del hito: el medio de la franja, con el eje del damero. */
export const MARCO = Object.freeze({
  x: UNIVERSIDAD.x + (ac * ux - bc * uy) / METRO, y: UNIVERSIDAD.y + (ac * uy + bc * ux) / METRO, eje: EJE_DAMERO,
})
export const ALTO_M = 10 // estimado: dos plantas en la foto de la inauguración, sin medida (ver `verificar`)

export const FAC_PAJARITOS = 'Fundación Arquitectura y Ciudad, «1936• Inauguración de la nueva sede del Museo Boliviano» (20-3-2018): https://fundaayc.com/2018/03/20/1936-inauguracion-de-la-nueva-sede-del-museo-boliviano/'

const planta = rectanguloPx(MARCO, a1 - a0, b1 - b0)

export const museoPajaritos = Object.freeze({
  id: 'museo-pajaritos', nombre: 'Museo Boliviano (sede de Pajaritos)', ...MARCO, nace: 6, muere: 0,
  planta: [planta], suprime: [planta], sinArboles: [planta],
  partes: [{ tipo: 'cuerpo', a: 0, b: 0, giro: Math.PI / 2, largo: b1 - b0, ancho: a1 - a0, alto: ALTO_M, techo: 'plano' }],
  fuente: `plano DCN de 1946 (la franja rayada al sur de la iglesia de San Francisco, hasta la esquina de Pajaritos); plano DCN de 1936 (la misma franja en blanco); ${FAC_PAJARITOS} («ubicado en la esquina de Pajaritos, entre la avenida Sur 2 y la calle Oeste 6»; «al Sur del templo de San Francisco»; «diseñado por el arquitecto Carlos Raúl Villanueva (1900-1975)»; decreto del «24 de julio de 1934»; inaugurado por López Contreras «El día 19 de abril»; el relieve de la fachada de Francisco Narváez; la foto de la fachada, sin autor ni licencia, solo como referencia)`,
  verificar: [
    'La planta es la franja que el plano de 1946 raya entre la Universidad y la calle del este, de la iglesia a la esquina, leída a ojo (15 × 40,5 m, ±3 m): el plano no traza ninguna línea entre el museo y la Universidad, así que el lindero del oeste es el borde de la reserva de la Universidad (a = 50), no una lectura.',
    'El sur de la franja (unos 8 m junto a la calle de Pajaritos) ya va rayado en el plano de 1936; el resto, en blanco. Si esa parte era de la Universidad y el museo era más corto, el plano no lo dice: se toma la franja entera porque la foto de la inauguración pone la entrada del museo en una esquina.',
    'Entre la iglesia del modelo y el museo quedan unos 9 m sin edificio: la iglesia de este mapa (63,5 m) es más corta que la del plano de 1946, y el museo empieza donde el plano dibuja el pie de la iglesia.',
    'Alto sin fuente: la foto de la fachada que publica la Fundación (sin autor, fecha ni licencia) muestra dos plantas, la esquina curva con la puerta en arco y el rótulo «MUSEO BOLIVIANO» arriba. Va una envolvente de 10 m con techo plano; la esquina curva, el arco, el relieve de Narváez y las ventanas no se dibujan.',
    'Qué es hoy el edificio, y si sigue en pie, no se halló: el Museo Bolivariano está desde 1960 junto a la Casa Natal.',
  ],
})
