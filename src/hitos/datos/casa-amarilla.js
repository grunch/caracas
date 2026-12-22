import { rectanguloPx } from './marco.js'

/**
 * El Ayuntamiento y la Real Cárcel, después Casa Amarilla, en la esquina de Principal. El lugar sale del edificio rayado
 * «Min. del Exterior» del plano de 1936, no del centro de su rótulo (#962): la fachada a la plaza y los muros
 * norte y sur del modelo van sobre los suyos, y el eje toma su giro (1,4° respecto del damero). docs/hitos-plaza-1772.md trae la lectura.
 */
const marco = { x: 8817.6, y: 6764.6, eje: Object.freeze([0.9818, 0.1899]) }
const FONDO = 51 // de este a oeste: lo que cabe entre la plaza y la casa vecina (el estudio lo dibuja de 54; el plano, de 36 a 42)
const FACHADA = 49 // de norte a sur, la del plano (el estudio la dibuja de 46)
const MEDIDAS = { fachada: FACHADA, fondo: FONDO }
// La planta es la de los muros: los balcones y las cornisas vuelan sobre la calle, no la ocupan.
const planta = [rectanguloPx(marco, FONDO, FACHADA)]
// El solar suma holgura para los aleros solo hacia las vecinas (oeste y sur). En los frentes a la calle queda a ras: la
// cuadra de 1772 lo absorbe al regenerar y su línea de fachada se correría con él (tools/solar-hitos.mjs).
const HOLGURA = 1.5
const suprime = [rectanguloPx(marco, FONDO + HOLGURA, FACHADA + HOLGURA, -HOLGURA / 2, HOLGURA / 2)]
export const casaAmarilla = Object.freeze({
  id: 'casa-amarilla', nombre: 'Casa Amarilla', ...marco, nace: 1, muere: 0,
  planta, suprime,
  fuente: 'Plano de Caracas de 1936 (el edificio rayado «Min. del Exterior», en la esquina de Principal); Bolet, 1870; litografía de H. Neun (fecha por verificar); Wikipedia https://es.wikipedia.org/wiki/Casa_Amarilla_de_Caracas; Fundación Empresas Polar https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/casa-amarilla/; IAM/IPC https://iamvenezuela.org/2016/07/casa-amarilla/.',
  verificar: [
    'Ayuntamiento terminado en 1750, contiguo a la cárcel: dos inmuebles en 1772; el alzado, los dos patios y la casamata son interpretativos.',
    'La reunión de los edificios se inaugura en 1842. Para 1843 se interpreta retrospectivamente la silueta de la pintura de Bolet de 1870.',
    'Desde 1889 se modelan la reforma de 1874 y el amarillo de 1877: puerta lateral única, balcón de tres vanos arqueados, talla y bandera de siete estrellas según época.',
    'En 1936 se conserva parte del tejado: la localización de la platabanda posterior es hipotética. No se incluye la ampliación de 1938.',
    'Medidas del plano de 1936, sin levantamiento: unos 49 m de fachada y de 36 a 42 m de profundidad. El modelo toma la fachada (la del estudio era de 46 m) y tiene 51 m de profundidad (los 54 del estudio, acortados para que quepa junto a la casa vecina del oeste): lo que sobra queda hacia adentro de la cuadra. Linderos coloniales por cotejar.',
    'Que la fachada de 1772 estuviera en la línea de 1936 es una continuidad supuesta: ni el plano de 1772 ni el de 1843 (18,7 y 12,4 m de error de calce) permiten afinarla.',
    'Las fotos modernas precisan formas, no datan cada adorno. Relieves, escudo y placa simplificados; referencias aportadas sin licencia de reproducción verificada, no se publican.',
  ],
  partes: [
    { tipo: 'casaAmarilla', ...MEDIDAS, anio: 1772, nace: 1, muere: 2 },
    { tipo: 'casaAmarilla', ...MEDIDAS, anio: 1843, nace: 2, muere: 3 },
    // Envolvente compartida desde 1889; solo se reemplazan cubiertas y enseña.
    { tipo: 'casaAmarilla', ...MEDIDAS, anio: 1889, componente: 'cuerpo', nace: 3, muere: 0 },
    { tipo: 'casaAmarilla', ...MEDIDAS, anio: 1889, componente: 'cubiertas', nace: 3, muere: 5 },
    { tipo: 'casaAmarilla', ...MEDIDAS, anio: 1936, componente: 'cubiertas', nace: 5, muere: 0 },
    { tipo: 'casaAmarilla', ...MEDIDAS, anio: 1889, componente: 'bandera', nace: 3, muere: 4 },
    { tipo: 'casaAmarilla', ...MEDIDAS, anio: 1911, componente: 'bandera', nace: 4, muere: 5 },
    { tipo: 'casaAmarilla', ...MEDIDAS, anio: 1936, componente: 'bandera', nace: 5, muere: 0 },
  ],
})
