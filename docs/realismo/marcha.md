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
