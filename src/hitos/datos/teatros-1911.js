/**
 * El Circo Teatro Olimpia del plano de Razetti de 1911 (#571): «un barracón sin techo con asientos de madera» (Sueiro,
 * 2014). El plano lo dibuja como un recuadro rojo con un círculo adentro, sobre la Sur 4 entre El Reducto y La
 * Glorieta, y lo nombra en «Teatros y locales de espectáculos». El DCN de 1936 ya no dibuja nada en esa cuadra, y el
 * plano de Mestre de 1889 tampoco.
 *
 * Es **solo huella**, como el circo de Puente Nuevo de 1889 (src/hitos/datos/ocio-1889.js): prismas de 15 cm que
 * siguen el terreno vértice a vértice. Ninguna fuente consultada da la altura del muro ni de las gradas, así que no se
 * levantan; y como no tenía techo, tampoco hay cubierta que inventar. El recinto va en color de losa y el círculo que
 * dibuja el plano, de tierra. Las lecturas, con sus píxeles, están en docs/teatros-1911-georreferencia.json; lo que no
 * tiene fuente queda en `verificar`. El Teatro Calcaño y el Salón Apolo, del mismo plano, van solo como marca
 * (src/teatros-1911-datos.js).
 */
import { METRO } from './marco.js'

const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti, calzado en fuentes/derivados/1911)'
const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'
const P36 = 'plano DCN de 1936 (el escaneo base)'
const SUEIRO = 'Yolanda Sueiro, «Unión Graph: Perseverancia Conservadora. Inicios del Comercio del Cine en Caracas», Tribuna del Investigador (2014): https://www.tribunadelinvestigador.com/ediciones/2014/1-2/art-11'
const TACCONI = 'Bruno Tacconi Botter, «Los edificios teatrales en la Caracas de 1800 a 1950: auge y decadencia», Argus-a III, n.º 13 (2014): https://argus-a.org/archivos-dinamicas/los-edificios-teatrales-en-la-caracas.pdf'

export const ALTO_HUELLA_M = 0.15 // una losa a ras, como las huellas de 1889
const TIERRA = 0xb39a72 // TONO.TIERRA de src/hitos/piezas.js (los datos no cargan las piezas)
const LOSA = 0xcbc3b0 // TONO.LOSA: el suelo de lo que el plano pinta como edificio, sin alzado

/** Las esquinas del recuadro rojo, en píxeles del mosaico: noroeste, noreste, sureste y suroeste. */
export const ESQUINAS_OLIMPIA = Object.freeze([[8347, 8094], [8450, 8117], [8441, 8181], [8339, 8159]].map((p) => Object.freeze(p)))
/** El centro de las cuatro esquinas; el eje sigue el lado norte, de oeste a este. */
export const MARCO_OLIMPIA = Object.freeze({ x: 8394.25, y: 8137.75, eje: Object.freeze([0.976, 0.2179]) })
/** El círculo que el plano dibuja dentro del recuadro: centro en píxeles y diámetro en metros, a la mitad del trazo. */
export const RUEDO_OLIMPIA = Object.freeze({ x: 8393, y: 8135.5, diametroM: 16 })

const LADOS = 48
const n = Math.hypot(...MARCO_OLIMPIA.eje)
const [ux, uy] = MARCO_OLIMPIA.eje.map((v) => v / n)
/** De píxeles del mosaico a metros del marco (a lo largo del eje, b a su derecha) y de vuelta. */
const aMetros = ([px, py]) => {
  const [dx, dy] = [(px - MARCO_OLIMPIA.x) * METRO, (py - MARCO_OLIMPIA.y) * METRO]
  return [dx * ux + dy * uy, -dx * uy + dy * ux]
}

const esquinas = ESQUINAS_OLIMPIA.map(aMetros)
const centro = aMetros([RUEDO_OLIMPIA.x, RUEDO_OLIMPIA.y])
const radio = RUEDO_OLIMPIA.diametroM / 2

/** Dónde corta el borde del recinto el rayo que sale del centro del ruedo con el ángulo `t`. */
function alBorde(t) {
  const [dx, dy] = [Math.cos(t), Math.sin(t)]
  let mejor = Infinity
  for (let i = 0; i < esquinas.length; i++) {
    const [[ax, ay], [bx, by]] = [esquinas[i], esquinas[(i + 1) % esquinas.length]]
    const [ex, ey] = [bx - ax, by - ay]
    const det = dx * -ey + ex * dy
    if (Math.abs(det) < 1e-12) continue
    const [qx, qy] = [ax - centro[0], ay - centro[1]]
    const s = (qx * -ey + ex * qy) / det // a lo largo del rayo
    const u = (dx * qy - dy * qx) / det // a lo largo del lado
    if (s > 0 && u >= -1e-9 && u <= 1 + 1e-9) mejor = Math.min(mejor, s)
  }
  return [centro[0] + mejor * dx, centro[1] + mejor * dy]
}

// Los ángulos del ruedo y, además, los de las cuatro esquinas: así cada cuadro de la losa tiene su borde exterior
// sobre un solo lado del recinto y la losa lo cubre entero, sin recortar las esquinas.
const angulos = [
  ...Array.from({ length: LADOS }, (_, i) => (2 * Math.PI * i) / LADOS),
  ...esquinas.map(([a, b]) => (Math.atan2(b - centro[1], a - centro[0]) + 2 * Math.PI) % (2 * Math.PI)),
].sort((p, q) => p - q)
const enRuedo = (t) => [centro[0] + radio * Math.cos(t), centro[1] + radio * Math.sin(t)]
const ruedo = angulos.map(enRuedo)
const losa = angulos.map((t, i) => {
  const t2 = angulos[(i + 1) % angulos.length]
  return [alBorde(t), alBorde(t2), enRuedo(t2), enRuedo(t)]
})
const recinto = [ESQUINAS_OLIMPIA.map((p) => [...p])]

export const olimpia1911 = Object.freeze({
  // Nace y muere en 1911: el plano de Mestre de 1889 deja la cuadra en blanco, y el DCN de 1936 no dibuja nada ahí.
  id: 'circo-teatro-olimpia', nombre: 'Circo Teatro Olimpia', ...MARCO_OLIMPIA, nace: 4, muere: 5,
  // la huella se cruza a pie, como una plaza; reserva el recuadro entero (casas y árboles)
  planta: recinto, transitable: true, suprime: recinto, sinArboles: recinto,
  partes: [
    { tipo: 'prismas', poligonos: losa, alto: ALTO_HUELLA_M, color: LOSA, sobreTerreno: true },
    { tipo: 'prismas', poligonos: [ruedo], alto: ALTO_HUELLA_M, color: TIERRA, sobreTerreno: true },
  ],
  fuente: `${P11} («Teatro Circo Olimpia.—S. 4.—Reducto á Glorieta.» en «Teatros y locales de espectáculos»; un recuadro rojo sin número de 52,5 × 32,5 m con un círculo adentro, en el lado este de la Sur 4 entre las dos esquinas); ${SUEIRO} (en 1911, «el Circo Teatro Olimpia, un barracón sin techo con asientos de madera»); ${TACCONI} (en su cuadro, un «Olimpia» de 1890, demolido, y un «Circo Olimpia» de 1917 en la «Esq. De Glorieta», de 2.000 butacas); ${P89} y ${P36} (la cuadra sin el recuadro)`,
  verificar: [
    'Recuadro y círculo leídos a ojo sobre el plano de 1911 calzado (0,5 m por píxel; calce con RMS de 6,89 m dejando uno fuera): 52,5 × 32,5 m y un círculo de unos 16 m. No es mensura.',
    'El círculo puede ser un símbolo y no el ruedo medido: el mismo plano dibuja el Circo Metropolitano como un anillo de unos 30 m, y el DCN de 1936 le da 58 m (src/hitos/datos/metropolitano.js). Se dibuja de tierra con el tamaño que tiene en el plano.',
    'No se levanta el graderío ni el muro: ninguna fuente consultada da su altura ni su forma. Sueiro lo describe sin techo, así que no hay cubierta que dibujar; se dibuja la huella en color de losa.',
    'Desde cuándo y hasta cuándo funcionó no se halló con fecha cierta: Tacconi da un «Olimpia» de 1890 sin dirección, que el plano de 1889 no dibuja aquí, y un «Circo Olimpia» de 1917 en la esquina de Glorieta. Vive solo en 1911 porque es el único plano que lo dibuja; que el de 1917 ocupe el mismo solar no se comprobó.',
  ],
})

export const teatros1911 = Object.freeze([olimpia1911])
