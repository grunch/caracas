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

## Materiales en el visor

Los nombres anteriores se conservan como entradas de laboratorio. La visita en color combina [superficies](superficies.md) con [carpintería](arquitectura-cercana.md) y [acabados de sedes](extension.md). Las piezas generales comparten un atributo de color lineal entre ambos extremos de la mezcla. El comparador de La Torre mantiene los dos atributos para poder alternar.

| Uso | Tratamiento | Respaldo |
|---|---|---|
| Suelo y caminos | [Tierra, empedrado y juntas](pavimentos.md) | Color del plano y calzada original |
| Copas y palmas | [Ramaje, tronco y frondas](vegetacion.md) | Copa del generador a distancia |
| Escaparates y puestos | [Lona, toldos, mobiliario](comercios.md) | Fachada pintada |
| Fachadas de sedes | VANO distingue la hoja, la zona sobre el dintel y el antepecho en la misma superficie | Color del vano sin detalle |
| Puentes | AGUA conserva la máscara o la franja geométrica del lecho, con [corriente local](riberas.md) | Superficie estática |
| Figuras | [Prendas, manos, pelo, animales y vehículos](habitantes.md) mediante color por instancia | Se retiran fuera de alcance, en tinta y en mínimo |

Los tonos y motivos son elaboraciones del proyecto. La [iluminación común](iluminacion.md) se aplica en el espacio lineal del visor. Las [fuentes visuales](referencias-visuales.md) conservan sus créditos y sus licencias individuales. Ninguna imagen de referencia se incluye como textura en estas capas.
