/**
 * El Instituto Anatómico de la esquina de San Lorenzo (issue #354): la escuela de medicina junto al Hospital
 * Vargas. El general Juan Vicente Gómez decretó su construcción el 19 de diciembre de 1910; las obras corrieron
 * del 27 de diciembre de 1910 a junio de 1911, con proyecto del ingeniero Ricardo Razetti y construcción de
 * Carlos Martínez, supervisadas por Luis Razetti, y se inauguró el 25 de junio de 1911 (lawebdelasalud.com).
 * El plano de Razetti de 1911 lo lista como n.º 17 y lo pinta en rojo entre las esquinas de Pirineos y San
 * Lorenzo, pero como mancha esquemática: la planta medible es el rayado que el plano DCN de 1936 rotula
 * «Escuela de Medicina» (docs/instituto-anatomico-georreferencia.json), llevado hacia atrás a 1911 y declarado.
 * Es una envolvente de techo plano a una altura estimada, como los museos (#261): ninguna altura ni vista con
 * licencia está publicada. Lo que no tiene fuente queda en `verificar`. Demolido en 1960, después de las épocas
 * del mapa, para la Escuela de Medicina José María Vargas.
 *
 * El marco: el origen es un punto interior del solar; el eje corre a lo largo de las alas, hacia el este
 * (ligeramente al sur, como la trama del barrio). a = metros sobre el eje, b = metros a su derecha (el sur).
 */
import { rectanguloPx } from './marco.js'

/** El origen y el eje del rayado leídos en el mosaico de 1936 (0,5 m por píxel). */
export const MARCO = Object.freeze({ x: 10000, y: 4687, eje: Object.freeze([0.9689, 0.2476]) })
/**
 * Las alas rayadas del plano de 1936, en metros del marco: la del norte y la del sur (las dos bandas largas),
 * la del este (que las une) y el cuerpo central (¿el anfiteatro?; el rótulo tapa parte del rayado). Entre ellas
 * quedan el patio del oeste, el del este y el jardín del sur, que el plano deja en blanco.
 */
export const ALAS = Object.freeze({
  norte: Object.freeze({ a0: -25.5, a1: 21, b0: -12.5, b1: -6.5 }),
  sur: Object.freeze({ a0: -24, a1: 5, b0: 7, b1: 18 }),
  este: Object.freeze({ a0: 21, a1: 27, b0: -12.5, b1: 12.5 }),
  centro: Object.freeze({ a0: 2, a1: 13, b0: -6.5, b1: 3.5 }),
})
/** El rectángulo envolvente de las alas: lo que el hito reserva, sin holgura. */
export const BLOQUE = Object.freeze({ a0: -25.5, a1: 27, b0: -12.5, b1: 18 })
export const ALTO_M = 7 // estimado: un piso institucional alto de 1911, como las salas de los museos; sin medida

const rect = ({ a0, a1, b0, b1 }) => rectanguloPx(MARCO, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const alas = Object.values(ALAS).map(rect)
const bloque = [rect(BLOQUE)]
/**
 * Las esquinas de un ala en metros del **marco local** del hito (a sobre el eje, b a su derecha). Los prismas van
 * así, sin girar: el pintor aplica el giro del eje una sola vez (matrizDeMarco, src/hitos/lienzo.js). Si se les
 * pasaran los píxeles de `rect` convertidos a metros, el eje se aplicaría dos veces y el volumen saldría girado
 * 14,3° respecto de su planta.
 */
const enMarco = ({ a0, a1, b0, b1 }) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]

const SALUD = 'Daniel Sánchez, «Luis Razetti y el movimiento de renovación médica (1891-1911)», lawebdelasalud.com (2021, por cortesía de la Academia Nacional de Medicina): https://lawebdelasalud.com/luis-razetti-y-el-movimiento-de-renovacion-medica-1891-1911/'
const CRONO = 'L. A. Angulo Arvelo, cronología 1910-1919: https://historiadelamedicinaenvenezuela.blogspot.com/2018/03/capitulo-v-1910-1919.html'
const BIENAL = 'Panel del Pabellón de Venezuela, Bienal de Venecia 2023 (mincultura.gob.ve): https://www.mincultura.gob.ve/?p=10453'

export const institutoAnatomico = Object.freeze({
  // Nace en 1911: decreto del 19-12-1910, obras del 27-12-1910 a junio de 1911, inaugurado el 25-6-1911 (SALUD);
  // el plano de Razetti de 1911 ya lo lista (n.º 17). No muere en el mapa: fue demolido en 1960, después de 1946.
  id: 'instituto-anatomico', nombre: 'Instituto Anatómico', ...MARCO, nace: 4, muere: 0,
  planta: alas, suprime: bloque, sinArboles: bloque, solarCompleto: true,
  // Una envolvente: las alas rayadas del plano de 1936 a una altura pareja, con techo plano. Sin fachada,
  // vanos ni anfiteatro interior: ninguna vista con licencia identificada.
  partes: [{ tipo: 'prismas', poligonos: Object.values(ALAS).map(enMarco), alto: ALTO_M }],
  fuente: `${SALUD} (decreto de construcción del 19 de diciembre de 1910; obras del 27 de diciembre de 1910 a junio de 1911; «Ricardo Razetti fue el ingeniero proyectista y Carlos Martínez el ingeniero constructor»; inaugurado el 25 de junio de 1911; anfiteatro; desde 1912 sede de la escuela médica de San Lorenzo; «El instituto fue demolido en 1960 para dar paso a la Escuela de Medicina José María Vargas»); ${CRONO} (inaugurado en 1911 «de acuerdo con indicaciones del Dr. Razetti»); ${BIENAL} («the old and inadequate building built in 1911, located next to the Vargas Hospital»; el Instituto Anatómico nuevo de la Ciudad Universitaria se terminó en 1949 y abrió tres años después); plano de Razetti de 1911, leyenda n.º 17 «Instituto Anatómico.—E. 15.—Los Pirineos», mancha roja entre Pirineos y San Lorenzo; rayado «Escuela de Medicina» del plano DCN de 1936`,
  verificar: [
    'Alturas sin fuente: ninguna está medida ni publicada. Va una envolvente de techo plano de 7 m, como las salas de los museos (#261); existe una foto de 1911 (pie «Instituto Anatómico, esquina de San Lorenzo, 1911», lawebdelasalud.com) pero sin licencia ni autor identificados, y no se pudo consultar: no se usa para fachada ni alturas.',
    'La planta es el rayado del plano de 1936 y se lleva hacia atrás a 1911 sin prueba de que el edificio no cambió: el plano de Razetti de 1911 lo dibuja solo como mancha roja esquemática (de forma parecida, con entrantes) unos 20 m al sur del rayado de 1936, dentro del error del calce de ese plano (p90 12 m, máx. 19,8 m).',
    'El rayado de 1936 se lee entre las letras del rótulo «ESCUELA DE MEDICINA»: las alas este y central van con ±2 m, y si el cuerpo central es el anfiteatro es conjetura nuestra (va sin marcar).',
    'El borde oeste del ala sur está sesgado unos 4,5 m en el plano; la envolvente lo cuadra al rectángulo y queda declarado.',
    'La leyenda de 1911 ubica el n.º 17 en «E. 15.—Los Pirineos»; el rótulo del plano y el pie de la foto de 1911 dicen esquina de San Lorenzo. Son la misma cuadra (la mancha está entre las dos esquinas): no se halló el dato de cuál era la entrada.',
    'La copia consultada del plano de 1946 (4 m por píxel) dibuja un edificio destacado en el mismo solar, pero no deja leer su contorno ni su rótulo: 1946 va por continuidad (demolido en 1960).',
  ],
})
