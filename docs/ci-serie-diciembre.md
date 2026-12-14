# CI después del reparto por duración

Diez ejecuciones exitosas consecutivas del workflow ci.yml en pull requests, seleccionadas el 14 de diciembre de 2026 por fecha decreciente. Todas terminaron en su primer intento con cinco tandas de Playwright. La muestra incluye varias revisiones de una misma rama. Permite describir la espera de estos PR. No permite estimar la tasa de fallos ni el efecto causal del reparto.

Tiempos en segundos. Espera va desde la creación hasta el fin del último trabajo. Consumo suma la duración de todos los trabajos exitosos. Brecha es la diferencia entre la tanda E2E más larga y la más corta. Cola inicial va desde la creación hasta el inicio del primer trabajo.

| Ejecución | Espera | Consumo | Brecha | Cola inicial |
| --- | ---: | ---: | ---: | ---: |
| [49211502728](https://github.com/grunch/caracas/actions/runs/49211502728) | 2192 | 7166 | 1117 | 2 |
| [49203352251](https://github.com/grunch/caracas/actions/runs/49203352251) | 3076 | 6506 | 923 | 251 |
| [49201183959](https://github.com/grunch/caracas/actions/runs/49201183959) | 3132 | 7178 | 1018 | 220 |
| [49201087651](https://github.com/grunch/caracas/actions/runs/49201087651) | 3427 | 7264 | 1106 | 190 |
| [49201043591](https://github.com/grunch/caracas/actions/runs/49201043591) | 3182 | 7115 | 1223 | 13 |
| [49201008513](https://github.com/grunch/caracas/actions/runs/49201008513) | 2455 | 8021 | 1029 | 3 |
| [49200970923](https://github.com/grunch/caracas/actions/runs/49200970923) | 2504 | 6808 | 1168 | 3 |
| [49200935397](https://github.com/grunch/caracas/actions/runs/49200935397) | 2407 | 7726 | 1179 | 3 |
| [49196222419](https://github.com/grunch/caracas/actions/runs/49196222419) | 3450 | 7129 | 1007 | 963 |
| [49193509738](https://github.com/grunch/caracas/actions/runs/49193509738) | 3319 | 5832 | 129 | 4 |
| p50 | 3076 | 7129 | 1029 | 4 |
| p95 | 3450 | 8021 | 1223 | 963 |

Con diez observaciones, el p95 por rango más próximo coincide con el máximo. Las dependencias del trabajo final explican por qué su hora de inicio respecto a la creación no mide por sí sola la cola inicial. El informe tools/ci/serie.mjs conserva ambas medidas. La mediana de espera de esta muestra supera la meta de 25 minutos del perfil completo. La referencia del issue mide hasta el último E2E y su consumo suma solo E2E, por lo que una comparación de ahorro exige igualar esos cortes. [Metodología y referencia inicial](https://github.com/grunch/caracas/issues/672).
