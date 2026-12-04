/**
 * El Convento de Dominicas (#333), solo en 1843: la letra D del plano de Jesurún, «Conv. de Domínicas», que la
 * leyenda pone entre las iglesias. En el escaneo original la D está sobre un cuerpo pequeño en blanco, pegado al
 * frente sur de la manzana cuya esquina suroeste es la 13, «de Salas» (docs/religiosos-georreferencia.json). Lo que
 * se levanta es ese cuerpo, como envolvente: ninguna fuente da su forma ni su altura, ni dice si era la iglesia o
 * la casa de las monjas. El resto del convento, si lo había, queda en el rayado de la manzana.
 *
 * El marco va con la calle: a = metros hacia el este a lo largo de ella, b = metros hacia el sur. El origen es el
 * medio del frente del cuerpo, sobre la calle.
 */
import { rectanguloPx } from './marco.js'

export const MARCO = Object.freeze({ x: 8875.5, y: 5882.5, eje: Object.freeze([0.991, 0.136]) })

/** El cuerpo en blanco del plano de 1843: a lo largo de la calle y hacia el fondo de la manzana. */
export const CUERPO = Object.freeze({ largo: 22.5, fondo: 12 })
const ALTO_M = 8
const ALTO_TECHO_M = 3.5
const HOLGURA_M = 0.5

const planta = [rectanguloPx(MARCO, CUERPO.largo, CUERPO.fondo, 0, -CUERPO.fondo / 2)]
const reserva = [rectanguloPx(MARCO, CUERPO.largo + 2 * HOLGURA_M, CUERPO.fondo + HOLGURA_M, 0, -(CUERPO.fondo + HOLGURA_M) / 2)]

export const LEAL = 'Ildefonso Leal, «La educación de la mujer en la época colonial venezolana», Boletín de la Academia Nacional de la Historia 79 (316), 1996: https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/1996/vol79/no316/27.pdf'
export const L43_D = 'leyenda del plano de Jesurún de 1843, entre las iglesias, letra D «Conv. de Domínicas» (specs/auditoria-1843/leyenda.json)'

export const conventoDominicas = Object.freeze({
  id: 'convento-dominicas', nombre: 'Convento de Dominicas', ...MARCO, nace: 2, muere: 3,
  planta, suprime: reserva, sinArboles: reserva, solarCompleto: true,
  partes: [{ tipo: 'cuerpo', a: 0, b: -CUERPO.fondo / 2, largo: CUERPO.largo, ancho: CUERPO.fondo, alto: ALTO_M, altoTecho: ALTO_TECHO_M }],
  fuente: `${L43_D}; plano de Jesurún de 1843 calzado (calce de 12,4 m RMS): la D sobre un cuerpo en blanco de unos 22,5 × 12 m en el frente sur de la manzana de la esquina 13 «de Salas»; ${LEAL} (fondos «destinado el 23-01-1778 a la erección de un Convento de Dominicas "con cargo de educar y enseñar niñas"»; citando a Troconis de Veracoechea, el convento se crea en Caracas «el 19 de julio de 1810» y se une a la Casa de Niñas Educandas)`,
  verificar: [
    'Forma y altura sin fuente: lo que ves es una envolvente del cuerpo en blanco del plano de 1843, con un tejado; 8 m de muro y 3,5 de tejado son proporción. No se sabe si el cuerpo es la iglesia o la casa de las monjas.',
    'El contorno sale de un plano con un calce de 12,4 m de RMS, más que la mitad del cuerpo: el lugar es la manzana y el frente sobre la calle, no el contorno.',
    'Solo en 1843: es el único plano que lo nombra. No se sabe si las monjas estaban ya en ese solar en 1810 ni qué fue del edificio después del decreto de extinción de los conventos de monjas de 1874. Una referencia no consultada pone ahí la Casa de Beneficencia, que el mapa levanta en la misma esquina desde 1889 (src/hitos/datos/asistencia.js): sin verificar.',
  ],
})
