import { rectanguloPx } from './marco.js'

// El pie de la fachada norte de la iglesia que dibuja el plano de 1936, a ras del frente del convento, con el giro de su
// muro este (1,5° respecto del damero; #963, docs/hitos-plaza-1772.md). +a entra en la nave hacia el sur y +b va al
// oeste, hacia el antiguo convento (la Universidad).
const marco = { x: 8764.1, y: 7211.5, eje: Object.freeze([-0.1913, 0.9815]) }
const LARGO = 62, ANCHO = 19.6
// La planta es la de los muros: la portada, las pilastras y los contrafuertes sobresalen como mucho 1 m sobre la calle.
// Al oeste se descuenta la medianera: el muro gira 1,5° contra el del convento, y su cuña (hasta 1,2 m) queda dentro de él.
// El campanario colonial se apoya junto al convento y su zócalo asoma al norte.
const MEDIANERA = 1.2
const nave = rectanguloPx(marco, LARGO, ANCHO - MEDIANERA, LARGO / 2, -MEDIANERA / 2)
// A pie choca el muro entero: el convento no cubre la medianera en todo su largo.
const muros = rectanguloPx(marco, LARGO, ANCHO, LARGO / 2, 0)
// Zócalo de «Campanario Colonial Oeste» en san-francisco-modelo.js. El eje +z del modelo apunta al norte (−a).
const campanario = rectanguloPx(marco, 4.7, 4.55, 1.9 - 0.04, ANCHO / 2 + 1.85)
// A ras de las dos calles: la cuadra de 1772 absorbe el solar.
const solar = rectanguloPx(marco, LARGO + 1, ANCHO, (LARGO + 1) / 2, 0)

export const sanFrancisco = Object.freeze({
  id: 'san-francisco', nombre: 'Iglesia de San Francisco', ...marco, nace: 1, muere: 0,
  planta: [nave], choque: [muros, { nace: 1, muere: 3, poligono: campanario }], suprime: [solar],
  fuente: 'Plano de Caracas de 1936 (rótulo «Iglesia San Francisco»); plano de Mestre de 1889 (templo VII); ' +
    'litografía de hacia 1845 (fuentes/imagenes/1845-commons-iglesia-de-san-francisco); ' +
    'Wikipedia https://es.wikipedia.org/wiki/Iglesia_de_San_Francisco_(Caracas) (reforma de 1745, 1813, 1842, ' +
    'fachada de Juan Hurtado Manrique de 1887–1889, jesuitas desde 1922, Monumento Histórico Nacional en 1956); ' +
    'estudio por épocas de miraflores (san-francisco.html), límites en specs/08-san-francisco-por-epocas.md.',
  verificar: [
    'Huella de 62 × 19,6 m y alturas de la nave (7,4–7,8 m las laterales, 10,6–11,2 m la central): decisiones de modelado, sin levantamiento.',
    '1772 y 1843 reproducen la portada barroca de 1745 (un portal, nichos con las esculturas genovesas de 1655, frontón triangular) y el campanario de tres arcos al oeste leídos en la litografía de hacia 1845: su aplicación a 1772 es retrospectiva.',
    'Los contrafuertes del costado este en 1843 (consolidación tras el terremoto de 1812) y los alzados laterales coloniales son interpretativos.',
    'Desde 1889, la fachada de Juan Hurtado Manrique (tres puertas, óculo, volutas y frontón curvo partido, sin torre), cotejada con fotos posteriores; los colores de 1889 a 1936 son aproximados y se usa el de 1936.',
    'El encaje del campanario colonial con el antiguo convento, al oeste, no tiene levantamiento.',
    'La Ceiba de San Francisco (hacia 1866) no se dibuja en la iglesia: es de la capa de árboles.',
  ],
  partes: [
    // La geometría exterior de Hurtado Manrique no cambia de 1889 a 1936: un solo tramo para las tres épocas.
    { tipo: 'sanFrancisco', anio: 1772, nace: 1, muere: 2 },
    { tipo: 'sanFrancisco', anio: 1843, nace: 2, muere: 3 },
    { tipo: 'sanFrancisco', anio: 1936, nace: 3, muere: 0 },
  ],
})
