/**
 * El Mercado de Ganados de San Martín (#598), solo en la época de 1889.
 *
 * El plano de Mestre de 1889 separa «32 Escuela de artes y oficios», «33 Mercado de ganados» y «34 Matadero». El 33
 * es un solar sin color (no edificado) en la misma manzana del 32, al sur del bloque rosado, y la calle lo separa del
 * 34. Se levanta como lo que el plano dibuja: un suelo de tierra a ras, sin cercas, corrales ni pabellón, que Mestre
 * no trae. El recinto se leyó sobre el plano calzado (los píxeles, en docs/mercado-ganados-georreferencia.json); los
 * hitos de la escuela (san-lazaro) y del matadero (matadero-san-martin) están en el mismo calzado.
 *
 * No se prolonga: en 1911 Razetti dibuja el solar sin número, con un círculo rojo en el medio, y en 1936 hay ahí un
 * jardín rotulado «San Martín». Ninguno de los dos se supone el mercado.
 */
import { sueloDeCapa, TIERRA } from './trazado-suelo.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre), n.º 33 «Mercado de ganados», entre el 32 «Escuela de artes y oficios» y el 34 «Matadero», calzado al mosaico de 1936 (RMS LOO 7,81 m)'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti): el mismo solar sin número, con un círculo rojo en el medio'
const P36 = 'plano DCN de 1936: un jardín rotulado «San Martín» al norte del Nuevo Circo'

/** El recinto del 33 en el plano de 1889: noroeste, la esquina sureste del 32, el lado este del 32, noreste, sureste y suroeste. */
export const RECINTO_MERCADO_PX = Object.freeze([[10266, 7926], [10483, 7978], [10492, 7897], [10592, 7916], [10566, 8120], [10252, 8066]].map(Object.freeze))

const [NO, SE32, E32, NE, SE, SO] = RECINTO_MERCADO_PX
const CORTE = Object.freeze([10495, 8107.8]) // sobre el lado sur, bajo la esquina sureste del 32
/** El recinto es cóncavo en la esquina del 32: dos piezas convexas, partidas por la vertical de esa esquina. */
export const PIEZAS_MERCADO_PX = Object.freeze([
  Object.freeze([NO, SE32, CORTE, SO]),
  Object.freeze([E32, NE, SE, CORTE, SE32]),
])

/** El marco: un punto del medio del solar, donde va la marca; derecho con el plano. */
const MARCO = Object.freeze({ x: 10400, y: 8030, eje: Object.freeze([1, 0]) })

export const mercadoGanados = Object.freeze({
  id: 'mercado-ganados', nombre: 'Mercado de Ganados', ...MARCO, nace: 3, muere: 4,
  // es suelo: se camina y no lleva planta. Sin planta, los pasos de retiro no lo miden: con ella, R13 lo da por grande
  // sobre V1772-38013-0-0 y retira esa manzana en 1889, y una manzana retirada vuelve sin casas en 1911, donde
  // Razetti la dibuja edificada (docs/mercado-ganados-integracion.md § R13). Las casas del solar se quitan igual
  // (`suprime`, solo mientras el hito vive), como las reservas de El Silencio.
  planta: [], transitable: true,
  suprime: PIEZAS_MERCADO_PX, sinArboles: PIEZAS_MERCADO_PX, solarCompleto: true,
  partes: [sueloDeCapa(MARCO, [[RECINTO_MERCADO_PX.flat()]], { color: TIERRA })],
  fuente: `${P89}; ${P11}; ${P36}; ver docs/mercado-ganados-integracion.md`,
  verificar: [
    'Recinto: el solar sin color del 33 de Mestre (12.514 m²), leído a ojo a escala 1:5.000 sobre un calce con RMS de 7,81 m; no es mensura.',
    'Solo suelo de tierra a ras: Mestre no dibuja cercas, corrales, bebederos ni pabellón. Una tesis citada en el issue (Marín Castañeda, UCV) describiría un proyecto radial con un pabellón central; no se pudo consultar y no se modela.',
    'Hasta cuándo funcionó no se sabe. En 1911 Razetti dibuja el solar sin número, con un círculo rojo (edificio público) en el medio y la parte este edificada; no dice qué es. En 1936 el lugar es un jardín rotulado «San Martín». No se prolonga a ninguno de los dos.',
  ],
})
