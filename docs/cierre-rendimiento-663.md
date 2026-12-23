# Rendimiento: qué se decidió con cada ensayo

[Seguimiento](https://github.com/grunch/caracas/issues/663) · [Presupuesto y método](../specs/10-rendimiento.md) · [Movimiento y reposo](fluidez-663.md) · [Entrada en 4G lenta](entrada-movil-663.md)

Reúne el resultado de los ensayos que quedaban abiertos. Un ensayo medido que no compensa se descarta con su cifra. Todo es escritorio o emulación: no hubo teléfono, iPhone ni portátil con gráficos integrados.

| Ensayo | Resultado | Decisión |
|---|---|---|
| Máscara de suelo de 1024 al abrir ([#1020](https://github.com/grunch/caracas/pull/1020), [detalle](mascaras-663.md)) | Ahorra 840.166 B, pero 24.173 de los 32.441 puntos de agua bajan del umbral y la ribera del Guaire se ve difusa. En el perfil liviano la pérdida duraría toda la visita | Descartada. Sigue la de 2048 |
| Carga por zonas ([#763](https://github.com/grunch/caracas/pull/763), [#1012](https://github.com/grunch/caracas/pull/1012), [detalle](prototipo-zonas-663.md)) | Las 245 parejas de baldosa y pase salen idénticas. El valle por zonas tarda 14.892 ms en frío contra 12.763 del paquete entero y baja 397.940 B más | Descartada. Sigue el paquete entero con el centro adelantado. No se probó una cola dirigida por la cámara |
| Fichas después de las casas del centro ([#816](https://github.com/grunch/caracas/pull/816)) | En 4G lenta la ciudad empieza a levantarse a los 9.529 ms en vez de 10.058. Una ficha abierta en ese instante espera 1,2 s, y hasta 2,3 s sin bienvenida | Adoptada |
| Prioridad por recorrido elegido ([#816](https://github.com/grunch/caracas/pull/816)) | Por HTTP/2 elegir un modo cuesta 0,49 s, una ida y vuelta | Sin cambios |
| Movimiento y reposo en 1772 y 1946 ([#1030](https://github.com/grunch/caracas/pull/1030), [detalle](fluidez-663.md)) | Cerca de 60 cuadros por segundo en las siete escenas de cada época con una RTX 2060. En reposo, ningún dibujo | Medido. Faltan equipos reales |
| Entrada en 4G lenta, cinco pares ([#1035](https://github.com/grunch/caracas/pull/1035), [detalle](entrada-movil-663.md)) | Con bienvenida, 16.550 y 16.501 ms al centro. Sin ella, 16.459 y 17.320 | Repetida abajo con la caché de shaders controlada |

## Los 861 ms de la entrada sin bienvenida

La comparación de cinco pares dejó sin explicar por qué la versión nueva llegaba más tarde al centro y tenía una tarea más larga (1257 y 2267 ms). El controlador de NVIDIA guarda en disco los programas ya compilados, y aquella serie no fijaba si estaban guardados. Esta repetición le da a cada par de visitas un directorio propio, primero vacío y después ya lleno, con el mismo teléfono emulado, sin bienvenida ni service worker. Son tres pares alternados entre [003c992d0](https://github.com/grunch/caracas/commit/003c992d0) y [2a03bed4](https://github.com/grunch/caracas/commit/2a03bed4), cuyo código del sitio es igual al de 29fb8a079.

| Programas gráficos | Versión | Centro listo, ms | Tarea más larga, ms | Espera de la compilación, ms |
|---|---|---:|---:|---:|
| Sin guardar | 003c992d0 | 14.700 (12.594–14.817) | 4.914 (3.659–5.506) | 4.707 (3.454–5.145) |
| Sin guardar | 2a03bed4 | 12.767 (12.725–15.775) | 3.896 (3.866–5.664) | 3.675 (3.633–5.286) |
| Ya guardados | 003c992d0 | 16.427 (16.071–16.515) | 754 (498–839) | 275 (237–469) |
| Ya guardados | 2a03bed4 | 16.418 (16.412–16.747) | 576 (507–661) | 283 (269–422) |

Con los programas guardados las dos versiones llegan al centro con 9 ms de diferencia. El retraso no se repite, y la caminata, el color y los destinos del buscador no lo explican. La tarea más larga es casi toda compilación de shaders y cambia de medio segundo a varios según esté llena esa caché. No consta en qué estado estaba durante los cinco pares originales, así que atribuirle aquellos 861 ms es una inferencia. Sin programas guardados el centro sale antes en el reloj, y no se investigó por qué.

El 23 de diciembre se midió también la entrada de [be68bd3e](https://github.com/grunch/caracas/commit/be68bd3e), con la máquina casi libre (carga de 1,5 a 3 en 16 hilos) y cinco corridas. Sin bienvenida, el centro está listo a los 16.415 ms (16.359–16.439), con 2.381.932 bytes, y la tarea más larga dura 1.202 ms. Con bienvenida, a los 16.324 ms (16.291–16.369), y la ciudad completa a los 53.080 (52.994–53.097) con 7.938.237 bytes. Es lo mismo que daba 003c992d0 en la serie anterior: el retraso no está en la versión actual.

La tabla de arriba son tres pares, con la máquina compartida (carga de 6 a 13 en 16 hilos). Para comparar entradas conviene fijar `__GL_SHADER_DISK_CACHE_PATH` en un directorio nuevo por variante.

## El cuadro por software

La CI dibuja con SwiftShader. Entre [54310c0b](https://github.com/grunch/caracas/commit/54310c0b) y [6d685f89](https://github.com/grunch/caracas/commit/6d685f89) el cuadro se encareció. Para saber dónde, se abrieron las versiones de dos en dos en el mismo navegador y se alternaron sus cuadros. La tabla da la mediana de la CPU del proceso gráfico por cuadro, en la vista del centro en 1772, a 640 × 360 y en cuatro hilos.

| Tramo de la historia | Antes, ms | Después, ms |
|---|---:|---:|
| 54310c0b hasta las cuestas ([#1006](https://github.com/grunch/caracas/pull/1006)) | 5.700 | 5.840 |
| Hasta el empedrado de 1772 ([#1007](https://github.com/grunch/caracas/pull/1007)) | 6.090 | 6.060 |
| Hasta el de 1843 y 1889 ([#1011](https://github.com/grunch/caracas/pull/1011)) | 6.100 | 6.050 |
| Hasta los firmes de 1911 ([#1015](https://github.com/grunch/caracas/pull/1015)) | 6.020 | 6.140 |
| Hasta los tramos de 1936 ([#1017](https://github.com/grunch/caracas/pull/1017)) | 6.160 | 6.400 |
| De ahí al 23 de diciembre ([#1036](https://github.com/grunch/caracas/pull/1036)), en tres pasos | | sin cambio claro |

Cada fila es una corrida de 10 cuadros por versión (12 en la de 1936), con carga de 12 a 19 en 16 hilos. Las filas se comparan por dentro y no entre sí. No hay un único culpable. El mayor salto, 240 ms, es el del #1017, que pasó de 11 a 30 tramos escritos en línea. SwiftShader calcula todas las ramas en cada píxel de la hoja. El [#1042](https://github.com/grunch/caracas/pull/1042) los pasa a una tabla con un bucle y recupera 230 ms. A cambio, la primera compilación en un equipo tarda unos 120 ms más con el teléfono emulado. Los otros dos saltos, de 120 y 140 ms, son dibujo que se ve o geometría nueva, y no se tocaron. También se probó leer el terreno una sola vez por vértice. No bajó el tiempo y se descartó.

## Las metas propuestas

El [issue](https://github.com/grunch/caracas/issues/663) proponía tres para discutir tras la línea base. Quedan como referencia y no como tope.

| Meta | Estado |
|---|---|
| 20 % menos de tiempo hasta el centro en 4G lenta | No se alcanza. La línea base es 15.773 ms y la última medición da 16.415 |
| 15 % menos de bytes hasta el centro | No se alcanza. De 1.796.886 B se pasó a 2.381.932 B. No se separó cuánto es ciudad nueva y cuánto son pedidos en paralelo |
| 30 cuadros por segundo en el teléfono de referencia | Sin medir. Hace falta el teléfono |

Los topes del [presupuesto](../tools/rendimiento/presupuesto.json) no se subieron.
