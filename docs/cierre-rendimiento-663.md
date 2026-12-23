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

Son tres pares, con la máquina compartida (carga de 6 a 13 en 16 hilos). Para comparar entradas conviene fijar `__GL_SHADER_DISK_CACHE_PATH` en un directorio nuevo por variante.

## El cuadro por software

La CI dibuja con SwiftShader. Entre [54310c0b](https://github.com/grunch/caracas/commit/54310c0b) y [6d685f89](https://github.com/grunch/caracas/commit/6d685f89) el cuadro se encareció. Midiendo la CPU del proceso gráfico, con las variantes abiertas en el mismo navegador y los cuadros alternados, la vista del centro en 1772 a 640 × 360 da estas medianas.

| Comparación | Antes, ms | Después, ms |
|---|---:|---:|
| Cuestas ([#1006](https://github.com/grunch/caracas/pull/1006)) | 6.720 | 6.700 |
| Empedrado de 1772 ([#1007](https://github.com/grunch/caracas/pull/1007)) | 6.910 | 6.980 |
| Empedrado de 1843 y 1889 ([#1011](https://github.com/grunch/caracas/pull/1011)) | 6.800 | 6.570 |
| Firmes de 1911 ([#1015](https://github.com/grunch/caracas/pull/1015)) | 6.570 | 7.140 |
| Tramos de firme de 1936 ([#1017](https://github.com/grunch/caracas/pull/1017)), primera serie | 7.150 | 7.950 |
| Tramos de firme de 1936, segunda serie | 7.140 | 7.490 |

El ruido de la máquina (carga de 20 a 34 en 16 hilos) ronda los 300 ms, y el salto de los firmes de 1911 se midió una sola vez. El de los tramos de 1936 salió en las dos series y tiene una causa en el código: pasó de 11 a 30 tramos escritos en línea, y SwiftShader los calcula en cada píxel de la hoja. Quitar ese bloque del shader baja el cuadro de 6.660 a 6.085 ms. El arreglo los pasa a una tabla con un bucle. Las filas vienen de corridas distintas y no se restan entre sí. También se probó leer el terreno una sola vez por vértice: no cambió el tiempo y no se adopta.

## Las metas propuestas

El [issue](https://github.com/grunch/caracas/issues/663) proponía tres para discutir tras la línea base. Quedan como referencia y no como tope.

| Meta | Estado |
|---|---|
| 20 % menos de tiempo hasta el centro en 4G lenta | No se alcanza. La línea base es 15.773 ms y la última serie da entre 16.459 y 17.320 |
| 15 % menos de bytes hasta el centro | No se alcanza. De 1.796.886 B se pasó a unos 2,4 MB en la última serie. No se separó cuánto es ciudad nueva y cuánto son pedidos en paralelo |
| 30 cuadros por segundo en el teléfono de referencia | Sin medir. Hace falta el teléfono |

Los topes del [presupuesto](../tools/rendimiento/presupuesto.json) no se subieron.
