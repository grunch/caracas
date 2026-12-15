# Los edificios de pasajeros de las estaciones de ferrocarril

Dossier de [#563](https://github.com/grunch/caracas/issues/563) (Caño Amarillo) y
[#564](https://github.com/grunch/caracas/issues/564) (Santa Rosa). Las vías de los patios siguen en
`src/hitos/datos/ferrocarriles.js` y el catálogo de evidencias en [`rieles-evidencia.md`](rieles-evidencia.md); acá va
solo el edificio de cada estación, en `src/hitos/datos/estaciones.js`.

## Cómo se leyó

Cada planta se leyó a ojo sobre el plano calzado de su época, en un recorte con rejilla cada 10 píxeles del mosaico
(5 m) y una marca cada 50 px. Los recortes salen de `fuentes/derivados/<año>/calzado.tif` (1889 y 1911), del
mosaico de 1936 y del original de 1946 llevado al mosaico con `tools/geo/mapa_1946.py`, con la misma función `leer`
de `tools/geo/ferrocarriles_palo_grande.py`; están en [`capturas/estaciones`](capturas/estaciones) como
`plano-<estación>-<año>.jpg`. Las coordenadas son píxeles del mosaico de 1936 (0,5 m por píxel). No es mensura: el
error es el del ojo (1 o 2 px en 1936) más el del calce de cada plano (RMS dejando uno fuera: 7,81 m en 1889,
6,89 m en 1911, 2,07 m en 1946; el de 1936 es la base).

## Caño Amarillo: la estación del ferrocarril de La Guaira (#563)

### Lo que dibuja cada plano

| Plano | Lo leído | Medida | Dónde cae |
|---|---|---|---|
| Mestre, 1889 | El «edificio de cabecera» rosado que cierra por el sur los dos galpones del patio, bajo el rótulo «Estacion». Esquinas noroeste (6846, 6478), noreste (6960, 6490), sureste (6950, 6532) y suroeste (6840, 6519) | unos 57 × 20,5 m, girado unos 6° | centro en (6899, 6505): unos 40 m al oeste-noroeste del de 1936 |
| Razetti, 1911 | La barra roja al sur de los dos galpones rojos, bajo «Estación Caracas». Borde norte de (6925, 6539) a (7037, 6556); borde sur de (6924, 6560) a (7034, 6583), con su filete negro | unos 56 m de largo; el ancho, entre 9 y 12 m según cuánto del filete se cuente | centro en (6980, 6560): unos 5 m del de 1936 |
| DCN, 1936 | El cuerpo ocre que cierra el patio frente a la «Plaza Sta. Inez», bajo «Estación del F.C. de La Guaira». Esquinas suroeste (6915, 6555), sureste (7030, 6575,5) y noreste (7033, 6546); por el noroeste se une con el bloque del galpón del oeste | 58,4 × 14,8 m, girado 10,1° | centro en (6975,1, 6550,6) |
| DCN, 1946 | El borde sur del patio, de (6937, 6548) a (7043, 6563), con el mismo giro. A 4 m por píxel el plano no separa el edificio del resto del patio | — | el frente, unos 5 m al norte del de 1936 |

Las cuatro lecturas dibujan un cuerpo largo y angosto, de unos 57 m, que cierra el patio por el sur. Razetti y el DCN
lo ponen en el mismo sitio, dentro del calce de 1911. Mestre lo pone unos 40 m al oeste-noroeste, más que el máximo
de su calce (19,14 m), pero en el mismo sentido en que ese plano corre la Villa Santa Inés vecina (unos 55 m) y la vía
(unos 35 m, `src/hitos/datos/villa-santa-ines.js`): se toma como el error del calce en el borde
de la hoja.

**Decisión:** la planta de 1936 (la del plano de mejor calce) en las cuatro épocas, salvo la punta oeste. En el plano
de 1911 la barra roja empieza en (6925, 6539), unos 4 m más al este que la esquina de 1936, y la vía del Gran
Ferrocarril de ese plano pasa justo al oeste de ella (`gran-ferrocarril-1911` en `src/trenes/rutas.js`): con la planta
de 1936 la ruta entraba 1 a 2 m en el edificio. En 1889 y 1911 el edificio va 4 m más corto por el oeste (54,4 m, el
largo de Razetti); desde 1936, entero. Que sea el mismo edificio de 1889 a 1946 no está probado (abajo).

### La foto de época

**«[Estacion del Ferrocarril de la Guaira, Caracas]»**, autor desconocido, hacia 1890–1896, copia en gelatina de
plata en el álbum *Photographs of Jamaica, Trinidad, and Venezuela* de la DeGolyer Library, Southern Methodist
University (signatura Ag1982.0037): <https://digitalcollections.smu.edu/digital/collection/lat/id/204>. La ficha
(leída el 5-12-2026 con la API de CONTENTdm, `dmGetItemInfo/lat/204`) da el título alternativo «La Guaira Railway
Station, Caracas», dice que título y lugar salen de una postal de 1899 con la misma imagen y pide, como derechos,
«Please cite DeGolyer Library, Southern Methodist University as the source of this file»; no declara dominio
público ni una licencia libre.

**Licencia: sin registrar.** No se copia en `fuentes/imagenes` ni en el repo: va como referencia de consulta citada.
Registrarla (si el dueño lo decide) es otro paso.

Lo que se ve, con la cámara al sur, por encima de la Villa Santa Inés (su pórtico de columnas asoma abajo a la
izquierda) y mirando al norte, hacia el Ávila:

- En primer plano, el **edificio de pasajeros**: un cuerpo largo de **un piso**, con **galería corrida sobre postes
  delgados** a lo largo del frente que da a la explanada y doblando la esquina del lado derecho (el este), techos de
  chapa de poca pendiente y ventanas y puertas seguidas bajo la galería. Junto a la esquina, dos casillas chicas.
- Detrás, dos o tres **naves de andén** paralelas, con vagones, y a la derecha otra **nave larga** con portones.
- Delante, la explanada de tierra con carretas y postes de telégrafo.

### Lo que se levanta y lo que se estima

| Pieza | Valor | De dónde sale |
|---|---|---|
| Planta | 58,4 × 14,8 m, girada 10,1°; en 1889 y 1911, 54,4 m de largo | plano DCN de 1936; la punta oeste de 1911, de Razetti (arriba) |
| Galería | 3 m de fondo en el frente sur y el lado este, 14 postes en el frente y 4 en el lado | **estimado** de la foto: unos 12 a 14 vanos al frente; el fondo no se mide |
| Muros | 5 m | **estimado** de la foto, por la escala de la gente y las carretas |
| Alero de la galería | 3,5 m, con 0,8 m de subida hasta el muro | **estimado** de la foto (el issue estima 3,5–4 m) |
| Techo | cuatro aguas de 2 m, color zinc | la chapa se ve en la foto; la forma exacta (dos o cuatro aguas) no se distingue: se elige cuatro aguas |
| Muros | color cal | la foto muestra paredes claras; el color no se sabe |

La planta reserva su recinto con 1 m de holgura (`suprime`, `sinArboles`): las cinco casas genéricas que en 1936 y
1946 caían dentro de ella se suprimen (`tools/techos-bajo-hitos.mjs`: con los hitos, 0 casas debajo en las cuatro
épocas; sin ellos, 5 en 1936 y 5 en 1946).

### Lo que no se sabe

- **Si el edificio de 1936 es el de 1890.** *The Engineer* (26-11-1909, p. 545,
  <https://graces-guide-s3-live.s3.amazonaws.com/gracesguide/a/a1/Er19091126.pdf#page=2>) dice que la terminal de
  Caracas era de madera y que se proponía ampliarla o rehacerla en concreto armado. No se halló si se hizo. Los planos
  de 1911 y 1936 dibujan un cuerpo del mismo largo en el mismo sitio: se sigue con el mismo edificio.
- **1946.** El plano no distingue el edificio a 4 m por píxel: va por continuidad hasta el cierre de la línea
  (1951 o 1952, `docs/rieles-evidencia.md`).
- **Andenes y naves.** Ningún plano dibuja andenes y no hay medida: no se dibujan. Los galpones y las naves de
  detrás siguen siendo casas genéricas del generador (`tools/geo/estilos.py`, `ESTACIONES`), con techo de teja,
  aunque la foto los muestra de chapa. Cambiarlos es del generador y de los datos, no de este hito.
- **La parada del tren** (`src/trenes/rutas.js`) no se mueve: el tren de La Guaira arranca en (6970, 6525) en 1936
  y 1946, a unos 5 m del muro norte del edificio, y en (6995, 6525) en 1911, a unos 7 m; queda al pie de la
  estación, del lado de las vías. En 1889 arranca en (6910, 6450), a unos 40 m de la esquina noroeste, donde el calce de Mestre
  pone la vía. El del Gran Ferrocarril arranca más al norte del patio, en (7043, 6160) desde 1936: no hay andén
  dibujado que diga dónde paraba.

### La terminal del Gran Ferrocarril: lo que pide el issue y lo que dicen las fuentes

El issue pide una terminal propia del Gran Ferrocarril «al lado» o «frente» a la de La Guaira desde 1911. Las fuentes
del repo dicen otra cosa: el informe de la compañía de 1891 (no cotejado en el original) pone su terminal **contigua**
a la del ferrocarril de La Guaira, conectada con ella y **con la misma taquilla**, y Cilento (p. 15) hace salir la
línea «de la estación Caracas en Caño Amarillo» (`docs/rieles-evidencia.md`, hallazgo 11, PR #576). Ningún plano
calzado (1889, 1911, 1936, 1946) dibuja una segunda estación junto a la de La Guaira: al sur del patio solo hay la
plaza Santa Inés y la Villa Santa Inés, que fue del Gran Ferrocarril desde 1907 (`villa-santa-ines`). No se levanta
ni se marca una terminal aparte; los trenes del Gran Ferrocarril ya arrancan de este patio.

### Las marcas y los límites

La marca `cano-amarillo` pasa a tener `hito: 'estacion-la-guaira'` y su punto pasa de (7040, 6420), sobre el galpón
del este, a (6990, 6541), dentro del edificio y junto a su muro norte, del lado de las vías. Conserva un punto propio
porque `tests/unit/trenes-rutas.test.js` pide que cada tren arranque a menos de 200 m de su estación: el del Gran
Ferrocarril de 1911 arranca en el extremo norte del patio, en (7050, 6150), a unos 198 m de ese punto (desde el
centro del edificio serían 204 m). Se retiran sus cuatro límites R9 «hito pendiente» (`specs/reglas/limites-1889.json` … `limites-1946.json`).

## Santa Rosa: la estación del Ferrocarril Central (#564)

### Lo que dibuja cada plano

| Plano | Lo leído | Medida | Dónde cae |
|---|---|---|---|
| Mestre, 1889 | El edificio rosado bajo «Estacion», del que sale al este la vía «Ferrocarril Central» hacia «Petare». Esquinas noroeste (13510, 7599), noreste (13666, 7628), sureste (13659, 7684) y suroeste (13501, 7654); un resalto en el frente sur de (13542, 7663) a (13610, 7694). Al norte, una franja sin color entre el edificio y la vía (¿andén?) | unos 79,5 × 28 m, girado unos 10,6°; el resalto, unos 37 × 9,3 m | centro en (13584, 7641): unos 125 m al este y 25 m al norte del de 1936 |
| Razetti, 1911 | Dos edificios rojos bajo «Estación del F.C.». El del oeste, de unos 55 m con su filete, con un escalón en el frente sur; el del este, una barra de unos 85 m | — | el del oeste, centro en (13335, 7716): unos 13 m al sur del de 1936 |
| DCN, 1936 | Al sur del abanico de vías, bajo «Estación del F.C. Central»: un cuerpo con esquinas noroeste (13291, 7666), noreste (13387, 7690), sureste (13385, 7712) y suroeste (13286, 7690), con un resalto centrado en el frente sur de (13311, 7697) a (13361, 7708); pegado al este, un cuerpo chico (13395–13405, 7700–7720); más al este, una barra de unos 114 × 14 m | unos 50 × 11,6 m, girado unos 13,3°; el resalto, unos 25 × 5 m | centro en (13337, 7689,5) |
| DCN, 1946 | En el mismo sitio, un cuerpo con el mismo escalón en el frente sur, pegado a la barra del este | — | el mismo |

En 1911, 1936 y 1946 el edificio del oeste tiene la misma forma (un cuerpo largo con un resalto centrado al sur) en el
mismo sitio, dentro del calce de 1911. Esa forma simétrica es la que describe Gómez. El de Mestre tiene la misma forma,
pero es más grande (79,5 m contra 50) y está unos 125 m al este, donde empieza la vía de 1889 (que el mismo calce corre
unos 52 m al norte de la de 1936). No se sabe si es el mismo edificio dibujado de otro modo, otro edificio (la cabeza
de la vía pudo correrse al oeste entre 1889 y 1911) o el error del calce en el borde de la hoja, que tiene pocas anclas
ahí.

**Decisión:** dos hitos. En 1889, `estacion-central-1889`, con la planta de Mestre donde la pone su calce, con las
manzanas y la vía de su época (es lo que pedía el issue). Desde 1911, `estacion-central`, con la planta de 1936. Van
separados porque cada hito se apoya en el terreno de su origen: uno solo, con su origen en el sitio de 1936, dejaba el
edificio de 1889 hundido unos metros en el terreno, 125 m más allá.

### Las fuentes escritas y la postal

- Hannia Gómez (arquitecta, Fundación de la Memoria Urbana), «Primera fila», 2019,
  <http://hanniagomez.blogspot.com/2019/03/primera-fila.html> (leída el 5-12-2026): «En 1887 se construye la hermosa
  Estación del Ferrocarril Central, con sus cinco columnas toscanas y su gran terraza sur. Su simétrica arquitectura
  es perpendicular a una calle que baja desde el Lazareto por Sarría». Fuente firmada, sin cita documental.
- La misma entrada reproduce la postal **«Estación del Ferrocarril Central», 1915** (Archivo Fundación de la Memoria
  Urbana). **Sin licencia: solo consulta**, no se copia. Muestra un edificio de **dos pisos**: abajo, un pórtico de
  columnas toscanas sobre un zócalo; arriba, un piso de madera con ventanas seguidas, que vuela sobre las columnas;
  techo a cuatro aguas con una linterna y un asta. Un tranvía espera al fondo.
- Fundación Arquitectura y Ciudad, «1959• Se demuele la Estación Santa Rosa» (2018),
  <https://fundaayc.com/2018/04/15/1959-se-demuele-la-estacion-santa-rosa/> (leída el 5-12-2026): «la Estación Santa
  Rosa, también llamada Caracas, del Ferrocarril Central de Venezuela»; «La estación se ubicaba diagonal a la Capilla
  Santa Rosa y a la Plaza frente a ésta»; el tren «había circulado hasta 1953 entre esta estación y Ocumare del Tuy»;
  en 1973 se construyó en parte de esos terrenos la sede de la CANTV. No da fecha de construcción ni describe el
  edificio.

### Lo que se levanta y lo que se estima

| Pieza | Valor | De dónde sale |
|---|---|---|
| Plantas | las de arriba, por plano | Mestre (1889); DCN de 1936 (desde 1911) |
| Planta baja | 5 m, con el pórtico de **cinco columnas** toscanas (radio 0,3 m) en el resalto sur | las columnas, de Gómez; la altura, **estimada** de la postal por la escala de la gente |
| Piso alto | 4,2 m (más 0,3 m de entrepiso), sobre las columnas en el resalto y en todo el cuerpo | la postal; la altura, **estimada** |
| Techo | cuatro aguas de 2,5 m, color zinc | la postal muestra cuatro aguas; el material y el color no se saben |

Que el resalto del plano sea el pórtico de la postal es una interpretación: es la única pieza del plano que puede
llevar columnas, y está centrada, como pide la «simétrica arquitectura» de Gómez. No se modelan la linterna, la
«gran terraza sur» ni el espacio semicircular al sur (ningún plano les da forma), el cuerpo chico pegado al este ni la
barra del este (no se sabe qué eran), ni los andenes.

En 1911, 1936 y 1946 la planta suprime 1, 2 y 2 casas genéricas que caían dentro (`tools/techos-bajo-hitos.mjs`); en
1889 ninguna.

### La marca y los límites

La marca `fc-central` pasa a tener `hito: 'estacion-central'` y su punto pasa de (13380, 7640), al norte de las vías,
a (13337, 7690), el centro del edificio de 1911–1946 (lleva el punto explícito, como `cano-amarillo`, porque
`trenes-rutas.test.js` lee `x` e `y` de la fila: el tren arranca a 113–181 m según la época). Una marca tiene un solo punto: en 1889 queda unos 125 m al oeste del centro del edificio de Mestre, y su límite
R9 de 1889 pasa de «hito pendiente» a «punto fuera del antecedente», con `estacion-central-1889` como antecedente. Se
retiran los de 1911, 1936 y 1946. El nombre «Santa Rosa» (o «Caracas») es de la FAC; ningún plano lo rotula, y el de
«Quebrada Honda» sigue sin fuente.

**Desde el #601** la estación tiene una marca por época y nunca dos a la vez: `estacion-central-1889` (hito
`estacion-central-1889`, vive solo en 1889) toma el punto de su hito, el centro de la planta de Mestre, y `fc-central`
nace en 1911 con el punto de siempre. El límite R9 «punto fuera del antecedente» de 1889 se retira, y la ruta del
Central de 1889 (`tools/trenes-rutas.mjs`) arranca en la nueva marca: cambia solo el `id` de su parada, no la vía.
El alzado de 1889 sigue siendo el de la postal de 1915: la torre y la teja que el issue atribuye al informe de Weir
(1891) y a una vista de 1888 no se dibujan mientras no se coteje el original (ver `verificar` del hito).


## La estación del Este en 1889

La primera vista de la [lámina 174 de Carmen Adams, tomo II](https://digibuo.uniovi.es/dspace/bitstream/handle/10651/28708/Tesis_Carmen_Adams_V_II.pdf?isAllowed=y&sequence=3#page=174) está titulada *La primera estación, al este de Caracas*. La hoja lleva la fecha 1888. Se observa desde el patio un cuerpo alto con remate en la cumbrera, cuerpos más bajos y una cubierta abierta sobre apoyos junto al ferrocarril. La vista inferior, del Encantado, corresponde a otra estación. La reproducción se enlaza para consulta.

El [informe del ingeniero residente del 14 de agosto de 1891, pp. 282–283](https://es.scribd.com/document/844582373/Estadistica-del-estado-Miranda) confirma la torre, la mampostería, los dos pisos y la teja de la terminal de Caracas. Distingue de ella el depósito de mercancías y el sotechado de locomotoras, con cubierta metálica. El grabado carece de escala. Para 1889 el modelo conserva la planta de Mestre y distingue estos rasgos con dimensiones estimadas. Reserva una galería transitable del lado norte de la planta; desde 1911 se aplica la lectura por separado de la postal de 1915.
