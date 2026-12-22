# Pesos del reparto de Playwright

Se descargaron los cinco informes de cada una de diez ejecuciones exitosas consecutivas de push a main. Las cincuenta tandas usaron Playwright 1.65.1 y la misma muestra de datos. Se reservaron las tres ejecuciones más recientes para la evaluación. Los siete runs de entrenamiento fueron 49049234832, 49063632804, 49095796490, 49127080494, 49149599351, 49180134935 y 49192994951.

Para reproducir los pesos, descargar las cinco entradas `e2e-metricas-*` de cada run de entrenamiento en su propio directorio y pasar los siete directorios a `node tools/ci/actualizar-pesos.mjs`. El generador excluye los archivos con omisión o reintento de esa corrida y conserva el peso anterior donde faltan observaciones limpias. Cambiaron 87 pesos.

Para la validación se sumó por tanda la duración observada de sus archivos en el run reservado, usando `resumen(informe.intentos).archivos` de cada uno de los cinco informes. Los mismos archivos y tiempos se distribuyeron con `repartir(rutas, pesos, 5)` usando cada juego de pesos. El resultado está en segundos y excluye cola y preparación del runner.

| Ejecución reservada | Máximo con pesos anteriores | Máximo recalibrado | Brecha anterior | Brecha recalibrada |
| --- | ---: | ---: | ---: | ---: |
| [49203041339](https://github.com/grunch/caracas/actions/runs/49203041339) | 1053 | 1057 | 108 | 83 |
| [49238543573](https://github.com/grunch/caracas/actions/runs/49238543573) | 2100 | 1563 | 1164 | 247 |
| [49288574506](https://github.com/grunch/caracas/actions/runs/49288574506) | 1583 | 1415 | 602 | 316 |

La brecha disminuyó en los tres ensayos. El máximo subió cuatro segundos en el primero y bajó en los otros dos. Es una simulación con tiempos registrados: la carga de los runners de las siguientes ejecuciones determinará la espera efectiva.

## Comparación del 22 de diciembre de 2026

Usé diez ejecuciones consecutivas de push a main, todas exitosas en el primer intento, con Playwright 1.65.1 y muestra de `datos-2026-12-21-c00660c`. En cada una descargué los cinco artefactos con `gh run download "$id" -p 'e2e-metricas-*' -D ".cache/serie/$id"`. Los siete primeros identificadores para entrenar, en orden, fueron 50916588648, 50949718033, 50967112315, 50976582338, 50991135976, 51006108115 y 51016302998. Las tres ejecuciones de la tabla de validación se reservaron completas.

Con los pesos de [la base](https://github.com/grunch/caracas/blob/54310c0b0/tools/ci/duraciones.json), `node tools/ci/comparar-tandas.mjs .cache/serie/*` simula cada ejecución con el mismo conjunto de archivos y las mismas duraciones en los tres repartos. La brecha es la diferencia entre la tanda más corta y la más larga. Percentiles por rango más próximo, en segundos.

| Tandas | Máximo p50 | Máximo p95 | Brecha p50 | Brecha p95 |
| ---: | ---: | ---: | ---: | ---: |
| 4 | 2183 | 2767 | 429 | 838 |
| 5 | 2161 | 2478 | 1221 | 1342 |
| 6 | 1442 | 1962 | 416 | 804 |

Cada archivo ocupa una única tanda y se cuentan sus reintentos. Un archivo omitido se asigna según su peso pero aporta cero tiempo de prueba. La suma por ejecución es idéntica en los tres repartos, con mediana de 7713 s. Los informes proceden de máquinas de distinta velocidad. Trasladar un archivo conserva su tiempo observado en la simulación, aunque una máquina diferente podría tardar más o menos.

### Validación con cinco tandas

Regeneré los pesos con `node tools/ci/actualizar-pesos.mjs .cache/serie/{50916588648,50949718033,50967112315,50976582338,50991135976,51006108115,51016302998}` en Bash. Repetí la comparación con los pesos de esta revisión, sin cambiar la cantidad de trabajos.

| Ejecución reservada | Máximo anterior (s) | Máximo nuevo (s) | Brecha anterior (s) | Brecha nueva (s) |
| --- | ---: | ---: | ---: | ---: |
| [51032872039](https://github.com/grunch/caracas/actions/runs/51032872039) | 2478 | 2096 | 1315 | 554 |
| [51074741937](https://github.com/grunch/caracas/actions/runs/51074741937) | 2440 | 2138 | 1342 | 455 |
| [51133700196](https://github.com/grunch/caracas/actions/runs/51133700196) | 1533 | 1366 | 434 | 255 |

La simulación supone inicio simultáneo y excluye preparación, esperas entre archivos y cola de Actions. Una sexta tanda consumiría otra plaza y otra instalación. Falta medir ese costo bajo concurrencia y contrastar los nuevos pesos con ejecuciones posteriores, incluidos los fallos. Si empeora el p95 observado se pueden reponer los pesos anteriores sin cambiar el workflow. La selección de pruebas y el mecanismo de reintento se conservan.
