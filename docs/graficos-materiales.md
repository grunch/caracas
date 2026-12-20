# Materiales de ensayo del laboratorio

[T82.G01.3](https://github.com/grunch/caracas/issues/834) · [Referencias visuales](referencias-visuales.md)

En el laboratorio se puede consultar `materialPara('teja', { casa: 'U1772-0095-A', pieza: 'fila-2-5', semilla: 42 })` desde [materiales.js](../src/graficos/materiales.js).
La casa y la pieza necesitan identificadores persistentes. Conviene usar la parcela y una posición local a cada tejado. El índice de llegada de la baldosa cambiaría el resultado. Se aceptan números finitos y cadenas. La ausencia de identificador representa una pieza común y la semilla global predeterminada es 0. `semillaPieza(casa, pieza, semilla)` permite repetir la variación de 32 bits sin cargar el catálogo de imágenes.

`escalaM` es el ancho de una repetición en metros. `paleta` es una lista compartida de enteros sRGB inmutable. `color` es una muestra de esa lista seleccionada por la semilla. El desgaste, la rugosidad y la metalicidad están normalizados de 0 a 1. La reserva propia `base` para entradas desconocidas es gris neutro de ensayo, mate y sin desgaste. Los demás parámetros también son decisiones artísticas, sin pretensión de exactitud histórica.

| Identificador | Interpretación de la procedencia |
|---|---|
| friso, teja | [Thomas, 1839](../fuentes/imagenes/1839-commons-vista-de-caracas/ficha.json), contraste de cal y tejas. El ancho de 0,24 m sigue al [shader existente](../src/shader/techo.js). |
| madera | [Calle de Caracas](../fuentes/imagenes/1843-banesco-calle-de-caracas/ficha.json), hipótesis para carpintería. La ficha deja abierta la alternativa del hierro. |
| pavimento | [bain](evidencias/referencias-visuales.json), juntas dentro de la plaza. El ensayo no prescribe el pavimento de las calles. |
| follaje | [lessmann](evidencias/referencias-visuales.json), árboles jóvenes de la plaza. El color es tentativo. |

El campo `procedencia` guarda una ruta del repositorio y, en la matriz, la clave de observación tras `#`. No se distribuyen las fotos. La biblioteca es pura y no se registra en el arranque, en el shader de la ciudad ni en la ruta de tinta. La selección de estas muestras queda en manos del laboratorio diferido.
