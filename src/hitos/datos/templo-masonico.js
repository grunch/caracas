/**
 * El Gran Templo Masónico (#336): el edificio de Jesuitas a Maturín, en Altagracia, desde el plano de Mestre
 * de 1889 hasta el de 1946. La huella es su contorno en el plano DCN de 1936 (docs/templo-masonico-georreferencia.json);
 * las alturas, las cifras publicadas por la Gran Logia de Venezuela y por la guía CCS, que no se pueden comprobar
 * en un plano de planta. Lo que no tiene fuente no se dibuja y queda en `verificar`
 * (docs/templo-masonico-integracion.md).
 *
 * El origen es el medio del muro sur, que es el frente sobre la calle; el eje entra en el templo, hacia el norte,
 * y b crece hacia el este.
 */
import { rectanguloPx } from './marco.js'

const WIKI = 'Wikipedia, «Templo Masónico de Caracas»: https://es.wikipedia.org/wiki/Templo_Mas%C3%B3nico_de_Caracas'
const LOGIA = 'Gran Logia de Venezuela, «El Gran Templo Masónico»: https://granlogiadevenezuela.com/master/masonic/grantemplo'
const GUIA = 'CCS Guía de arquitectura y paisaje, ficha «Templo Masónico»: https://guiaccs.com/obras/templo-masonico/'
const P89 = 'plano de Mestre de 1889 (edificio n.º 36 «Templo masónico»)'
const P36 = 'contorno del plano DCN de 1936'

// El pie de la fachada sur, en píxeles del mosaico de 1936; el eje entra en el templo (hacia el norte).
export const MARCO = Object.freeze({ x: 9392.9, y: 6240.7, eje: [0.1659, -0.9861] })

/** El cuerpo del edificio, leído del plano de 1936: el rectángulo medio de un contorno que no es exacto. */
export const CUERPO = Object.freeze({ largo: 54, ancho: 31.5 })
/** La franja libre que el plano deja entre el muro sur y la calle: el jardín delantero. */
export const JARDIN_M = 9.5
/** «de alto: 13.5 metros» (Gran Logia): la altura del cuerpo, no medida aquí. */
export const ALTO_M = 13.5
const ALTO_LATERAL_M = 10.5 // por proporción con la nave central: ninguna fuente lo publica
const ANCHO_CENTRAL_M = 13 // la nave del medio, entre los dos patios de luz del plano
/** «la cúpula del Oriente de 16 m» (Gran Logia); la guía CCS dice 18 m. */
export const ALTO_CUPULA_M = 16
const CUPULA = { a: 45, lado: 11 }
/** «cuatro grandes columnas salomónicas, que se elevan a 12 metros» (Gran Logia). */
export const ALTO_COLUMNAS_M = 12

/** La huella del edificio en píxeles del plano. */
export const PLANTA = [rectanguloPx(MARCO, CUERPO.largo, CUERPO.ancho, CUERPO.largo / 2, 0)]
// La reserva: el edificio y el jardín delantero, que el plano deja libre en todo el frente.
const RECINTO = [rectanguloPx(MARCO, CUERPO.largo + JARDIN_M, CUERPO.ancho + 1, (CUERPO.largo - JARDIN_M) / 2, 0)]
export const RESERVA = RECINTO

export const temploMasonico = Object.freeze({
  id: 'templo-masonico', nombre: 'Gran Templo Masónico', ...MARCO, nace: 3, muere: 0,
  planta: PLANTA, suprime: RECINTO, sinArboles: RECINTO, solarCompleto: true,
  partes: [
    // «tres naves separadas por dos patios de luz» (guía CCS): los dos patios largos que dibuja el plano de 1936
    {
      tipo: 'temploDeNaves', ...CUERPO, anchoCentral: ANCHO_CENTRAL_M,
      altoLateral: ALTO_LATERAL_M, altoCentral: ALTO_M, cubierta: 'plana', pantalla: true,
    },
    // el pórtico del frente, con las cuatro columnas de 12 m
    { tipo: 'portico', a: 0, b: 0, mira: [-1, 0], ancho: 15, alto: ALTO_COLUMNAS_M, columnas: 4, fondo: 3.5 },
    // la cúpula del Oriente, al fondo de la nave central: un tambor que arranca escondido dentro del edificio y
    // sale por la platabanda. Va sin cruz: no es un templo cristiano.
    {
      tipo: 'torre', ...CUPULA, cuerpos: [{ alto: ALTO_M, lado: CUPULA.lado, vanos: 'ciego' }],
      remate: { tipo: 'cupulin', alto: ALTO_CUPULA_M - ALTO_M },
    },
  ],
  fuente: `${P36} (la huella, de 31,9 m de frente y 54 m de fondo, con el jardín delantero entre el muro y la calle); ${P89}; ${WIKI} («La construcción del templo se inició el 11 de septiembre de 1864, según diseño del arquitecto Juan Hurtado Manrique»; «a mediados de 1873 se paralizan los trabajos»; «El 27 de abril de 1876 […] es inaugurado»); ${LOGIA} («no será hasta 1888 cuando este queda definitivamente concluido»; «de frente 32 metros; de alto: 13.5 metros y de largo 68 metros»; «cuatro grandes columnas salomónicas, que se elevan a 12 metros»; la cúpula del Oriente de 16 m; el jardín delantero con baranda de hierro en todo el frente); ${GUIA} («tres naves separadas por dos patios de luz»; «cúpula a 18 metros»; «columnas salomónicas»)`,
  verificar: [
    'Alturas sin medida propia: los 13,5 m del cuerpo y los 12 m de las columnas son las cifras que publica la Gran Logia, y no se pueden comprobar en un plano de planta. Nada de eso es una mensura hecha aquí.',
    'La cúpula va a 16 m, la cifra de la Gran Logia; la guía CCS dice 18 m. Son 2,5 m sobre la cornisa de 13,5 m: una media naranja baja. No se halló vista de época con licencia que la muestre.',
    'El largo no cuadra: la Gran Logia da «68 metros» y el plano de 1936 dibuja 54 m de muro a muro; ni contando el jardín delantero (9,5 m) se llega. Manda el plano. El frente sí coincide: 32 m publicados contra 31,9 m leídos.',
    'El contorno del plano no es un rectángulo: el muro oeste se abre unos 2 m en sus 55 m y la esquina noreste trae un escalón de 2 m. Va el rectángulo medio de 31,5 × 54 m.',
    'La fachada mira al sur, a la calle que va de Jesuitas a Maturín: por el jardín delantero que el plano deja de ese lado y porque de ese lado abren los dos patios de luz. Ninguna fuente leída lo dice con palabras.',
    'Las columnas van cilíndricas: las «salomónicas» (de fuste en espiral) que describe la Gran Logia no se dibujan. Tampoco la puerta de 6 m, la baranda de hierro del jardín ni los dos patios de luz, que no se ven desde afuera.',
    'La cubierta va plana (platabanda): ninguna fuente leída dice de qué era. No está verificado.',
    'En 1889 el plano de Mestre dibuja el edificio 14 m más corto por el norte que el contorno de 1936. Con 7,6 m de RMS en el calce y un dibujo esquemático, eso no prueba que creciera después; se usa una sola huella en las cuatro épocas.',
    'La autoría discrepa: Hurtado Manrique solo (Wikipedia) o con el ingeniero Jesús Muñoz Tébar (guía CCS).',
    'Nada se sabe de reformas entre 1889 y 1946: el modelo no cambia en esas cuatro épocas. El incendio que menciona la guía CCS es de fines del siglo XX, posterior al último mapa.',
  ],
})
