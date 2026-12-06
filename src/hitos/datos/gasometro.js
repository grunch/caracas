/**
 * El gasómetro de la Compañía del Gas, entre las esquinas del Hoyo y Castán (#567), solo en la época de 1889.
 *
 * El plano de Mestre de 1889 rotula «31 Gasómetro» un solar cercado al este de la cárcel (n.º 30, La Rotunda): un
 * círculo rosado de unos 20 m de diámetro y, en la esquina noreste del solar, un cuerpo rosado de 14 × 18 m sin
 * número. Las tres formas se leyeron sobre el plano calzado al mosaico de 1936 (RMS 7,81 m dejando uno fuera); las
 * lecturas, en píxeles, están en docs/gasometro-georreferencia.json. El plano de 1911 (Razetti) ya no dibuja el
 * círculo: en el mismo solar pinta un bloque rojo, «49 Oficina de la Luz Eléctrica.—Av. Sur.—Hoyo á Castán». El de
 * 1936 tampoco. Por eso el hito vive solo en 1889.
 *
 * Lo que el plano no da (alturas, cubiertas, color) es interpretativo y va en `verificar`.
 */
import { rectanguloPx } from './marco.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre), n.º 31 «Gasómetro», calzado al mosaico de 1936 (RMS LOO 7,81 m)'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti), n.º 49 «Oficina de la Luz Eléctrica.—Av. Sur.—Hoyo á Castán»'
export const FIGUERA = 'Luisa Figuera, «El establecimiento del alumbrado eléctrico en Caracas a finales del siglo XIX», Tiempo y Espacio 19 (51), 2009: http://ve.scielo.org/scielo.php?pid=S1315-94962009000100007&script=sci_arttext'
export const DHV = 'Fundación Empresas Polar, Diccionario de Historia de Venezuela, «Alumbrado público»: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/a/alumbrado-publico/'

/** El marco: el centro del círculo leído en el plano de 1889 y el eje de la cuadra (la línea que parte el solar). */
export const MARCO_GASOMETRO = Object.freeze({ x: 8687.3, y: 8531.6, eje: Object.freeze([0.9798, 0.2001]) })

/** Medidas en metros, en el marco: a a lo largo del eje (hacia el este), b a su derecha (hacia el sur). */
export const MEDIDAS_GASOMETRO = Object.freeze({
  diametro: 20, // el círculo de Mestre: 20,25 m entre los ejes del trazo
  alto: 9, // estimado: ninguna fuente da la altura de la campana
  solar: Object.freeze({ a: 2.6, b: -4.7, ancho: 48, fondo: 84 }),
  cuerpo: Object.freeze({ a: 17.4, b: -36.6, ancho: 14, fondo: 18, alto: 5 }), // alto estimado
})

const LADOS = 24
const { diametro, alto, solar: S, cuerpo: C } = MEDIDAS_GASOMETRO

/** El círculo de la campana como polígono de LADOS lados, en píxeles del mosaico. */
function circuloPx({ x, y, eje }, radio) {
  const [ux, uy] = eje
  return Array.from({ length: LADOS }, (_, i) => {
    const t = (2 * Math.PI * i) / LADOS
    const [a, b] = [(radio * Math.cos(t)) / 0.5, (radio * Math.sin(t)) / 0.5]
    return [x + a * ux - b * uy, y + a * uy + b * ux]
  })
}

const campana = circuloPx(MARCO_GASOMETRO, diametro / 2)
const cuerpo = rectanguloPx(MARCO_GASOMETRO, C.ancho, C.fondo, C.a, C.b)
const solar = rectanguloPx(MARCO_GASOMETRO, S.ancho, S.fondo, S.a, S.b)
/**
 * Lo que se reserva de casas: la campana con un anillo de RESGUARDO_M y el cuerpo, no el solar entero. Con el solar
 * entero, los recintos de La Rotunda, el Hospital Civil y el gasómetro ocupaban el 71,8 % de la manzana doble del
 * modelo (U1843-0264-A0) y R13 la retiraba en 1889; una manzana retirada vuelve sin sus casas, así que la cuadra
 * perdía también las de 1911, 1936 y 1946 (CodeRabbit en #584). Los árboles sí se quitan de todo el solar: no cuentan
 * para R13.
 */
export const RESGUARDO_M = 2
const zonaCampana = circuloPx(MARCO_GASOMETRO, diametro / 2 + RESGUARDO_M)

const HIERRO_PINTADO = 0x4b4f55 // TONO.PIZARRA de src/hitos/piezas.js (los datos no cargan las piezas)

export const gasometro = Object.freeze({
  id: 'gasometro', nombre: 'Gasómetro de la Compañía del Gas', ...MARCO_GASOMETRO, nace: 3, muere: 4,
  planta: [campana, cuerpo], suprime: [zonaCampana, cuerpo], sinArboles: [solar], solarCompleto: true,
  partes: [
    // la campana primero: su centro es el origen del marco. Un cilindro de techo plano: ninguna fuente da su forma
    { tipo: 'tronco', radio: diametro / 2, alto, lados: LADOS, color: HIERRO_PINTADO },
    { tipo: 'cuerpo', a: C.a, b: C.b, largo: C.ancho, ancho: C.fondo, alto: C.alto, techo: 'dos', altoTecho: 2 },
  ],
  fuente: `${P89}; ${P11}; el gasómetro «apenas instalado entre las esquinas del Hoyo y Castán» tras el alumbrado eléctrico del Centenario (1883): ${FIGUERA}; ${DHV}; ver docs/gasometro-integracion.md`,
  verificar: [
    `El círculo de Mestre mide ${diametro} m de diámetro y el solar, ${S.ancho} × ${S.fondo} m, a escala 1:5.000 y sobre un calce con RMS de 7,81 m: no es una mensura.`,
    `La altura de la campana (${alto} m) es estimada, y su techo plano, una simplificación: ninguna fuente consultada la da, y la campana de un gasómetro telescópico sube y baja con el gas que guarda.`,
    `El cuerpo rosado de ${C.ancho} × ${C.fondo} m de la esquina noreste no lleva número en el plano: que fuera la casa de retortas o la oficina no se sabe. Su altura (${C.alto} m) y el tejado son interpretativos.`,
    'Ningún plano ni fuente consultada da el color de la campana ni dibuja el armazón de guías: no se modela.',
    'Hasta cuándo funcionó no se sabe. El plano de 1911 ya no dibuja el círculo y rotula el solar «Oficina de la Luz Eléctrica»; el de 1936 tampoco lo dibuja.',
  ],
})
