import { rectanguloPx } from './marco.js'

// La casa de la esquina suroeste de Las Gradillas, al lado del Palacio de Justicia, en el lado sur de la plaza. El plano
// de 1936 la dibuja con su patio y sin rótulo; la nombran las leyendas de 1843 (j), 1889 (9) y 1911 (18, «E. 2, esquina
// Gradillas»): docs/palacio-municipal-georreferencia.json. El eje es el de su frente en ese plano, del (8944,4, 6951,7)
// al (9037,3, 6970,6), y el punto del hito, el centro del cuerpo de seis balcones. Va un cuarto de metro hacia adentro: si el
// solar pasa de la manzana ya retirada (RETIRO_CALLE_1772_M), el generador agranda y cuadra la manzana entera.
const marco = { x: 8996.1, y: 6985.4, eje: [0.98, 0.1995] }
const ANCHO = 37, FONDO = 22.1, CRUJIA = 11.8, TRAMO = 10.1
const FRENTE = (CRUJIA - FONDO) / 2 // el centro de la crujía del frente (b)
const ATRAS = CRUJIA / 2 // el de los cuerpos de atrás
const planta = [
  rectanguloPx(marco, ANCHO, CRUJIA, 0, FRENTE), // el frente a la plaza
  rectanguloPx(marco, 11.8, FONDO - CRUJIA, 12.6, ATRAS), // el costado de Las Gradillas
  rectanguloPx(marco, 10.8, 3.8, 1.3, 9.15), // al sur del patio
  rectanguloPx(marco, 7.7, FONDO - CRUJIA, -7.95, ATRAS), // el ala del oeste
]
const solar = [rectanguloPx(marco, ANCHO, FONDO)]
// Las dos calles al pie de sus fachadas: ahí quedaban matas de los solares que el generador ponía más al norte.
const CALLES = [rectanguloPx(marco, 52, 5, 7.5, -13.7), rectanguloPx(marco, 12.5, 11, 25, -5.7)]
// Desde 1911 el frente sigue sin vanos hasta el Palacio de Justicia: el solar pasa de 33 m en el plano de 1889 a 46 m.
const DESDE_1911 = { nace: 4, muere: 0 }
const A_TRAMO = -(ANCHO + TRAMO) / 2
const solarDelTramo = rectanguloPx(marco, TRAMO, FONDO, A_TRAMO, 0)

export const palacioArzobispal = Object.freeze({
  id: 'palacio-arzobispal', nombre: 'Palacio Arzobispal', ...marco, nace: 1, muere: 0,
  planta, suprime: solar, sinArboles: CALLES,
  plantaPorEpoca: [{ ...DESDE_1911, poligonos: [rectanguloPx(marco, TRAMO, CRUJIA, A_TRAMO, FRENTE)], suprime: [solarDelTramo] }],
  suprimePorEpoca: [{ ...DESDE_1911, poligono: solarDelTramo }],
  fuente: 'Plano de Caracas de 1936 (la casa con patio de la esquina suroeste de Las Gradillas, junto al «Palacio de Justicia»; sin rótulo propio); ' +
    'leyendas de los planos de 1843 (j «Palacio Arzobispal»), 1889 (9 «Palacio arzobispal») y 1911 (18 «Palacio Arzobispal — E. 2, esquina Gradillas»); ' +
    'IAM Venezuela / Catálogo IPC https://iamvenezuela.org/2016/06/palacio-arzobispal/ («Entre las esquinas de Gradillas a Monjas frente a la Plaza Bolívar»; ' +
    'seis vanos por nivel, dos accesos, reforma guzmancista y restauración de 1979–1980); Arquidiócesis de Caracas https://arquidiocesiscaracas.com/fundacion/ (erección en 1803); ' +
    'fotos actuales de Commons https://commons.wikimedia.org/wiki/Category:Palacio_Arzobispal,_Caracas (frente a la plaza, cuatro vanos por piso en el costado y tramo ciego junto al Palacio Municipal); ' +
    'postal de Bernardo Roswaag n.º 98 (hacia 1920, datación de un sitio secundario); estudio por épocas de miraflores (palacio-arzobispal.html), ' +
    'límites en specs/08-palacio-arzobispal-por-epocas.md.',
  verificar: [
    'Planta leída a ojo en el plano de 1936 (0,5 m por píxel): 47,4 m de frente, 22,1 m de costado y un patio de 10,8 × 6,5 m. Que esa casa sea el palacio sale de su lugar, igual al de las leyendas de 1843, 1889 y 1911 y al de hoy: el plano no la rotula. Cornisa de ~9,5 m sin medir.',
    'Hasta 1889 el frente mide 37 m y desde 1911, 47,4 m: los planos calzados dan 33 y 46 m (errores de calce de 7,6 y 6,7 m), y el tramo del oeste no tiene vanos en las fotos actuales. Cuándo se unió al palacio no lo dice ninguna fuente.',
    '1772 y 1843 comparten una hipótesis colonial (dos plantas, vanos adintelados, alero de tejas): no hay alzado colonial ni linderos acotados; los seis ejes, el costado y el patio se proyectan hacia atrás.',
    'IAM Venezuela cuenta que el primer palacio (1637) estuvo en el solar inmediato a la Catedral y que, destruido por el terremoto de 1641, se mudó al sitio actual. No da el año de la mudanza; ubica en él al obispo Baños y Sotomayor desde la década de 1680.',
    'Desde 1889 se usa la envolvente posterior a la reforma de 1876–1877 (arcos rebajados, bandas, cornisa y pretil de recuadros), leída en la postal Roswaag de hacia 1920: su aplicación a 1889, 1936 y 1946 es una hipótesis de continuidad.',
    'Las galerías del patio y las cubiertas son interpretativas. IAM habla de patios, en plural: el plano de 1936 dibuja otro, largo, al oeste, que sigue detrás de la manzana; aquí queda como solar abierto.',
    'Colores no verificados: no se usa el amarillo ni el blanco de las fotos posteriores a la restauración de 1979–1980.',
    'Las referencias (postal y fotos) no se copian ni se publican: orientan formas.',
  ],
  partes: [
    // El patio es igual en todas las fechas; la envolvente (fachadas, muros y cubiertas) cambia en 1876–1877.
    { tipo: 'palacioArzobispal', anio: 1772, componente: 'comun', nace: 1, muere: 0 },
    { tipo: 'palacioArzobispal', anio: 1772, componente: 'epoca', nace: 1, muere: 3 },
    { tipo: 'palacioArzobispal', anio: 1889, componente: 'epoca', nace: 3, muere: 0 },
    { tipo: 'palacioArzobispal', anio: 1911, componente: 'ampliacion', ...DESDE_1911 },
  ],
})
