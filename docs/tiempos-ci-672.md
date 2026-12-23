# Tiempo de preparación de Playwright

Con la salida de trabajos de GitHub Actions, guardar un JSON por intento con los campos `run` y `jobs`. Conservar los pasos y pasar los archivos a `node tools/ci/serie.mjs`. El resumen del workflow publica la misma separación para el intento actual. Solo un paso completado con éxito aporta una duración. Un paso cancelado u omitido no cuenta como cero. Si se repite solo una parte, se descartan los trabajos anteriores al nuevo intento.

Medí el 22 de diciembre de 2026 los intentos exitosos de los últimos 50 workflows terminados de PR, del [51134530113](https://github.com/grunch/caracas/actions/runs/51134530113) al [51157402646](https://github.com/grunch/caracas/actions/runs/51157402646). Son 14 ejecuciones y 58 tandas con tiempos completos. El nombre de job identifica cinco tandas, pero la API de trabajos no afirma qué perfil se eligió. La serie se conserva como perfil desconocido.

| Paso | n | p50 en segundos | p95 en segundos |
|---|---:|---:|---:|
| npm ci | 58 | 3 | 4 |
| Muestra | 58 | 2 | 2 |
| Navegador | 58 | 25 | 306 |
| Preparación total hasta E2E | 58 | 53 | 330 |
| Ejecución de Playwright | 58 | 1330 | 2599 |

La preparación incluye también checkout y configuración. Cada percentil se calcula sobre observaciones individuales. La mediana de espera hasta el último trabajo fue de 5229 s, con 8258 s de ejecución acumulada por intento. En las 11 ejecuciones con las cinco tandas exitosas la diferencia mediana entre la más corta y la más larga fue de 1101 s.

No se infiere una mejora de rendimiento de esta muestra. Faltan intentos fallidos y los informes de reintentos para comparar intermitencias. No se cambia la selección, el número de tandas ni la caché. Para ensayar caché de navegador habría que separar descarga de dependencias del sistema de instalación de Chromium dentro del mismo paso.

## Espera con varios PR a la vez

El 22 de diciembre se crearon doce ejecuciones entre las 18:21:39 y las 18:21:58 UTC. Para comparar el mismo intento tomé los trabajos de `actions/runs/{id}/attempts/1/jobs?per_page=100`, incluidos los tres primeros intentos que fallaron. Los identificadores son 51134831448, 51134836097, 51134839231, 51134851661, 51134856786, 51134859920, 51134869184, 51134873033, 51134878184, 51134885035, 51134890672 y 51134896771. La API del intento posterior conserva trabajos antiguos. Para esas repeticiones, si el plan no volvió a correr, la espera tras el plan queda sin medir.

`esperaTrasPlanE2E` mide desde la finalización del único requisito previo, Plan de pruebas, hasta el comienzo de cada trabajo E2E. Incluye despacho y espera de máquina. Se excluyen tandas canceladas o saltadas. Los valores que siguen se obtienen juntando los arreglos de cada campo de `tiempos(run, jobs)` de los doce intentos antes de aplicar `percentil` de `tools/ci/metricas.mjs`. El comando normal separa las conclusiones.

| Medida en segundos | n | p50 | p95 |
| --- | ---: | ---: | ---: |
| Espera tras el plan por tanda | 60 | 2569 | 5031 |
| Preparación de cada tanda | 60 | 52 | 307 |
| Paso E2E terminado con éxito | 57 | 1570 | 2598 |
| Primer fallo desde la creación | 3 | 5678 | 6774 |
| Hasta el último trabajo | 12 | 5963 | 7372 |
| Tiempo acumulado de máquinas por intento | 12 | 8915 | 10493 |

Las cinco tandas compitieron con los demás trabajos en curso. No se midió qué habría pasado al liberar una plaza por PR o al solicitar una sexta. Una simulación del tiempo de los archivos sin la espera no basta para decidir ese cambio. Esta serie tampoco estima una tasa general de fallos.
