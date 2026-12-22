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
