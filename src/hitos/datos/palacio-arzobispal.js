import { rectanguloPx } from './marco.js'
import { PLANTA_ARZOBISPAL } from '../palacio-arzobispal-datos.js'

// La casa de la esquina suroeste de Las Gradillas, al lado del Palacio de Justicia, en el lado sur de la plaza. El plano
// de 1936 la dibuja con sus patios y sin rótulo; la nombran las leyendas de 1843 (j), 1889 (9) y 1911 (18, «E. 2, esquina
// Gradillas»): docs/palacio-municipal-georreferencia.json.
// El punto del hito es el pie de su fachada, en el medio, y el eje es el del Palacio Municipal: en el plano y en las fotos,
// los dos edificios hacen un solo frente. La línea del plano va del (8942,4, 6949) al (9036,4, 6970,5), a 0,2° de ese eje. La
// fachada queda 0,35 m adentro de esa línea y el costado, 0,1 m: si el solar pasa de la manzana ya retirada
// (RETIRO_CALLE_1772_M), el generador agranda y cuadra la manzana entera.
const marco = { x: 8990.44, y: 6960.72, eje: [0.9755, 0.22] }
const { frente: FRENTE, fondo: FONDO, crujia: CRUJIA, ala: ALA, patio: PATIO } = PLANTA_ARZOBISPAL
const [OESTE, ESTE] = [-FRENTE / 2, FRENTE / 2]
/** Un rectángulo del lote, de a0 a a1 hacia el este y de b0 a b1 hacia el sur, en metros desde el medio de la fachada. */
const rect = (a0, a1, b0, b1) => rectanguloPx(marco, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const planta = [
  rect(OESTE, ESTE, 0, CRUJIA), // el frente a la plaza
  rect(PATIO.a1, ESTE, CRUJIA, FONDO), // el costado de Las Gradillas
  rect(PATIO.a0, PATIO.a1, PATIO.b1, FONDO), // al sur del patio chico
  rect(ALA, PATIO.a0, CRUJIA, FONDO), // entre los dos patios
]
// El patio largo del plano de 1936, pegado al Palacio de Justicia, con los cuerpos que tiene a los lados.
const DESDE_1936 = { nace: 5, muere: 0 }
const FIN_ALA = 37.05, FIN_PATIO = 62.1
const solar = [rect(OESTE, ESTE, 0, FONDO), rect(OESTE, 0.3, FONDO, FIN_ALA), rect(OESTE, -2.8, FIN_ALA, FIN_PATIO)]
const DE_ATRAS = [
  { lote: [OESTE, -17.7, CRUJIA, 33.65], techo: 'una', giro: Math.PI / 2 }, // la faja junto al Palacio de Justicia, con su agua al patio
  { lote: [ALA, 0.2, FONDO, FIN_ALA], techo: 'dos', giro: Math.PI / 2 }, // el ala del este
  { lote: [ALA, -2.8, FIN_ALA, 43.85], techo: 'una', giro: -Math.PI / 2 }, // y su punta angosta
]
/** Un cuerpo de un piso sobre su lote, con el largo de norte a sur. Tres metros sobre la cota de la plaza: atrás, el suelo está de 0,6 a 1,8 m más abajo. */
const cuerpoDeAtras = ({ lote: [a0, a1, b0, b1], techo, giro }) => ({
  tipo: 'cuerpo', ...DESDE_1936, a: (a0 + a1) / 2, b: (b0 + b1) / 2, giro, largo: b1 - b0, ancho: a1 - a0, alto: 3, altoTecho: 1.4, techo, alero: 0.2, color: 0xc7b78e, teja: 0x7d4a36,
})
// Las dos calles al pie de sus fachadas y su cruce: ahí quedaban matas de los solares que el generador ponía más al norte.
const CALLES = [rect(OESTE, ESTE + 0.3, -5.5, -0.3), rect(ESTE + 0.3, ESTE + 13.2, -5.5, 11)]

export const palacioArzobispal = Object.freeze({
  id: 'palacio-arzobispal', nombre: 'Palacio Arzobispal', ...marco, nace: 1, muere: 0,
  planta, suprime: solar, sinArboles: CALLES,
  plantaPorEpoca: [{ ...DESDE_1936, poligonos: DE_ATRAS.map(({ lote }) => rect(...lote)) }],
  fuente: 'Plano de Caracas de 1936 (la casa con patio de la esquina suroeste de Las Gradillas, junto al «Palacio de Justicia»; sin rótulo propio); ' +
    'leyendas de los planos de 1843 (j «Palacio Arzobispal»), 1889 (9 «Palacio arzobispal») y 1911 (18 «Palacio Arzobispal — E. 2, esquina Gradillas»); ' +
    'IAM Venezuela / Catálogo IPC https://iamvenezuela.org/2016/06/palacio-arzobispal/ («Entre las esquinas de Gradillas a Monjas frente a la Plaza Bolívar»; ' +
    'seis vanos por nivel, dos accesos, reforma guzmancista y restauración de 1979–1980); Arquidiócesis de Caracas https://arquidiocesiscaracas.com/fundacion/ (erección en 1803); ' +
    'fotos actuales de Commons https://commons.wikimedia.org/wiki/Category:Palacio_Arzobispal,_Caracas (frente a la plaza en línea con el del Palacio Municipal, seis vanos en el frente y cuatro por piso en el costado); ' +
    'postal de Bernardo Roswaag n.º 98 (hacia 1920, datación de un sitio secundario); estudio por épocas de miraflores (palacio-arzobispal.html), ' +
    'límites en specs/08-palacio-arzobispal-por-epocas.md.',
  verificar: [
    'Planta medida en el plano de 1936 (0,5 m por píxel, por el medio de sus líneas): 46,8 m de frente, 21,9 m de costado, un patio de 10,1 × 6,3 m y otro, largo, junto al Palacio de Justicia. Que esa casa sea el palacio sale de su lugar, igual al de las leyendas de 1843, 1889 y 1911 y al de hoy: el plano no la rotula. Cornisa de ~9,5 m sin medir.',
    'Esa planta se proyecta hacia atrás a todas las épocas. Los planos anteriores dibujan un lote más angosto y sin patios: 24,5 m de frente en 1843, 33 en 1889 y 46 en 1911, con errores de calce de hasta 12,4 m. Ninguna fuente dice que la casa se haya ampliado.',
    'Hoy el frente mide unos 42 m y el del Palacio Municipal, unos 47 (vista satelital ajustada a OpenStreetMap, cuya relación 3922662 da 88,6 m por los dos): 4,5 m menos y 2 m más que en el plano de 1936. No se sabe si es la precisión del plano o un cambio posterior; el modelo sigue el plano, como el resto de la manzana.',
    'Los seis vanos del frente y los cuatro del costado van en la proporción que tienen en fotos actuales, llevada al largo del plano (± 0,5 m); que fueran los mismos antes de la restauración de 1979–1980 es una hipótesis.',
    'Los cuerpos a los lados del patio largo salen del plano de 1936: su planta está en el plano; su altura, sus techos y su color son supuestos. Antes de 1936 ese patio queda como solar abierto, sin edificar.',
    '1772 y 1843 comparten una hipótesis colonial (dos plantas, vanos adintelados, alero de tejas): no hay alzado colonial ni linderos acotados; los seis ejes, el costado y el patio se proyectan hacia atrás.',
    'IAM Venezuela cuenta que el primer palacio (1637) estuvo en el solar inmediato a la Catedral y que, destruido por el terremoto de 1641, se mudó al sitio actual. No da el año de la mudanza; ubica en él al obispo Baños y Sotomayor desde la década de 1680.',
    'Desde 1889 se usa la envolvente posterior a la reforma de 1876–1877 (arcos rebajados, bandas, cornisa y pretil de recuadros), leída en la postal Roswaag de hacia 1920: su aplicación a 1889, 1936 y 1946 es una hipótesis de continuidad.',
    'Las galerías del patio y las cubiertas son interpretativas.',
    'Colores no verificados: no se usa el amarillo ni el blanco de las fotos posteriores a la restauración de 1979–1980.',
    'Las referencias (postal y fotos) no se copian ni se publican: orientan formas.',
  ],
  partes: [
    // El patio es igual en todas las fechas; la envolvente (fachadas, muros y cubiertas) cambia en 1876–1877.
    { tipo: 'palacioArzobispal', anio: 1772, componente: 'comun', nace: 1, muere: 0 },
    { tipo: 'palacioArzobispal', anio: 1772, componente: 'epoca', nace: 1, muere: 3 },
    { tipo: 'palacioArzobispal', anio: 1889, componente: 'epoca', nace: 3, muere: 0 },
    ...DE_ATRAS.map(cuerpoDeAtras),
  ],
})
