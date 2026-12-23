# Palo Grande, Bella Vista y Blandín

Seguimiento del [#273](https://github.com/grunch/caracas/issues/273). Coordenadas del mosaico base en píxeles, a 0,5 m por píxel. Las fichas anteriores de [rieles](rieles-evidencia.md) y [estaciones](estaciones-integracion.md) documentan los servicios y los edificios de Caño Amarillo y Santa Rosa.

| Corte | Evidencia y confianza | Decisión |
| --- | --- | --- |
| 1772 y 1843 | Anteriores a las aperturas | Sin vías ni patio |
| 1889 | Mestre no cubre Palo Grande. La primera apertura del Gran Ferrocarril fue en 1890 | Se conserva la traza en obras fuera del patio. No hay servicio ni estación en Palo Grande |
| 1911 | [Razetti, Princeton](https://maps.princeton.edu/catalog/princeton-05741v14j), No Known Copyright. Confianza media en las huellas, baja en la función | Tres rectángulos de relleno ≥ 75 % medidos en el dossier. Los contornos usan el grosor gráfico del lecho. No se atribuye una nave al taller por tamaño |
| 1936 | [DCN, hoja 7](https://archive.org/details/WCWdb_18053), licencia sin determinar. Se distinguen el haz, el círculo y el trazo ajedrezado | Se sigue la vía de paso al sur de las naves. El círculo en (4846, 8666) tiene radio gráfico de 11 px. El inventario de 1891 no prueba su posición en 1911 |
| 1946 | [DCN, fotos de 1946](https://archive.org/details/WCWdb_18051), licencia sin determinar. Se distingue el patio, no cada aparato | Se conserva la geometría de 1936 como hipótesis, incluida la placa. Falta confirmar su permanencia |

## Lectura del DCN

- El tren de Valencia llegaba visualmente a una nave y a la placa. La vía pasante ahora conecta El Calvario con el extremo occidental por el sur del cuerpo de (4750, 8690). Los accesos a la placa terminan en su borde. Del patio al marco hay 2.814 m, por el Antiguo Matadero, La Quebradita y Bella Vista. Antímano queda fuera. Se siguió el contraste del trazo en perfiles transversales y se simplificaron los vértices contra la hoja.
- En (3315, 9321) la vía cruza el trazo azul y hay dos signos laterales abiertos. Se dibujan sus bordes en planta. El plano no da luz, material ni alzado. Los cruces en (3059, 9638) y (1515, 11217) se mantienen a ras del suelo. La coincidencia de los ejes de calles con el riel en (3989, 9038) también puede corresponder a una calle paralela. No se infieren barreras.
- La vía de La Guaira sigue el trazo junto a la quebrada de Blandín. Desde Catia hay 5.126 m de vía continua desde el empalme con el patio y otros 1.029 m hacia la flecha de La Guaira. No se completa el vacío del dibujo ni se identifica como túnel. Los giros se leyeron con vértices sobre el signo. Ajustando un círculo por mínimos cuadrados a diez vértices consecutivos desde (2965, 2692) y (3130, 1828) resultan radios gráficos de unos 41 y 57 m, con residuos radiales máximos de 1,3 y 2,7 m. No son radios de ingeniería.

## Solapes y reproducción

Para el [release de datos](https://github.com/grunch/caracas/releases/tag/datos-2026-12-09-5a40727) se muestreó el lecho de 2,5 m cada 0,5 m en el campo de distancia firmado de las manzanas modernas. Los canales de 1936 y 1946 dan en cada corte 173 m² dentro de manzanas en el patio, 41 m² en Bella Vista y 974 m² en toda la línea de Catia. La resolución del campo es 2 m. Son estimaciones, no áreas de casas. La capa transitable no retira manzanas. Falta el cotejo vectorial con los informes de retiro locales.

Con los originales, regenerar con el flujo de datos del proyecto y repetir las comprobaciones.

```sh
node tools/trenes-rutas.mjs --comprobar
python tools/geo/ferrocarriles_manzanas.py palo-grande-1911 palo-grande-1936 bella-vista-1936 catia-1936
npm run datos
```

Sobre los árboles ya publicados, el filtro de vías despejó otras nueve copas en 1911 y veinte en cada uno de los cortes de 1936 y 1946. No reemplaza la regeneración desde los originales porque no puede recuperar árboles ya retirados. No se incluyen imágenes de archivo ni datos binarios.

Siguen pendientes la identificación y los alzados del edificio de pasajeros, talleres y andenes de Palo Grande, los andenes de los otros patios, y el plano interior del Central de 1911. Los cruces del Central en Sabana Grande, de la vía de El Calvario y de la de Catia se leyeron en 1936: ver más abajo. Se mantienen los límites R9.

## La terminal y el túnel

El informe de Schiricke y Müller al MOP, fechado el 15 de mayo de 1891, distingue la terminal compartida de Caracas y el primer paradero de Palo Grande. La transcripción digital cotejada distingue la taquilla común, el agua del primer paradero y los 240 m atribuidos al túnel. Un relato de viaje de 1913 describe el paso al salir de la terminal y publica 285 m. La diferencia afecta a la distancia que se podría interpolar bajo El Calvario. Se conservan las dos cifras en la ficha de Caño Amarillo. Las bocas siguen sin posición comprobada. [Informe de 1891, pp. 268–272](https://es.scribd.com/document/844582373/Estadistica-del-estado-Miranda). [Bulletin of the Pan American Union, septiembre de 1913, pp. 391–392](https://upload.wikimedia.org/wikipedia/commons/d/d2/Bulletin_of_the_Pan_American_Union_1913-09-_Vol_37_Iss_3_%28IA_sim_bulletin-of-the-pan-american-union_1913-09_37_3%29.pdf#page=85).

## Los puentes del Central en Sabana Grande (1936)

Se recorrió la vía del Central de 1936, del patio de Santa Rosa al borde del dibujo (2.268 m), sobre el [plano DCN de 1936](https://archive.org/details/WCWdb_18053), buscando cada cruce con el trazo azul de una quebrada. Hay tres:

| Quebrada | Por la vía desde el patio | Lo que dibuja el plano | Decisión |
| --- | ---: | --- | --- |
| «Qbda. Canoa» | 188 m | El signo de puente del Antiguo Matadero: dos trazos finos a los lados de la vía, con las puntas abiertas hacia afuera | Se dibujan los dos trazos, de 17 y 18 m |
| «Qbda. Maripérez» | 619 m | El mismo signo, más corto | Se dibujan los dos trazos, de 12,5 y 14 m |
| Sin rótulo, de orillas rayadas, junto a la avenida Los Cedros | 1.370 m | Los taludes llegan a la vía y el trazo azul se corta. No hay signo de puente ni de alcantarilla | No se dibuja nada |

Los trazos se leyeron a ojo con una rejilla de 5 px, con 1 o 2 px de error. Se dibujan como suelo con la vía, con el grosor del dibujo (1 m), desde 1936. Siguen en 1946 con el resto de la geometría de 1936. La separación entre los trazos (6 a 7 m) es la del dibujo, no el ancho de la obra. El plano no da luz, material, cota del tablero ni alzado, así que se conserva la rasante de la vía. Las lecturas están en `docs/ferrocarriles-georreferencia.json`, clave «puentesCentral1936».

En la Canoa, la línea leída de la vía se corre unos 2,5 m al sur, porque el camino más oscuro tomó parte del trazo sur del signo. No se corrige en este paso porque la ruta del tren usa esa línea. El plano de Razetti de 1911 cruza una quebrada con un trazo corto unos 30 m antes del final de su vía del Central, a 48 m del cruce de 1936. No se comprobó que sea el signo de puente de su leyenda, así que en 1911 no se dibuja.

## Los puentes de la vía de El Calvario (1936)

Se recorrió la vía del Gran Ferrocarril de 1936 entre el pie de El Calvario y el patio de Palo Grande (1.235 m) sobre el [plano DCN de 1936](https://archive.org/details/WCWdb_18053), enderezada a lo largo de su línea. No cruza ninguna quebrada dibujada en azul. El plano pone el mismo signo de puente que en el Antiguo Matadero y en Sabana Grande en dos sitios:

| Sitio | Por la vía desde el pie de El Calvario | Qué pasa por debajo | Decisión |
| --- | ---: | --- | --- |
| Callejón «G», al pie de El Paradero | 524 m | El callejón: sus bordes bajan del noroeste y siguen al sureste junto al rótulo «Callejón "G"» | Se dibujan los dos trazos, de 18,5 y 17 m |
| Calle Sucre, al oeste de El Carmen | 996 m | No se sabe. Una línea fina llega del noroeste hasta el signo y no sigue al sur. No hay trazo azul ni calle debajo | Se dibujan los dos trazos, de 7 m |

Cada signo se leyó en un marco girado con la vía, fila por fila de píxeles, y se comprobó dibujado encima del plano. El error es de 1 o 2 px. Se dibujan como suelo con la vía, con el grosor del dibujo (1 m), desde 1936. Siguen en 1946 con el resto de la geometría de 1936. Como en Sabana Grande, la separación entre los trazos (5 a 6 m) es la del dibujo. El plano no da luz, material, cota del tablero ni alzado, así que se conserva la rasante de la vía. Los demás cruces con calles siguen a ras del terreno. Las lecturas están en `docs/ferrocarriles-georreferencia.json`, clave «puentesCalvario1936».

En el callejón «G», la línea leída de la vía queda unos 2 m al sur del centro del signo, como en la Canoa, y por la misma razón. No se corrige aquí porque la ruta del tren usa esa línea. Falta buscar estos signos en los planos de 1889 y 1911.

## Los puentes de la vía de Catia (1936)

Se recorrieron los dos tramos de la vía de La Guaira de 1936 («catia»: 5.126 m desde el empalme con el patio de Caño Amarillo y 1.029 m al norte del vacío del dibujo) sobre el [plano DCN de 1936](https://archive.org/details/WCWdb_18053), enderezados a lo largo de su línea; los cruces con agua se cotejaron con una búsqueda automática de píxeles azules a ±5 m de la vía. El plano pone signos en cinco sitios, todos en el primer tramo:

| Sitio | Por la vía desde el patio | Qué pasa por debajo | Decisión |
| --- | ---: | --- | --- |
| Quebrada al sureste de Agua Salud | 1.018 m | Un trazo azul sin rótulo que baja del norte y se junta al sur con el del río Caroata | Se dibujan los dos trazos, de 6 m |
| La subida | 3.289 m | Ningún cauce: solo una curva de nivel de trazos, donde la ladera baja hacia la vía | Se dibujan los dos trazos, de 4,5 y 5 m |
| «Qbda. Blandín» | 4.613 m | La quebrada rotulada, en el brazo este de la curva de Blandín | Se dibujan los dos trazos, de 9,5 y 11,5 m |
| Quebrada de la curva de Blandín | 4.662 m | Un trazo azul sin rótulo, más arriba en el mismo brazo | Se dibujan los dos trazos, de 8 y 8,5 m |
| Quebrada al norte de la curva de Blandín | 4.768 m | Un trazo azul sin rótulo que baja del norte | Otro signo: una caja de unos 14 m con diagonales en aspa, como una celosía. Se dibujan sus dos lados largos, de 13,5 y 15 m, con las puntas; las diagonales no |

Los cuatro primeros son el mismo signo del Antiguo Matadero, de Sabana Grande y de la vía de El Calvario. Cada uno se leyó en un marco girado con la vía y se comprobó dibujado encima del plano; el error es de 1 o 2 px. Se dibujan como suelo con la vía, con el grosor del dibujo (1 m), desde 1936, y siguen en 1946 con el resto de la geometría de 1936. La separación entre los trazos (5 a 9 m) es la del dibujo. El plano no tiene leyenda para ninguno de los dos signos ni da luz, material, cota del tablero o alzado, así que se conserva la rasante de la vía. Suman 220 triángulos a los hitos.

Otros siete cruces con un trazo azul no tienen signo: a 775, 2.355, 4.122, 4.453 y 5.053 m del patio, y a 560 y 728 m de la punta sur del tramo norte. Siguen a ras del terreno. A 2.520 m un camino cruza la vía, sus bordes se estrechan y la vía se interrumpe unos 13 m bajo él: puede ser un paso superior, pero no hay signo de puente, y no se dibuja nada. Las lecturas, con sus puntos, están en `docs/ferrocarriles-georreferencia.json`, clave «puentesCatia1936».

En 1889 el plano de Mestre no llega a Catia. Los cruces de la vía de 1911 se leyeron después: ver abajo.

## Los cruces de la vía de Catia en 1911

Se recorrió la vía de La Guaira que dibuja el [plano de Razetti de 1911](https://maps.princeton.edu/catalog/princeton-05741v14j) (1.230 m, del patio de la Estación Caracas al rótulo «F. L. G. C.», al oeste de Agua Salud) con el método de 1936: enderezada a lo largo de su línea sobre el plano calzado, cada cruce mirado de cerca y leído fila por fila, y cotejado en el original de Princeton a su resolución. La leyenda del plano no trae signo de puente: su lista «Puentes» (I a XLV) son puentes de calle, que se dibujan sin signo, con su número, y ninguna entrada nombra el ferrocarril.

**No hay un signo de puente que se pueda leer, y no se dibuja nada en 1911.** La vía cruza o toca otras líneas en cuatro sitios:

| Sitio | Por la vía desde el patio | Qué dibuja el plano | Decisión |
| --- | ---: | --- | --- |
| Calle al salir del patio | 123 m | Los dos bordes de una calle que llega del sur atraviesan la vía, que queda cortada por una franja de 1 a 1,5 m, y al norte se abren en curva, como un embudo | No se dibuja: puede ser una calle sobre la vía o un paso a nivel; no es el signo de 1936 |
| Calle a nivel | 577 m | La vía sigue entera sobre los bordes de una calle que cruza en diagonal | Paso a nivel |
| Empalme con el camino del sur, por Colombia | 768 m | Dos caminos y una línea del río se juntan con la vía en una mancha de unos 10 m | No se lee un signo |
| Quebrada al sureste de Agua Salud | 991 m | Cuatro trazos cortos abren hacia afuera en el cruce, como un asterisco | No se dibuja: ver abajo |

La quebrada al sureste de Agua Salud es la del primer signo de 1936: baja del norte, cruza la vía y se junta al sur con el río en los dos planos. El cruce de 1911 queda a 37 m del signo de 1936, casi todo al sur, porque ahí la vía de 1911 corre 36 m al sur de la de 1936. El asterisco puede ser el mismo signo, más chico, pero está en el límite de la resolución del escaneo: leído fila por fila en el original, tres de sus cuatro trazos son las líneas que llegan al cruce (las dos de la quebrada y una del río) y solo uno, al noroeste, sobresale unos 4 m del borde de la vía por su cuenta. Los trazos que en 1936 enmarcan la vía no se separan del grueso de la vía de 1911. Como en la vía del Central (más arriba), lo que no se comprueba en 1911 no se dibuja.

| Razetti 1911 | DCN 1936 |
| --- | --- |
| ![El cruce de la quebrada al sureste de Agua Salud en el plano de 1911, sin un signo de puente claro](capturas/cruces-catia-1911-273/1911-agua-salud-razetti.webp) | ![El mismo cruce en el plano de 1936, con su signo de puente](capturas/cruces-catia-1911-273/1936-agua-salud-dcn.webp) |

Los dos recortes cubren el mismo cuadro del mosaico, de (5140, 5130) a (5370, 5360), a 3 px de pantalla por px; el círculo marca el cruce de cada plano.

Los otros cuatro signos de 1936 (la subida y los tres de la curva de Blandín) quedan a 1,5 a 2,1 km de la punta oeste de la vía de 1911: el plano de Razetti no sigue la vía al oeste del rótulo «F. L. G. C.». Las lecturas, con sus puntos, están en `docs/ferrocarriles-georreferencia.json`, clave «puentesCatia1911».

## Los cruces al sur de El Calvario antes de 1936

En el [plano de Mestre de 1889](https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg) las dos orillas de un camino se interrumpen junto a la vía ajedrezada en (6470, 7954), sobre el rótulo El Guarataro. No se distingue un borde independiente. Se conserva el lecho de la vía.

En [Razetti, 1911](https://maps.princeton.edu/catalog/princeton-05741v14j), en (6360, 8170), bajo el rótulo La Cruz, dos marcas negras atraviesan la vía y sobresalen por ambos lados. Al este del patio de Palo Grande, alrededor de (5682, 8559), se repite la pareja con contornos más finos. En ambos casos la parte que sobresale tiene forma de U. Se reproduce en planta a ras del lecho, con un ancho gráfico de un metro y los extremos unidos al eje para que la simplificación de la vía no los deje sueltos. El signo no determina el tipo de paso, la altura o el material de la obra.

Para revisar las lecturas se usaron ventanas de 100 × 80 px centradas en esas coordenadas de los TIFF calzados, a 0,5 m/px y con ampliación de 3,4 veces. Restar el origen del recorte de cada calce, (5853, 2729) y (1900, 2353) respectivamente. La posición de cada trazo es aproximada, especialmente bajo el rótulo donde la tinta se funde. No se trasladan los signos longitudinales del [DCN de 1936](https://archive.org/details/WCWdb_18053) a esos puntos.

## Los talleres y las estaciones en los planos de 1919 y de 1936-1937

Dos planos del catálogo que no se habían usado para los rieles. Se consultan y se enlazan, sin copiar recortes.

- **Talleres de Palo Grande.** El [plano de Razetti de 1919](https://umedia.lib.umn.edu/item/p16022coll205:239) escribe «Talleres» sobre la nave del oeste del patio, la que toca la vía. El almacén largo queda al este-sureste. Esto identifica el taller en 1919. No prueba que la nave de 1911 tuviera ya ese uso, y no da su altura.
- **Alzados de Sosa.** El [«Plano de Caracas monumental» de Ramón Sosa B.](https://collections.lib.uwm.edu/digital/collection/agdm/id/24440) es una vista pictórica de entre julio de 1936 y octubre de 1937. Dibuja las tres estaciones. Santa Rosa aparece con dos pisos y pórtico, como el modelo. Caño Amarillo tiene naves detrás del edificio de pasajeros.
- **La casa de Palo Grande.** Sosa la dibuja con tejado rojo a dos aguas, zócalo y la vía detrás. No se puede casar con una huella: el DCN de 1936 pone en el patio una docena de cuerpos sin rótulo y Sosa no respeta escalas ni distancias. No se levanta.
- **El túnel de El Calvario.** Sosa lleva las vías hasta un portal al sur de la plaza Santa Inés. El dibujo confirma que había una boca en ese lado, pero no la sitúa.

Para levantar la casa de Palo Grande haría falta una foto fechada con un punto reconocible o el plano de la estación. Para las bocas, el plano de ingeniería o una foto localizable. No aparecieron en las búsquedas del 23 de diciembre de 2026 (web abierta, guiaccs.com, Morrison, Cilento).
