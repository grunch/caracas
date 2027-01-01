/**
 * La Plaza Mayor / Plaza Bolívar a través del tiempo. Ubicación y tamaño: el recuadro de la plaza en el
 * plano de 1936, entre las esquinas Principal, La Torre, Las Monjas y Las Gradillas. Todo lo demás sale de
 * las imágenes de fuentes/imagenes (ver su README): el mercado de 1852 y las fotos de 1866 a ~1930.
 */
import { EJE_DAMERO, rectanguloPx } from './marco.js'

// el centro de la manzana de la plaza: el de las cuatro esquinas que la rodean en el plano (Principal, La Torre, Las Monjas
// y Las Gradillas, tools/geo/esquinas/1936-esquinas.json). En (8976, 6844) quedaba unos 6 m al este: Sur 0 angosta y Sur 2
// ancha frente a las manzanas de 1772, que se arman desde esos mismos cruces
const marco = { x: 8964.25, y: 6834.5, eje: EJE_DAMERO }
const ANCHO = 86 // m, de oeste a este
const FONDO = 82 // m, de norte a sur
export const plazaBolivar = Object.freeze({
  id: 'plaza-bolivar',
  nombre: 'Plaza Bolívar',
  ...marco,
  nace: 1,
  muere: 0,
  planta: [rectanguloPx(marco, ANCHO, FONDO)],
  // la explanada sigue el plano del terreno (src/relieve.js): sin ella, el suelo de la ciudad asomaba por encima del
  // piso en la mitad norte, que sube, y la plaza quedaba de dos colores
  terraza: { ancho: ANCHO, fondo: FONDO },
  transitable: true, // la plaza se camina: en el modo a pie chocan sus piezas, no su planta (T33j.7a)
  // La grada baja del pedestal (GRADAS de tools/estatua/medidas.py): 4,8 × 7 m, medida en fotos.
  chocanPorEpoca: [{ nace: 3, poligonos: [rectanguloPx(marco, 4.8, 7)] }],
  sinArboles: [rectanguloPx(marco, ANCHO, FONDO)],
  suprime: [rectanguloPx(marco, ANCHO, FONDO)],
  fuente: 'Plano de Caracas de 1936 (recuadro "Plaza Bolívar"); grabado del mercado de 1852; fotos de 1866, 1874, ~1880, ~1900, 1910 y ~1930 (fuentes/imagenes)',
  verificar: [
    'Las épocas 1772 y 1843 muestran el mercado tal como lo dibuja el grabado de 1852; no hay vista de 1772; el plano de ese año dibuja la plaza sin edificar y con el borde de trazos, sin leyenda que los explique.',
    'El mercado se quitó hacia 1865 (fecha de las fotos, a verificar). La estatua ecuestre se decretó el 18 de noviembre de 1872 y se inauguró el 7 de noviembre de 1874 (Landaeta Rosales, Grandes honores acordados al Libertador (1900), p. 13, https://archive.org/details/grandeshonoresac00land): el cambio cae entre las épocas 1843 y 1889.',
    'Estudio grunch/miraflores@1308326: arcadas hacia el mercado, traseras ciegas; repetición regular y medidas interpretativas (https://github.com/grunch/miraflores/blob/main/docs/plaza-bolivar-investigacion.md).',
    'La estatua mira al sur (así se ve en las fotos de 1874 y ~1880 con la Catedral detrás); a verificar.',
    'La foto de 1874 muestra una verja baja alrededor del pedestal; en las de ~1880 y ~1900 ya no está: no se modela.',
    'Estatua y pedestal: medidos en 16 fotos calibradas, de Caracas y de su gemela de Lima; escala ± 5 %. El escudo de atrás es el de 1836, «Libertad», por el testimonio de Gil Fortoul en 1911; en 1889, 1936 y 1946 va por continuidad, y su dibujo es una reconstrucción (specs/19-estatua-bolivar.md).',
    'La superficie sigue la terraza del DEM existente, no las cotas históricas. Los accesos son a ras; no se conservan las escalinatas genéricas que bajaban hacia el sur sin cotas verificadas.',
    'El damero se representa desde 1911 por fotos cercanas; no fecha su instalación. En 1946 continúa la variante de 1936, sin afirmar un levantamiento de ese año.',
    'Posición y número de faroles: de las fotos (grandes de varios brazos en las entradas, de pie en los caminos), no de un plano.',
  ],
  partes: [
    // estudio grunch/miraflores@1308326 por capas; las del mismo año van seguidas (el adaptador arma un estudio por año)
    {tipo: 'plaza-bolivar', capa: 'mercado', anio: 1772, nace: 1, muere: 3},
    {tipo: 'plaza-bolivar', capa: 'suelo', anio: 1772, nace: 1, muere: 3},
    {tipo: 'plaza-bolivar', capa: 'jardin', anio: 1889, nace: 3},
    {tipo: 'plaza-bolivar', capa: 'suelo', anio: 1889, nace: 3, muere: 4},
    {tipo: 'plaza-bolivar', capa: 'arbolado', anio: 1889, nace: 3, muere: 4},
    {tipo: 'plaza-bolivar', capa: 'suelo', anio: 1911, nace: 4},
    {tipo: 'plaza-bolivar', capa: 'arbolado', anio: 1911, nace: 4, muere: 5},
    {tipo: 'plaza-bolivar', capa: 'arbolado', anio: 1936, nace: 5},
  ],
})
// Planta compartida con el estudio de la Plaza Mayor. La calle central queda libre.
export const puestos = []
for(let row=-3;row<=3;row++) for(let col=-4;col<=4;col++) {
  if(col===0 || (row+col+12)%7===0) continue
  puestos.push({row,col,x:col*6.6,z:row*8})
}
/**
 * Los ocho bancos: el origen de cada uno es el frente de su asiento, y `giro` lleva su +z (el respaldo) hacia la
 * jardinera. Van a RETIRO del borde, para no pisar el bordillo, y centrados a 7 m de la punta de la jardinera que da
 * al monumento. Los comparten el modelo y los apoyabrazos de src/graficos/comercios.js.
 */
const RETIRO = .8 // m: los 0,57 del banco, los 0,16 del bordillo y 7 cm de aire
const BORDE = 6 // m, del eje de la plaza al borde de las jardineras
/** Las ocho jardineras triangulares, en metros, y la altura de su césped sobre el pavimento: las dibuja el modelo y se pisan a pie. */
export const jardineras = Object.freeze({
  alto: .21,
  poligonos: Object.freeze([-1, 1].flatMap(sx => [-1, 1].flatMap(sz =>
    [[[BORDE, 13], [BORDE, 35], [29, 35]], [[14, BORDE], [36, BORDE], [36, 28]]].map(t => t.map(([x, z]) => [sx * x, sz * z]))))),
})
export const bancos = Object.freeze([-1, 1].flatMap(sx => [-1, 1].flatMap(sz => [
  {x: sx * 21, z: sz * (BORDE - RETIRO), giro: sz > 0 ? 0 : Math.PI},
  {x: sx * (BORDE - RETIRO), z: sz * 20, giro: sx * Math.PI / 2},
])))

// Medidas de ajuste del modelo, no un levantamiento histórico. Con una tibia
// de 38 cm y un tobillo a 9 cm del suelo, el asiento anterior (69,5 cm)
// dejaba las plantas en el aire. Se mantienen el frente y la huella.
export const bancoPlaza = Object.freeze({
  largo: 3, alto: .45, espesor: .055, separacion: .13, fondoTabla: .10,
  soporte: 1.15, brazo: .69, respaldo: .82, fondoRespaldo: .52,
})

/** Puntos en metros respecto del piso de la plaza, antes del giro al damero.
 * El actor mira en +z local. La coordenada del asiento es el contacto con la
 * tabla, no el centro de la pelvis. El acceso queda fuera del vuelo del asiento. */
export function anclajesDeBanco(epoca) {
  if (!Number.isInteger(epoca) || epoca < 3 || epoca > 6) return []
  return bancos.flatMap(({ x, z, giro }, i) => {
    const c = Math.cos(giro), s = Math.sin(giro)
    const punto = (u,y,v) => [x + u*c + v*s, y, z - u*s + v*c]
    return [-.75, 0, .75].map((u,j) => ({
      id: 'banco-' + i + '-' + j, banco: i, giro: giro + Math.PI,
      asiento: punto(u, bancoPlaza.alto, .26), acceso: punto(u, 0, -.75),
      espalda: punto(u, bancoPlaza.respaldo, bancoPlaza.fondoRespaldo - .05),
    }))
  })
}
