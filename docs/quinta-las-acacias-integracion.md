# La Quinta Las Acacias, la casa Boulton de El Paraíso (#377)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #377](https://github.com/grunch/caracas/issues/377). En `main` (`ff08480b`) la quinta no existía en el
mapa: ni marca, ni ficha, ni hito. Es la tercera quinta de El Paraíso de esta tanda, junto con Villa Julia
(#376) y Villa Zoila (#370), y comparte con ellas el encuadre y varias fuentes.

## Lo primero: en 1911 no aparece, y eso se resolvió con documento

El issue daba 1911 por **«Dudoso: confirmar antes de dibujarlo»**. Queda cerrado, y hacia el «no»:

- El **plano de Razetti de 1911 no dibuja nada** en el solar. La ventana leída (x 7080–7480 · y 9850–10230 del
  mosaico de 1936) está en blanco, con la trama de terreno sin urbanizar; las calles de la urbanización llegan
  por el sur y no hay edificación al norte.
- Las fuentes escritas coinciden en que **1911 es justo el año del relevo de obra**: empezó en agosto de 1905
  con el ingeniero Francisco Uzcátegui, que estuvo al frente «hasta 1911», y desde ese momento se encargó
  Alejandro Chataing.
- La terminación es **1912** (la Guía y la Fundación Arquitectura y Ciudad) o el **26 de mayo de 1913** (la
  Guardia Nacional y la Wikipedia en español). **No se elige entre las dos**: las dos están publicadas y las
  dos son posteriores a 1911.

Así que la marca **nace en 1936** y vive en 1936 y 1946. El plano no prueba que no hubiera obras en el solar;
prueba que no dibuja edificio, y eso es lo que el mapa puede sostener.

## Qué se hizo y qué no

Se instalan **marca y ficha en 1936 y 1946**. **No se instala hito**, y la excepción a R9 queda registrada como
límite «hito pendiente» en `specs/reglas/limites-1936.json` y `-1946.json`
([`specs/13`](../specs/13-reglas-de-construccion.md) § 2.7, punto 7).

Aquí la razón **no es que falte la huella**. El plano DCN de 1936 sí la dibuja, y con nombre:

| Plano | Qué dibuja aquí |
|---|---|
| Razetti, 1911 | Nada: terreno en blanco |
| **DCN, marzo 1936** | **Un polígono rayado** —la convención del plano para el edificio con nombre—, rodeado de jardín con árboles sueltos y caminos a trazos, **rotulado «MIN. DE AGRICULTURA Y CRIA»**. Caja envolvente de unos **44,5 × 34,5 m**, en dirección nornoroeste-sursureste, con escalones y dos salientes |
| DCN, 1946 | La copia del repo va a 4 m por píxel: no distingue el edificio del jardín |

Lo que falta es otra cosa, y son tres cosas:

1. **Ninguna fuente publica medida alguna del edificio.** Ni superficie, ni altura, ni frente. Se buscó en la
   Guía, en la Fundación Arquitectura y Ciudad, en la reseña de la Guardia Nacional, en Wikipedia y en el
   Catálogo del Patrimonio Cultural. Los 44,5 × 34,5 m leídos del plano **no se pueden contrastar con nada**.
2. **Lo que el plano dibuja en 1936 no es la casa de 1912 sin más.** Las fuentes dicen que desde el 17 de
   septiembre de 1938 el inmueble estuvo adscrito al Ministerio de Agricultura y Cría y que allí «fue objeto de
   modificaciones que alteraron sus características originales», hasta 1954. Nada publicado permite separar en
   el polígono qué es la quinta y qué es añadido.
3. **No hay vista de época con licencia.** La única fotografía anterior a 1946 que se localizó es una de 1916
   del Archivo del Museo Boulton, publicada por la Fundación sin licencia declarada: no se usa. El criterio del
   issue sobre referencias visuales queda **sin cumplir**.

Levantar un volumen de 44,5 × 34,5 m con una altura inventada, sabiendo que parte de esa planta es obra del
ministerio y no de Chataing, sería dibujar lo que no se sabe. La lectura del plano queda guardada en
[`quinta-las-acacias-georreferencia.json`](quinta-las-acacias-georreferencia.json) para el día que se pueda.

## Dónde cae el rótulo: sobre el jardín, no sobre una casa ajena

Medido punto contra triángulo de techo, con las cubiertas que genera `tools/cubiertas.mjs` para cada época:
**no cae sobre ninguna casa genérica**. En 1936 el techo más cercano queda a **67,8 m**; en 1946 baja a
**4,7 m**, porque el generador levanta algo nuevo al lado, pero el rótulo sigue fuera de su techo. Se ve
igual en las capturas (`docs/capturas/quinta-las-acacias-377/acacias-despues-1936-arriba.webp`): el rótulo
cae sobre el **jardín vacío**, entre los árboles que el propio plano pone ahí.

La razón **no** es que el rayado quede fuera del modelo. El generador sí levanta lo rayado, como edificio
público (`techos_publicos` de `tools/geo/vectorizar.py`): en los datos publicados hay **626 techos de estilo
público**, uno por cada mancha rayada de 6 m² o más de las 816 que trae el plano. Lo que borraba a esta quinta
era el sombreado de la ladera. Su rayado **sí se detecta** —una mancha de 1.164 m², caja de píxeles
7218–7359 × 10000–10073 del mosaico— pero el **99 %** de ella caía dentro de la capa `cerro`, y `segmentar.py`
descartaba el rayado que cae en el cerro para no confundirlo con las curvas a trazos y los hachures. El cerro
se detectaba ahí porque `detectar_cerro` medía «lejos de lo edificado» **solo con el naranja**, y un edificio
rayado no lleva naranja: el solar de la quinta pasaba por ladera y se llevaba por delante su propio edificio
(#453). Arreglado: el rayado cuenta como edificado al detectar el cerro, y con eso la ventana de la quinta
pasa de 0 a **3.593 píxeles (898 m²)** de edificio público. **Hace falta regenerar los datos para verlo en el
sitio**; hasta entonces vale lo medido arriba.

Mientras no se regeneren los datos, es la mejor situación posible sin hito: el nombre no desplaza ni tapa
ninguna casa que no sea ella, y queda donde la casa estuvo. El límite R9 lo dice con esas palabras y la ficha
se lo advierte a quien mira el mapa.

## Cómo se identificó el polígono

El plano **no escribe «Las Acacias» en ninguna parte**: lo rotula por su ocupante. La identificación es una
inferencia razonada, y conviene que se vea entera:

**A favor:** es el único polígono rayado del recinto; el punto de Wikidata de la Quinta Las Acacias
(Q109740586) cae dentro de él; está dentro del recinto de la Comandancia General de la Guardia Nacional, que es
la dirección que da la Guía; queda al norte de la plaza que hoy se llama Madariaga, y la Fundación dice que «la
fachada principal (sur)» de la quinta «se ofrece hacia la plaza Madariaga» mientras IAM Venezuela dice que la
plaza «por el norte colinda con la Comandancia»; está rodeado de jardín con árboles, como lo describen la Guía
(«rodeada de amplios jardines con grandes árboles») y la Fundación («sobre una ligera loma»); y el rótulo nombra
al ocupante que las fuentes documentan para la quinta en ese periodo.

**Sin resolver:** la coordenada de Wikidata no lleva referencia; las medidas no se pueden contrastar; y el
rótulo plantea una **discordia de fecha**: la hoja se fotografió en marzo de 1936 y se restituyó entre marzo y
diciembre de 1936, mientras que la Guardia Nacional fecha la adscripción al ministerio el 17-9-1938. O el
rótulo es una corrección posterior, o el ministerio ya ocupaba la quinta antes de la adscripción formal. **No
se resuelve aquí**, y la ficha lo dice.

Se intentó además aislar el polígono por componente conexa (OpenCV, umbral 170 y cierre de 11 px) y **no
sirve**: el rayado del edificio y las letras del propio rótulo se tocan y salen como una sola mancha. Por eso
el contorno queda como lectura a ojo, con ±3 m, y no se publican vértices.

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Guía de arquitectura y paisaje de Caracas, ficha «100. Quinta Las Acacias, 1905-1912»: <https://guiaccs.com/obras/quinta-las-acacias/> | «Arquitecto Alejandro Chataing»; «F8 Avenida José Antonio Páez, frente a la plaza Madariaga (interior de la Comandancia General de la Guardia Nacional Bolívariana)»; «Construida para la familia Boulton»; «Con apariencia de palacete francés, está compuesto de dos plantas más un nivel adicional que corresponde a la mansarda habitable, con buhardillas»; «un cuerpo central, del cual sobresale el amplio balcón que protege el acceso principal»; «una torre vertical cilíndrica a la derecha, rematada con una cubierta cónica, y una veleta de los vientos»; «un volumen horizontal a la izquierda que destaca por las tres buhardillas de la mansarda»; «falsos almohadillados y sillares dibujados»; «rodeada de amplios jardines con grandes árboles»; «monumento histórico nacional, hoy sirve como sede de la Comandancia General» | **Ni una medida en metros o m².** No da altura ni materiales constructivos, solo tratamientos decorativos. **No declara licencia**: el pie solo trae «©» con los tres autores. **No ofrece planta** del edificio: su enlace «Plano general» lleva a un mapa de la ciudad |
| Fundación Arquitectura y Ciudad, «1912• Residencia Las Acacias» (fuente declarada: Museo Boulton): <https://fundaayc.com/2026/07/27/1912-residencia-las-acacias/> | «1912• Se concluye la construcción de la Quinta Las Acacias»; «diseñada por el ingeniero Alejandro Chataing (1873-1928) para la familia Boulton»; «tejas planas», «columnas metálicas con capiteles», «una marquesina vehicular»; «Se importó la estructura metálica empleada, las barandas de hierro, las tejas planas y las estatuas neoclásicas»; «es desde el año 1955 sede de la Comandancia General de la Guardia Nacional» | Es la única que da materiales reales. **Sin medidas.** Sin licencia declarada |
| Fundación Arquitectura y Ciudad, «Algo más sobre la postal n.º 332» (6-11-2022): <https://fundaayc.com/2022/11/06/algo-mas-sobre-la-postal-no-332/> | La orientación: «Vista de la **fachada principal (sur)** de la quinta «Las Acacias» que se ofrece hacia la plaza Madariaga»; la implantación: «se ubicó sobre una ligera loma que permitía ampliar las visuales hacia el valle, frente al amplio espacio ocupado por la plaza Madariaga»; y la pista del plano de Razetti de 1906, cuya leyenda «permite ver los nombres de las quintas o el de sus propietarios» | La postal que acompaña está rotulada «1912» pero **la fotografía es en color y moderna**. Sin licencia declarada |
| Guardia Nacional (www.guardia.mil.ve), reseña histórica republicada por el blog de su Escuela: <http://escusopgnb.blogspot.com/2015/04/resena-historica-de-la-quinta-las.html> | La cronología institucional: «El inicio de los trabajos de construcción de la Quinta data de agosto de 1905, por parte del arquitecto Francisco Uzcategui quien duró al frente de la obra hasta 1911; a partir de ese momento se encargó el prestigioso arquitecto Alejandro Chataing. "Las Acacias" quedó terminada el 26 de mayo de 1913, con un costo en bolívares de 393.300,00 y pasó a ser habitada por la familia Boulton a finales de ese mismo año»; «El 30 de septiembre de 1935, la quinta y sus terrenos adyacentes fueron adquiridos por el General Juan Vicente Gómez»; «En agosto de 1936 se expropian los bienes del General Gómez y pasan a ser propiedad de la Nación»; «El 17 de septiembre de 1938, la Quinta "Las Acacias" es adscrita al Ministerio de Agricultura y Cría, donde fue objeto de modificaciones que alteraron sus características originales, permaneciendo a orden de ese despacho hasta finales de 1954»; «el 22 de enero de 1955, "Las Acacias" pasa a ser la sede de la Comandancia General de las Fuerzas Armadas de Cooperación»; «declarada monumento histórico de la Nación el 7 de octubre de 1985» | Es un blog que declara la fuente institucional, no la página oficial. **Sin medidas del edificio.** Su fecha de terminación (26-5-1913) contradice el 1912 de la Guía y de la Fundación, que dan esa fecha como la de **ocupación** |
| Wikipedia en español, «Quinta Las Acacias»: <https://es.wikipedia.org/wiki/Quinta_Las_Acacias> (CC BY-SA 4.0) | Ficha: «Construcción: agosto de 1905 - mayo de 1913»; «Plantas: 2»; «Estilo: ecléctico, château»; «Arquitecto: Alejandro Chataing». «En 1938, el inmueble fue adscrito al Ministerio de Agricultura y Cría, permaneciendo sin ningún uso hasta 1954» | Afirma que «las obras de construcción fueron iniciadas con planos trazados por **Rafael Seijas Cook**»: **ninguna de las tres referencias que la propia Wikipedia cita lo respalda**. Se registra como discordia de autoría, no se usa |
| IAM Venezuela, «Plaza Madariaga» (24-7-2023): <https://iamvenezuela.org/2023/07/plaza-madariaga/> | La relación con la plaza: «se levantó una nueva plaza justo al lado de la anterior y frente a la Quinta Las Acacias»; «por el norte colinda con la Comandancia de la Guardia Nacional Bolivariana» | Es un artículo sobre la plaza, no sobre la quinta. Fotos propias de 2023, sin licencia libre |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1`) | El polígono rayado y el rótulo «MIN. DE AGRICULTURA Y CRIA»; el jardín con árboles y caminos | **No escribe el nombre de la quinta.** El rótulo es posterior a la fecha de la restitución según la cronología de la Guardia Nacional: discordia sin resolver |
| Plano de Razetti de 1911 calzado (`fuentes/derivados/1911/calzado.tif`) | El solar en blanco: la prueba de que en 1911 no hay edificio dibujado | Calce de 6,71 m RMS y 12,04 m p90 **sin anclas en este sector**; esquemático lejos del centro |
| Plano de Caracas de 1906 de Ricardo Razetti (`fuentes/mapas/1906-guiaccs-razetti-plano-de-caracas`), leyenda «Avenidas Castro y El Paraíso», 1:10.000 | Numera las parcelas de El Paraíso con el apellido del dueño y lista «21. Señor Boulton» y «36. Señor Boulton» | La reproducción del repo es una fotografía de teléfono de una copia web, **sin calzar** sobre el mosaico. No se usa para situar la quinta: queda como pista. Además es de enero de 1906 y la obra empezó en agosto de 1905, así que un número «Señor Boulton» puede ser el solar en obras o cualquier otra propiedad suya |
| Wikidata Q109740586 y OpenStreetMap (© colaboradores de OpenStreetMap, ODbL 1.0) | La coordenada (10,491583 · −66,922389) y el recinto `way/217699490` «Comandancia de la Guardia Nacional» | El ítem de Wikidata **solo tiene país y coordenada, sin referencia**. OSM **no nombra** ningún edificio «Quinta Las Acacias» |

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 a 1889 | El sector está fuera del dibujo de los tres planos | Planos | alta | nada |
| agosto de 1905 | Empieza la obra, con el ingeniero Francisco Uzcátegui | Guardia Nacional; Wikipedia | media | — |
| 1911 | Uzcátegui deja la obra y se encarga Chataing; **el plano de ese año no dibuja nada en el solar** | Guardia Nacional; plano de Razetti de 1911 | media / alta para el plano | **no aparece** |
| 1912 | «Se concluye la construcción» | La Guía (ficha 100); Fundación Arquitectura y Ciudad | media | — |
| 26 de mayo de 1913 | «quedó terminada», con un costo de 393.300 bolívares; la familia Boulton la habita a finales de ese año | Guardia Nacional; Wikipedia | media | **contradicción con 1912, registrada; no se elige** |
| 30 de septiembre de 1935 | Juan Vicente Gómez compra la quinta y sus terrenos | Guardia Nacional | media | — |
| marzo de 1936 | El plano dibuja el polígono rayado y lo rotula «MIN. DE AGRICULTURA Y CRIA» | Plano DCN de 1936 | alta para lo que dibuja | **nace la marca** |
| agosto de 1936 | Se expropian los bienes de Gómez y la quinta pasa a la Nación | Guardia Nacional | media | la ficha lo dice |
| 17 de septiembre de 1938 | Adscrita al Ministerio de Agricultura y Cría; «modificaciones que alteraron sus características originales», hasta 1954 | Guardia Nacional; Wikipedia | media | la ficha lo dice; es la razón de no modelar |
| 1946 | Propiedad del Estado, a orden del ministerio; la copia del plano del repo no distingue el edificio | Guardia Nacional; plano DCN de 1946 | media | marca |
| 22 de enero de 1955 | Sede de la Comandancia General de las Fuerzas Armadas de Cooperación | Guardia Nacional; Fundación (que da 1955) | media | posterior al mapa |
| 7 de octubre de 1985 | Declarada monumento histórico nacional | Guardia Nacional; la Guía | media | la ficha lo dice |

## Decisiones interpretativas

1. **No aparece en 1911.** Es la decisión principal del issue y va con documento, no con conjetura: el plano no
   la dibuja y las fuentes la terminan en 1912 o 1913.
2. **Las dos fechas de término se dejan las dos.** 1912 (la Guía, la Fundación) y 26 de mayo de 1913 (la
   Guardia Nacional, Wikipedia), con la diferencia de si esa fecha es la de terminación o la de ocupación. No
   se elige.
3. **Rafael Seijas Cook no entra.** Wikipedia le atribuye los planos iniciales y ninguna de sus propias
   referencias lo respalda. Se registra como discordia y no se repite en la ficha como un hecho.
4. **El rótulo del plano no se toma por la fecha de adscripción.** El mapa dice lo que el plano dibuja y lo que
   las fuentes fechan, y deja la discordia escrita.
5. **No se dibuja nada**: ni el palacete, ni la torre cilíndrica, ni la mansarda, ni la marquesina, ni las
   estatuas del jardín.

## Qué cerraría el límite

Separar la casa de lo que le añadieron. Serviría cualquiera de estas: la ficha del **Catálogo del Patrimonio
Cultural Venezolano** del municipio Libertador (no se localizó la que corresponde a esta quinta), un
**levantamiento o planta a escala** —la Guía publica planta de otras obras, pero no de esta—, un **plano del
recinto anterior a 1938**, o una **vista de época con licencia** que permita leer el volumen. Con eso, la
huella de 1936 ya leída (44,5 × 34,5 m) deja de ser la del ministerio y pasa a ser la de la quinta, y el hito se
instala.
