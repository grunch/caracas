/**
 * La ficha de la iglesia y plaza de San Pablo en 1772 y 1843 (#246). Hasta este PR eran los dos primeros párrafos de
 * la ficha del Teatro Municipal (src/sur-fichas.js), que ahora empieza en 1889. Mismo formato que src/fichas-datos.js.
 */
export const FICHAS_SAN_PABLO = Object.freeze({
  'san-pablo': {
    textos: [
      [1, 'Aquí estaban la iglesia colonial y la plaza de San Pablo; el teatro todavía no existía. El templo databa de 1580 (Landaeta Rosales). Según Otaduy, citado por Gois (2007), la visita del obispo Martí de 1772 lo describe de una nave, con otra menor del lado de la Epístola, la puerta principal al norte y una torre de tres cuerpos junto a la fachada; la cita no se cotejó con el original. Pegado a la torre estaba el Hospital Real, y después el Hospicio de la Caridad (plano de 1757, reproducido por Gois). La plaza tenía una fuente de piedra desde 1771.'],
      [2, 'La leyenda del plano de 1843 nombra la iglesia de San Pablo (P) y dibuja la plazuela delante. Una carta de 1812 citada por Gois dice que el terremoto tumbó la torre sobre el coro. Gasparini, también citado por Gois y sin dar fecha, describe una fachada de dos cuerpos con frontispicio triangular y una torre maciza de dos cuerpos; que ese fuera el templo de 1843 es una lectura de Gois, y así se dibuja.'],
    ],
    hoy: 'el Teatro Municipal, que se levantó donde estuvo la iglesia.',
    dudas: 'De la iglesia de San Pablo no hay medidas: su planta sale de la proporción de un plano de 1757 puesta a escala con el recuadro del plano de 1843. Según cómo se lea esa escala el templo mediría 41 m de largo (así se dibuja) o hasta unos 57 m, y el modelo se sale unos 13 m del recuadro de 1843 hacia el sur. Sus alturas son interpretativas y las descripciones son citas de segunda mano. El Hospital de San Pablo (el Hospital Real), que según Escalona lindaba al este con la iglesia y al oeste con el hospicio y Hospital de Mujeres, no se dibuja: el plano de 1757 da su distribución, sin escala. El de mujeres sí, con su propia marca. La fuente de piedra de la plaza (1771–1845) y la pila de mármol (1847–1876) tampoco.',
  },
})
