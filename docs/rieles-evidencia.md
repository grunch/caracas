# Ferrocarriles y tranvías: ficha de evidencias

Avance de [#273](https://github.com/grunch/caracas/issues/273) (ferrocarriles: estaciones, patios y trazados) y de
[#274](https://github.com/grunch/caracas/issues/274) (tranvías). Nació como documentación (#312), sin geometría; las vías
de los tres patios se agregaron después como suelo (T82.FC), y las líneas de tranvía del plano de 1911 también (T82.TR,
#274; las dos, abajo en «Qué hay implementado»), y después las vías de 1936 fuera de los patios y las líneas de
tranvía de caballos del plano de 1889, y las vías de ferrocarril de 1889 y de 1911 fuera de los patios. Los
edificios de pasajeros de Caño Amarillo y Santa Rosa tienen modelos propios. En Palo Grande se representan las huellas de 1911 y el patio por época.

Los datos viven en [`evidencias/rieles.json`](evidencias/rieles.json), con la ficha de evidencias del registro vial
([`red-vial-temporal.md`](red-vial-temporal.md)): una fuente por afirmación, fecha del documento aparte de la del
hecho, certeza, contradicciones sin resolver y lo que no se pudo documentar. Las tablas que siguen a la marca de
abajo se generan desde ahí; `tests/unit/rieles.test.js` comprueba que no se desfasen.

## Material rodante eléctrico hacia 1911

La tabla distingue la empresa que explotaba el coche, el constructor de su carrocería y el proveedor de su tren de ruedas. La fecha de un encargo puede preceder a la puesta en servicio. [Cilento, apartado sobre Caracas y nota 41](https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5) remite a [Allen Morrison, historia gráfica y pies de imagen](https://tramz.com/ve/cs/cs.html); ambas narraciones comparten fuentes.

| Fecha y empresa | Familia y fabricante de la carrocería | Bogie o bastidor | Evidencia visual y certeza |
| --- | --- | --- | --- |
| 1906–1907 · Tranvías Eléctricos de Caracas | Stephenson. Pruebas en octubre de 1906 y apertura al Valle en enero de 1907. | Proveedor sin identificar. | Morrison atribuye tentativamente un coche con número 2 a esta familia. Otra postal lleva el mismo número y muestra un diseño diferente. Identificación individual incierta. |
| Pedido de 1907 · Tranvías Eléctricos de Caracas | 30 coches encargados a Milnes Voss, Birkenhead. | La atribución del bastidor de un coche importado concreto requiere una orden de fábrica. | Pedido documentado por Morrison. El parecido exterior con otros coches de la red impide atribuir por sí solo una foto a este lote. |
| Primera electrificación · talleres locales de Caracas | Coches armados localmente. El taller y los números de flota de cada unidad quedan por confirmar. | Cilento atribuye a United Electric Co., Preston, los conjuntos de ruedas de coches de fabricación local. | Atribución escrita a la familia. Falta una placa, plano con número de pedido o fotografía fechada que ligue un bastidor concreto a un coche caraqueño activo en 1911. |
| Pedido de 1909 · Tranvías Eléctricos de Caracas | J. G. Brill, Filadelfia, números previstos 35–37. | Proveedor del conjunto específico sin identificar. | Ocho bancos según la descripción de la ilustración de fábrica en *Brill Magazine*, febrero de 1910, p. 53, reproducida por Morrison. La foto de fábrica del 41 corresponde a otro lote, de 1914, y muestra el coche antes de montar el bastidor. |
| Compras de 1924–1927 · Tranvías Eléctricos de Caracas | Compras a Brill y Brush y nuevos montajes en Venezuela. | Nuevo suministro de motores y bastidores de United Electric. | Cronología posterior documentada por Cilento y Morrison. Sus fotografías corresponden a una flota posterior a la escena de 1911. |

**Referencias visuales caraqueñas.** A. Guerra Toro publicó en *El Cojo Ilustrado* n.º 397 (1 de julio de 1908) vistas de la estación de carros (p. 395), del servicio de las avenidas Este y Norte y El Paraíso (p. 396) y del cruce de La Torre (p. 397). La identificación y las páginas proceden del índice de Navarrete. Los pies identifican lugares y servicios; la autoría industrial del bastidor sigue abierta. Licencia de las reproducciones sin verificar. [Navarrete, nota 134](https://www.in-cubadora.com/wp-content/uploads/2022/04/Jose-Antonio-Navarrete.-Fotografiando-en-America-Latina.-Ensayos-de-critica-historica-segunda-edicion-revisada-y-ampliada.-Montevideo-Centro-de-Fotografia-Ediciones-2017.pdf#page=112).

Morrison reproduce además el patio y la cochera de la avenida Este con Vollmer, publicados por el Ministerio de Obras Públicas en abril de 1911, y la ilustración de Brill de 1910. La primera documenta el depósito en el corte del visor; la segunda identifica un fabricante de coches. Licencia de ambas reproducciones y de las postales de la colección Morrison sin verificar. Se enlazan para consulta. [Fotografías, procedencias y pies de Morrison](https://tramz.com/ve/cs/cs.html).

**Comparación porteña.** Amigos del Tranvía identifica el Peregrino n.º 291 como United Electric de Preston de 1908. Buenos Aires documenta por separado los cuatro coches ingleses de Preston de la Línea A y los 46 coches de carrocería belga de La Brugeoise. Las imágenes de restauración son testimonios de esas unidades argentinas; su licencia de reproducción está sin verificar. El visor mantiene el coche caraqueño de 1911 como ilustración de la tracción eléctrica. Para añadir un detalle de Preston hace falta identificar su forma en una unidad local. [Catálogo de Amigos del Tranvía](https://tranvia.org.ar/flota/index.html) · [Buenos Aires, historia de la flota](https://buenosaires.gob.ar/sites/default/files/media/document/2017/08/23/7423dc6be8b67ceda83e9a95a5fb4d5b8af73d39.pdf#page=48).

## Qué se hizo y cómo

- **Planos.** Se leyeron recortes con rejilla de los planos de 1889 (Mestre), 1911 (Razetti), 1936 (DCN) y 1946
  (DCN, reducido a 2 m por píxel) en las tres estaciones, en Catia y en Sabana Grande, y una vista de conjunto del
  plano de 1911 para los tranvías. Para los ferrocarriles no se recorrió ningún plano entero; en el de 1911 se
  siguió cada vía con el signo «Ferrocarriles» de su leyenda desde los patios hasta donde termina. Para los tranvías
  (#274), el plano de 1911 se leyó entero por el color de su signo; el de 1889 se revisó contra su texto y su línea
  negra de trazo y punto se recorrió entera; el de 1936 se revisó contra su texto y por color en toda la hoja.
- **Fuentes escritas.** Allen Morrison (tranvías de Caracas y ferrocarril La Guaira–Caracas), el *Diccionario de
  Historia de Venezuela* de la Fundación Empresas Polar, Cilento, entradas de la Fundación Arquitectura y Ciudad y,
  para el Central en 1946, el informe de J. A. Stiles (1949); Wikipedia solo para la fecha de 1894, marcada como
  dudosa. Las leyó un subagente, que devolvió citas textuales; las del Central en 1946 (#554) se leyeron en el
  original de cada página y PDF. El enlace del issue a `tramz.com/ve/cs/css.html` no es una página de ferrocarriles: es la versión en
  español de la de tranvías; la del ferrocarril de La Guaira es `ve/lc/lcs.html`.
- Las posiciones entre paréntesis son píxeles del mosaico de 1936, leídos a ojo. Para 1889 y 1911 llevan además el
  error de su calce (p90 de 12,93 m y 12,04 m). **No son un calce de las vías** y no alcanzan para una huella.

## Hallazgos

1. **Tres estaciones distintas, con rótulo propio en cada plano.** La del ferrocarril de La Guaira es «Estación»
   en 1889, «Estación Caracas» en 1911 y «Estación del F.C. de La Guaira» en 1936. La del Central es «Estación» en
   1889, «Estación del F.C.» en 1911 y «Estación del F.C. Central» en 1936. Palo Grande aparece en 1911 («G.F.V.»,
   «Estación Palo Grande»). Ningún plano escribe «Caño Amarillo» sobre la estación.
2. **El Gran Ferrocarril ya está en el plano de 1889, sin la estación de Palo Grande.** Su primer tramo abre en 1890 y
   el plano de 1889 no cubre Palo Grande, pero dibuja la vía que sale al sur del patio de Caño Amarillo, cruza bajo
   el Paseo El Calvario por un túnel y sigue por El Guarataro hacia el oeste; su texto cuenta, entre las cuatro
   líneas férreas que parten de la ciudad, la de «Antímano (Gran Ferrocarril de Venezuela)». En 1889 va «en obra» e
   inferida: el plano no rotula la vía ni dice si ya corría. (Antes este punto decía que el plano no podía acreditar
   la línea; la vía del sur del patio no se había leído.) En 1911 el plano de Razetti la rotula «G. F. V.» y dibuja la
   vía a los dos lados del túnel, de El Calvario a Palo Grande y de Palo Grande al suroeste. La marca `palo-grande` ya nace en 1911, que es
   correcto. El comentario de `tools/geo/estilos.py` lo fecha en 1894: esa es la línea completa a Valencia
   (30-12-1893 según Cilento, febrero de 1894 según Wikipedia).
3. **En 1889 el tranvía es de caballos, y el plano lo cuenta pero no lo dibuja con un signo propio.** Su texto dice
   «cinco líneas de tranvías que van á los extremos de la ciudad» y su lista de edificios numera «39 Tranvías de
   Caracas» y «40 Tranvías Bolívar» (el 40, en la calle que sale al este hacia la estación del Central). La línea
   roja de trazo y punto que sale de la estación por el Viaducto Unión **no es el tranvía**: el mismo texto dice que
   así se señalan los «términos jurisdiccionales de las parroquias urbanas». Por varias calles, debajo de ella o
   solas, corre una línea negra de trazo y punto que no está en la leyenda, en el medio de la calzada. Se recorrió
   entera y se digitalizó (unos 9 km): une la estación de La Guaira con la del Central pasando frente al 40, sale al
   oeste hacia Palo Grande y al sur hasta el Puente de Hierro, como las líneas que Morrison da a las dos empresas, y
   sube a La Pastora por el zigzag Jesuitas–Altagracia–Caja de Agua–El Guanábano–Amadores que Cilento describe para
   el tranvía de La Pastora. Que sea la red es una inferencia (el plano no la nombra), pero con esos cinco apoyos.
   No corresponde catenaria.
4. **En 1911 el tranvía eléctrico llega a las tres estaciones.** Razetti dibuja las líneas en rojo, con el signo
   «Tranvías Eléctricos» en su leyenda; Morrison fecha la electrificación de «todas las líneas hasta las estaciones»
   en febrero de 1908. Es la única época con la red dibujada: se leyó entera (unos 17 km).
5. **El plano base de 1936 no dibuja tranvías.** Las líneas de puntos rojos que se habían tomado por tranvías son
   linderos de parroquia: extraídas por color en toda la hoja, cierran sectores, siguen derechas por los cerros y por
   la quebrada Honda (Los Caobos) y cruzan el Guaire donde no hay calle, y en su mayor parte coinciden con los
   «Linderos de las Parroquias» del plano de 1911. Que `tools/geo/rotulos.py` las borre no pierde ningún riel.
6. **La red de 1946 no se borra.** El sistema cierra el 13 de agosto de 1947; para 1946 ya no corrían las líneas
   de Catia (trolebuses desde 1938) ni de El Paraíso (1941). El plano reducido no deja ver la red.
7. **El Ferrocarril Central en 1946 corre como reconstrucción probable.** La FAC, en su historia de la estación Santa
   Rosa, dice que el ferrocarril «había circulado hasta 1953 entre esta estación y Ocumare del Tuy». Cilento (2021,
   p. 50) dice que en 1946 pasó al Instituto Autónomo de Administración de Ferrocarriles del Estado y que dejó de
   operar en 1953. Como comprobación de época, el informe de J. A. Stiles fechado en Caracas el 26 de enero de 1949
   (p. 780) todavía cuenta la línea estatal Caracas–Ocumare del Tuy, con vía de 1,067 m. La otra entrada de la FAC
   (2020) dice que dejó de funcionar «en 1947», con los tranvías: también después de 1946. Que Morrison fecha en 1953
   el levantamiento de los rieles no dice cuándo fue el último tren. La fecha del cierre sigue en contradicción
   (1947 o 1953), pero las dos son posteriores a 1946. El plano de 1946, leído sobre el original, rotula «Est. F.C.
   Central» y dibuja la vía sobre la traza de 1936, con «Calle La Línea» en Sabana Grande. La certeza es
   **probable** (en la ficha, «inferida»: la escala de certezas no tiene «probable»). No se localizó un horario de
   1946: cuando la capa de trenes (paso 4 de #554) lo muestre, su movimiento será ilustrativo.
8. **El «inicio 1881/1882» del issue no se cierra.** Morrison separa las dos cosas (1881, la compañía Tranvía
   Caracas; 1882, el servicio) y a la vez dice que «la fecha de su inauguración es incierta»: las dos van como
   inferidas.

9. **El túnel de El Calvario no tiene un largo que cierre.** El informe del Gran Ferrocarril de 1891 da 240 m (pp. 267–268 de la transcripción cotejada). *The Engineer* (26-11-1909, p. 546) lo pone en el
   kilómetro 1 con 285 m, y el *Bulletin of the Pan American Union* (septiembre de 1913, pp. 391–392) también da
   285 m; los dos dan las mismas tres cifras (285, 267 y 263 m) y los mismos 86 túneles, así que no son mediciones
   independientes. Perri (2004, p. 3) lo da de unos 100 m, hecho antes de 1896 para el **Ferrocarril Central**, y dice
   que un túnel de 250 m para el Gran Ferrocarril se planificó y nunca se construyó, sin citar fuente. Los planos no
   miden el túnel: entre las bocas hay 194 m en el calce de 1889 y 277 m en línea recta en el de 1911. Quedan dos
   contradicciones pendientes («Largo del túnel de El Calvario» y «Si el túnel del Gran Ferrocarril se construyó»);
   no se promedia ni se elige una cifra.
10. **Palo Grande en 1891: cuatro medidas sin posición.** El mismo informe (p. 269, maestranza) da un taller de
    34 × 20 m, un almacén de 30 × 10 m, un cobertizo de locomotoras de 30 × 16 m y un gran almacén de mercancías de
    100 × 18 m. Medidos los edificios que dibuja cada plano en el patio (`tools/geo/ferrocarriles_palo_grande.py`,
    [`ferrocarriles-georreferencia.json`](ferrocarriles-georreferencia.json), «paloGrande1891»), solo el de 1911 tiene
    uno con las medidas del cobertizo (27,5 × 17,6 m) y otro que se parece al gran almacén (84 × 20 m, un 16 % más
    corto); los de 1936 y 1946 no dibujan ninguno con las medidas de los cuatro. Es un parecido de medidas, no una
    identificación: el informe no da posiciones ni alturas, y entre 1891 y cada plano el patio pudo cambiar. No se
    levanta ningún volumen.
11. **La terminal del Gran Ferrocarril era la de La Guaira.** Cilento (p. 15) lo hace salir de la estación Caracas en
    Caño Amarillo, y el informe de 1891 (pp. 268–269) pone su terminal contigua a la del ferrocarril de La Guaira, con
    la misma taquilla, y llama a Palo Grande «primer paradero». El sitio ya lo refleja: los trenes del Gran Ferrocarril
    arrancan en el patio de Caño Amarillo en 1911, 1936 y 1946 (`src/trenes/rutas.js`), y la ficha de la estación lo
    dice desde 1911. *The Engineer* (1909, p. 545) cuenta que la estación de Caracas del ferrocarril de La Guaira era
    de madera y que había un proyecto para rehacerla en concreto armado; no hay planta ni alzado.

## Qué hay implementado

- Tres marcas con ficha: `cano-amarillo` (desde 1889), `palo-grande` (desde 1911) y `fc-central` (desde 1889), sin
  `muere`. Las tres caen dentro de la zona leída en este catálogo y sus épocas coinciden con él.
- Galpones genéricos junto a los patios de Caño Amarillo y Palo Grande (`tools/geo/estilos.py`); el patio del
  Ferrocarril Central no tiene zona. Un galpón nace antes de 1936 solo si su centro cae en un galpón que dibuja el plano
  de esa época (`GALPONES_DIBUJADOS`: el rosado de Mestre en 1889, el rojo de Razetti en 1911); antes, la regla hacía
  nacer en 1889 o 1911 todos los de la zona, también los que caían sobre suelo, vías y letras. Evidencia y cifras en
  [`ferrocarriles-georreferencia.json`](ferrocarriles-georreferencia.json), «galpones».
- Las vías de los tres patios, por plano (T82.FC, parte de #273): tres hitos de suelo sin planta
  (`src/hitos/datos/ferrocarriles.js`) con el lecho de cada vía leída a ojo en el plano calzado de su época
  (`src/hitos/datos/ferrocarriles-vias.js`): Caño Amarillo en 1889, 1911 y 1936; el Central en 1889 y 1936 (en 1911
  no se leyó su patio: el plano dibuja la vía al este de la estación, que va con las de fuera de los patios); Palo
  Grande en 1911 y 1936. La etapa de 1936 sigue en 1946. Cifras y lo que pisan de las
  manzanas de cada época: [`ferrocarriles-georreferencia.json`](ferrocarriles-georreferencia.json).
- Las vías de 1936 fuera de los patios (parte de #273): un hito de suelo sin planta
  (`src/hitos/datos/ferrocarriles-lineas.js`) con el mismo lecho, desde 1936 y en 1946. La de La Guaira, del norte del
  patio de Caño Amarillo por Catia hasta las curvas de Blandín; la del Gran Ferrocarril, desde donde el plano la empieza
  a dibujar al pie de El Calvario (el túnel no se dibuja) por Potrerito y la calle Sucre hasta Palo Grande; la del
  Central, del este de su patio por Sabana Grande hasta el borde del dibujo. Seguidas por el camino más oscuro del
  trazo entre guías leídas a mano; método, guías, largos y lo que pisan en el mismo JSON.
- Las líneas de tranvía de 1911 (T82.TR, parte de #274): un hito de suelo sin planta (`src/hitos/datos/tranvias.js`),
  dos rieles a la trocha de 1,067 m sobre los ejes leídos del plano de Razetti (`src/hitos/datos/tranvias-vias.js`, que
  escribe `tools/geo/tranvias_1911.py`; método y cortes en [`tranvias-georreferencia.json`](tranvias-georreferencia.json)),
  solo en 1911.
- Las líneas de tranvía de caballos de 1889 (parte de #274): un hito de suelo sin planta
  (`src/hitos/datos/tranvias-1889.js`) con dos rieles a la trocha de 750 mm (#1014), sobre los ejes de la línea negra de trazo y punto del plano
  de Mestre (`src/hitos/datos/tranvias-vias-1889.js`, que escribe `tools/geo/tranvias_1889.py`; método, por qué es el
  tranvía, cómo se ajustó cada tramo y cortes en
  [`tranvias-1889-georreferencia.json`](tranvias-1889-georreferencia.json)), solo en 1889. Lo que las redes de 1889 y 1911
  ocupan de las casas del modelo, y por qué no se corrige, va en [`tranvias-dcn.md`](tranvias-dcn.md#las-redes-de-1889-y-1911).
- Las vías de 1889 fuera de los patios (parte de #273), en el mismo hito, solo en 1889: las cuatro «líneas férreas»
  que el texto del plano de Mestre hace partir de la ciudad, con su trazo ajedrezado
  (`src/hitos/datos/ferrocarriles-vias-1889.js`, que escribe `tools/geo/ferrocarriles_1889.py`). La de La Guaira, al
  noroeste junto al río Caroata; la del Gran Ferrocarril, del sur del patio de Caño Amarillo a la boca norte del túnel
  de El Calvario y, desde la boca sur, por El Guarataro hasta el borde del calce (entre las bocas, 194 m en el calce,
  no se dibuja nada); la del Central, al este de su patio; y la de El Valle, desde su estación junto al Puente de
  Hierro hasta el marco. Método, guías, bocas del túnel y largos en
  [`ferrocarriles-georreferencia.json`](ferrocarriles-georreferencia.json), «lineas1889»; ninguna pisa manzanas de 1889.
- Las vías de 1911 fuera de los patios (parte de #273), en el mismo hito, solo en 1911: las que el plano de Razetti
  dibuja con el signo «Ferrocarriles» de su leyenda (`src/hitos/datos/ferrocarriles-vias-1911.js`, que escribe
  `tools/geo/ferrocarriles_1911.py`). La de La Guaira, del norte del patio de la Estación Caracas por debajo de Agua
  Salud hasta el rótulo «F. L. G. C.»; la del Gran Ferrocarril, del sur del mismo patio a una barra al pie de El
  Calvario, de otra barra al sur del cerro por Luzón y Pueblo Nuevo hasta el patio de Palo Grande (entre las barras,
  277 m en línea recta en el calce, no se dibuja nada), y de Palo Grande al suroeste junto al Matadero; y la del
  Central, al este de su estación. Método, guías, bocas del túnel y largos en
  [`ferrocarriles-georreferencia.json`](ferrocarriles-georreferencia.json), «lineas1911». Pisan 1.439 m² de manzanas
  de 1911 (1.378 la del Gran Ferrocarril, casi todo entre La Cruz y Palo Grande, donde el modelo de 1911 conserva
  manzanas de 1843, «expansión de la época 2; conserva el tejido anterior»): la losa queda debajo de ellas, como en 1936.
- Las cuatro instalaciones de Palo Grande del informe de 1891, comparadas con los edificios de los planos de 1911, 1936 y 1946 (hallazgo 10), sin volumen.
- Dos hitos de estación: el edificio de pasajeros de Caño Amarillo (`estacion-la-guaira`, #563) y el de Santa Rosa
  (`estacion-central-1889` y `estacion-central`, #564), con su dossier en
  [`estaciones-integracion.md`](estaciones-integracion.md). En [Palo Grande](palo-grande-273.md) se dibujan tres contornos en 1911 y el círculo de la placa desde 1936. Faltan los andenes y la identificación de los talleres. `src/manejar.js` excluye el tranvía a propósito.

## Correcciones listas para código

1. `tools/geo/estilos.py`: el rótulo «Gran Ferrocarril de Venezuela, 1894» pasa a 1890 (primer tramo) y se agrega la
   zona de patio del Ferrocarril Central, que el plano de 1936 dibuja entre (13150, 7580) y (13900, 7800). Cambia
   datos generados: pide regenerar y publicar.
2. Marcas: la de Caño Amarillo puede llevar por época el rótulo del plano («Estación Caracas» en 1911), y las tres,
   un campo `dudas` con lo que este documento deja abierto.
3. ~~Rieles de tranvía de 1936 desde las líneas de puntos del plano base~~: no son tranvías (hallazgo 5). Los
   tranvías de 1911 y los de 1889 (la línea negra de trazo y punto de Mestre) ya están (#274).
4. Vías de 1889, 1911 y 1936: digitalizar los trazos ajedrezados y de trazos de cada plano como una capa propia.
   **Hecho para los patios** (T82.FC) **y, en 1936, fuera de ellos**: Catia hasta las curvas de Blandín, El Calvario
   (sin el túnel) hasta Palo Grande y Sabana Grande; **y en 1889, fuera de ellos**: las cuatro líneas de Mestre,
   con el túnel de El Calvario sin losa; **y en 1911, fuera de ellos**: La Guaira hasta Agua Salud, el Gran
   Ferrocarril a los dos lados del túnel y al suroeste de Palo Grande, y el Central al este de su estación. La prolongación occidental y la subida de Catia se detallan en [Palo Grande](palo-grande-273.md). Sigue pendiente el haz del Central de 1911.

De las correcciones 1, 2 y 4 queda lo que cada una dice como pendiente.

## Lo que no se modela

El edificio de pasajeros de Caño Amarillo se levanta desde #563 con la planta del plano de 1936 (en 1889 y 1911, 4 m más corta por el oeste, con el largo de la barra roja de Razetti) y alturas estimadas
sobre una foto de hacia 1890–1896, y el de Santa Rosa desde #564 con la planta de cada plano y alturas estimadas sobre
una postal de 1915 ([`estaciones-integracion.md`](estaciones-integracion.md)). La de Palo Grande queda sin modelo: **no hay estudio en Miraflores** ni fuente para sus volúmenes (los planos dan galpones en planta, sin
alturas ni fachadas). Los postes y la catenaria se dibujan en los
cuatro lugares donde una postal de Morrison los muestra ([lectura](tranvias-dcn.md#postes-y-catenaria)) y, de forma
esquemática, en el acceso al Hospital Vargas (`src/hitos/datos/corredores.js`).

## Estado de los criterios

| Criterio | #273 | #274 |
|---|---|---|
| Ficha de evidencias por etapa | Hecha para las tres líneas en 1889, 1911, 1936 y 1946; El Valle, en 1889 (su plano) y por fuentes escritas | Hecha: animal en 1889, eléctrico en 1911, 1936 y 1946 |
| Huella georreferenciada | Las vías de los tres patios, por plano, y las de fuera de los patios en 1889, 1911 y 1936, con las bocas del túnel de 1889 y de 1911; las estaciones, no | Las líneas de 1911 y las de 1889, leídas de su plano. Las de 1936, por las calles que nombra Cilento o dibuja Sosa, puestas en el DCN. En 1946 siguen las que no consta que cerraran |
| Variantes por época | Presencia y nombre por plano, en el catálogo; el visor dibuja las vías de cada plano y las fichas las cuentan por época | Animal y eléctrico separados, en el catálogo; el visor dibuja la red de 1889, la de 1911, la de 1936 y la de 1946 sin Catia, San José ni El Paraíso |
| Referencias visuales | Ninguna imagen con licencia: las de Morrison son «all rights reserved» | Igual; la de `fuentes/imagenes` sigue «a verificar» |
| Pruebas y capturas | Tests del catálogo y de los patios (`tests/unit/ferrocarriles.test.js`); capturas en `capturas/ferrocarriles-273` | Tests del catálogo y de las líneas (`tests/unit/tranvias.test.js`, `tests/unit/tranvias-1889.test.js`, `tools/geo/tests/test_tranvias_1889.py`); capturas en `capturas/tranvias-274` |
| Reglas de construcción y rendimiento | Suelo sin planta: no retira manzanas; lo que pisa de cada época, medido. 5.944 triángulos los patios, 6.300 las líneas de 1936, 1.424 las de 1889 y 3.123 las de 1911 | Suelo sin planta: no retira manzanas; lo que pisa de las de 1911 y de las de 1889, medido. 10.648 triángulos la red de 1911 y 1.648 la de 1889 |
| Dudas abiertas | Escritas por línea, abajo | Escritas por sistema, abajo |

## Referencias visuales

No se incorpora ninguna imagen. Las páginas de Allen Morrison dicen «Copyright © 2007-2107 Allen Morrison ALL RIGHTS
RESERVED» y anotan la procedencia de cada foto (su colección, postales, Revista Técnica del MOP de 1911, folletos
del ferrocarril de 1932 y 1933); las de FAC dan la colección y no la licencia. Quedan como enlaces de consulta.

### Trocha de la red de tracción animal

La reseña de [Hechos Criollos](https://hechoscriollos.com/tranvias-en-venezuela/) atribuye 750 mm a las dos empresas, Tranvía Caracas y Tranvía Bolívar. Coincide con la medida que recoge este documento de [Morrison](https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html). No se obtiene esa medida del grosor del signo de Mestre.

Sobre los ejes interpretados del plano de 1889, el visor representa la separación libre de 0,75 m. Conserva la cabeza gráfica estimada de 7 cm de la red posterior. Solo se unen los extremos de grado dos. Faltan los cambios de aguja y la posición de los apartaderos. La línea de vapor a El Valle queda fuera de esta regla. El servicio eléctrico mantiene los 1,067 m y sus fechas propias.

<!-- catálogo: lo que sigue se genera con `node tools/catalogo-evidencias.mjs`; no editar a mano -->

## Lo que deja leer el plano de cada corte

«Sin lectura» es que nadie leyó ese plano para ese elemento: no es una ausencia. La certeza va entre paréntesis.

| Elemento | 1772 | 1843 | 1889 | 1911 | 1936 | 1946 |
|---|---|---|---|---|---|---|
| Ferrocarril La Guaira–Caracas y su estación (Caño Amarillo) | Sin lectura | Sin lectura | **Existe** (documentada). «Ferrocarril La Guaira a Caracas». Rótulo de la línea y «Estación». Vía en trazo ajedrezado que sube desde el sur por (6800, 6900) y entra entre dos galpones largos (6880–7000, 6200–6540), con edificio de cabecera hacia la plaza de «Santa Inez». Fuera del patio, la vía sigue al noroeste junto al río Caroata hasta donde el plano la termina con la flecha «La Guayra», en (6478, 5767): digitalizada en src/hitos/datos/ferrocarriles-vias-1889.js. | **Existe** (documentada). «Estación Caracas». Dos galpones largos en rojo (7000–7150, 6150–6600) con la vía entre ellos; «Sta. Inés» al sur. Una línea roja de tranvía llega a la estación desde el este. Fuera del patio, el signo «Ferrocarriles» de la leyenda (línea negra gruesa con trazos blancos por dentro) sale al norte, dobla al oeste por debajo de Porvenir y Agua Salud y termina en (4785, 5330), al lado del rótulo «F. L. G. C.», al sureste del rótulo «CATIA», donde el plano deja de dibujar: no sube hacia La Guaira. Digitalizada en src/hitos/datos/ferrocarriles-vias-1911.js. | **Existe** (documentada). «Estación del F.C. de La Guaira». Haz de vías entre galpones (6900–7100, 6000–6550), «Plaza Sta. Inez» al sur y un segundo haz de vías al este (7180, 6000–6500). En Catia la vía baja junto al rótulo «Carretera Caracas–La Guaira», por (2450, 4000), (3000, 5100) y (4000, 5580). | **Existe** (dudosa). «Estaciones». El rótulo parece decir «ESTACIONES», en plural, sobre el mismo patio; las vías siguen dibujadas ahí y en Catia. Leído sobre el plano reducido a 2 m por píxel. La lectura del rótulo es dudosa. |
| Ferrocarril Central y su estación (Santa Rosa) | Sin lectura | Sin lectura | **Existe** (documentada). «Estación». Rótulo «Estación» en (13450, 7630), un edificio en rosa (13500–13650, 7700–7820) y la vía en trazo ajedrezado que sale hacia el este desde (13660, 7760). Alrededor, calles en línea de puntos, sin abrir. Fuera del patio, el trazo sigue al este hasta (14317, 7742), junto al rótulo «Ferrocarril Central» y la flecha «Petare →»: digitalizada en src/hitos/datos/ferrocarriles-vias-1889.js. | **Existe** (documentada). «Estación del F.C.». Dos edificios en rojo (13380–13480, 7700–7740 y 13530–13680, 7750–7800) sobre la calle que el plano llama «Santa Rosa». Una línea roja de tranvía llega desde el oeste hasta la estación. Junto a los dos edificios corre una línea negra gruesa; desde el este de la estación, en (13690, 7766), el signo «Ferrocarriles» de la leyenda sigue al este por la calle hasta donde termina, en (14290, 7892). Esa vía fuera de la estación está digitalizada en src/hitos/datos/ferrocarriles-vias-1911.js; el haz del patio no se leyó. | **Existe** (documentada). «Estación del F.C. Central». Abanico de vías entre (13150, 7580) y (13900, 7800), que sale hacia el este; esquina «Sta. Rosa» en (13720, 7880). En Sabana Grande la vía cruza la hoja como línea de trazos, de (16400, 8560) al borde del dibujo en (18280, 9080). | **Existe** (inferida). «Est. F.C. Central». Leído sobre el original calzado a 0,5 m por píxel (el plano reducido a 2 m por píxel no lo dejaba leer). Rótulo «Est. F.C. Central» sobre el haz de vías de la estación, que se junta en una hacia el este como en 1936; la vía sigue en trazos negros por Los Caobos, La Florida y Sabana Grande, donde el plano rotula «Calle La Línea», hasta el borde de la hoja. Va sobre la traza de 1936: el centro del trazo queda a 1,75 m de ella en la mediana, dentro del error del calce. Que hubiera servicio no lo dice el plano: es reconstrucción probable, por las fuentes escritas (la FAC y Cilento lo hacen circular hasta 1953, la otra entrada de la FAC hasta 1947 y Stiles todavía cuenta la línea en enero de 1949). |
| Gran Ferrocarril de Venezuela y la estación Palo Grande | Sin lectura | Sin lectura | **En obra** (inferida). Palo Grande queda fuera de la hoja de Mestre, pero la vía no: del sur del patio de la «Estación» de Caño Amarillo sale el mismo trazo ajedrezado de «Ferrocarril La Guaira a Caracas», hasta una barra en (6890, 6975); de ahí, dos líneas finas de trazos cruzan bajo el Paseo El Calvario hasta otra barra en (7135, 7276) —un túnel de 194 m en el calce—, y el trazo sigue por la Pedrera de San Felipe y El Guarataro hasta el borde del calce, en (5855, 8075). El plano no la rotula; su texto dice «De la ciudad parten cuatro líneas férreas que van à la Guayra, Petare (Ferrocarril central), Antímano (Gran Ferrocarril de Venezuela), y El Valle». Que sea la del Gran Ferrocarril es una inferencia: es la única de las cuatro que puede ir hacia Antímano, y su recorrido es el que Cilento da a la línea (de la estación de Caño Amarillo por el túnel de El Calvario hacia Antímano). Si corría en 1889 o estaba en obra (el primer tramo abre en 1890), no se sabe. Digitalizada en src/hitos/datos/ferrocarriles-vias-1889.js. | **Existe** (documentada). «Estación Palo Grande». Rótulos «G.F.V.» y «ESTACION PALO GRANDE»; edificios en rojo entre (4500, 8480) y (4800, 8700) y la vía en trazo ajedrezado de oeste a este por (5200, 8540). El tranvía llega en rojo hasta «Est. Palo Gr.» en (5450, 8540). Fuera de los patios, con el signo «Ferrocarriles» de la leyenda: del sur del patio de la Estación Caracas hasta una barra en (6880, 6850); de otra barra en (7045, 7378), al sur de El Calvario, por Luzón, Brisas, La Cruz y Pueblo Nuevo hasta el este del patio de Palo Grande, en (5300, 8530); y del oeste de ese patio, junto al Matadero y con un segundo rótulo «G. F. V.», al suroeste hasta donde termina, en (2955, 9722). Entre las dos barras el plano no dibuja nada: es el túnel, a 277 m en línea recta en el calce. Digitalizadas en src/hitos/datos/ferrocarriles-vias-1911.js. | **Existe** (documentada). «Estación Palo Grande». Patio con haz de vías entre (4400, 8550) y (5000, 8800). La vía sigue al este y dobla al norte por la calle que el plano rotula «Calle Sucre» (6100–6500, 8200–8650), junto a la esquina «Paradero». | **Existe** (documentada). «Est. Palo Grande». El mismo patio, con el rótulo abreviado y el «Deportivo Loyola» al sur. Leído sobre el plano reducido a 2 m por píxel. |
| Ferrocarril del Sur o de El Valle | Sin lectura | Sin lectura | **Existe** (documentada). «Estación del Ferrocarril del Valle». Rótulo «Estación del FERROCARRIL DEL VALLE» al sur del Puente de Hierro, con un edificio en rosa y galpones; la vía en trazo ajedrezado sale de (9295, 9662) al sur y dobla al oeste, junto a «Mi Rancho», hasta el marco de la hoja en (8778, 10042). El texto del plano la cuenta entre las cuatro líneas férreas que parten de la ciudad. Digitalizada en src/hitos/datos/ferrocarriles-vias-1889.js. | Sin lectura | Sin lectura | Sin lectura |
| Tranvías de caballos (Tranvía Caracas y Tranvía Bolívar) | Sin lectura | Sin lectura | **Existe** (documentada). Que la red existe lo dice el propio plano: su texto cuenta «cinco líneas de tranvías» y su lista de edificios numera «39 Tranvías de Caracas» y «40 Tranvías Bolívar» (el 40, al este, en (12073, 7269)). La leyenda no tiene signo de tranvía. La línea roja de trazo y punto que sale de la «Estación» por el «Viaducto Unión» no es el tranvía: el texto del plano dice que así señala los «términos jurisdiccionales de las parroquias urbanas». Debajo de ella, y por otras calles, corre una línea negra de trazo y punto, en el medio de la calzada, que se recorrió entera y se digitalizó (tools/geo/tranvias_1889.py, src/hitos/datos/tranvias-vias-1889.js): une la «Estación» de La Guaira con la del Central pasando frente al 40, sale al oeste por Guarataro hasta el borde de la hoja (hacia Palo Grande), baja al sur hasta Regeneración, junto al Puente de Hierro, y sube a La Pastora por Jesuitas, Altagracia, Caja de Agua, El Guanábano y Amadores. Que esa línea sea la red es una inferencia: coincide con los extremos que Morrison da a las dos empresas y con el recorrido de La Pastora que describe Cilento, pero el plano no la nombra. | Sin lectura | Sin lectura | Sin lectura |
| Tranvías eléctricos | Sin lectura | Sin lectura | **No está** (inferida). El plano no puede dibujar tranvías eléctricos: el primer servicio es de 1907. La línea que dibuja junto a la estación es de caballos. | **Existe** (documentada). Líneas rojas continuas sobre las calles; la leyenda dice «Tranvías Eléctricos» junto a una línea roja. Leídas por color en todo el plano y adelgazadas a su eje (tools/geo/tranvias_1911.py, src/hitos/datos/tranvias-vias.js): unos 17 km, con extremos en la «Estación Caracas», la «Est. Palo Gr.», el «Matadero», La Pastora, S. Simón (Hospital Vargas), S. Luis (San José), la «Estación del F.C.» (Central), El Paraíso y El Portachuelo, y el eje «Avenida Oeste»–«Avenida Este» en el centro. El sitio las dibuja en 1911. El plano no dice qué línea es cuál. | **Existe** (inferida). El plano no dibuja tranvías. Las líneas de puntos rojos que se habían tomado por tranvías (en Pagüita y junto al Museo de Bellas Artes) son linderos de parroquia: extraídas por color en todo el plano, cierran sectores, siguen derechas por los cerros y cruzan el Guaire donde no hay calle, y en su mayor parte coinciden con los «Linderos de las Parroquias» del plano de 1911. La hoja no tiene leyenda que las nombre. Que la red seguía en servicio sale de Morrison (cierre en 1947; Catia pasa a trolebús en 1938), no de este plano. | **Existe** (inferida). En el plano reducido a 2 m por píxel no se distingue la red. Que seguía en servicio sale de la fecha del cierre, el 13 de agosto de 1947; para entonces ya no corrían las líneas de Catia (1938) ni de El Paraíso (1941). |

## Ferrocarriles

### Ferrocarril La Guaira–Caracas y su estación (Caño Amarillo)

`riel:fc-la-guaira` · ferrocarril · ausente en los cortes anteriores a **1883**.

**Nombres:** «Estación Caracas» (¿?–¿?) [6] [3]; «Estación del F.C. de La Guaira» (¿?–¿?) [7] [5].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1883 | Apertura | Abre en 1883, con vía de 914 mm: en el año coinciden las cuatro fuentes | «que usaba una trocha de 914 mm (36”) y que llegó a la capital en junio de 1883» | documentada | [1] [2] [3] |
| 1883 | Apertura | Llega a la capital en junio de 1883 | «llegó a la capital en junio de 1883» | dudosa | [1] |
| 1883 | Apertura | Inaugurado el 25 de julio de 1883 | «inaugurada por el presidente Guzmán Blanco el 25 de julio de 1883» | dudosa | [2] |
| 1883 | Apertura | Entra en servicio de carga y pasajeros el 27 de septiembre de 1883 | «entró finalmente en servicio de carga y pasajeros, el 27 de septiembre de 1883» | dudosa | [3] |
| 1883 | Levantamiento | La estación de Caracas estaba en Santa Inés (Caño Amarillo); 36 km de recorrido | «con un recorrido de 36 Km. desde la estación Caracas en Santa Inés (Caño Amarillo)» (p. 12) | documentada | [3] |
| 1909 | Levantamiento | En 1909 la estación de Caracas es de madera; se proyecta ampliarla o rehacerla en concreto armado, y The Engineer publica el proyecto (fig. 3) | «The La Guaira and Carácas termini are, however, substantial and commodious buildings; but in regard to the latter, which is a wooden construction, it is proposed to make considerable additions, or, if possible, to reconstruct of reinforced concrete.» (p. 545) | documentada | [4] |
| 1928 | Reforma | Electrificado en 1928 | «El servicio eléctrico en la línea comenzó a operar el 9 abril 1928 y fue oficialmente inaugurado el 1 de mayo.» | documentada | [5] |
| 1951 | Demolición | El gobierno lo compra en 1950; tras las tormentas de 1951 no vuelve a operar | «finalmente comprado por el gobierno de Venezuela en 1950. Varias tormentas causaron daños a la línea en 1951 y el gobierno [...] no reparó la línea. El ferrocarril nunca volvió a operar.» | dudosa | [5] |

**Contradicción pendiente — Fecha de la apertura de 1883:**

- Llega a la capital en junio de 1883 [1]
- Lleva pasajeros desde julio de 1883 [5]
- Guzmán Blanco lo inaugura el 25 de julio de 1883 [2]
- Entra en servicio de carga y pasajeros el 27 de septiembre de 1883 [3]

**Contradicción pendiente — Cuándo deja de funcionar:**

- Tormentas de 1951 dañan la línea y no vuelve a operar [5]
- «La misma suerte correría el Ferrocarril Caracas-La Guaira en 1952» [8]

**No se pudo documentar:**

- Planta de la estación, andenes y talleres: los planos dibujan galpones, no su distribución.
- Cuándo se levantan los rieles.
- El nombre «Caño Amarillo» para la estación: Morrison no lo usa; Cilento dice «estación Caracas en Santa Inés (Caño Amarillo)».
- Cruces a nivel en Catia.
- Una estación o parada en Catia en 1936: el plano dibuja la vía doble entre (2850, 4750) y (3050, 5050), junto a la avenida y la «Capilla de Catia», y un edificio al lado de la vía en (3150–3300, 5100–5200), pero no rotula ninguna estación. No se halló otra fuente que la ubique.

### Ferrocarril Central y su estación (Santa Rosa)

`riel:fc-central` · ferrocarril · ausente en los cortes anteriores a **1886**.

**Nombres:** «Estación del F.C. Central» (¿?–¿?) [7].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1886 | Apertura | Abre en septiembre de 1886 de la estación Santa Rosa a Petare: 10 km, a vapor | «El Ferrocarril Central inauguró una línea a vapor de 10 km de longitud entre la estación Santa Rosa y Petare en septiembre de 1886» | documentada | [1] |
| 1886 | Apertura | El primer tramo se inaugura el 4 de septiembre de 1886 | «El primer tramo, de Caracas a Petare, fue inaugurado… el 4 de septiembre de 1886» (p. 14) | documentada | [3] |
| 1907 | Reforma | Servicio de tranvías eléctricos entre Santa Rosa y Petare desde el 16 de enero de 1907 | «El Ferrocarril Central inauguró el servicio de tranvías eléctricos entre Santa Rosa y Petare el día siguiente, el 16 de enero de 1907» | documentada | [1] |
| 1933 | Reforma | En 1933 se quita la electrificación más allá de Sabana Grande y se abandona el ramal a Los Chorros | «la línea fue des-electrificada más allá de Sabana Grande en 1933. El ramal a Los Chorros fue abandonado completamente» | documentada | [1] |
| 1937 | Reforma | El gobierno lo expropia en 1937 | «en 1937, el Gobierno nacional procedió a la expropiación del Ferrocarril Central de Venezuela (Caracas-Santa Lucía)» | documentada | [2] |
| 1946 | Reforma | En 1946 pasa, con las otras líneas, al Instituto Autónomo de Administración de Ferrocarriles del Estado | «continuó operando con dificultades. En 1946 cuando se creó el Instituto Autónomo de Administración de Ferrocarriles del Estado (IAAFE) le fue transferido, junto a las otras líneas ferroviarias» (p. 50 de la revista, p. 8 del PDF) | documentada | [9] |
| 1949 | Levantamiento | En enero de 1949, Stiles cuenta la línea estatal Caracas–Ocumare del Tuy, con vía de 1,067 m (3 pies 6 pulgadas) | «This road has a gauge of 1·067 metres (3 feet 6 inches)», del Gran Ferrocarril, y «Also of the same gauge are the government-owned lines Caracas to Ocumare del Tuy and El Palito to Palma Sola» (Caracas, 26 de enero de 1949; p. 780) | documentada | [10] |
| 1953 | Demolición | Circuló hasta 1953 entre Santa Rosa y Ocumare del Tuy | FAC: «del Ferrocarril Central de Venezuela que había circulado hasta 1953 entre esta estación y Ocumare del Tuy»; Cilento: «dejando de operar en 1953, cuando ya la carretera de Caracas a los Valles del Tuy estaba pavimentada» (p. 50 de la revista, p. 8 del PDF) | inferida | [11] [9] |
| 1953 | Demolición | Levanta sus rieles en 1953 | «El Ferrocarril Central levantó sus rieles en 1953» | dudosa | [1] |

**Contradicción pendiente — Cuándo deja de funcionar:**

- Levanta sus rieles en 1953 [1]
- Dejó de funcionar en 1947, con los tranvías [8]
- Circuló hasta 1953 entre Santa Rosa y Ocumare del Tuy [11]
- Dejó de operar en 1953 [9]

**No se pudo documentar:**

- Fechas de los tramos más allá de Petare.
- Planta de la estación y de su patio.
- Si la estación se llamó alguna vez «Quebrada Honda»: solo lo dice una fuente divulgativa que no se usa acá.
- Horario, frecuencia o velocidad de los trenes en 1946: no se localizó ninguna fuente; cuando la capa de trenes (paso 4 de #554) lo muestre, su movimiento será ilustrativo.

### Gran Ferrocarril de Venezuela y la estación Palo Grande

`riel:gran-ferrocarril` · ferrocarril · ausente en los cortes anteriores a **1890**.

Su primer tramo abre en 1890. El plano de 1889 no llega a Palo Grande, pero dibuja la vía que sale al sur del patio de Caño Amarillo, cruza bajo el Paseo El Calvario por un túnel y sigue por El Guarataro hacia el oeste, y su texto cuenta la línea a «Antímano (Gran Ferrocarril de Venezuela)» entre las cuatro que parten de la ciudad: en 1889 va «en obra», inferida, porque el plano no dice si ya corría. `tools/geo/estilos.py` lo fecha en 1894, que es la línea completa a Valencia.

**Nombres:** «Estación Palo Grande» (¿?–¿?) [6] [7].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1889 | Obra | El plano de 1889 dibuja la vía del sur del patio de Caño Amarillo, con un túnel bajo el Paseo El Calvario, hacia El Guarataro, y su texto cuenta la línea a Antímano. Que esa vía sea la del Gran Ferrocarril es una inferencia: el plano no la rotula | «De la ciudad parten cuatro líneas férreas que van à la Guayra, Petare (Ferrocarril central), Antímano (Gran Ferrocarril de Venezuela), y El Valle» (texto «Datos generales» del plano) | inferida | [12] |
| 1890 | Apertura | El primer tramo abre en 1890 | «el Gran Ferrocarril de Venezuela abrió el primer segmento de su ferrocarril a Valencia en 1890» | documentada | [1] |
| 1890 | Apertura | Llega a Las Adjuntas en febrero de 1890 | «a la estación de Las Adjuntas en febrero de 1890» (p. 15) | documentada | [3] |
| 1891 | Levantamiento | En mayo de 1891 Palo Grande tiene en condiciones de funcionar un taller, un almacén de materiales, un cobertizo de locomotoras y un gran almacén de mercancías: el informe da su largo y su ancho, no su posición ni su altura | taller de reparaciones, equipado para 14 locomotoras, 34 × 20 m; almacén principal de materiales, 30 × 10 m; cobertizo de locomotoras, 30 × 16 m; gran almacén de mercancías, 100 × 18 m (p. 269, apartado Gran estación de Palo Grande) | documentada | [13] |
| 1891 | Levantamiento | La terminal del Gran Ferrocarril en Caracas está contigua a la del ferrocarril de La Guaira, conectada con ella y con la misma taquilla; Palo Grande es el primer paradero | (pp. 268–269, apartado Material fijo) | documentada | [13] |
| 1891 | Levantamiento | El túnel de El Calvario mide 240 m y es el enlace con la terminal de Caracas, junto al ferrocarril de La Guaira | «240 metros de largo» (pp. 267–268, apartado de túneles) | dudosa | [13] |
| 1893 | Apertura | Llega a Valencia el 30 de diciembre de 1893 | «y el 30 de diciembre del mismo año [1893] a la estación de San Blas en Valencia» (p. 15) | dudosa | [3] |
| Sin fecha | Levantamiento | Salía de la estación Caracas en Caño Amarillo, pasaba el túnel de El Calvario y seguía a Palo Grande y Antímano | «partía de la estación Caracas en Caño Amarillo, pasaba por el túnel de El Calvario… hasta la estación Palo Grande y de allí hacia Antímano» (p. 15) | documentada | [3] |
| 1894 | Apertura | Línea completa en febrero de 1894 | «The railway was completed in February 1894.» | dudosa | [14] |
| 1909 | Levantamiento | El túnel de El Calvario está en el kilómetro 1 y mide 285 m | «the most important being those of Calvario at kilometre 1, of Corozal at kilometre 30, and the Cuñaote at kilometre 65. These three tunnels have respective lengths of 285 m., 267 m., and 263 m.» (p. 546) | dudosa | [4] |
| 1913 | Levantamiento | El túnel de El Calvario, el primero que pasa el tren al salir de Caracas, mide 285 m | «one is whisked through tunnel No. 1»; «The longest and most important of these tunnels are those of Calvario, Corozal, and Canote, which have a length of 285, 267, and 263 meters, respectively.» (pp. 391–392) | dudosa | [15] |
| 1943 | Reforma | El gobierno lo expropia en 1943 | «en 1943, a la del Gran Ferrocarril de Venezuela (Caracas-Valencia)» | documentada | [2] |
| 1966 | Demolición | Deja de correr trenes a Valencia en 1966 | «el Gran Ferrocarril de Venezuela dejó de correr trenes a Valencia en 1966» | documentada | [1] |
| Sin fecha | Obra | Perri (2004): el túnel de El Calvario, de unos 100 m, se hizo antes de 1896 para comunicar el Ferrocarril Central con la estación Caño Amarillo | «fue construido antes de 1896 para comunicar el Ferrocarril Central con la Estación Caño Amarillo del Ferrocarril Caracas-La Guaira, pasando debajo del cerro El Calvario. El túnel tiene una longitud de 100 metros aproximadamente» (p. 3) | dudosa | [16] |
| Sin fecha | Proyecto | Perri (2004): un túnel de 250 m bajo El Calvario para unir el Gran Ferrocarril con Caño Amarillo se planificó y nunca se construyó | «Otro y más largo túnel de 250 metros debajo de El Calvario, para conectar el Gran Ferrocarril de Venezuela con la misma Estación Caño Amarillo del Ferrocarril Caracas-La Guaira, fue planificado pero nunca construido.» (p. 3) | dudosa | [16] |

**Contradicción pendiente — Cuándo queda completa la línea a Valencia:**

- Llega a Valencia el 30 de diciembre de 1893 [3]
- Se completa en febrero de 1894 [14]
- Inauguración el 1 de febrero de 1894 [17]

**Contradicción pendiente — Si en 1889 la vía ya estaba en servicio:**

- El texto del plano de 1889 cuenta la línea a Antímano entre las cuatro que «parten» de la ciudad, y el plano dibuja su vía [12]
- El primer tramo abre en 1890 [1]
- Llega a Las Adjuntas en febrero de 1890 [3]

**Contradicción pendiente — Largo del túnel de El Calvario:**

- Mide 240 m y enlaza con la terminal de Caracas junto al ferrocarril de La Guaira (informe de 1891) [13]
- Mide 285 m y está en el kilómetro 1 (1909) [4]
- Mide 285 m; es el primero que pasa el tren al salir de Caracas (1913) [15]
- Mide unos 100 m y se hizo antes de 1896 para comunicar el Ferrocarril Central con Caño Amarillo (2004) [16]

**Contradicción pendiente — Si el túnel del Gran Ferrocarril se construyó:**

- Un túnel de 250 m bajo El Calvario para unir el Gran Ferrocarril con Caño Amarillo se planificó y nunca se construyó [16]
- En 1891 el túnel de El Calvario enlaza la línea con la terminal de Caracas [13]
- En 1909 el túnel de El Calvario está en el kilómetro 1 del Gran Ferrocarril [4]
- El plano de 1911 corta el signo de la vía del Gran Ferrocarril entre una barra al sur de la Estación Caracas y otra al sur de El Calvario [6]

**No se pudo documentar:**

- Desde cuándo Palo Grande hace de estación de Caracas del Gran Ferrocarril: el informe de 1891 la llama primer paradero y pone la terminal junto a la del ferrocarril de La Guaira, de la que salen los trenes del sitio en 1911, 1936 y 1946 (src/trenes/rutas.js).
- Planta de la estación, talleres y patio de maniobras: los planos dibujan galpones y el haz de vías, no su distribución. Las cuatro instalaciones con medidas del informe de 1891 se compararon con los edificios que dibuja cada plano (docs/ferrocarriles-georreferencia.json, «paloGrande1891», que escribe tools/geo/ferrocarriles_palo_grande.py): en 1911, un edificio de 27,5 × 17,6 m es candidato al cobertizo de locomotoras (30 × 16 m) y uno de 84 × 20 m se parece al gran almacén de mercancías (100 × 18 m), un 16 % más corto; en 1936 y 1946 ningún edificio tiene las medidas de ninguno de los cuatro. El informe no da posiciones ni alturas: ninguno se levanta como volumen.
- El túnel de El Calvario: el plano de 1889 lo dibuja bajo el Paseo El Calvario, con sus bocas a 194 m en su calce (docs/ferrocarriles-georreferencia.json, «lineas1889»); el de 1911 corta el signo entre dos barras a 277 m en línea recta en el suyo («lineas1911»), con la boca sur a 16 m de donde el de 1936 empieza a dibujar la vía, unos 82 m al suroeste de la boca sur de 1889. Las bocas no se documentaron en una fuente de ingeniería ni en una foto fechada. La vía entre el túnel y Palo Grande se leyó en los planos de 1911 y 1936; en el de 1889, hasta el borde del calce, en El Guarataro. Su largo no cierra entre las fuentes (contradicción «Largo del túnel de El Calvario»), y la recta de 277 m entre las barras del plano de 1911 no es una medida del túnel. The Engineer (1909) y el Bulletin of the Pan American Union (1913) dan las mismas tres cifras para los túneles más largos (285, 267 y 263 m) y el mismo total de 86 túneles: no son dos mediciones independientes.
- Estado en 1946 más allá del rótulo: el servicio a Valencia sigue hasta 1966.
- Estaciones al oeste de Palo Grande en 1936: el plano dibuja la vía, sin rótulo de estación, del patio por el Antiguo Matadero, en (3700, 9150), y al suroeste por (3250, 9300) y (2950, 9700) hasta el borde de este recorte; Antímano queda fuera de la hoja. La vía se digitalizó hasta el marco occidental, por La Quebradita y Bella Vista (docs/palo-grande-273.md). El trazado no prueba la presencia de paradas adicionales.

### Ferrocarril del Sur o de El Valle

`riel:fc-el-valle` · ferrocarril · ausente en los cortes anteriores a **1883**.

**Nombres:** «Estación del Ferrocarril del Valle» (¿?–¿?) [12].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1883 | Apertura | Abre en 1883 entre Las Flores y El Valle: 5 km a vapor, vía de 680 mm | «Tres meses después, el Ferrocarril del Sur (también conocido como Ferrocarril del Valle) abrió una línea a vapor de 5 km de longitud, de trocha 680 mm (26,8”), entre Las Flores y El Valle» | documentada | [1] |
| 1883 | Levantamiento | Las Flores es la de Puente Hierro | «El Ferrocarril del Sur… abrió, en 1883 una línea a vapor de 5 km… entre Los Flores de Puente Hierro y El Valle» (p. 62) | documentada | [3] |
| 1907 | Reforma | En 1907 pasa a ser la primera línea de tranvía eléctrico; un tercer riel deja seguir el vapor durante la obra | «agregó un tercer riel a la línea de El Valle, de modo que la operación a vapor pudiera continuar durante la reconstrucción» | documentada | [1] |

**No se pudo documentar:**

- Su traza más allá del marco del plano de 1889, que la corta al suroeste del Puente de Hierro, y en los planos de 1911, 1936 y 1946, que no se leyeron para esta línea.
- Cuándo deja de correr a vapor.

## Tranvías

### Tranvías de caballos (Tranvía Caracas y Tranvía Bolívar)

`riel:tranvia-animal` · tranvía de tracción animal · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

Sin catenaria ni postes: en 1889 no hay electricidad en la red. Las fechas de 1881 y 1882 son las que Morrison da por más aceptadas, y él mismo dice que la inauguración es incierta: van como inferidas y el elemento no lleva una apertura firme.

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1881 | Proyecto | La compañía Tranvía Caracas se forma en 1881 | «La fecha de su inauguración es incierta, pero la mayoría de los historiadores concuerdan en que el Tranvía Caracas fue formado como una compañía en 1881 y que comenzó a transportar pasajeros entre la Plaza Bolívar y Palo Grande en 1882» | inferida | [1] |
| 1882 | Apertura | El servicio empieza en 1882, de la Plaza Bolívar a Palo Grande; después llega al Puente de Hierro | «La fecha de su inauguración es incierta, pero la mayoría de los historiadores concuerdan en que […] comenzó a transportar pasajeros entre la Plaza Bolívar y Palo Grande en 1882» y «El TC extendió su línea hasta el Puente de Hierro un poco después.» | inferida | [1] |
| 1885 | Apertura | El Tranvía Bolívar une en 1885 la Plaza Bolívar con la estación del ferrocarril de La Guaira, y en 1886 llega a la del Ferrocarril Central | «comenzó a operar entre la Plaza Bolívar y la estación del Ferrocarril La Guaira y Caracas en 1885. El TB extendió sus vías hacia el oriente, hasta la estación del Ferrocarril Central, en 1886.» | documentada | [1] |
| 1891 | Levantamiento | Vía de 750 mm; 31 tranvías en 1891 | «Treinta y un tranvías corrían sobre las calles de Caracas en 1891.» | documentada | [1] |
| 1889 | Levantamiento | En 1889 hay cinco líneas de tranvías, que llegan a los extremos de la ciudad | «La locomoción urbana de las personas se hace por medio de un buen servicio de coches y de cinco líneas de tranvías que van á los extremos de la ciudad.» (texto «Datos generales» del plano) | documentada | [12] |
| 1889 | Levantamiento | Las dos empresas tienen edificio propio: la lista de edificios del plano numera «39 Tranvías de Caracas» y «40 Tranvías Bolívar»; el 40 está en la calle que sale al este hacia San Bernardino y la estación del Ferrocarril Central, en (12073, 7269), donde lo pone el calce del plano | «39 Tranvías de Caracas» y «40 Tranvías Bolívar» (lista de edificios del plano) | documentada | [12] |
| Sin fecha | Levantamiento | El tranvía de La Pastora salía de Gradillas a Veroes y Jesuitas y subía en zigzag: dos cuadras al oeste hasta Altagracia, dos al norte hasta Caja de Agua, y por Truco y El Guanábano hasta Los Amadores. Cilento no lo fecha ni dice su tracción; verificó las rutas en el mapa de Morrison | «El tranvía de La Pastora hacía su recorrido desde la esquina de Las Gradillas hasta la de Veroes y Jesuitas», «cruzar por dos cuadras al oeste, hasta Altagracia», «luego, otras dos cuadras hacia el norte, hasta Caja de Agua», «llegando a la esquina de El Guanábano», «para volver al oeste a Los Amadores» | documentada | [9] |

**No se pudo documentar:**

- La fecha cierta de la inauguración: Morrison la declara incierta.
- Qué línea es de qué empresa y cuáles son las «cinco líneas» del texto del plano de 1889: la línea negra de trazo y punto se digitalizó entera (src/hitos/datos/tranvias-vias-1889.js), pero el plano no la nombra ni la parte por empresa.
- La cochera del Tranvía Caracas: la lista de edificios del plano de 1889 la numera 39, y el número no se encontró en el plano en una búsqueda por recortes.
- Establos y la planta de las cocheras.

### Tranvías eléctricos

`riel:tranvia-electrico` · tranvía eléctrico · ausente en los cortes anteriores a **1907**.

No existe en 1889. En 1911 la red eléctrica ya llega a las tres estaciones, y es la única época cuyo plano la dibuja con un signo de su leyenda: el sitio la levanta en 1911 (src/hitos/datos/tranvias.js). La red de 1936 y 1946 sigue en servicio, sin las líneas de Catia (1938) y El Paraíso (1941). El plano DCN de 1936 no la dibuja. El plano pictórico de Ramón Sosa, de entre julio de 1936 y octubre de 1937, sí la dibuja calle por calle, y de ahí sale lo que el sitio muestra en 1936 (docs/tranvias-dcn.md).

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1906 | Proyecto | Pruebas en octubre de 1906 | «comenzó a probar sus carros Stephenson en el mes de octubre de 1906 e inauguró el primer sistema de tranvías eléctricos de la ciudad, entre Las Flores y El Valle, el 15 de enero de 1907» | documentada | [1] |
| 1907 | Apertura | Primer servicio eléctrico el 15 de enero de 1907, de Las Flores a El Valle | «inauguró el primer sistema de tranvías eléctricos de la ciudad, entre Las Flores y El Valle, el 15 de enero de 1907» | dudosa | [1] |
| 1908 | Reforma | En febrero de 1908 la línea de El Valle llega a la Plaza Bolívar por el Puente de Hierro y están electrificadas las líneas a las estaciones (lo dice Morrison; la cronología de FAC, sin fuentes citadas, lo repite y queda como apoyo) | «Hacia febrero de 1908, TEC había extendido la línea El Valle a través del Puente de Hierro hasta la Plaza Bolívar y había electrificado todas las líneas hasta las estaciones ferroviarias» | documentada | [1] [18] |
| Sin fecha | Levantamiento | Oficinas y cobertizos en el costado norte de la avenida Este, esquina con la avenida Vollmer | «TEC construyó su edificio de oficinas y los cobertizos para los carros en el costado norte de la Av. Este esquina Av. Vollmer» | documentada | [1] |
| 1917 | Obra | Túnel de vía simple bajo la Roca Tarpeya en 1917, para El Valle y Cementerio | «También en 1917 [...] construyó un túnel de vía simple bajo el cerro llamado Roca Tarpeya para sus líneas El Valle y Cementerio» | documentada | [1] |
| 1923 | Apertura | Línea a Catia en 1923 | «En 1923, TEC construyó una nueva línea [...] llamado Catia» | documentada | [1] |
| 1938 | Reforma | En 1938 los trolebuses reemplazan a los tranvías de Catia; después hay trolebuses a San Juan y San Agustín | «TEC construyó un trolebús experimental en 1937 [...] diez más en 1938 [...] reemplazaron a los tranvías de la línea Catia, y TEC después construyó dos líneas de trolebuses más, a San Juan y a San Agustín.» | documentada | [1] |
| 1941 | Demolición | Último viaje a El Paraíso el 2 de septiembre de 1941 | «hizo su último viaje a El Paraíso el 2 de septiembre de 1941» | documentada | [1] |
| 1947 | Demolición | El sistema cierra el 13 de agosto de 1947 | «El sistema de tranvías cerró completamente el miércoles 13 de agosto de 1947.» | documentada | [1] |

**Contradicción pendiente — Desde cuándo hay tranvías:**

- Tracción animal desde 1882 y eléctrica desde el 15 de enero de 1907 [1]
- «los tranvías de la capital operativos desde 1908» [8]

**No se pudo documentar:**

- Qué línea, y de qué empresa, recorre cada calle: el plano de 1911 dibuja la red sin nombres; la fuente nombra destinos (El Valle, Cementerio, El Paraíso, Catia, Parque Carabobo, Sabana Grande, Petare, Los Chorros) y dice que la guía de 1933 muestra once líneas.
- Qué líneas quedaban en 1946 y en el cierre: el plano de 1946 no deja leerlas. Haría falta el Anuario Estadístico de 1937 a 1946 que cita Morrison.
- Dónde había catenaria y postes, calle por calle: las postales que reproduce Morrison los muestran en la Plaza Bolívar, la calle de la Estación Caracas, el Puente de Hierro y Las Flores, donde el sitio los dibuja; en las demás calles no consta si el hilo colgaba de postes o de las fachadas, y ninguna postal da la separación.
- La huella de la cochera de la avenida Este en 1936: el plano de 1919 y el de Sosa la nombran y la sitúan entre Puente Anauco y Paradero, sin un contorno medible.
- El plano de Razetti de 1929, que según Morrison dibuja las líneas y el túnel de Roca Tarpeya: no está en el catálogo. La única copia encontrada en línea mide 1600 × 1170 px (guiaccs.com) y no deja leer la leyenda.

## Fuentes

| N.º | Clase | Documento | Enlace |
|---:|---|---|---|
| 1 | secundaria con referencias | sin fecha; consultada el 2026-11-28 | <https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html> |
| 2 | secundaria con referencias | sin fecha; consultada el 2026-11-28 | <https://bibliofep.fundacionempresaspolar.org/dhv/entradas/f/ferrocarriles/> |
| 3 | secundaria con referencias | sin fecha; consultada el 2026-11-28 | <https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf> |
| 4 | informe de época | 1909 | <https://graces-guide-s3-live.s3.amazonaws.com/gracesguide/a/a1/Er19091126.pdf#page=2> |
| 5 | secundaria con referencias | sin fecha; consultada el 2026-11-28 | <https://web.archive.org/web/2025/http://www.tramz.com/ve/lc/lcs.html> |
| 6 | plano de época | 1911 | <https://maps.princeton.edu/catalog/princeton-05741v14j> |
| 7 | plano de época | 1936 | <https://archive.org/details/WCWdb_18053> |
| 8 | secundaria con referencias | 2020 | <https://fundaayc.com/2020/10/page/5/> |
| 9 | secundaria con referencias | 2021 | <https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5> |
| 10 | informe de época | 1949 | <https://publications.gc.ca/collections/collection_2026/isde-ised/c12-54/C12-54-5-119-eng.pdf#page=28> |
| 11 | secundaria sin referencias | 2018 | <https://fundaayc.com/2018/04/15/1959-se-demuele-la-estacion-santa-rosa/> |
| 12 | plano de época | 1889 | <https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg> |
| 13 | informe de época | 1891 | <https://es.scribd.com/document/844582373/Estadistica-del-estado-Miranda> |
| 14 | terciaria | sin fecha; consultada el 2026-11-28 | <https://en.wikipedia.org/wiki/Great_Venezuela_Railway> |
| 15 | informe de época | 1913 | <https://upload.wikimedia.org/wikipedia/commons/d/d2/Bulletin_of_the_Pan_American_Union_1913-09-_Vol_37_Iss_3_%28IA_sim_bulletin-of-the-pan-american-union_1913-09_37_3%29.pdf#page=85> |
| 16 | secundaria sin referencias | 2004 | <https://gianfrancoperri.com/wp-content/uploads/2025/06/82-2004-historia-y-actualidad-de-los-tuneles-en-venezuela.pdf#page=3> |
| 17 | terciaria | sin fecha; consultada el 2026-11-28 | <https://es.wikipedia.org/wiki/Gran_Ferrocarril_de_Venezuela> |
| 18 | secundaria sin referencias | 2014 | <https://fundaayc.com/2014/11/18/1908-electrificacion-de-la-linea-el-valle-plaza-bolivar/> |
