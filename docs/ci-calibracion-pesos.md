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
