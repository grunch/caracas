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

Siguen pendientes la identificación y los alzados del edificio de pasajeros, talleres y andenes de Palo Grande, los andenes de los otros patios, el plano interior del Central de 1911 y la comprobación de cruces y puentes de la línea de Catia. Los del Central en Sabana Grande y los de la vía de El Calvario se leyeron en 1936: ver más abajo. Se mantienen los límites R9.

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

En el callejón «G», la línea leída de la vía queda unos 2 m al sur del centro del signo, como en la Canoa, y por la misma razón. No se corrige aquí porque la ruta del tren usa esa línea. Falta recorrer los cruces de la vía de Catia y buscar estos signos en los planos de 1889 y 1911.
