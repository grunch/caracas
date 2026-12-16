# CI después del reparto por duración

Se examinaron los últimos 100 runs completados de pull requests disponibles el 14 de diciembre de 2026. Hubo 44 éxitos, 5 fallos y 51 cancelaciones. Un fallo de workflow no identifica por sí solo una prueba intermitente. La serie de tiempos toma los veinte éxitos más recientes en primer intento con cinco tandas E2E exitosas. Incluye revisiones de una misma rama. [Consulta de Actions](https://api.github.com/repos/grunch/caracas/actions/workflows/ci.yml/runs?event=pull_request&status=completed&per_page=100).

Todos los valores están en segundos. Espera va desde la creación hasta el fin del último trabajo. Consumo suma las duraciones de todos los trabajos exitosos. Brecha es la diferencia entre las tandas más larga y más corta. Cola inicial va desde la creación hasta el inicio del primer trabajo. Las dos últimas columnas permiten comparar con el corte del issue original.

| Run | Espera | Consumo | Brecha | Cola inicial | Hasta último E2E | Consumo E2E |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [49211502728](https://github.com/grunch/caracas/actions/runs/49211502728) | 2192 | 7166 | 1117 | 2 | 2163 | 6821 |
| [49203352251](https://github.com/grunch/caracas/actions/runs/49203352251) | 3076 | 6506 | 923 | 251 | 3047 | 6105 |
| [49201183959](https://github.com/grunch/caracas/actions/runs/49201183959) | 3132 | 7178 | 1018 | 220 | 3103 | 6790 |
| [49201087651](https://github.com/grunch/caracas/actions/runs/49201087651) | 3427 | 7264 | 1106 | 190 | 3396 | 6849 |
| [49201043591](https://github.com/grunch/caracas/actions/runs/49201043591) | 3182 | 7115 | 1223 | 13 | 3158 | 6765 |
| [49201008513](https://github.com/grunch/caracas/actions/runs/49201008513) | 2455 | 8021 | 1029 | 3 | 2302 | 7672 |
| [49200970923](https://github.com/grunch/caracas/actions/runs/49200970923) | 2504 | 6808 | 1168 | 3 | 2192 | 6472 |
| [49200935397](https://github.com/grunch/caracas/actions/runs/49200935397) | 2407 | 7726 | 1179 | 3 | 2066 | 7394 |
| [49196222419](https://github.com/grunch/caracas/actions/runs/49196222419) | 3450 | 7129 | 1007 | 963 | 3103 | 6788 |
| [49193509738](https://github.com/grunch/caracas/actions/runs/49193509738) | 3319 | 5832 | 129 | 4 | 3286 | 5479 |
| [49193507195](https://github.com/grunch/caracas/actions/runs/49193507195) | 2911 | 6132 | 460 | 3 | 2880 | 5765 |
| [49193503268](https://github.com/grunch/caracas/actions/runs/49193503268) | 3274 | 6874 | 1125 | 3 | 3236 | 6465 |
| [49193498501](https://github.com/grunch/caracas/actions/runs/49193498501) | 3407 | 8343 | 971 | 4 | 3372 | 7992 |
| [49193498332](https://github.com/grunch/caracas/actions/runs/49193498332) | 2490 | 6649 | 1006 | 3 | 2459 | 6285 |
| [49193491957](https://github.com/grunch/caracas/actions/runs/49193491957) | 3040 | 6754 | 750 | 3 | 3014 | 6401 |
| [49183637612](https://github.com/grunch/caracas/actions/runs/49183637612) | 3832 | 7316 | 1101 | 788 | 3809 | 6963 |
| [49183209253](https://github.com/grunch/caracas/actions/runs/49183209253) | 2665 | 6398 | 505 | 86 | 2634 | 6057 |
| [49183198130](https://github.com/grunch/caracas/actions/runs/49183198130) | 3302 | 6779 | 456 | 103 | 3276 | 6384 |
| [49183126925](https://github.com/grunch/caracas/actions/runs/49183126925) | 2631 | 5967 | 529 | 116 | 2597 | 5614 |
| [49183064224](https://github.com/grunch/caracas/actions/runs/49183064224) | 2830 | 6685 | 1123 | 96 | 2803 | 6351 |
| p50 | 3040 | 6808 | 1007 | 4 | 3014 | 6465 |
| p95 | 3450 | 8021 | 1179 | 788 | 3396 | 7672 |

Los percentiles usan el rango más próximo. La espera mediana aún supera la meta de 25 minutos del perfil completo. El diagnóstico inicial registró 2029 s hasta el último E2E y 6437 s de consumo E2E. Con veinte ejecuciones posteriores se obtienen 3014 s y 6465 s respectivamente. Son ventanas de trabajo y máquinas diferentes. [Método y diagnóstico de referencia](https://github.com/grunch/caracas/issues/672).

En la [tanda 2 de #747](https://github.com/grunch/caracas/actions/runs/49270564329/job/151587980392), los dos intentos de actualizar APT fallaron con HTTP 403 en el repositorio externo de Microsoft. Chromium nunca llegó a instalarse. En la imagen efímera Ubuntu 24.04, el paso del navegador utiliza el archivo de orígenes oficial de Ubuntu cuando está presente. Se conserva el segundo intento para fallos transitorios.

## Reintentos por perfil

`node tools/ci/serie.mjs --incidencias intento1.json intento2.json` lee un JSON por intento de GitHub. Cada archivo contiene `run` de la API, con su `id`, `event`, `run_attempt`, `conclusion` y el `perfil` efectivo del log del job resultado si se conoce. Su campo opcional `informes` contiene los objetos de los artefactos e2e-metricas de ese intento. El perfil propuesto puede diferir del efectivo.

Entre [49379172870](https://github.com/grunch/caracas/actions/runs/49379172870) y [49551255850](https://github.com/grunch/caracas/actions/runs/49551255850) se tomaron los veinte runs completados de PR más recientes de esa consulta. Se leyó CI_PLAN en los logs de los jobs resultado exitosos y se descargaron los artefactos disponibles de cada intento.

| Perfil efectivo | Intentos de workflow | Cancelados | Tandas observadas | Pruebas ejecutadas | Omitidas | Reintentos de Playwright | Fallaron y después pasaron |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Completo | 15 | 0 | 75 | 3480 | 15 | 0 | 0 |
| Desconocido | 5 | 5 | 10 | 438 | 2 | 0 | 0 |

Todas las corridas de esta ventana eran primeros intentos. Una prueba que falla y luego pasa dentro de la misma tanda cuenta una vez como intermitente. El denominador comprende las pruebas efectivamente ejecutadas en los informes disponibles, incluso si el workflow terminó cancelado. Los trabajos que se cancelan antes de escribir un informe solo aportan al conteo de intentos de workflow y cancelaciones. La ventana carece de observaciones de perfil parcial identificado.
