# Dominicas, San Lázaro y el Santuario Expiatorio (#333, #334, #339)

Tres issues de la búsqueda del 28-11-2026 ([#397](https://github.com/grunch/caracas/issues/397)). Los tres entran
al mapa con hito, marca y ficha, cada uno con la planta del plano calzado que lo dibuja y solo en las épocas en que
hay plano y fuente para él. Las lecturas, en píxeles del mosaico de 1936 y en metros del marco de cada hito, están
en [`religiosos-georreferencia.json`](religiosos-georreferencia.json). No se usa el plano de Sosa, por la cautela que
le ponen los propios issues.

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria, o dos que coinciden;
**baja** = una sola fuente sin respaldo, o interpretación.

## Convento de Dominicas (#333), solo en 1843

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 23-1-1778 | Fondos de Francisco Reinoso «destinado el 23-01-1778 a la erección de un Convento de Dominicas "con cargo de educar y enseñar niñas"» | Ildefonso Leal, [«La educación de la mujer en la época colonial venezolana»](https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/1996/vol79/no316/27.pdf), BANH 79 (316), 1996 (cotejado con pdftotext) | media | ficha |
| 19-7-1810 | Citando a Troconis de Veracoechea: «al [crearse] en Caracas el Convento de Dominicas el 19 de julio de 1810, esta institución se unió a la Casa de Niñas Educandas» (el OCR dice «aearse») | Leal 1996 | media; es la fecha de la institución, no de una obra | ficha |
| 1843 | Leyenda, entre las iglesias: D «Conv. de Domínicas» (lectura segura). En el escaneo original la D está sobre un cuerpo pequeño en blanco, pegado al frente sur de la manzana de la esquina 13 «de Salas» | Plano de Jesurún de 1843 ([leyenda](../specs/auditoria-1843/leyenda.json); escaneo de `fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler`) | alta para el lugar | **hito en 1843**: el cuerpo en blanco |
| 1874 | Decreto de extinción de los conventos de monjas («el Decreto de 1874 sobre Extinción de Conventos de Monjas y otras comunidades religiosas») | [IAM Venezuela, 2025](https://iamvenezuela.org/2025/07/seis-arquitectos-y-cuatro-decadas-para-un-santuario/) | media; no nombra a las dominicas | ficha (`dudas`) |
| 1889 | En la misma esquina, el cuadro n.º 19 «Casa de Beneficencia» de Mestre | Plano de Mestre (`src/hitos/datos/asistencia.js`) | alta para el lugar; que sea el ex convento, sin verificar | nada: el hito muere en 1889 |

**Huella.** La D se leyó en el escaneo original, no en el calzado (a 0,5 m por píxel no se distingue). En el
calzado, el blanco mide unos 22,5 × 12 m y su frente cae sobre la calle de la esquina de Salas. El marco va con la
calle (eje `[0,991, 0,136]`), con el origen en el medio del frente (8875,5 · 5882,5). Es una envolvente con tejado
(8 m de muro y 3,5 de tejado, por proporción): no se sabe si el cuerpo es la iglesia o la casa de las monjas.

**Qué no se hace.** No se dibuja antes ni después de 1843: ningún otro plano lo nombra, y no se sabe ni si las monjas
estaban ahí en 1810 ni qué pasó con el edificio después de 1874. La «Casa de Beneficencia en el ex convento» que
cita el issue viene de una referencia que no se abrió: no se usa.

## Casona de San Lázaro (#334), de 1843 a 1946

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1752–1757 | Ordenado el 21-3-1752; «En 1757 se edificó la iglesia»; «Con el tiempo se situaría entre las esquinas de San Lázaro y Puente Victoria» | [Escalona, «Los hospitales de Caracas hasta 1891», SVHM 2006](https://revista.svhm.org.ve/ediciones/2006/1-2/art-3) | media; la fundación tiene cuatro fechas (1751, 1752, 1753, 1757) | ficha |
| 1753 | «En el ángulo sudeste de la actual esquina de San Lázaro, fue construido el hospital del mismo nombre, en el año 1753» | [Granier-Doyeux, «La Casona de San Lázaro», SVHM 1953](https://revista.svhm.org.ve/ediciones/1953/1/art-4) | media | el lugar |
| 1772 | Símbolo de iglesia y masa roja en la manzana; al oeste, donde iría el cuerpo del oeste de la casona, un recinto de línea punteada sin edificar | Plano de 1772 calzado (RMS 18,7 m) | alta para la presencia; la disposición no coincide | **nada en 1772** |
| 1776 | Traslado ordenado «el 22 de marzo de 1776» al lazareto de Sarría | Escalona 2006 | media | ficha |
| 1812–1824 | «Ambos sanatorios fueron destruidos por el terremoto de 1812»; vuelven al Viejo «en 1824, luego de ser éste reparado» | Escalona 2006 | media | ficha |
| 1843 | Manzana rayada con la letra n, «Parque»; un cuerpo en blanco en el ángulo noroeste | Plano de Jesurún de 1843 | alta para la presencia; la «O» de San Lázaro no se pudo ubicar | **hito desde 1843**: la casona |
| s. XIX | «la vieja mansión colonial hará las veces de Cuartel de Artillería y de “Maestranza”» | Granier-Doyeux 1953 | media | el nombre de 1843 |
| 1889 | n.º 32 «Escuela de artes y oficios», cuadro de toda la manzana; el 42 «Lazareto» está en otro solar | Plano de Mestre (leyenda leída en `fuentes/mapas/1889-bnf-mestre/vista.jpg`) | alta | la casona |
| 1911 | n.º 32 «Escuela de Artes y Oficios.—E. 6, esquina San Lázaro.»: bloque rojo de unos 78 × 66 m | Plano de Razetti (leyenda en `fuentes/mapas/1911-princeton-plano-de-caracas-razetti/vista.jpg`) | alta | la casona |
| 1932 | El liceo «situado en la esquina de San Lázaro», «en una casa colonial grande donde funcionaba la escuela de Artes y Oficios», «en una edificación construida en los jardines de esta casa» | [Moreno Brandt, «Alejandro Calvo Lairet, un hombre útil», SVHM 2011](https://revista.svhm.org.ve/ediciones/2011/1-2/art-5) | media | el edificio nuevo, desde 1936 |
| 1936 | Conjunto rayado rotulado «Liceo Andrés Bello»: cuerpo macizo al oeste, patio grande arbolado al este, alas | Plano DCN de 1936 | alta para la planta | **la planta del hito** |
| julio de 1936 | La escuela «cambia su nombre por “Escuela Técnica Industrial”» | [Fundación Instituto de Ingeniería](https://fii.gob.ve/educacion-tecnica-industrial-en-venezuela/) | media | ficha de 1936 |
| 1945–1950 | «En 1945 fue trasladado a la Esquina de San Lázaro antiguo Hospital Real de San Lázaro»; en 1950, a la Ciudad Universitaria | [UCV Noticias, 2-8-2021](https://ucvnoticias.wordpress.com/2021/08/02/instituto-de-medicina-experimental-de-la-ucv-recibe-visita-de-reliquia-del-dr-jose-gregorio-hernandez/) | media | el nombre de 1946 |
| 1946 | El solar como un solo contorno, sin rótulo legible | Plano DCN de 1946 | alta para la presencia | sigue la planta de 1936 |
| 1953 | La Escuela Técnica Industrial «ocupará el casco del antiguo lazareto»; el Instituto, el edificio del este; croquis «Plano de ubicación del Instituto de Medicina Experimental» | Granier-Doyeux 1953 | media | el reparto entre casona y edificio nuevo |
| años 50 | «fue derribada en la década de los 50 para la construcción de la Avenida Bolívar» | Escalona 2006 | media | `hoy` de la ficha |

**Es el mismo edificio que la marca «liceo-andres-bello».** El límite R9 de esa marca en 1936 y 1946 pedía tres
cosas: confirmar qué sede rotula el plano de 1936, probar que en 1946 había ahí un edificio en pie y una vista
para la altura. Granier-Doyeux y Calvo Lairet ponen el liceo en la casona de San Lázaro (1932), la UCV muda ahí el
Instituto en 1945, Escalona fecha la demolición en los años 50, y Granier-Doyeux publica dos fotos fechadas. Así
que la marca se reemplaza por una sola, `san-lazaro`, con un nombre por época, y los dos límites se retiran. El
atlas de #267 (`docs/evidencias/equipamientos-1843.json`) apunta ahora a ella.

**Huella.** Marco con la calle del norte (eje `[0,9839, 0,1788]`), con el origen en la esquina noroeste del
conjunto de 1936 (10270 · 7790). La casona: el cuerpo del oeste (40,7 × 65 m, partido en cuatro piezas alrededor
de un patio chico de 13,6 × 7,9 m), el ala norte sobre la calle y el ala sur del patio. El edificio nuevo: el ala
del noreste y el ala este (hasta a = 100 m), más un cuerpo pegado al sur del patio. Quedan abiertos el patio chico,
el patio grande arbolado y la boca que el plano deja entre las dos alas del norte.

**Qué es casona y qué es nuevo.** El croquis de Granier-Doyeux pone el «edificio del antiguo Hospital» al oeste y
la sede del Instituto al noreste del mismo solar. Razetti (1911) pinta en rojo hasta unos 87 m del borde oeste y deja
gris lo que sigue, que es lo que ocupan en 1936 las dos alas del este. Calvo Lairet ya recuerda en 1932 el liceo en
un edificio levantado en los jardines. Se toma esa franja del este como el edificio nuevo, **desde 1936**. Es una
inferencia: ninguna fuente fecha la obra.

**Antes de 1936.** Los planos de 1843 y 1889 rellenan toda la manzana, y el de 1911 un bloque; ninguno dibuja
patios. Va la casona del plano de 1936, porque Granier-Doyeux dice que el edificio primitivo «ha sufrido
modificaciones relativamente escasas». Que la planta de 1843 fuera esa no está probado.

**1772.** No se dibuja. El plano de 1772 pone el símbolo de iglesia en la manzana, pero donde iría el cuerpo del
oeste de la casona dibuja un recinto de línea punteada sin edificar, y la masa roja y el símbolo quedan donde en 1936
está el patio. Con un calce de 18,7 m de RMS no se sabe si es otra disposición del hospital (las fuentes datan la
iglesia en 1757, sin describirla) o el error del plano. Llevar la casona de 1936 a
1772 sería dibujar lo que ese plano contradice. Sin hito, una marca en 1772 abriría un límite R9: tampoco se pone.
Haría falta una descripción o un plano del hospital del siglo XVIII.

**Alturas.** Por proporción con las dos fotos de Granier-Doyeux, que no tienen licencia establecida y no se
copian: la casona, de un piso alto con pretil (unos 7 m, «hacia 1940»); el edificio del Instituto, de dos pisos
(unos 10 m, «hasta 1952»). Que el edificio nuevo tuviera dos pisos ya en 1936 no está probado. Techo plano: es la
envolvente.

## Santuario Nacional Expiatorio (#339), en 1946

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 2-7-1909 | Carta pastoral; «en 1909, ordenó la construcción de este Santuario»; proyecto de los ingenieros Pedro y Luis Castillo | [IAM Venezuela, «Seis arquitectos y cuatro décadas para un Santuario», 22-7-2025](https://iamvenezuela.org/2025/07/seis-arquitectos-y-cuatro-decadas-para-un-santuario/) | media | ficha |
| 1911 | No figura entre los templos de la leyenda; nada en el solar | Plano de Razetti | alta | **nada** |
| 1923–1928 | «En 1923, el arquitecto Alejandro Chataing retomó los trabajos»; «le correspondió levantar los elementos sustentantes (muros, pilares, columnas), y el cuerpo central incluyendo el ábside»; «volvió a suspenderse tras su deceso producido en 1928» | IAM | media | ficha |
| 1936 | Contorno negro en cruz con el símbolo de iglesia y el rótulo «Capilla del Santísimo»; partes rayadas en rojo, distinto del blanco con cruz de los templos terminados del mismo plano | Plano DCN de 1936 | alta para la planta; el rayado rojo como obra es interpretación | **nada en 1936**; la planta del hito |
| Mujica Millán | «tres naves, planta de cruz latina, transepto y ábside circular»; «conservó la torre campanario a los pies» (sin fechas) | IAM | media | la forma |
| 1940–1941 | Serrato «había sido contratado en 1940 para la construcción del campanario»; «En mayo de 1941 ya la torre se encontraba en plena ejecución» | IAM | media | sin torre |
| 1942 / 1946–1948 | Concluido en 1942 (resumen de [Saber UCV](https://saber.ucv.ve/handle/10872/19264)); «según algunas fuentes se culminó entre 1946 y 1948» | Saber UCV; IAM | baja para el año | **hito en 1946** |
| 1946 | Una cruz con el símbolo de iglesia, unos 18 m al oeste del contorno de 1936 | Plano DCN de 1946 | alta para la presencia | la planta de 1936 |
| 1994 | Monumento Histórico Nacional (Gaceta Oficial n.º 35.441, 15-4-1994) | IAM | media | `hoy` de la ficha |

**En 1936 no se levanta.** La obra estaba parada desde 1928 y el plano la raya en rojo. Es el mismo caso de la
Maternidad o del Cuartel de Bomberos: lo que estaba en obra en marzo de 1936 no se dibuja, porque no se sabe qué
parte estaba hecha ni a qué altura. Lo que Chataing dejó en pie no tiene medidas. Una marca sin hito en 1936 abriría
un límite R9: no se pone. La ficha de 1946 cuenta las etapas.

**Huella.** El contorno negro del plano de 1936, que coincide con el edificio de hoy en OpenStreetMap (way
399819055, unos 23 × 40 m, sobre el contorno de 1936). El plano de 1946 lo dibuja unos 18 m más al oeste y más
chico (unos 26 × 36 m), a 2,3 m por píxel y con un calce de 2,07 m de RMS en sus puntos: se sigue el de 1936. Tres
piezas: el cuerpo angosto del frente (6,5 × 15 m, el pie de la torre), las tres naves con el crucero (25 × 25,5 m) y
la cabecera escalonada del deambulatorio (un octógono de 10 m de radio). Origen en el medio de la fachada, sobre la
calle (8470,5 · 8329,1); el eje entra en la nave hacia el sur.

**Alturas.** Ninguna está publicada: 12 m de muro y 5 de tejado en las naves, 15 en el frente y 10 en la cabecera,
por proporción. **No se dibujan la torre ni el cimborrio**: la torre estaba en obra en 1941, su remate nunca se hizo
y nadie da su altura en 1946. Fachada lisa, sin el portal ojival ni el rosetón (el portal lo culminó Calvani después).

## R13: ningún edificio sobre una manzana

Medido con `node tools/hitos-manzanas-tabla.mjs` sobre los informes de retiro del árbol de datos al día
(`/disco/dev/caracas-datos`, en 65d5c8a9), en la rama (la tabla de `docs/manzanas-hitos.json` no se commitea aquí:
la regenera quien regenera los datos).

| Hito | Época | Manzana | Área (m²) | Del recinto en ella | De ella bajo el recinto | Clase | Decisión |
|---|---|---|---|---|---|---|---|
| convento-dominicas | 1843 | `U1772-0069` | 15.658 | 60 % | 1 % | a caballo (es su única manzana: el resto cae fuera de toda manzana) | conservar; el solar le suma lo que cae fuera |
| san-lazaro | 1843, 1889, 1911 | `U1843-0277-A0` | 4.131 | 60 % | 86 % | grande | **retirar** |
| san-lazaro | 1843, 1889, 1911 | `V1772-37863-0-0` | 5.208 | 11 % | 12 % | a caballo | conservar; pierde la franja que el recinto le pisa |
| san-lazaro | 1936, 1946 | `U1843-0277-A0` | 4.131 | 52 % | 87 % | grande | **retirar** |
| san-lazaro | 1936, 1946 | `V1772-37863-0-0` | 5.208 | 18 % | 23 % | grande (recinto de 6.842 m², más de 1,25 veces la manzana, y la pisa en más de un 10 %) | **retirar** |
| santuario-expiatorio | 1946 | `U1772-0063` | 16.829 | 100 % | 7 % | chico | conservar, sin casas encima |

La tabla clasifica el convento «a caballo» porque el 40 % del recinto cae fuera de toda manzana (la calle de 1843
del mapa corre unos 5 m más al norte que la del plano de Jesurún); es de una sola manzana, y el paso del solar le
suma ese suelo, sin tocar el núcleo de calzada de 1936. Lo mismo la casona de 1843 a 1911 con la franja del norte.
Hasta que se regeneren los datos, la reserva de cada hito (`suprime`, `solarCompleto`) ya esconde las casas
genéricas que la tocan.

## Qué no se dibuja

El hospital de 1772; el oratorio de San Lázaro como pieza aparte (Granier-Doyeux lo pone dentro de la casona, sin
medidas); el lazareto de Sarría, el «Hospital de Lazarinos» (ñ) de 1843 y el «Degredo» de 1911, que son otros
solares (#267); la torre, el cimborrio, el portal y el rosetón del Santuario, y la obra parada de 1936; la forma del
convento de Dominicas más allá del cuerpo en blanco. Lo que cambió después de 1946.
