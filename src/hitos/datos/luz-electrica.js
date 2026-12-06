/**
 * La Oficina de la Luz Eléctrica, entre las esquinas del Hoyo y Castán (#602), solo en la época de 1911.
 *
 * El plano de Razetti de 1911 pinta de rojo (edificio público) un bloque en medio de la cuadra donde el de Mestre de
 * 1889 dibujaba el gasómetro (src/hitos/datos/gasometro.js), y lo numera «49 Oficina de la Luz Eléctrica.—Av. Sur.—
 * Hoyo á Castán». Sin círculo: la planta de 1889 no se reutiliza. El bloque se leyó en el plano calzado al mosaico de
 * 1936 (fuentes/derivados/1911/calzado.tif, RMS LOO 6,89 m): la mancha roja segmentada por color y su rectángulo de
 * área mínima, llevado al eje del trazo negro que la rodea. Lecturas y método: docs/luz-electrica-georreferencia.json.
 *
 * Volumen genérico (src/hitos/volumen-generico.js): ninguna fuente consultada da su alzado, su fachada ni su cubierta.
 * Ni el plano de Mestre ni el DCN de 1936 rotulan ahí una oficina eléctrica: el hito vive solo en 1911.
 */
import { ALTO_PISO_PUBLICO_M, pisosGenericos } from '../volumen-generico.js'
import { METRO } from './marco.js'
import { FIGUERA, DHV } from './gasometro.js'

/** Las esquinas del bloque rojo n.º 49, sobre el eje del trazo, en píxeles del mosaico (noroeste, noreste, sureste, suroeste). */
export const ESQUINAS_49_PX = Object.freeze([[8675.5, 8429.5], [8749.5, 8442.5], [8727.5, 8564.5], [8654, 8551.5]])
/** El centro del bloque: el promedio de sus esquinas. */
export const CENTRO_49_PX = Object.freeze([8701.6, 8497])

const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti; https://maps.princeton.edu/catalog/princeton-05741v14j), bloque rojo n.º 49 «Oficina de la Luz Eléctrica.—Av. Sur.—Hoyo á Castán», calzado al mosaico de 1936 (RMS LOO 6,89 m)'
const P89 = 'plano de Mestre de 1889 (n.º 31 «Gasómetro» en la misma cuadra, con otra planta: src/hitos/datos/gasometro.js)'
export const JIMENEZ = 'Germán Jiménez, «Instalaciones hidro-eléctricas de La Electricidad de Caracas», abril de 1903 (El Cojo Ilustrado n.º 281, 1-9-1903), reproducido por la Cámara de Caracas: https://www.camaradecaracas.com/blog/biblioteca-digital-5/la-planta-el-encantado-monumento-nacional-778'
export const POLAR = 'Fundación Empresas Polar, inventario de planos de redes de servicio («1911, Planos para la compañía “Luz eléctrica”»), p. 283 impresa: https://bibliofep.fundacionempresaspolar.org/media/1280380/vsxx_l1_11_nosotros_10_t.pdf#page=11'

const areaM2 = (p) => Math.abs(p.reduce((a, [x, y], i) => {
  const [x2, y2] = p[(i + 1) % p.length]
  return a + x * y2 - x2 * y
}, 0)) / 2 * METRO * METRO
/** Los pisos del volumen genérico para esta planta (src/hitos/volumen-generico.js): tres, porque pasa de 2000 m². */
export const PISOS_49 = pisosGenericos(areaM2(ESQUINAS_49_PX))
const planta = () => [ESQUINAS_49_PX.map((p) => [...p])]
const [cx, cy] = CENTRO_49_PX

/**
 * Volumen genérico armado aquí y no con volumenGenerico(): sin patios, este recorta el contorno contra su propia caja
 * y repite vértices, y el prisma lo rechaza por no convexo. Misma regla de altura.
 */
export const oficinaLuzElectrica = Object.freeze({
  id: 'oficina-luz-electrica', nombre: 'Oficina de la Luz Eléctrica', x: cx, y: cy, eje: [1, 0], nace: 4, muere: 5,
  planta: planta(), suprime: planta(), sinArboles: planta(), solarCompleto: true,
  partes: [{ tipo: 'prismas', poligonos: [ESQUINAS_49_PX.map(([px, py]) => [(px - cx) * METRO, (py - cy) * METRO])], alto: PISOS_49 * ALTO_PISO_PUBLICO_M }],
  fuente: `${P11}; ${P89}; la Compañía del Gas, que hacia 1893 suma la luz eléctrica a su nombre: ${DHV}; ${FIGUERA}; contexto de la red eléctrica de 1903 (no nombra este edificio): ${JIMENEZ}; ${POLAR}; ver docs/luz-electrica-integracion.md`,
  verificar: [
    `Volumen genérico: la planta es la del plano; la altura no tiene fuente. Son ${PISOS_49} pisos de ${ALTO_PISO_PUBLICO_M} m, la regla con que el generador levanta un edificio rayado del plano de 1936 de ${Math.round(areaM2(ESQUINAS_49_PX))} m² (src/hitos/volumen-generico.js), no una medida del edificio. Sin fachada, cubierta ni vanos.`,
    'Planta: el bloque rojo n.º 49 de Razetti, unos 37 × 62 m (2.320 m²) a escala 1:10.000, sobre un calce con RMS de 6,89 m; no es mensura. Ocupa el ancho entero de la cuadra; al norte y al sur el plano deja dos solares en blanco, que no se dibujan.',
    'Qué compañía tenía la oficina no lo dice el plano. Jiménez (1903) pone la oficina de La Electricidad de Caracas en la calle Norte 3, y entre las subestaciones de su red cuenta «la de la Empresa del Gas y de la Luz Eléctrica», sin decir dónde: que el n.º 49 fuera de esa empresa, la dueña del gasómetro de 1889, es probable y no está verificado.',
    'Que en el edificio hubiera una planta generadora o una subestación no lo dice ninguna fuente consultada: no se dibujan máquinas, chimeneas ni tendidos.',
    'Solo en 1911: el plano de 1889 dibuja ahí el gasómetro, y el DCN de 1936 no rotula una oficina eléctrica en la cuadra.',
  ],
})
