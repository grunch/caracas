# La Torre, Gradillas y San Francisco en la red de 1936

En la [hoja 1 de la Dirección de Cartografía Nacional de 1936](https://archive.org/details/WCWdb_18053) se distinguen el lado oriental de la plaza y las líneas de fachada de la Catedral y el Palacio. Al este de San Francisco se leen los dos bordes de la calle. Tomé los puntos medios en el mosaico de 0,5 m por píxel. Los extremos son interpolaciones hasta el cruce, con incertidumbre de lectura de varios píxeles por el ancho de la tinta, las esquinas redondeadas y la acera. No se atribuye precisión catastral al decimal.

Los seis vértices y un empalme están en [las referencias](../tools/geo/referencias/1936-calles.json), con las secciones de lectura. Los tramos incidentes comparten el vértice corregido. Al norte de La Torre el empalme conserva el trazado previo hasta la esquina. El firme ilustrado sigue la nueva línea. Las caras de 1772 usan la línea previa. No se traslada ningún hito.

## Medición con todas las viviendas

Ejecuté `node tools/alineacion-hitos.mjs --json informe.json` sobre el paquete publicado el 22 de diciembre y sobre las viviendas regeneradas a partir de las calles. Los identificadores SHA-256 de los paquetes empiezan por `d295d26493e9` y `3cbc948c7398`. Son metros del edificio al eje, salvo las columnas de casas que cuentan techos delante de la fachada. Para 1772 se usan las líneas L1772-0015, L1772-0013 y L1772-0047. Desde 1843 la referencia de la auditoría es la red de 1936, sin atribuir a las épocas anteriores el mismo levantamiento.

| Año | Catedral 1242 | Palacio 1242 | San Francisco este 1147 | Casas este | San Francisco norte 1083 | Casas norte |
|---|---|---|---|---|---|---|
| 1772 | 2,5 → 2,5 | 3,8 → 3,8 | 3,5 → 3,5 | 0 → 0 | 17,7 → 17,7 | 0 → 0 |
| 1843 | 1,1 → 4,4 | 1,4 → 5 | 9,2 → 2,8 | 3 → 0 | 11,3 → 11,3 | 0 → 0 |
| 1889 | 1,1 → 4,4 | 1,4 → 5 | 9,2 → 2,8 | 3 → 0 | 11,3 → 11,3 | 0 → 0 |
| 1911 | 1,1 → 4,4 | 1,4 → 5 | 9,2 → 2,8 | 3 → 0 | 11,3 → 11,3 | 0 → 0 |
| 1936 | 1,1 → 4,4 | 1,4 → 5 | 9,2 → 2,8 | 3 → 0 | 11,3 → 11,3 | 0 → 0 |
| 1946 | 1,1 → 4,4 | 1,4 → 5 | 9,2 → 2,8 | 3 → 0 | 11,3 → 11,3 | 0 → 0 |

El eje 1147 pasaba por la acera opuesta. Las tres casas de enfrente dejan de contarse como obstáculos sin eliminarlas. Al norte, la hoja dibuja una calle ancha y el tramo 1083 no reproduce las dos casas señaladas en el issue. Se conserva ese eje. El tramo contiguo 1081 comparte un extremo con la corrección. En 1936 el retranqueo que mide ahí la auditoría pasa de 8,5 a 5,1 m y sigue señalado.

| Año | Frentes medidos | Con alguna falla | En la calzada | Con casas delante |
|---|---|---|---|---|
| 1772 | 28 → 28 | 16 → 16 | 0 → 0 | 1 → 1 |
| 1843 | 57 → 57 | 50 → 45 | 15 → 13 | 14 → 12 |
| 1889 | 104 → 103 | 75 → 70 | 26 → 24 | 17 → 15 |
| 1911 | 118 → 117 | 92 → 89 | 31 → 29 | 19 → 17 |
| 1936 | 136 → 136 | 102 → 98 | 32 → 30 | 14 → 12 |
| 1946 | 180 → 180 | 124 → 119 | 36 → 34 | 21 → 18 |

La cantidad de frentes varía al cambiar los cruces y las proyecciones que alcanzan el mínimo de 4 m. La comparación previa a actualizar el registro marcó dos cambios de categoría en el mismo frente del Palacio. En 1936 y 1946 sobresalía 2,6 m y entraba en el núcleo de la calzada. Ahora se retranquea 1 m frente a la línea de las casas vecinas, a 4 m del eje. El desvío disminuyó 1,6 m en valor absoluto, aunque sigue por encima de la tolerancia de 0,5 m. En 1911 también siguen señalados los dos frentes de la plaza. No se modifica la tolerancia ni se desplazan las fachadas para compensar esa diferencia.

El registro se renovó con `--registrar` sobre el paquete regenerado. Conserva ambas filas del Palacio como deuda. El resultado contra el registro actualizado solo verifica la reproducción de esas cifras. Para contrastar el cambio hay que usar los dos paquetes y el registro del commit base. El sitio público seguirá usando los ejes antiguos hasta publicar los datos correspondientes.
