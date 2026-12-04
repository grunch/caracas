# La Plaza 19 de Abril de El Paraíso, hoy Madariaga (#395)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #395](https://github.com/grunch/caracas/issues/395). En `main` (`3fdf54fb`) la plaza no existía en el mapa:
ni marca, ni ficha, ni hito. El hipódromo de El Paraíso (#402) y los parques (#401) ya están fusionados y no la
cubren; la Plaza de la República, a 150 m al oeste, tampoco está en el mapa.

## Qué se hizo y qué no

Se instalan **marca y ficha por época (1911, 1936 y 1946)**, con la ficha de evidencias de abajo. **No se instala
hito**: ni el suelo de la plaza ni el monumento. La razón está medida y es la misma que dejó a Los Caobos sin hito
en [#401](https://github.com/grunch/caracas/pull/401): **los tres planos la dibujan de tres maneras distintas** y
ninguna fuente escrita da la planta.

| Plano | Qué dibuja aquí | Huella que daría |
|---|---|---|
| Razetti, 1911 | Un triángulo con caminos, tres redondeles y el monumento en rojo; la leyenda lo lista como «C Plaza 19 de Abril» | Triángulo de ~6.900 m² con los vértices en (6935, 10105), (7110, 10180) y (6865, 10390) px |
| DCN, marzo 1936 | Solo árboles sueltos dentro de una cuña entre la calle de los Liberales y las avenidas; sin rótulo, sin caminos y sin monumento | Cuña de ~6.400 m², con el vértice este unos 110 px (55 m) al oeste del de 1911 |
| DCN, 1946 | Tres franjas verdes arboladas separadas por calzadas, dentro de la misma cuña; sin rótulo | Franjas sueltas de 200 a 1.000 m²; ya no se lee un triángulo compacto |

El calce del plano de 1911 sobre el mosaico de 1936 mide 6,71 m RMS, 12,04 m p90 y 19,84 m máximo, y por aquí no
tiene anclas: parte del corrimiento del vértice este puede ser del calce y parte, una reforma real. **No se
resolvió cuál trazar**, así que no se dibuja ninguna: el mapa muestra el lugar con los árboles que el propio plano
de 1936 pone ahí (`datos/arboles.bin`), igual que en Los Caobos.

El **monumento** tampoco se levanta. IAM Venezuela le da 10 m de alto y 1 m de ancho —la única medida publicada que
se halló—, pero no hay plano, alzado ni vista de época con licencia identificada, y los 10 m incluyen las tres
figuras de bronce sobre el pedestal de mármol, sin decir cuánto es cada parte. El criterio del issue sobre
referencias visuales queda **sin cumplir**.

La lectura de los tres planos, con las coordenadas, está en
[`plaza-19-de-abril-georreferencia.json`](plaza-19-de-abril-georreferencia.json).

## Efecto de la marca sobre los datos generados

La marca se llama «Plaza 19 de Abril», y `plazasDeEpoca` (`tools/suelo-manzanas-lib.mjs`) reconoce por el nombre
las plazas de cada época: al regenerar los datos, `despejarPlazas` pasará a calle el claro que contiene el punto de
la marca, hasta `PLAZA_MAX_M2` (30.000 m²). Es el comportamiento buscado —el lugar es una plaza desde 1910—, pero
**hay que regenerar los datos** desde el paso de suelo para verlo; mientras tanto el release publicado no cambia.
El lugar ya está casi libre en el modelo: dentro de la cuña solo hay dos manzanas de 88 y 31 m² con una casa cada
una (medido sobre los informes de `retiro-1936` y `retiro-1946`), y en 1911 no hay ninguna.

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Plano de Razetti de 1911 (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`, calzado en `fuentes/derivados/1911/`) | Leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS»: «C Plaza 19 de Abril»; la letra C cae en el triángulo, que el plano dibuja con caminos, tres redondeles y un cuadro rojo (los monumentos van en rojo en ese plano) en el redondel central. La leyenda «MONUMENTOS» incluye «de Salias y Madariaga» | Prueba el nombre, la posición y que en 1911 ya había plaza y monumento; no prueba su forma exacta (calce de 6,71 m RMS, 12,04 m p90 y 19,84 m máx., sin anclas en este sector) |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `hoja2`) | Árboles sueltos en la cuña entre la calle de los Liberales y las avenidas | **No la rotula ni dibuja sus caminos ni el monumento.** No prueba que la plaza siguiera trazada igual |
| Plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`) | Tres franjas verdes arboladas entre calzadas, en el mismo lugar | Sin rótulo. La plaza ya no se lee como un triángulo compacto |
| Herminia Gutiérrez, «Plaza Madariaga», IAM Venezuela (24-7-2023): <https://iamvenezuela.org/2023/07/plaza-madariaga/> | «La plaza fue edificada en 1910» por el MOP, en las obras del centenario; «La plaza presenta una forma triangular»; «Abarca 10.410 m²»; el triángulo lo forman «las avenidas Los Liberales, José Antonio Páez y Los Samanes»; el monumento lo diseñó y ejecutó Emilio Gariboldi, que ganó dos concursos en 1910, y «El monumento fue realizado en Milán y entregado e inaugurado en 1911»; «tres figuras vaciadas en bronce» (la Libertad, Vicente Salias y José Cortés de Madariaga) sobre pedestal de «mármol blanco»; «tiene 10 metros de altura y un metro de ancho»; cuatro relieves de bronce en la base; «En donde se dice que alguna vez hubo una laguna llamada Paraíso»; remodelación de la plaza en 2014 y restauraciones del conjunto desde 2012 | Secundaria y sin bibliografía puntual para cada dato. **No dice si los 10.410 m² son la medida de hoy**, ni cuándo ni por qué la plaza pasó a llamarse Madariaga. La propia página señala la contradicción de fechas: la inscripción del pedestal dice «19 de abril de 1910» y la placa, «en el año 1910», mientras el texto da 1911. No consta licencia de sus imágenes |
| `tools/geo/gcp/1936-wgs84.json`, punto 9 | «Plaza Madariaga (El Paraíso)», OSM way/217699488, px (6893,3 · 10330,4), «medido en el vértice norte del parque», error dejando uno fuera de 8,4 m | Es **un ancla del calce** del mosaico a WGS84: coincidir con OpenStreetMap aquí no es una comprobación independiente. Además, ese punto cae dentro de la cuña, no en el vértice norte del triángulo de 1911: la plaza de hoy no tiene la misma extensión |

La página web se leyó el 29-11-2026 a través de un resumen automático con citas breves; las frases entre comillas se
cotejaron contra ese resumen.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772–1889 | Ningún plano del catálogo dibuja nada aquí | Planos de 1772, 1843, 1889 | alta | nada |
| 1910 | «La plaza fue edificada en 1910», por el MOP de Alejandro Chataing, en las obras del centenario | IAM Venezuela (2023) | media | **la marca nace en 1911**, la primera época posterior |
| 1910 | Gariboldi gana dos concursos de la Gobernación del Distrito Federal | IAM Venezuela (2023) | media | — |
| 1911 | «El monumento fue realizado en Milán y entregado e inaugurado en 1911» | IAM Venezuela (2023) | media (la propia página da 1910 en la inscripción) | solo en la ficha: el monumento no se dibuja |
| 1911 | «C Plaza 19 de Abril» en la leyenda; triángulo con caminos, redondeles y el monumento en rojo | Plano de Razetti (1911) | alta (que está ahí y se llama así) | la posición de la marca |
| marzo 1936 | Árboles sueltos en la cuña, sin rótulo ni caminos | Plano DCN de 1936 | alta (que hay arbolado); nada sobre el trazado | la marca sigue; los árboles son los del plano |
| 1946 | Franjas verdes arboladas entre las avenidas, sin rótulo | Plano DCN de 1946 | alta | la marca sigue |
| 1959 | La plaza de Capuchinos empieza a llamarse «19 de Abril» | Issue #395 (cautela del índice), sin cotejar aquí | — | se declara para no confundirlas |
| 2012–2016 | Restauraciones del conjunto escultórico | IAM Venezuela (2023) | media | posterior a las épocas del mapa |
| 2014 | «La plaza fue remodelada en 2014» | IAM Venezuela (2023) | media | posterior |

## Decisiones interpretativas

1. **Nace en 1911.** La plaza es de 1910 y el monumento se inauguró en 1911; 1911 es la primera época del mapa
   posterior a las dos fechas, y además es el plano que la rotula.
2. **Sigue en 1936 y en 1946.** El issue pedía comprobar 1946 antes de dibujar: el plano de ese año sí dibuja el
   lugar como verde arbolado, así que la marca se mantiene. Ninguna fuente dice que la plaza se quitara.
3. **Se conserva el nombre «Plaza 19 de Abril» en las tres épocas.** Es el nombre que da el único plano que la
   rotula; IAM Venezuela no fecha el cambio a Madariaga, así que no se inventa una época de cambio de nombre. El
   nombre de hoy va en el campo `hoy` de la ficha.
4. **Sin hito.** Ver la tabla de arriba: las tres fuentes gráficas discrepan y no hay fuente escrita de la planta.
   Dibujar el triángulo de 1911 en 1936 y 1946 lo pondría encima de calzadas que esos planos sí dibujan.
5. **Sin monumento.** Los 10 m de alto y 1 m de ancho de IAM Venezuela son la única medida; faltan la forma del
   pedestal, la del grupo escultórico y su orientación, y no hay vista con licencia.
6. **La marca va en (6870, 10280) px**, dentro del arbolado de la cuña en el plano de 1936 y fuera de toda
   calzada, no sobre el cuadro rojo del monumento de 1911 (6955, 10250): ese punto cae muy cerca del borde de la
   calle de los Liberales del plano de 1936, dentro del error del calce de 1911.

## Lo que queda pendiente (por eso el issue no se cierra)

- **El suelo de la plaza**: decidir qué trazado se dibuja (el triángulo de 1911, la cuña de 1936 o las franjas de
  1946) y con qué tolerancia declarada. Hace falta una fuente que fije la forma, o la decisión del responsable.
- **El monumento**: sin plano ni vista con licencia no se levanta, aunque haya altura publicada.
- **Referencias visuales**: no se identificó ninguna foto ni grabado de época con autor y licencia.
- **El nombre**: cuándo y por qué pasó a Madariaga.
- **La Plaza de la República** (1903 según IAM Venezuela), a 150 m al oeste, tampoco está en el mapa y el plano de
  1936 sí la rotula: queda como candidata para otro issue. **Resuelto**: es el issue #396, y entra al mapa con hito
  de suelo, marca y ficha ([`plaza-republica-paraiso-integracion.md`](plaza-republica-paraiso-integracion.md)).

## Segunda pasada de investigación (30-11-2026)

Se volvió a buscar, con la pregunta puesta en lo que faltaba: una medida del monumento, una vista con licencia y
una fuente del trazado. **Lo que cambia: aparece una ficha oficial que nadie había traído, y tres fotos con
licencia libre comprobable (modernas, no de época). Lo que no cambia: sigue sin haber ninguna medida publicada
fuera de IAM Venezuela, y sigue sin haber ninguna fuente del trazado.**

### Fuente nueva y oficial: el Catálogo del Patrimonio Cultural

Instituto del Patrimonio Cultural, *Catálogo del Patrimonio Cultural Venezolano 2004-2007. Distrito Capital,
Municipio Libertador, La Creación Individual*, entrada «Colección de la plaza Madariaga», p. 197
([PDF](https://albaciudad.org/wp-content/uploads/2017/01/Libertador-CreacionIndividual.pdf);
[índice del catálogo](https://albaciudad.org/catalogo-del-patrimonio-cultural-venezolano/)). Dirección:
«Avenida José Antonio Páez, plaza Madariaga, parroquia El Paraíso».

> «La colección se complementa con la obra **19 de abril de 1810. Movimiento de Vicente Salías y José Cortés de
> Madariaga**, es la pieza central de la plaza, que da el nombre a la misma. Es obra del escultor Emilio
> Gariboldi y data de 1910. Fue erigida bajo la administración del general Juan Vicente Gómez y decretado por el
> general I. A. Colmenares Pacheco, gobernador del Distrito Federal. Está conformada por tres figuras humanas de
> cuerpo entero, de pie y en movimiento. La figura central levanta con su mano izquierda una corona de laurel. El
> conjunto descansa sobre un pedestal de mármol en forma de pilastra, con relieves tallados que representan
> figuras aladas con banderas y el escudo de Venezuela. En la parte inferior se observan unos relieves en bronce
> que representan la batalla y terminan en una forma escalonada. Las esculturas se encuentran en mal estado de
> conservación.»

La misma ficha registra en la plaza otras dos piezas: un **Arcángel** de bronce con trompeta sobre pedestal de
concreto, y un **Narciso** de mármol blanco recostado sobre una piedra. Ninguna de las tres entra al mapa.

**La ficha oficial no da ninguna medida.** Tampoco la plaza tiene ficha en el volumen «Lo Construido» del mismo
catálogo (revisado: trae 55 fichas de plazas de Caracas y ninguna de El Paraíso). O sea: **el catálogo oficial del
patrimonio, que es la autoridad en la materia, no publica ni la altura del monumento ni la superficie de la
plaza**. Los «10 metros de altura y un metro de ancho» y los «10.410 m²» de IAM Venezuela siguen siendo el único
dato numérico que existe, sin corroborar y sin contradecir.

### Contradicción nueva: ¿Vicente o Francisco Salias?

El Catálogo del IPC e IAM Venezuela dicen **Vicente Salías**; la Fundación Arquitectura y Ciudad, en sus entradas
de [2016](https://fundaayc.com/2016/09/10/1911-plaza-19-de-abril-de-1810-el-paraiso/) y
[2021](https://fundaayc.com/2021/04/25/sabia-usted-64/), dice **Francisco Salias**. Dos fuentes contra dos; no se
resuelve aquí.

### Imágenes

**De época, con licencia comprobable: ninguna.** Se buscó en Wikimedia Commons (MediaSearch «Madariaga Caracas»,
«El Paraíso Caracas», «Gariboldi», y las categorías de estatuas de Caracas), en Wikipedia y Wikidata, en IAM
Venezuela, en la Fundación Arquitectura y Ciudad, en guiaccs y en Archive.org. Lo de época que circula (una postal
de 1910 del Ángel, vistas de los años sesenta) está acreditado a la «Colección Fundación Arquitectura y Ciudad»,
sin licencia libre; y la foto de la entrada de 2016 de esa fundación va sin pie, sin autor y sin archivo.

**Modernas, con licencia libre comprobable: tres.** No prueban cómo era el monumento en 1911, pero sí cómo es la
pieza que se conserva, y la descripción del IPC coincide con lo que muestran.

| Archivo | Autor | Fecha | Licencia | Qué muestra |
|---|---|---|---|---|
| [File:Monumento de la plaza Madariaga.jpg](https://commons.wikimedia.org/wiki/File:Monumento_de_la_plaza_Madariaga.jpg) | Muago (obra propia) | 13-4-2022 | CC0 1.0 | El monumento de Gariboldi de frente, entero, con la inscripción del pedestal legible |
| [File:Plaza Madariaga.JPG](https://commons.wikimedia.org/wiki/File:Plaza_Madariaga.JPG) | Guillermo Ramos Flamerich | 17-11-2007 | GFDL 1.2+, CC BY-SA 3.0 y CC BY 2.5, a elección | Las tres figuras de bronce y el relieve lateral del pedestal |
| [File:Estatua en la plaza Madariaga.jpg](https://commons.wikimedia.org/wiki/File:Estatua_en_la_plaza_Madariaga.jpg) | Muago (obra propia) | 13-4-2022 | CC0 1.0 | **No es el monumento de Gariboldi**: es el Ángel dorado, otra pieza de la misma plaza |

La inscripción del pedestal, leída en la foto CC0: «ERIGIDO / BAJO LA ADMINISTRACION / DEL GENERAL / JUAN VICENTE
GOMEZ / Y / DECRETADO POR EL GENERAL / F.A. COLMENARES PACHECO / GOBERNADOR DEL DISTRITO FEDERAL». El Catálogo del
IPC transcribe «I. A.» donde la foto dice «F.A.».

### El trazado sigue sin fuente

No se halló ninguna fuente que describa o dibuje las caminerías y los canteros de la plaza, ni ninguna
remodelación documentada entre 1911 y 1946. IAM Venezuela dice que la plaza «había permanecido desde entonces, en
la misma ubicación y en buen estado», su evidencia fotográfica más antigua es de los años cincuenta y sesenta, y
sus intervenciones documentadas son de 2010 en adelante. Las Memorias del Ministerio de Obras Públicas de
1910-1915 **no se hallaron digitalizadas**, y la obra la decretó la Gobernación del Distrito Federal, no el MOP,
así que no está dicho que aparezcan ahí. Siguen siendo la vía más prometedora y están sin revisar. *(Revisadas en
parte el 02-12 y el 04-12-2026: ver [Tercera pasada](#tercera-pasada-las-memorias-del-mop-02-12-y-04-12-2026).)*

> **Corrección (30-11-2026).** Una versión anterior de este dossier decía que «el MOP se fundó en 1911» y lo
> usaba para descartar sus Memorias. **Es falso**: el Ministerio de Obras Públicas se creó en **1874**. Lo
> señaló CodeRabbit al revisar el PR #458 y lo comprobé en la fuente que citó, Alfredo Cilento Sarli, «El
> Ministerio de Obras Públicas en la construcción de la infraestructura para el desarrollo (1874-1976)»,
> trabajo de incorporación a la Academia Nacional de la Ingeniería y el Hábitat (Caracas, marzo de 2015):
> «El Ministerio de Obras Públicas (MOP), creado en 1874, fue institución clave en la construcción de la
> infraestructura…» (<https://acading.org.ve/wp-content/uploads/2023/02/TI_ALFREDO_CILENTO.pdf>). El propio
> texto recuerda que en 1974 el MOP publicó el libro de Eduardo Arcila Farías *Centenario del Ministerio de
> Obras Públicas*, que confirma la cuenta. El dato venía de una investigación con agente y lo di por bueno sin
> cotejarlo: **el descarte de las Memorias ya no se apoya en esa fecha**, y queda solo que no se hallaron
> digitalizadas.

**Conclusión sobre el suelo de la plaza:** que los planos de 1911, 1936 y 1946 la dibujen distinta no tiene
explicación documental, y no la va a tener con las fuentes disponibles.

### La decisión, tomada el 30-11-2026

El responsable la registró en el [#395](https://github.com/grunch/caracas/issues/395): **el suelo de la plaza no
se dibuja, y el monumento de Gariboldi tampoco se levanta.** La plaza queda como marca y ficha.

**Por qué.** Dibujar el trazado con lo que hay sería elegir entre tres planos que discrepan y presentar esa
elección como el suelo de la plaza. El mapa puede dejar sin dibujar lo que no sabe; lo que no puede es afirmar
una forma sin fuente. Una plaza con un trazado inventado es peor que una marcada y sin trazado: la segunda se
corrige el día que aparezca el documento, la primera queda como un dato falso que nadie vuelve a cuestionar. Lo
mismo con el monumento: el Catálogo del Patrimonio Cultural lo describe pieza por pieza, pero **no publica
ninguna medida**, y no hay vista de época con licencia comprobable.

**Qué la cambiaría**, y entonces el suelo y el monumento son un PR corto:

1. Un levantamiento o un plano de parcelas del sector.
2. Una foto aérea anterior a 1946.
3. Las actas de la Gobernación del Distrito Federal que decretaron la obra.

### Confusiones comprobadas y descartadas

- **La Plaza Washington no es esta plaza.** Es otra plaza triangular de El Paraíso, también sobre la avenida Páez
  ([guiaccs, ficha 110](https://guiaccs.com/?p=1809)). Lo que circula sobre 1921, sobre Tomás Sanabria y sobre la
  India integrada en los años cincuenta es de Plaza Washington.
- **El obelisco «19 de abril de 1810» de 2010 está en la Plaza El Venezolano**, no aquí.
- **La India de El Paraíso** es un monumento aparte, en su redoma.
- **El Ángel dorado de la plaza no es el monumento de Gariboldi**, aunque esté en el mismo lugar.

## Tercera pasada: las Memorias del MOP (02-12 y 04-12-2026)

Es la búsqueda que pidió el [#472](https://github.com/grunch/caracas/issues/472). **Resultado: el MOP sí registra la
plaza, pero ninguna de las Memorias revisadas (1911 y 1914, más la Revista Técnica de 1911) trae su trazado ni medidas
del pedestal; las de 1910, 1912, 1913 y 1915 no se pudieron consultar (HathiTrust, que tendría la serie, no se
pudo abrir).** La decisión del 30-11-2026 no cambia.

**El título de la serie** no es «Memoria del Ministerio de Obras Públicas» sino «Memoria que presenta el Ministro de
Obras Públicas a las Cámaras Legislativas en su reunión constitucional de …»; buscar por el título supuesto no da
nada. Los ítems `MemoriaMOP1908`, `MemoriaMOP1913_1914` y `MemoriaMOP1915` de Internet Archive son de **Uruguay**.

**Lo que sí está, leído contra el documento:**

- **Memoria de 1911** (BNV, <https://bibliotecadigital.bnv.gob.ve/?p=11558>; PDF
  <https://bibliotecadigital.bnv.gob.ve/wp-content/uploads/Memoria-del-MOP-1911.pdf>), p. 46 del PDF, capítulo
  «Parques y Plazas», leído en la imagen de la página: «Plaza 19 de Abril. (Caracas.) Fué subvencionada por el
  Gobierno Nacional con B 300 semanales, por Resolución de 9 de enero del presente año, (Documento número 319), la
  construcción de una Plaza en «El Paraíso» que llevará por nombre «19 de Abril» y cuyos trabajos están á cargo de
  la Gobernación del Distrito Federal.» El Documento 319 no se puede leer: en la sección documental el escaneo no
  deja leer los números de los documentos, ni a 600 ppp (comprobado el 04-12-2026).
- **Memoria de 1914** (año 1913; BNV, <https://bibliotecadigital.bnv.gob.ve/?p=11528>): el capítulo XI «Plazas y
  Alamedas» solo trata las plazas Camilo Torres y Petión (con fotos de su inauguración del 1-3-1913) y bancos de
  granito para las del Panteón, Palo Grande y el Parque Miranda. La Plaza 19 de Abril no aparece en el texto (la
  capa de texto del PDF no la nombra; «19 de Abril» solo sale como puente). Revisado el 04-12-2026.
- **Revista Técnica del MOP de 1911** (BNV, n.º 1, 3, 5 y 6): ninguna mención de la plaza ni del monumento. El
  enlace del n.º 2 (<https://bibliotecadigital.bnv.gob.ve/?p=786>) sirve el mismo PDF que el n.º 1 (mismo md5), y el
  n.º 4, el de abril de 1911, no está en la BNV.
- Internet Archive tiene la serie venezolana solo para 1894 y 1907/09 (`memoriaquepresen1894vene`,
  `memoriaquepresen1907vene`, digitalizadas por Illinois); ninguna de 1910 a 1915.

**Lo que no se pudo abrir:** HathiTrust tiene la serie (registro `catalog.hathitrust.org/Record/100412349`, con vista
completa hasta 1916/17 según un informe de bitácora del 04-12-2026), pero `catalog.hathitrust.org` y
`babel.hathitrust.org` responden 403 de Cloudflare a todo acceso automático, y lo mismo el catálogo del Center for
Research Libraries. La API de Google Books dio cuota agotada.

**Otras dos fuentes de 1910-1911**, comprobadas en su texto completo:

- Rafael Silva, *El 19 de abril en Caracas: 1810-1910* (<https://archive.org/details/el19deabrilencar00silv>),
  decreto de la Gobernación del 10-3-1910: «un monumento alegórico que […] se erigirá en la Avenida de El Paraíso,
  en el ángulo formado por dicha Avenida y la calle Norte, donde se creará un parque que se denominará «Parque del
  19 de abril,» y el cual, junto con el monumento arriba citado, se inaugurará el 19 de abril de 1911». Da sitio y
  fecha, no forma.
- *El Monumento 19 [i.e., diez y nueve] de abril*, Tip. Emp. El Cojo, 1911
  (<https://archive.org/details/elmonumento19ied00recu>; sin licencia declarada, publicación oficial de 1911):
  trae una lámina con el pie «Monumento "19 de Abril"», descrita en el comentario del #472 del 02-12-2026 (basamento
  escalonado, dado con relieve de bronce, dado alto con guirnalda y cornisa, grupo de bronce). En su texto
  «pedestal», «metros», «altura», «escultor» y «granito» aparecen cero veces (comprobado el 04-12-2026): **no hay
  medidas**.

**Qué tendría que hacer una persona** (nada de esto lo puede hacer un agente desde esta máquina):

1. Abrir en un navegador `https://catalog.hathitrust.org/Record/100412349` y, en el volumen de **1912** (año 1911,
   el de la inauguración), buscar «19 de Abril» y «Paraíso» en el capítulo de parques y plazas y en las láminas: la
   Memoria de 1914 trae fotos de las plazas inauguradas ese año, así que la de 1912 puede traer una de esta. Mirar
   también 1913 (año 1912).
2. En la Hemeroteca Nacional, *El Universal* y *El Nuevo Diario* del 19 al 21 de abril de 1911 (inauguración).
3. En el Archivo General de la Nación, el fondo de la Gobernación del Distrito Federal de 1910-1911 (expediente del
   «Parque del 19 de abril»).
