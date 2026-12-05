/**
 * Marcas de 1843 de las letras de la leyenda de Jesurún que el atlas de #267 ubicó en el dibujo
 * (docs/issue-267-equipamientos.md, docs/evidencias/equipamientos-1843.json): la F «San Antonio», la m «Teatro»,
 * la p «Cementerio de San Pedro», la q «Cementerio Britanico» y la w «Alcabala del Valle». Mismo formato que
 * src/marcas-datos.js; posiciones en píxeles del mosaico de 1936, las del atlas (la letra leída en el facsímil de
 * la NYPL y llevada al mosaico con el TPS del calce de 1843: RMS 12,4 m, p90 18,3 m).
 *
 * Viven solo en 1843 (nace 2, muere 3): ningún plano posterior se leyó para su persistencia. Las de edificio
 * tienen su límite R9 «hito pendiente» en specs/reglas/limites-1843.json; los dos cementerios son `espacio`.
 * No van aquí la O (el oratorio iba dentro de la casona de San Lázaro, que ya tiene marca) ni la o «Campo Santo»,
 * la t «Matanza» y el rótulo «Campo de Marte», que son correcciones propuestas que decide el responsable.
 */
const L43 = (letra, nombre) => `leyenda del plano de Jesurún de 1843 (${letra} «${nombre}»), transcrita en specs/auditoria-1843/leyenda.json`
const P43 = 'plano de Jesurún de 1843, facsímil de Müller i Stapler (NYPL, dominio público)'
const ATLAS = (letra) => `atlas de #267, letra ${letra} (docs/issue-267-equipamientos.md, recorte docs/capturas/equipamientos-267/letra-${letra}.jpg)`
const SOLO_1843 = 'Solo el plano de 1843 lo nombra, con una letra: da el lugar, no la forma, la altura ni las fechas. La posición lleva el error del calce de 1843 (p90 18,3 m).'

export const MARCAS_EQUIPAMIENTOS_1843 = Object.freeze([
  { id: 'san-antonio-1843', x: 11099, y: 5956, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'San Antonio', 'La F del plano de Jesurún, entre las iglesias, capillas y conventos: un edificio en L aislado al noreste del casco.']],
    fuente: `${L43('F', 'San Antonio')}; ${P43} (la F junto a un edificio punteado en L, fuera del damero); ${ATLAS('F')}`,
    dudas: `${SOLO_1843} No se halló fuente que diga qué capilla era ni cuándo se levantó o se perdió.` },
  { id: 'teatro-1843', x: 9711, y: 7457, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Teatro', 'La m del plano de Jesurún: un cuerpo chico en blanco dentro de una manzana al sureste de la plaza.']],
    fuente: `${L43('m', 'Teatro')}; ${P43} (la m bajo un cuerpo chico en blanco); ${ATLAS('m')}`,
    dudas: `${SOLO_1843} La esquina más cercana del diccionario de 1936 se llama «El Coliseo» (a unos 48 m): coincidencia de nombre, sin fuente que diga qué teatro era.` },
  { id: 'cementerio-san-pedro', clase: 'espacio', x: 9866, y: 6001, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Cementerio de San Pedro', 'La p del plano de Jesurún, junto a un edificio chico aislado al noreste del casco, al este del Catuche.']],
    fuente: `${L43('p', 'Cementerio de San Pedro')}; ${P43} (la p junto a un edificio chico rayado, sin recinto dibujado); ${ATLAS('p')}`,
    dudas: `${SOLO_1843} El plano no dibuja recinto, y la p se asigna por eliminación: en este dibujo una P y una p no se distinguen por el tamaño.` },
  { id: 'cementerio-britanico', clase: 'espacio', x: 7998, y: 9194, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Cementerio Británico', 'La q del plano de Jesurún, dentro de un recinto murado al suroeste del casco.']],
    fuente: `${L43('q', 'Cementerio Britanico')}; ${P43} (la q dentro de un recinto murado de trazo grueso, con un cuerpo chico al norte); ${ATLAS('q')}`,
    dudas: `${SOLO_1843} No se dibuja el muro: el recinto se conoce solo por el trazo del plano.` },
  { id: 'alcabala-del-valle', x: 9684, y: 9329, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Alcabala del Valle', 'La w del plano de Jesurún, en la salida hacia El Valle, al pie de la manzana 156.']],
    fuente: `${L43('w', 'Alcabala del Valle')}; ${P43} (la w al pie del borde sur de la manzana 156); ${ATLAS('w')}`,
    dudas: `${SOLO_1843} El plano no separa la caseta de la alcabala de la manzana; el plano de 1936 rotula una «Alcabala Vieja» más al sur, sin solar.` },
])
