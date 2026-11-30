/**
 * El Gran Templo Masónico (#336): el edificio de Jesuitas a Maturín, en Altagracia, desde el plano de Mestre
 * de 1889 hasta el de 1946. La huella es su contorno en el plano DCN de 1936 (docs/templo-masonico-georreferencia.json);
 * la composición, la descripción de época que reproducen la Gran Logia de Venezuela y El Diario de Guayana
 * (dos pisos, 32 m de frente, 13,5 m de alto, puerta de 6 m entre cuatro columnas salomónicas de 12 m que
 * sostienen la cornisa, jardín delantero con baranda de hierro) y la ficha de la guía CCS (tres naves separadas
 * por dos patios de luz). Lo que no tiene fuente no se dibuja y queda en `verificar`
 * (docs/templo-masonico-integracion.md).
 *
 * El origen es el medio del muro sur, que es el frente sobre la calle; el eje entra en el templo, hacia el norte,
 * y b crece hacia el este.
 */
import { rectanguloPx } from './marco.js'

const WIKI = 'Wikipedia, «Templo Masónico de Caracas» (consultado el 30-11-2026): https://es.wikipedia.org/wiki/Templo_Mas%C3%B3nico_de_Caracas'
const LOGIA = 'Gran Logia de Venezuela, «El Gran Templo Masónico» (consultado el 30-11-2026): https://granlogiadevenezuela.com/master/masonic/grantemplo'
const DIARIO = 'El Diario de Guayana, «El Gran Templo Masónico» (consultado el 30-11-2026), que reproduce la misma descripción de época, más larga: https://eldiariodeguayana.com.ve/el-gran-templo-masonico/'
const GUIA = 'CCS Guía de arquitectura y paisaje, ficha 43 «Templo Masónico» (consultado el 30-11-2026): https://guiaccs.com/obras/templo-masonico/'
const P89 = 'plano de Mestre de 1889 (edificio n.º 36 «Templo masónico»)'
const P36 = 'contorno del plano DCN de 1936'

// El pie de la fachada sur, en píxeles del mosaico de 1936; el eje entra en el templo, hacia el norte.
export const MARCO = Object.freeze({ x: 9392.9, y: 6240.7, eje: [0.1659, -0.9861] })

/** El cuerpo del edificio, leído del plano de 1936: el rectángulo medio de un contorno que no es exacto. */
export const CUERPO = Object.freeze({ largo: 54, ancho: 31.5 })
/** La franja libre que el plano deja entre el muro sur y la calle: el jardín delantero. */
export const JARDIN_M = 9.5
/** «de frente 32 metros; de alto: 13.5 metros y de largo 68 metros» y «Tiene dos pisos» (descripción de época). */
export const ALTO_M = 13.5
export const PISOS = 2
/** «cuatro grandes columnas salomónicas, que se elevan a 12 metros» (descripción de época). */
export const ALTO_COLUMNAS_M = 12
const ANCHO_PORTADA_M = 15
// «Esta Cámara tiene de extensión 30 metros, 8.5 de altura y 9 de ancho» (la Cámara de Aprendiz, la nave del
// medio), con «dos grandes y extensos patios de 30 metros de largo por 4 de ancho» a los costados.
const CAMARA = Object.freeze({ largo: 30, ancho: 9, alto: 11 })
const ANCHO_PATIO_M = 4 // «dos grandes y extensos patios de 30 metros de largo por 4 de ancho»
// lo que queda a cada lado para las naves laterales, con las medidas de la descripción de época
const CRUJIA_M = (CUERPO.ancho - CAMARA.ancho - 2 * ANCHO_PATIO_M) / 2 // 7,25 m

/** La huella del edificio en píxeles del plano. */
export const PLANTA = [rectanguloPx(MARCO, CUERPO.largo, CUERPO.ancho, CUERPO.largo / 2, 0)]
// La reserva: el edificio y el jardín delantero, que el plano deja libre en todo el frente.
const RECINTO = [rectanguloPx(MARCO, CUERPO.largo + JARDIN_M, CUERPO.ancho + 1, (CUERPO.largo - JARDIN_M) / 2, 0)]
export const RESERVA = RECINTO

export const temploMasonico = Object.freeze({
  id: 'templo-masonico', nombre: 'Gran Templo Masónico', ...MARCO, nace: 3, muere: 0,
  planta: PLANTA, suprime: RECINTO, sinArboles: RECINTO, solarCompleto: true,
  partes: [
    // El bloque de dos pisos con sus galerías alrededor del patio, su cornisa de remate y los balconetes de
    // hierro del piso alto; los dos patios de luz que dibuja el plano quedan a los lados de la nave del medio.
    {
      tipo: 'palacio', a: CUERPO.largo / 2, ancho: CUERPO.largo, fondo: CUERPO.ancho,
      crujia: CRUJIA_M, pisos: PISOS, altoPiso: ALTO_M / PISOS, cubierta: 'azotea', balcones: true,
    },
    // La Cámara de Aprendiz, la nave del medio, entre los dos patios de luz
    { tipo: 'cuerpo', a: CRUJIA_M + CAMARA.largo / 2, largo: CAMARA.largo, ancho: CAMARA.ancho, alto: CAMARA.alto, techo: 'plano' },
    // Las cuatro columnas de la portada, que suben los 12 m hasta la cornisa. Sin frontón: la guía CCS dice
    // que sostienen «una cornisa clásica», y la litografía de época remata el edificio en horizontal.
    { tipo: 'portico', a: 0, b: 0, mira: [-1, 0], ancho: ANCHO_PORTADA_M, alto: ALTO_COLUMNAS_M, columnas: 4, fondo: 1.2, conFronton: false },
  ],
  fuente: `${P36} (la huella, de 31,9 m de frente y 54 m de fondo, con el jardín delantero entre el muro y la calle); ${P89}; ${WIKI} («La construcción del templo se inició el 11 de septiembre de 1864, según diseño del arquitecto Juan Hurtado Manrique»; «a mediados de 1873 se paralizan los trabajos»; «El 27 de abril de 1876 […] es inaugurado»; «El 10 de septiembre de 1863, es adquirido un solar o casona ubicada entre las esquinas de Jesuitas a Maturín, que estaba en remate»); ${LOGIA} («no será hasta 1888 cuando este queda definitivamente concluido»; «El cuerpo del gran edificio tiene: de frente 32 metros; de alto: 13.5 metros y de largo 68 metros»; «la puerta principal de entrada que mide seis metros de altura»; «a sus costados se destacan cuatro grandes columnas salomónicas, que se elevan a 12 metros»; «Su entrada la constituye un hermoso jardín cercado de artística baranda de hierro […] el jardín abarca todo el frente del edificio»; «Esta Cámara tiene de extensión 30 metros, 8.5 de altura y 9 de ancho»; «la gran cúpula que la forma, se eleva a 16 metros de altura»); ${DIARIO} (la misma descripción, más larga: «el cuerpo del gran edificio de dos pisos»; «Tiene dos pisos»; «dos grandes y extensos patios de 30 metros de largo por 4 de ancho»; «En el segundo piso, lucen 5 hermosas ventanas, con sus respectivos balconetes de hierro, y para coronar la obra se luce la ostentosa cornisa»; «se encuentran simétricamente cuatro grandes ventanas de 5 metros de altura»; «El gran patio principal del edificio, tiene 17 metros de ancho por 14 de largo»; «el Salón de Banquetes, con una extensión de 25 metros por 6 de ancho»); ${GUIA} («Está constituido por tres naves separadas por dos patios de luz»; «El edificio se compone de dos galerías, baja y alta, de proporción rectangular»; «grandes columnas salomónicas, ubicadas en la fachada, que sostienen una cornisa clásica»; «El salón principal, en el centro, está cubierto por una cúpula a 18 metros de altura»; «Arquitecto Juan Hurtado Manrique, Ingeniero Jesús Muñoz Tébar»)`,
  verificar: [
    'La descripción de época que publican la Gran Logia y El Diario de Guayana va sin firma ni fecha en las dos páginas. Es atribuible a Isaac J. Pardo, «Descripción del templo masónico de Caracas», Caracas, 1894 (lo registra el Museo del Libro Venezolano), pero ninguna de las dos lo dice: la atribución no está verificada.',
    'Alturas sin medida propia: los 13,5 m del cuerpo y los 12 m de las columnas son de esa descripción. No son una mensura hecha acá.',
    'El largo no cuadra: la descripción de época da «68 metros» y el plano de 1936 dibuja 54 m de muro a muro. Lo que sí cierra con el plano es el reparto interior que la misma descripción enumera (Cámara de Aprendiz de 30 m, patio principal de 14 m y Salón de Banquetes de 6 m: unos 50 m más los muros). El frente coincide: 32 m publicados contra 31,9 m leídos. Manda el plano y la contradicción queda abierta.',
    'El contorno del plano no es un rectángulo: el muro oeste se abre unos 2 m en sus 55 m y la esquina noreste trae un escalón de 2 m. Va el rectángulo medio de 31,5 × 54 m.',
    'La fachada mira al sur, a la calle que va de Jesuitas a Maturín. Ninguna fuente leída lo dice con palabras: sale del jardín delantero que el plano deja de ese lado y de la posición del edificio al norte de esa calle en la geografía de OpenStreetMap.',
    'La cúpula del Oriente no se dibuja. La descripción de época la pone al fondo de la nave del medio, sobre siete gradas, y le da 16 m de altura (la guía CCS, 18 m), pero ninguna fuente describe su forma por fuera y la litografía de época no la muestra desde la calle. No se inventa.',
    'Las columnas van cilíndricas y lisas: el fuste salomónico que describen las dos fuentes no se dibuja. La puerta del modelo tampoco mide los 6 m publicados: es la que trae la pieza del pórtico.',
    'Dos medidas del modelo no salen de ninguna fuente: el alto exterior de la nave del medio (11 m; la descripción de época da 8,5 m, pero por dentro) y el ancho del pórtico (15 m, el reparto de las cuatro columnas en los 31,5 m del frente). Son proporción.',
    'Las ventanas del modelo las reparte la pieza del palacio, no la fuente: la descripción de época da cuatro ventanas de 5 m en la planta baja y cinco con balconete en el piso alto, solo en la fachada.',
    'No se dibujan la baranda de hierro del jardín con sus pilastras y emblemas, los dos juegos de agua de sus extremos, ni las esculturas de la fachada, que Wikipedia atribuye «posiblemente» a Manuel Antonio González y da por desaparecidas sin decir cuándo.',
    'La cubierta va de azotea: la descripción de época remata el edificio con «la ostentosa cornisa» y la litografía lo muestra con remate horizontal, pero nadie dice de qué era el techo.',
    'En 1889 el plano de Mestre dibuja el edificio 14 m más corto por el norte que el contorno de 1936. Con 7,6 m de RMS en el calce y un dibujo esquemático, eso no prueba que creciera después; se usa una sola huella en las cuatro épocas.',
    'La autoría discrepa: Hurtado Manrique solo (Wikipedia y la Gran Logia, que además nombra al ingeniero Julián Churión en la etapa de 1873-1876) o con el ingeniero Jesús Muñoz Tébar (guía CCS).',
    'Entre 1889 y 1946 no hay ningún cambio documentado, así que el modelo no cambia en esas cuatro épocas. Una cronología masónica dice que el terremoto de 1900 «deterioró notablemente la supraestructura», pero no lo recoge ninguno de los estudios sísmicos consultados: no se usa. El incendio es del 11 de mayo de 1990, posterior al último mapa.',
    'No se usó ninguna imagen: no se halló ninguna vista anterior a 1946 con licencia o estado de derechos establecido. La litografía del Álbum de Caracas de Henrique Neun (1877-1878) sirvió solo para contrastar la composición, y de ella se advierte que «falsean el tamaño de los edificios» (Zawisza).',
  ],
})
