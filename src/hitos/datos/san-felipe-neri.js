/**
 * El Oratorio de San Felipe Neri (#335): el templo que estuvo en 1772 y en 1843 en el solar donde después se
 * levantó la basílica de Santa Teresa, en la manzana que va de la esquina de La Palma a la de Santa Teresa.
 * Muere antes de 1889, la época en que nace Santa Teresa: son dos hitos sucesivos en el mismo solar, como
 * San Mauricio y la Santa Capilla (docs/san-felipe-neri-integracion.md).
 *
 * El lugar sale de dos planos: el símbolo de iglesia del plano de 1772 y los dos cuerpos en blanco del plano de
 * Jesurún de 1843 (docs/san-felipe-neri-georreferencia.json). El contorno no: los calces de esos planos (18,7 y
 * 12,4 m RMS) son mayores que la pieza. Del alzado no se halló ninguna vista ni descripción: va una envolvente.
 *
 * El origen es el pie de la fachada del norte, sobre la calle; el eje entra en la nave, hacia el sur, y b crece
 * hacia el oeste.
 */
import { rectanguloPx } from './marco.js'

const MICHELENA = 'Carmen Michelena, «El terremoto de Caracas de 1812: dos siglos después» (consultado el 28-11-2026): https://carmen-michelena.blogspot.com/2012/12/el-terremoto-de-caracas-de-1812-dos.html'
const SIGILLO = 'María F. Sigillo, «Basílica de Santa Teresa» (consultado el 28-11-2026): https://mariafsigillo.blogspot.com/2011/05/basilica-de-santa-teresa.html'
const L43 = 'leyenda del plano de Jesurún de 1843, letra Q «Orat. de Sn Felipe» (specs/auditoria-1843/leyenda.json)'
const P72 = 'plano de 1772 calzado (calce de 18,7 m RMS): símbolo de iglesia, un recuadro en blanco con cruz, en el ángulo noreste de esta manzana'

// Lo leído en el plano de 1843: el medio del frente norte del cuerpo en blanco, en píxeles del mosaico de 1936.
export const LECTURA_1843_PX = Object.freeze([8875.5, 7757.1])
/**
 * El corrimiento que separa el modelo de esa lectura, en metros: 9 al oeste y 2 al sur. La manzana del mapa en
 * esa esquina (U1772-0077, del plano de 1772) está corrida respecto del plano de 1843, y sin el corrimiento la
 * reserva se salía al este, sobre la calzada de la calle de Santa Teresa (R2 y R13 de specs/13: el hito quedaba
 * «a caballo», con el 74 % del recinto dentro de la manzana). Con él, el cuerpo queda contra el lindero este de
 * su manzana, que es donde el plano de 1843 lo pone, contra la calle. Los 9,2 m caben en el error del calce de
 * ese plano (12,4 m RMS).
 */
export const CORRIMIENTO_M = Object.freeze({ oeste: 9, sur: 2 })
const [UX, UY] = [-0.1659, 0.9861] // el eje: entra en la nave, hacia el sur
const METRO = 0.5
// El pie de la fachada del norte, ya corrido; el eje entra en la nave, hacia el sur, y b crece hacia el oeste.
export const MARCO = Object.freeze({
  x: LECTURA_1843_PX[0] + (CORRIMIENTO_M.sur * UX - CORRIMIENTO_M.oeste * UY) / METRO,
  y: LECTURA_1843_PX[1] + (CORRIMIENTO_M.sur * UY + CORRIMIENTO_M.oeste * UX) / METRO,
  eje: [UX, UY],
})

/** El cuerpo del norte del plano de 1843: lo que el modelo levanta. */
export const CUERPO = Object.freeze({ largo: 30, ancho: 24 })
/** Los dos cuerpos en blanco juntos, de la calle del norte al fondo: lo que el hito reserva. */
export const SOLAR = Object.freeze({ largo: 55, ancho: 25 })
const ALTO_M = 9
const ALTO_TECHO_M = 4.5

/** La huella del oratorio en píxeles del plano. */
export const PLANTA = [rectanguloPx(MARCO, CUERPO.largo, CUERPO.ancho, CUERPO.largo / 2, 0)]
const RECINTO = [rectanguloPx(MARCO, SOLAR.largo, SOLAR.ancho, SOLAR.largo / 2, 0)]
export const RESERVA = RECINTO

export const sanFelipeNeri = Object.freeze({
  id: 'san-felipe-neri', nombre: 'Oratorio de San Felipe Neri', ...MARCO, nace: 1, muere: 3,
  planta: PLANTA, suprime: RECINTO, sinArboles: RECINTO, solarCompleto: true,
  // El oratorio desaparece antes de 1889 y su reserva no la hereda ningún hito en esa parte del solar: sin esta
  // bandera, las casas que lo sobreviven se quedarían con el tramo de antes y no volverían nunca (src/hitos/suprimir.js).
  conservaLoQueLoSobrevive: true,
  partes: [
    // Una envolvente: no se halló vista ni descripción del alzado. Nave corrida de norte a sur, con la fachada
    // sobre la calle del norte; sin torre, sin cúpula y sin atrio, porque nada los prueba.
    { tipo: 'iglesia', ...CUERPO, alto: ALTO_M, altoTecho: ALTO_TECHO_M, fachada: 'clasica' },
  ],
  fuente: `${L43}; ${P72}; plano de Jesurún de 1843 calzado (calce de 12,4 m RMS): dos cuerpos en blanco alineados de norte a sur en el lado este de esta manzana, de 24 × 30 m y 25 × 26 m; ${MICHELENA} («Fecha de la primera edificación: 1771»; «se inaugura en diciembre de 1771»; «En 1812 la estructura se vio afectada»; «El Oratorio fue demolido […] para levantar en el mismo sitio la Basílica de Santa Ana y Santa Teresa»; «Ubicación: Av. Oeste 8 (esquinas de La Palma y Santa Teresa)»); ${SIGILLO} («El viejo oratorio estaba dispuesto de norte a sur»)`,
  verificar: [
    'Alzado sin fuente: no se halló ninguna vista, grabado ni descripción del oratorio. Lo que ves es una envolvente del tamaño del cuerpo que el plano de 1843 deja en blanco, con una fachada clásica sin torre ni cúpula. Nada de eso está documentado.',
    'Alturas inventadas por proporción: 9 m de muro y 4,5 m de tejado. Ninguna medida está publicada.',
    'El lugar sale de dos planos que coinciden en la manzana, no del contorno: el calce de 1772 tiene 18,7 m de RMS y el de 1843, 12,4 m, más que la diferencia entre las dos lecturas. El símbolo de 1772 queda unos 25 m al sur del cuerpo norte de 1843, dentro de la reserva.',
    'La letra Q de la leyenda de 1843 no se pudo leer sobre el escaneo calzado a 0,5 m por píxel: lo que se comprueba acá es que la leyenda trae el nombre y que el plano deja esos dos cuerpos en blanco en esta manzana. Que la letra caiga exactamente ahí no está verificado.',
    'La fachada va al norte, sobre la calle: por el lado por donde el cuerpo en blanco de 1843 arranca y porque la nave corre de norte a sur (Sigillo). Ninguna fuente dice dónde estaba la puerta.',
    'El modelo está corrido 9 m al oeste y 2 al sur de lo leído en el plano de 1843, para que la reserva no se salga de su manzana sobre la calzada de la calle del este (R2 y R13 de specs/13). Son 9,2 m, dentro del error del calce de ese plano (12,4 m RMS), pero son un ajuste al mapa, no una lectura.',
    'El cuerpo del sur del plano de 1843 se reserva pero no se dibuja: no se sabe si era parte del oratorio, su patio o las casas de la congregación.',
    'En 1843 va igual que en 1772, con los techos puestos. Michelena dice que «en 1812 la estructura se vio afectada», sin decir qué le pasó ni qué seguía en pie en 1843.',
    'La fecha exacta de la demolición no está: Michelena fecha el templo nuevo entre 1870 y 1876 y EcuRed entre 1877 y 1881, así que el oratorio cae entre c. 1870 y 1877. En el mapa muere al llegar la época de 1889, que es cuando nace Santa Teresa.',
    'EcuRed data el oratorio en 1764; Michelena lo atribuye a la real cédula de licencia de ese año y fecha la obra en 1771. Se sigue a Michelena, y por eso el oratorio ya está en la época de 1772.',
  ],
})
