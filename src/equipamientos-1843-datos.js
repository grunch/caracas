/**
 * Marcas de 1843 de las letras de la leyenda de Jesurún que el atlas de #267 ubicó en el dibujo
 * (docs/issue-267-equipamientos.md, docs/evidencias/equipamientos-1843.json): la F «San Antonio», la m «Teatro»,
 * la p «Cementerio de San Pedro», la q «Cementerio Britanico» y la w «Alcabala del Valle», más la o «Campo Santo» y la t «Matanza». Mismo formato que
 * src/marcas-datos.js; posiciones en píxeles del mosaico de 1936, las del atlas (la letra leída en el facsímil de
 * la NYPL y llevada al mosaico con el TPS del calce de 1843: RMS 12,4 m, p90 18,3 m). San Antonio no va en su letra
 * sino sobre el edificio en L que la F rotula (el `marca_px` del atlas): la letra cae en suelo libre (#566).
 *
 * Viven solo en 1843 (nace 2, muere 3): ningún plano posterior se leyó para su persistencia, salvo el Cementerio
 * Británico, que #568 siguió hasta 1911 con su hito. Las de edificio
 * tienen su límite R9 «hito pendiente» en specs/reglas/limites-1843.json; los dos cementerios son `espacio`.
 * No va aquí la O (el oratorio iba dentro de la casona de San Lázaro, que ya tiene marca). La o «Campo Santo» y la
 * t «Matanza» entraron cuando el responsable decidió esas correcciones (#575); el rótulo «Campo de Marte», no.
 */
const L43 = (letra, nombre) => `leyenda del plano de Jesurún de 1843 (${letra} «${nombre}»), transcrita en specs/auditoria-1843/leyenda.json`
const P43 = 'plano de Jesurún de 1843, facsímil de Müller i Stapler (NYPL, dominio público)'
const ATLAS = (letra) => `atlas de #267, letra ${letra} (docs/issue-267-equipamientos.md, recorte docs/capturas/equipamientos-267/letra-${letra}.jpg)`
const SOLO_1843 = 'Solo el plano de 1843 lo nombra, con una letra: da el lugar, no la forma, la altura ni las fechas. La posición lleva el error del calce de 1843 (p90 18,3 m).'

export const MARCAS_EQUIPAMIENTOS_1843 = Object.freeze([
  { id: 'san-antonio-1843', x: 11078, y: 5954, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'San Antonio', 'La F del plano de Jesurún, entre las iglesias, capillas y conventos: un edificio en L aislado al noreste del casco.']],
    fuente: `${L43('F', 'San Antonio')}; ${P43} (la F junto a un edificio punteado en L, fuera del damero; la marca va sobre el edificio, unos 10 m al oeste de la letra); ${ATLAS('F')}`,
    dudas: `${SOLO_1843} No se halló fuente que diga qué capilla era ni cuándo se levantó o se perdió.` },
  { id: 'teatro-1843', x: 9711, y: 7457, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Teatro', 'La m del plano de Jesurún: un cuerpo chico en blanco dentro de una manzana al sureste de la plaza.']],
    fuente: `${L43('m', 'Teatro')}; ${P43} (la m bajo un cuerpo chico en blanco); ${ATLAS('m')}`,
    dudas: `${SOLO_1843} La esquina más cercana del diccionario de 1936 se llama «El Coliseo» (a unos 48 m): coincidencia de nombre, sin fuente que diga qué teatro era.` },
  { id: 'cementerio-san-pedro', clase: 'espacio', x: 9866, y: 6001, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Cementerio de San Pedro', 'La p del plano de Jesurún, junto a un edificio chico aislado al noreste del casco, al este del Catuche.']],
    fuente: `${L43('p', 'Cementerio de San Pedro')}; ${P43} (la p junto a un edificio chico rayado, sin recinto dibujado); ${ATLAS('p')}`,
    dudas: `${SOLO_1843} El plano no dibuja recinto, y la p se asigna por eliminación: en este dibujo una P y una p no se distinguen por el tamaño.` },
  // #568: el Británico sigue hasta 1911 sobre su hito (src/hitos/datos/cementerios-extranjeros.js)
  { id: 'cementerio-britanico', hito: 'cementerio-britanico', clase: 'espacio', x: 7998, y: 9194, nace: 2, muere: 5, nivel: 3,
    nombres: [
      [2, 'Cementerio Británico', 'La q del plano de Jesurún, dentro de un recinto murado al suroeste del casco.'],
      [3, 'Cementerio Británico', 'El c de Mestre: el camposanto de los protestantes, al sur de la calle Oeste 18, ya cerrado.'],
    ],
    fuente: `${L43('q', 'Cementerio Britanico')}; ${P43} (la q dentro de un recinto murado de trazo grueso, con un cuerpo chico al norte); ${ATLAS('q')}; plano de Mestre de 1889 (c «Británico»); plano de Razetti de 1911 (leyenda «Cementerios»: q «Ingleses — O 18», sobre el recinto del norte; ver las dudas); docs/cementerios-extranjeros-georreferencia.json`,
    dudas: 'Además del plano de 1843, Mestre (1889) y Razetti (1911) también lo dibujan, y el plano de 1936 ya no. Razetti pone su q «Ingleses» en el recinto del norte de la Oeste 18, al revés que Mestre; se sigue a Mestre (razones en el dossier). La posición de 1843 lleva el error de su calce (p90 18,3 m).' },
  { id: 'alcabala-del-valle', x: 9684, y: 9329, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Alcabala del Valle', 'La w del plano de Jesurún, en la salida hacia El Valle, al pie de la manzana 156.']],
    fuente: `${L43('w', 'Alcabala del Valle')}; ${P43} (la w al pie del borde sur de la manzana 156); ${ATLAS('w')}`,
    dudas: `${SOLO_1843} El plano no separa la caseta de la alcabala de la manzana; el plano de 1936 rotula una «Alcabala Vieja» más al sur, sin solar.` },
  // #575: el responsable decidió la o y la t
  { id: 'campo-santo', clase: 'espacio', x: 11275, y: 7865, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Campo Santo', 'La o del plano de Jesurún, dentro de un recinto murado al este del casco, al sur del camino de Sabana Grande.']],
    fuente: `${L43('o', 'Campo Santo')}; ${P43} (la o dentro de un recinto murado de trazo grueso, de unos 55 × 110 m); ${ATLAS('o')}`,
    dudas: `${SOLO_1843} La o se asigna por eliminación: en este dibujo una O y una o no se distinguen por el tamaño (14 px contra 12), y la O «San Lazaro» está junto a la casona de San Lázaro. No se dibuja el muro.` },
  { id: 'matanza', x: 10325, y: 8070, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Matanza', 'La t del plano de Jesurún, sobre el borde norte de un recinto con seis edificios chicos, al oeste del Campo de Marte.']],
    fuente: `${L43('t', 'Matanza')}; ${P43} (la t sobre el borde norte de un recinto de unos 125 × 125 m con seis edificios chicos en dos filas); ${ATLAS('t')}; plano de Mestre de 1889 (34 «Matadero», en el mismo lugar: el recinto del hito matadero-san-martin mide 126 × 124 m y su ancla queda a unos 32 m del centro del de 1843)`,
    dudas: `${SOLO_1843} Que sea el mismo matadero que Mestre numera en 1889 es probable por el lugar y el tamaño del recinto, pero no está comprobado: la forma interior cambia (seis edificios en 1843, crujías alrededor de un patio en 1889) y ninguna fuente leída fecha la obra. Por eso el hito del matadero sigue naciendo en 1889.` },
])
