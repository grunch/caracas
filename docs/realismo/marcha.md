# Movimiento de los paseantes

La ruta fija la posición y el reloj. Las articulaciones se calculan en metros alrededor
del centro de la figura. Cada hueso transforma directamente de la postura de reposo a la
pose actual. Al cambiar de nivel se conserva el mismo reloj.

El generador de [ciclos](../../src/graficos/personas/ciclos.js) permite examinar paseo,
paso rápido, espera, giro, conversación y asiento. Son seis pruebas de postura. En la
calle la velocidad, el apoyo y el gesto los decide el recorrido. Solo se consulta la
[tabla compartida](../../src/graficos/personas/marcha.js) durante un paso regular que
coincida con sus parámetros. Una parada, un giro, el primer y el último medio paso, una
corrección del piso o una mirada independiente requieren la solución individual.

## Cómo se encuentra la postura

En un ciclo completo de duración normalizada, el pie izquierdo apoya en la primera
mitad y el derecho en la segunda. El seno del ciclo elige el pie que se eleva. La
longitud de paso se adapta al recorrido y la talla. Se divide la distancia por el
número entero de pasos que caben sin superar 58 cm por la escala de la figura.
La fase se reconstruye con la posición longitudinal del zapato y el signo de la
elevación. El cierre une la última muestra con la primera. Un reloj parado siempre
produce las mismas matrices, aunque cambie la frecuencia de dibujo.

La tabla tiene tres amplitudes de paso relativas al máximo de la talla, 0,88, 0,94
y 1. Para cada una se guardan pecho, cabeza, los dos brazos y los dos antebrazos.
Se interpola primero en el tiempo y luego entre las dos amplitudes vecinas. Cada lote
copia el resultado a la textura de poses antes de procesar a la siguiente persona.
Las tablas se generan al primer uso y se descartan al retirar los lotes.

## Cuánto se aparta del cálculo directo

Ejecutar `node tools/rendimiento/ciclos.mjs` y `npx vitest run tests/unit/personas`.
El informe mide cinco amplitudes, incluidas dos entre filas de la tabla, en 240 instantes
por ciclo. En cada instante compara el sombrero, los codos, las manos, las rodillas,
los talones y las puntas con la pose calculada directamente para una talla unitaria.
La referencia tiene 1200 poses por resolución. Los bytes cuentan solo los valores
de 32 bits de las tablas en memoria, sin los objetos de JavaScript ni la textura de GPU.

| Muestras por ciclo | Bytes | Desviación máxima | En las suelas |
|---:|---:|---:|---:|
| 12 | 13 824 | 1,273 mm | 0 mm |
| 24 | 27 648 | 0,327 mm | 0 mm |
| 36 | 41 472 | 0,145 mm | 0 mm |
| 48 | 55 296 | 0,079 mm | 0 mm |

Se eligieron 24 muestras, la primera resolución de la serie que mantiene todos los
puntos medidos por debajo de medio milímetro. Una primera prueba interpolaba también
las piernas. En la extensión de la rodilla izquierda se desviaba hasta 18,18 mm con
24 muestras. El cálculo actual conserva la pelvis y las piernas exactas. La mayor
desviación aparece en el codo derecho. Se comprueban además secuencias de la plaza
a 24, 30 y 60 Hz y el retorno al cálculo directo en apoyos que requieren corrección.

Estos resultados cuantifican la diferencia con la solución del esqueleto. Para evaluar
el contacto con el mundo hay que examinar también el suelo visible, las pendientes,
las pausas y los giros en la escena. La medición de las figuras simples se obtiene
por separado con `node tools/rendimiento/pisadas.mjs`.

Para inspeccionar las articulaciones, la [vista de estudio](siluetas.md) admite
`paso` (fase 0,42) y `asiento` (tabla a 45 cm, corregida por la talla).
La etapa `vestuario` reproduce el reposo. La vista de estudio deforma los puntos
en CPU. En `muestra(origen, fase, destino, mezcla)` la fase es común a ambos
ciclos y la mezcla va de 0 a 1. La ruta del actor sigue siendo externa.

## Apoyo sobre el terreno en Alto

El piso se consulta en el talón y la punta, en la dirección del zapato, incluidos
los pivotes del giro. La recta entre los dos apoyos fija altura e inclinación.
El peso del ajuste baja a cero en 34 mm de elevación del pie. Se descartan las
muestras no finitas, los desniveles de más de 85 mm entre los extremos y los
saltos de más de 14 cm desde la cota del actor. Las medidas están en el espacio
de la figura antes de multiplicar por la talla.

En Alto el ajuste empieza a 120 píxeles y llega al máximo a 200. El quinto
tamaño marca otra rampa de 20 píxeles para evitar un salto al cruzar el cupo.
En un empate en el límite ambos quedan temporalmente sin corrección. La pose
de la ruta y las tablas compartidas permanecen intactas.

En apoyo completo se baja el tronco hasta que cada tobillo se pueda alcanzar
con las longitudes de reposo. Hay 2 mm de holgura para la flexión y un límite
de 18 cm de descenso. La rodilla se sitúa en el plano de flexión mediante las
dos distancias a cadera y tobillo. En el límite del alcance se prioriza el
contacto con el piso. Sentarse mantiene la pelvis a la altura del banco.

Ejecutar `node tools/rendimiento/apoyos.mjs` para comparar 20 segundos de
paseo, parada y vuelta a 24, 30 y 60 Hz sobre el plano y = 0,07 x + 0,12 z.
Se mide la distancia vertical máxima en el eje central del talón y la punta
durante el apoyo, con tallas 0,93 y 1,03. La prueba no representa un borde
de acera ni controla los laterales de la suela. Los tiempos de cálculo incluyen
cuatro poses por cuadro y una consulta sintética de altura. La comparación
en la plaza se reproduce con `node tests/e2e/paseantes.mjs CARPETA apoyo URL`.

## Figuras simples en el terreno de la visita

La [serie de posiciones](../capturas/v02-terreno/posiciones.csv) registra el centro de cada zapato en metros respecto del origen del mundo. Se extrajeron las matrices del lote de óvalos de las figuras simples. El indicador de apoyo procede de la fase de la marcha o de la elevación del pivote. La deriva horizontal se cuenta desde el primer instante de cada apoyo continuo. Para medir el salto se compara en tres dimensiones cada par de muestras simétricas alrededor de la parada y del arranque, a un microsegundo y a medio cuadro de 60 y de 30 Hz. También se compara el instante exacto con cada vecino a un microsegundo para detectar un pico aislado. Se conserva la mayor distancia.

Se usaron los datos completos de [datos-2026-12-30-de0e94a](https://github.com/grunch/caracas/releases/tag/datos-2026-12-30-de0e94a), Chromium 159, RTX 2060, semilla 1101, modo color, captura con nivel efectivo Bajo y 960 × 600. En cada vídeo se ven a la vez el frente y el perfil. Los primeros cinco segundos van a velocidad normal y los diez siguientes a media velocidad. La parada se produce a los 1,25 s del vídeo. El arranque ocurre a los 3,75 s.

| Recorrido y vídeo | Año | Actor | Reloj al detenerse (s) | Mayor salto (mm) | Deriva máxima (mm) |
|---|---:|---:|---:|---:|---:|
| [Mercado](../capturas/v02-terreno/mercado.mp4) | 1772 | 1 | 27,4004 | 4,77 | 0,00 |
| [Calle en pendiente](../capturas/v02-terreno/pendiente.mp4) | 1889 | 10 | 3,3580 | 4,67 | 0,00 |
| [Jardín de la plaza](../capturas/v02-terreno/plaza.mp4) | 1911 | 0 | 14,2222 | 4,64 | 0,00 |
| [Estación de Caño Amarillo](../capturas/v02-terreno/estacion.mp4) | 1911 | 12 | 3,8384 | 4,91 | 0,00 |

El peor salto de cada ruta se dio en el zapato izquierdo al arrancar, con el intervalo de 30 Hz. Los apoyos se mantuvieron fijos en horizontal a la precisión de las matrices. En la calle, la cota del actor subió 9,4 cm entre el comienzo de la toma y la frenada. La prueba no mide la penetración vertical de los extremos de la suela. La [corrección de la galería](https://github.com/grunch/caracas/pull/1249) permitió ver al actor 12 que quedaba oculto por el techo.

Para repetir, servir la compilación completa como en [las tomas de referencia](tomas.md) y ejecutar lo siguiente con la URL de ese servidor.

```sh
node tests/e2e/pisadas-terreno.mjs "$URL" .cache/pisadas --video
```

El [guion](../../tests/e2e/pisadas-terreno.mjs) guarda una serie por cámara, coteja las dos y exige menos de 20 mm de salto y 30 mm de deriva. Hay 121 muestras a 24 Hz, contando ambos extremos, y 12 junto a los cambios de estado por cámara. Los vídeos usan los 120 primeros fotogramas de la serie regular. La prueba de las [seis épocas en plano](../../tools/rendimiento/pisadas.mjs) sigue cubriendo ambos sentidos de cada recorrido.
