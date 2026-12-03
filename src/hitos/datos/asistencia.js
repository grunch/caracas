import { rectanguloPx } from './marco.js'

/**
 * Cuatro casas de asistencia de Caracas (#348, #349, #353, #355): la Casa de Beneficencia de Salas, el Asilo de
 * Huérfanos de La Pastora, el Asilo de Mendigos de Cotiza (en 1946, Escuela Nacional de Enfermeras) y el
 * Manicomio de Catia (en 1946, Hospital Psiquiátrico). Las lecturas de los planos y la medición de R13 están en
 * docs/asistencia-integracion.md; los contornos de 1946, en docs/asistencia-georreferencia.json.
 *
 * Los dos primeros son edificios de patio con su huella leída a ojo sobre los planos calzados al mosaico de 1936
 * (0,5 m por píxel): crujías de un piso alrededor del patio, en un marco cuyo eje corre a lo largo del frente
 * (a = metros a lo largo de la calle, b = metros hacia el fondo, que es el norte en los dos). Los dos últimos solo
 * se levantan en 1946, como envolventes de techo plano del contorno edificado que dibuja el plano de 1946 (ya
 * calzado; RMS 2,07 m), partido en piezas convexas: en marzo de 1936 los dos estaban en obras y no se sabe qué
 * parte estaba hecha (lo mismo que la Maternidad, src/hitos/datos/maternidad.js).
 */
const P89 = 'plano de Mestre de 1889'
const P11 = 'plano de Razetti de 1911'
const P36 = 'plano DCN de 1936'
const P46 = 'plano DCN de 1946 (fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn)'
const SOSA = 'plano «Caracas Monumental» de Ramón Sosa B. (fuentes/mapas/1935-uwm-agsl-caracas-monumental-sosa; fechado 1935 en el repo, con sello del 25-10-1937)'
const ESCALONA = 'Roger Escalona, «Los hospitales de Caracas hasta 1891», SVHM (2006): https://revista.svhm.org.ve/ediciones/2006/1-2/art-3'
const SVHM53 = '«Hospitales del Distrito Federal», SVHM 1(1), 1953: https://revista.svhm.org.ve/ediciones/1953/1/art-3/'
const SIGILLO = 'María F. Sigillo, «El Asilo de Huérfanos de Caracas» (2013): http://mariafsigillo.blogspot.com/2013/03/el-asilo-de-huerfanos-de-caracas.html'
const IAM_COTIZA = 'IAM Venezuela, «Oncológico Luis Razetti» (2016): https://iamvenezuela.org/2016/09/oncologico-luis-razzetti/'
const FAC_PSIQ = 'Fundación Arquitectura y Ciudad, «1938• Hospital Municipal Psiquiátrico, Lídice»: https://fundaayc.com/2018/11/29/1938-hospital-municipal-psiquiatrico-lidice/'
const GUIA_PSIQ = 'Caracas del valle al mar, ficha 84 «Psychiatric Hospital, 1931-1932»: https://guiaccs.com/en/obras/psychiatric-hospital/'

/** Un edificio de cuatro crujías de un piso alrededor de un patio rectangular, centrado en el origen de su marco. */
function crujiasConPatio({ frente, fondo, crujiaFrente, crujiaLado, alto, altoTecho }) {
  const ala = (a, b, largo, ancho, giro = 0) => ({ tipo: 'cuerpo', a, b, giro, largo, ancho, alto, altoTecho })
  const lateral = fondo - 2 * crujiaFrente
  return [
    ala(0, (fondo - crujiaFrente) / 2, frente, crujiaFrente), // el frente, sobre la calle (b > 0: hacia la calle, al sur)
    ala(0, (crujiaFrente - fondo) / 2, frente, crujiaFrente), // el fondo
    ala((crujiaLado - frente) / 2, 0, lateral, crujiaLado, Math.PI / 2),
    ala((frente - crujiaLado) / 2, 0, lateral, crujiaLado, Math.PI / 2),
  ]
}

// --- Casa Nacional de Beneficencia (#348) ---------------------------------------------------------------------
// El cuadro n.º 19 «Casa de Beneficencia» de Mestre (1889), calzado: esquinas (8821,4 · 5765,7), (8927,1 · 5785,1),
// (8910,9 · 5886,3) y (8807,1 · 5871,4); 52,4 m de frente sobre la calle Oeste 5 y 51,2 a 53,3 m de fondo. Su frente
// cae sobre el borde norte de la calle que dibuja el plano de 1936 (a menos de 1 m) y su lado oeste, 6,5 m al este del borde
// de la calle Salas: cabe en la esquina noreste de Salas, donde el plano de Razetti pinta la g «Beneficencia» y el de
// 1936 dibuja un conjunto con patios.
const beneficencia = { x: 8866.6, y: 5827.1, eje: [0.9898, 0.1421] } // el medio del cuadro de Mestre
// crujías de 8 m: lo que el modo a pie hace chocar junto a cada lado de un hito con patio (CRUJIA_HITO_M, src/a-pie.js)
const BENEFICENCIA = { frente: 53, fondo: 52, crujiaFrente: 8, crujiaLado: 8, alto: 6, altoTecho: 2.4 }
const recintoBeneficencia = [rectanguloPx(beneficencia, BENEFICENCIA.frente, BENEFICENCIA.fondo)]

// frente = a lo largo de la calle; con el eje hacia el este, b > 0 es el sur: la calle Oeste 5
export const casaBeneficencia = Object.freeze({
  id: 'casa-beneficencia', nombre: 'Casa Nacional de Beneficencia', ...beneficencia, nace: 3, muere: 6,
  planta: recintoBeneficencia, suprime: recintoBeneficencia, sinArboles: recintoBeneficencia, solarCompleto: true, patio: true,
  partes: crujiasConPatio(BENEFICENCIA),
  fuente: `${P89} (n.º 19 «Casa de Beneficencia»); ${P11} (g «Beneficencia», en la lista de hospitales); ${P36} (el conjunto con patios de la esquina, sin rótulo); ${SOSA} (rótulo «Beneficencia» sobre el edificio de la esquina de Salas); ${ESCALONA} («el inmueble situado en la calle Oeste 5, entre las esquinas de Mercedes y Salas»); ${SVHM53} (fundada en 1874; en 1876 «su local era propio»)`,
  verificar: [
    'Huella del cuadro de Mestre (1889), no mensura: 53 × 52 m en las tres épocas. La mancha roja de Razetti (1911, unos 71 × 60 m en dos cuerpos) y el conjunto del plano de 1936 (unos 69 × 78 m, con un cuerpo más al norte) ocupan la misma esquina pero son mayores; qué parte es la casa de 1874 y qué parte anexos o casas vecinas no se sabe, y no se dibujan.',
    'Las cuatro crujías de un piso alrededor de un patio de 37 × 36 m son el partido corriente de una casa de asistencia, no un levantamiento: Mestre y Razetti rellenan la huella entera. Altura, tejados y vanos son interpretativos; la vista pictórica de Sosa no tiene licencia establecida y no se copia.',
    'Hasta 1936: el plano de Sosa (posterior a marzo de 1936, según su sello) aún la rotula ahí. No hay plano ni fuente que la sitúe en 1946; después funcionó en el inmueble el Puesto de Socorro de Salas (Escalona), sin fecha.',
    'La fundación tiene tres fechas en las fuentes (decreto del 14-12-1865, 20-2-1870 y 1874); el mapa no depende de ella porque empieza en 1889.',
  ],
})

// --- Asilo de Huérfanos (#349) --------------------------------------------------------------------------------
// «El núcleo original de la edificación es de planta cuadrada de aproximadamente 28 m por 28 m», con un patio de
// «unos 11 m por 7 m» (Sigillo), entre las esquinas de Portillo y Dos Pilitas (SVHM 1953). Va con el frente sobre
// el borde norte de la calle que dibuja el plano de 1936 (de 8360 · 4666 a 8580 · 4702; y = 4682,6 en x = 8461) y
// centrado en la mancha roja de la m «Asilo de Huérfanos» de Razetti (x 8430–8492, y 4590–4677 en el calce), que
// mide unos 30 × 42 m.
const huerfanos = { x: 8465.5, y: 4655, eje: [0.9868, 0.1618] } // el medio del núcleo de 28 × 28 m
const HUERFANOS = { frente: 28, fondo: 28, crujiaFrente: 10.5, crujiaLado: 8.5, alto: 6, altoTecho: 2.2 }
const recintoHuerfanos = [rectanguloPx(huerfanos, HUERFANOS.frente, HUERFANOS.fondo)]

export const asiloHuerfanos = Object.freeze({
  id: 'asilo-huerfanos', nombre: 'Asilo de Huérfanos', ...huerfanos, nace: 4, muere: 0,
  // sin `patio`: el de 11 × 7 m es menor que el que el modo a pie deja caminar (src/a-pie.js), así que choca entera
  planta: recintoHuerfanos, suprime: recintoHuerfanos, sinArboles: recintoHuerfanos, solarCompleto: true,
  partes: crujiasConPatio(HUERFANOS),
  fuente: `${P11} (m «Asilo de Huérfanos», en la lista de hospitales); ${SVHM53} («fundado por el Licenciado Agustín Aveledo entre las esquinas de Portillo y Dos Pilitas, donde actualmente se haya aún»); ${SIGILLO} (fundado el 24-7-1878; núcleo de 28 × 28 m con patio de 11 × 7 m; la segunda planta es una ampliación de hacia 1993)`,
  verificar: [
    'La planta es la que Sigillo da para el núcleo original del edificio de hoy, puesta con el frente sobre la calle y centrada en la mancha de Razetti (30 × 42 m): no es una lectura de planta de época. Que el núcleo de hoy sea el de 1911 se supone, porque la fuente de 1953 lo da en el mismo lugar y la segunda planta es de hacia 1993.',
    'Un piso, porque la segunda planta es una ampliación de hacia 1993 (Sigillo). Patio de 11 m a lo largo del frente y 7 m de fondo: la fuente no dice la orientación. Altura, tejado y el pórtico de tres arcos con la escultura de San Vicente de Paúl no se modelan con medida: no tienen.',
    'Desde 1911: Mestre (1889) pone el n.º 22 bis «Asilo de Huérfanos» en la misma cuadra, pero como una mancha de unos 23 × 15 m, 38 m más al este; Sigillo cita El Cojo Ilustrado del 15-3-1892 sobre la compra de una casa para el Asilo. En 1889 va solo la marca.',
    'En 1936 y 1946 va por continuidad (SVHM 1953: «donde actualmente se haya aún»): el plano de 1936 no rotula el asilo y su cuadra se dibuja como un frente corrido de casas con patios.',
  ],
})

// --- Asilo de Mendigos de Cotiza, en 1946 Escuela Nacional de Enfermeras (#355) --------------------------------
/** Las piezas convexas del contorno «ESCUELA NAC. DE ENFERMERAS» del plano de 1946, en píxeles del mosaico. */
export const PIEZAS_COTIZA_PX = Object.freeze([
  [[10335.7, 3729], [10336.6, 3752.2], [10347.9, 3767.9], [10368.4, 3779.4], [10386.1, 3774.4], [10337.7, 3728.3]],
  [[10413.2, 3792.8], [10402.4, 3788.3], [10388.3, 3803.7], [10387.3, 3810.4], [10391.2, 3811.4], [10413.8, 3801.8]],
  [[10424.9, 3806.3], [10417.9, 3806.2], [10397.7, 3827.1], [10377.7, 3865.3], [10400, 3888.6], [10461.4, 3865.4], [10461.1, 3851.6], [10436.8, 3820.6]],
  [[10427.4, 3929.3], [10400, 3899.7], [10389, 3924.1], [10393.2, 3929], [10404.4, 3931.4], [10414.2, 3931.4]],
  [[10404.4, 3931.4], [10410.7, 3936.9], [10414.2, 3931.4]],
  [[10459.4, 3949.5], [10470.4, 3947], [10481.8, 3922.3], [10466, 3870], [10461.4, 3865.4], [10400, 3888.6], [10400, 3899.7], [10427.4, 3929.3]],
  [[10558.9, 3900.9], [10550.2, 3901.9], [10531.7, 3917.7], [10541, 3917.8]],
  [[10541, 3917.8], [10588, 3935.7], [10597.5, 3929.1], [10601.9, 3906.1], [10558.9, 3900.9]],
  [[10534.2, 3842.5], [10558.9, 3881.5], [10601.9, 3906.1], [10556.7, 3829.5], [10538.9, 3831.6]],
  [[10482.5, 3832.3], [10493.1, 3851.9], [10518.2, 3852.1], [10517.9, 3843], [10502.4, 3836]],
  [[10502.4, 3836], [10497.8, 3827.5], [10482.5, 3832.3]],
  [[10466, 3870], [10481.8, 3922.3], [10502.3, 3908.8], [10486.5, 3876.6], [10479.3, 3870.1]],
  [[10424.9, 3806.3], [10436.8, 3820.6], [10440.7, 3813.2], [10436.2, 3802], [10429.9, 3800]],
  [[10368.4, 3779.4], [10388.3, 3803.7], [10402.4, 3788.3], [10393.3, 3775], [10386.1, 3774.4]],
  [[10335.7, 3729], [10328, 3748.1], [10336.6, 3752.2]],
  [[10397.7, 3820.1], [10397.7, 3827.1], [10417.9, 3806.2], [10413.8, 3801.8]],
  [[10558.9, 3900.9], [10601.9, 3906.1], [10558.9, 3881.5]],
  [[10502.3, 3908.8], [10522.6, 3911], [10533.9, 3890.2], [10518.2, 3852.1], [10493.1, 3851.9], [10495.1, 3872.3]],
  [[10397.7, 3820.1], [10413.8, 3801.8], [10391.2, 3811.4]],
  [[10502.3, 3908.8], [10495.1, 3872.3], [10486.5, 3876.6]],
  [[10522.6, 3911], [10531.7, 3917.7], [10550.2, 3901.9], [10533.9, 3890.2]]
].map(Object.freeze))
const cotiza = { x: 10465.3, y: 3869.5, eje: [1, 0] } // el centroide del contorno de 1946
export const ALTO_COTIZA_M = 9 // «dos pisos» (IAM Venezuela); 4,5 m por piso, estimado

// --- Manicomio de Catia, en 1946 Hospital Psiquiátrico (#353) ----------------------------------------------------
/** Las piezas convexas de los dos contornos «HOSPITAL PSIQUIATRICO» del plano de 1946, en píxeles del mosaico. */
export const PIEZAS_PSIQUIATRICO_PX = Object.freeze([
  [[5425.1, 2805.6], [5416.4, 2832.2], [5421.2, 2841.4], [5432.2, 2841.2], [5443.5, 2816.9]],
  [[5479.8, 2821.1], [5493.6, 2834.8], [5547.3, 2857.8], [5592.1, 2798.5], [5588.3, 2775.6], [5534.3, 2757.5], [5525.2, 2757.7], [5502.3, 2773.3]],
  [[5490.9, 2895.7], [5491.2, 2936.8], [5518.6, 2930.4], [5538.6, 2873.2], [5504.9, 2871.4]],
  [[5443.6, 2898.3], [5444.2, 2916.4], [5461.8, 2918.8], [5490.9, 2895.7], [5452.5, 2885.1]],
  [[5566.5, 2964.3], [5605, 2952.9], [5593.5, 2943.1], [5527.3, 2939.1], [5525.9, 2948.5], [5554.6, 2964]],
  [[5661.4, 2975.4], [5668.3, 3009.5], [5681.7, 3009.5], [5688.9, 3000.6], [5673.2, 2975.6]],
  [[5708.9, 3007.3], [5707.8, 3019], [5738.3, 3032.1], [5745.3, 3029.7], [5744.8, 3007]],
  [[5729.5, 2877.7], [5716.3, 2880], [5616.9, 2939.2], [5722.6, 2956.8]],
  [[5740.5, 2854.1], [5729.5, 2877.7], [5722.6, 2956.8], [5745.3, 2855.9]],
  [[5634.4, 2803], [5720.8, 2844], [5739.1, 2847.8], [5749.6, 2835.1], [5745.5, 2828]],
  [[5502.3, 2773.3], [5445.9, 2755.3], [5430.3, 2755.3], [5414.1, 2777.8], [5414, 2797.6], [5425.1, 2805.6], [5443.5, 2816.9], [5457.2, 2814.3]],
  [[5491.2, 2936.8], [5490.9, 2895.7], [5461.8, 2918.8]],
  [[5673.2, 2975.6], [5688.9, 3000.6], [5700.1, 3000.6]],
  [[5700.1, 3000.6], [5708.9, 3007.3], [5744.8, 3007], [5673.2, 2975.6]],
  [[5617, 2894.2], [5713.7, 2851], [5720.8, 2844], [5634.4, 2803], [5592.1, 2798.5], [5547.3, 2857.8], [5538.6, 2873.2], [5609.1, 2896.3]],
  [[5566.5, 2964.3], [5668.3, 3009.5], [5661.4, 2975.4], [5605, 2952.9]],
  [[5617, 2894.2], [5616.9, 2939.2], [5716.3, 2880], [5711.5, 2875.2]],
  [[5502.3, 2773.3], [5457.2, 2814.3], [5479.8, 2821.1]],
  [[5518.6, 2930.4], [5527.3, 2939.1], [5593.5, 2943.1], [5598, 2914.1], [5538.6, 2873.2]],
  [[5713.7, 2851], [5617, 2894.2], [5711.5, 2875.2]],
  [[5609.1, 2896.3], [5538.6, 2873.2], [5598, 2914.1]],
  [[5482.6, 3045.2], [5484.9, 3050.6], [5527.5, 3061.8], [5497.8, 3033.6], [5488.9, 3034.8]],
  [[5513.3, 2964.3], [5511.8, 2965.8], [5513.7, 2988.6], [5527.5, 3061.8], [5591.2, 3091.3], [5706.5, 3131.9], [5711.6, 3127.3], [5738.3, 3049.1], [5534.6, 2966.5]],
  [[5508.4, 2990.9], [5504.4, 2989.6], [5502.5, 3002.5]],
  [[5495.9, 3007.7], [5497.8, 3033.6], [5527.5, 3061.8], [5502.5, 3002.5]],
  [[5508.4, 2990.9], [5502.5, 3002.5], [5527.5, 3061.8], [5513.7, 2988.6]]
].map(Object.freeze))
const psiquiatrico = { x: 5591.6, y: 2873.2, eje: [1, 0] } // el centroide del contorno norte de 1946
export const ALTO_PSIQUIATRICO_M = 8 // sin fuente: dos pisos estimados

/** px del mosaico → metros del marco de un hito con el eje al este (a al este, b al sur). */
const aMetros = (o) => ([px, py]) => [(px - o.x) * 0.5, (py - o.y) * 0.5]

/** Una envolvente de 1946: las piezas convexas del contorno, levantadas a un alto, con su recinto. */
function envolvente1946(o, piezas, alto) {
  return {
    ...o, nace: 6, muere: 0, planta: piezas, suprime: piezas, sinArboles: piezas, solarCompleto: true,
    partes: [{ tipo: 'prismas', poligonos: piezas.map((p) => p.map(aMetros(o))), alto }],
  }
}

export const asiloMendigosCotiza = Object.freeze({
  id: 'asilo-mendigos-cotiza', nombre: 'Asilo de Mendigos de Cotiza (Escuela Nacional de Enfermeras)',
  ...envolvente1946(cotiza, PIEZAS_COTIZA_PX, ALTO_COTIZA_M),
  fuente: `${P46} (rótulo «ESCUELA NAC. DE ENFERMERAS» sobre el contorno); ${P36} (rótulo «ASILO DE MENDIGOS» sobre un contorno rayado del mismo partido); ${IAM_COTIZA} («En 1934 comienza la construcción del Asilo de Mendigos de Caracas en Cotiza», de Luis Eduardo Chataing; «estuvo listo para 1938. Nunca se abrió el asilo»; Escuela Nacional de Enfermeras «desde 1940 hasta 1954»; «construcción neocolonial» de «dos pisos y un patio central»)`,
  verificar: [
    'Solo en 1946: en marzo de 1936 estaba en obras (1934–1938) y no se sabe qué parte estaba hecha. El plano de 1936 raya el partido completo, con el ala diagonal más corta; en 1936 va solo la marca.',
    'Envolvente de techo plano del contorno del plano de 1946 (1,1 m por píxel; contorno sacado con la máscara de lo edificado de tools/geo/mapa_1946.py y simplificado a 1,5 px): sin los dos patios chicos que dibuja, sin el patio central que nombra IAM Venezuela y sin los tejados de una obra neocolonial.',
    'Alto de 9 m: «dos pisos» (IAM Venezuela) a 4,5 m cada uno, estimado; sin medida publicada.',
    'El plano de 1946 lo pone unos 10 m al oeste del contorno de 1936: queda dentro del error de los dos calces en este borde de la ciudad.',
  ],
})

export const hospitalPsiquiatrico = Object.freeze({
  id: 'hospital-psiquiatrico', nombre: 'Hospital Psiquiátrico (antiguo Manicomio de Catia)',
  ...envolvente1946(psiquiatrico, PIEZAS_PSIQUIATRICO_PX, ALTO_PSIQUIATRICO_M),
  fuente: `${P46} (rótulo «HOSPITAL PSIQUIATRICO» sobre dos contornos); ${P36} (rótulo «MANICOMIO» sobre un conjunto rayado en el mismo sitio); ${FAC_PSIQ} (Villanueva y Blasser, 1931–1933; «Luego de seis años de trabajos se concluye la construcción»; junto al «antiguo Asilo de Enajenados, construido 1892»); ${GUIA_PSIQ} (decreto del 24-7-1931; «lands next to the existing nineteenth century insane asylum»); ${SVHM53} (los enfermos de Los Teques, «alojados en el edificio del antiguo Hospital Militar u Hospital de Sangre en Catia», el 17-9-1892; el manicomio nuevo, «en el sitio del antiguo asilo»)`,
  verificar: [
    'Solo en 1946: el plano de 1936 raya un conjunto parecido, pero la obra nueva de Villanueva terminó en 1938 y no se sabe qué parte estaba hecha en marzo de 1936 ni qué parte es el asilo de 1892. En 1911 y 1936 va solo la marca.',
    'Una sola envolvente para el antiguo asilo y el hospital nuevo: el plano de 1946 los rotula juntos y no los distingue.',
    'Envolvente de techo plano de los dos contornos del plano de 1946 (máscara de lo edificado, simplificada a 1,5 px), sin los patios ni la capilla curva con campanario. El rótulo tapa parte del borde oeste del bloque sur, que sale menos recto que en el plano.',
    'Alto de 8 m sin fuente (dos pisos estimados): ninguna de las fuentes da pisos ni medidas.',
  ],
})

export const asistencia = Object.freeze([casaBeneficencia, asiloHuerfanos, asiloMendigosCotiza, hospitalPsiquiatrico])
