/**
 * Marcas de los tres locales de espectáculos del plano de Razetti de 1911 que el mapa no tenía (#571): el Teatro
 * Calcaño, el Circo Teatro Olimpia y el Salón Apolo. Mismo formato que src/marcas-datos.js; las fichas van aparte
 * (src/teatros-1911-fichas.js), y la huella del Olimpia, en src/hitos/datos/teatros-1911.js. Los recuadros leídos, en
 * docs/teatros-1911-georreferencia.json.
 *
 * El Calcaño y el Apolo van sin hito: el plano los pinta de rojo pero ninguna fuente da su altura ni su exterior, como
 * el Teatro Caracas (src/marcas-datos.js). Su punto cae sobre la casa genérica del frente, dentro o al borde del
 * recuadro rojo, con su límite R9 en specs/reglas/limites-1911.json.
 */
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti)'
const SUEIRO = 'Yolanda Sueiro, Tribuna del Investigador (2014): https://www.tribunadelinvestigador.com/ediciones/2014/1-2/art-11'
const TACCONI = 'Bruno Tacconi Botter, Argus-a n.º 13 (2014): https://argus-a.org/archivos-dinamicas/los-edificios-teatrales-en-la-caracas.pdf'
const CHACON = 'Katherine Chacón, cronología del arte venezolano 1911–1920: http://www.katherinechacon.com/2016/04/cronologia-del-arte-venezolano-1911-1920.html'

export const MARCAS_TEATROS_1911 = Object.freeze([
  { id: 'teatro-calcano', nombre: 'Teatro Calcaño', x: 9065, y: 7534, nace: 4, muere: 5, nivel: 3, alto: 8,
    fuente: `${P11} («Teatro Calcaño.—E. 6.—Camejo á Colón.»; una franja roja sin número en el lado sur de la Este 6); «Teatro de Camejo a Colon del Dr. Eduardo Calcaño en construcción», Landaeta Rosales en El Tiempo del 31-3-1898, y cierre en 1929, según ${TACCONI}; en 1911, «local pequeño, de funcionamiento esporádico y ambiente modesto»: ${SUEIRO}; el Círculo de Bellas Artes se reúne ahí de 1912 a 1916: ${CHACON}`,
    dudas: 'El edificio no se dibuja: ninguna fuente da su altura ni describe su exterior, y el plano tapa el fondo de la franja roja con las letras de la parroquia. Tacconi lo fecha en 1894, pero cita a Landaeta, que en 1898 lo da en construcción.' },
  { id: 'circo-teatro-olimpia', hito: 'circo-teatro-olimpia', nace: 4, muere: 5, nivel: 3,
    nombres: [[4, 'Circo Teatro Olimpia', 'Un recinto sin techo con asientos de madera, de El Reducto a La Glorieta.']],
    fuente: `${P11} («Teatro Circo Olimpia.—S. 4.—Reducto á Glorieta.»; un recuadro rojo con un círculo); «un barracón sin techo con asientos de madera»: ${SUEIRO}; un «Circo Olimpia» de 1917 en la esquina de Glorieta: ${TACCONI}`,
    dudas: 'Solo se dibuja la huella del recuadro y el círculo, sin graderío ni muro (ninguna fuente da su altura). No se sabe desde cuándo funcionó ni si el Circo Olimpia de 1917 ocupó el mismo solar: el plano de 1936 no lo dibuja.' },
  { id: 'salon-apolo', nombre: 'Salón Apolo', x: 8454, y: 7549, nace: 4, muere: 5, nivel: 3, alto: 8,
    fuente: `${P11} («Salón Apolo.—S. 4.—Mercaderes á San Pablo.»; una franja roja sin número que cruza la cuadra desde la Sur 4); «Salón Apolo. Dirección: Esquina de Mercaderes a Teatro Municipal. Año: 1910, Abril 20»: ${TACCONI}`,
    dudas: 'El edificio no se dibuja: ninguna fuente da su altura ni su exterior. Que la franja roja sea el salón es inferencia: es lo único rojo y sin número en el lado este de la Sur 4 entre esas esquinas, y los teatros son los que la leyenda deja sin número. No es el Teatro Apolo de 1853 del convento de San Francisco. Hasta cuándo funcionó no se halló.' },
].map((m) => Object.freeze(m)))
