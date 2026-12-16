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

## Por qué subió la espera hasta el último E2E

La mediana de 3014 s de la serie anterior no muestra que el CI se haya vuelto más lento. Esa serie salió de la ventana con más carga de la semana. Los runs esperaron en cola porque la cuenta ya tenía unos veinte trabajos corriendo. La preparación, la duración de los tests y el reparto no explican la subida. Los runs que no esperaron en cola tardan lo mismo antes y después del reparto.

Medición del 16 de diciembre de 2026, con `gh api repos/grunch/caracas/actions/runs?created=…` y `gh api repos/grunch/caracas/actions/runs/RUN_ID/jobs?filter=all` para todos los runs de CI y Pages creados entre el 9 y el 16 de diciembre. Todos los valores están en segundos. Los percentiles usan el rango más próximo, como en la tabla de arriba. La mediana de 2029 s del issue es el promedio de los dos valores centrales, 1986 y 2071. Con el rango más próximo, esa muestra da 1986 s.

### Descomposición de cada run

Para cada run se toma la tanda E2E que termina última y se descompone su tiempo desde la creación del run:

- **Plan**: el job `Plan de pruebas`, desde la creación del run hasta su fin, incluida su propia cola. Antes de #675 no existía y vale 0.
- **Cola E2E**: desde que GitHub crea el job de esa tanda hasta que arranca (`started_at - created_at`).
- **Preparación**: desde el arranque del job hasta el paso `E2E` (checkout, `npm ci`, muestra y navegador).
- **Tests**: duración del paso `E2E`.

| Muestra | n | Hasta último E2E p50 / p95 | Cola (plan + E2E) p50 / p95 | Plan p50 | Preparación p50 | Tests de la última tanda p50 / p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Diez runs del issue (12-12) | 10 | 1986 / 2464 | 3 / 747 | 0 | 51 | 1703 / 2393 |
| Serie de arriba (14-12, 00:09–04:19) | 20 | 3014 / 3396 | 1078 / 1756 | 34 | 48 | 1929 / 2114 |

La mediana sube 1028 s. La cola sube unos 1075 s, el plan agrega 34 s y la preparación no cambia. Los tests de la última tanda suben 226 s en la mediana, pero bajan 279 s en el p95. Con muestras más amplias de cada periodo, la mediana de los tests no cambia, como se ve más abajo.

### Carga de las dos ventanas

| Ventana | Runs de CI creados | Trabajos corriendo en promedio | Minutos con algún trabajo en cola más de 60 s | Trabajos corriendo al crearse la tanda crítica, p50 | Trabajos en cola delante, p50 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 12-12, 14:00–22:40 (muestra del issue) | 26 en 520 min | 3,7 | 22 de 520 | 6 | 0 |
| 14-12, 00:00–05:00 (serie de arriba) | 49 en 300 min | 13,2 | 122 de 300 | 20 | 12 |

Cuando un job esperó más de 60 s, en 414 de 710 instantes de muestreo cada 30 s había exactamente 20 trabajos corriendo en el repositorio. Esto concuerda con un límite de unos 20 trabajos simultáneos. Los instantes con más de 20 trabajos quedan sin explicar (ver abajo). Cada run completo ocupa hasta siete trabajos a la vez: JS, Python y cinco tandas. Por eso dos runs caben enteros y el tercero ya hace esperar a alguna tanda. En la serie de arriba, la mediana de runs de CI creados en la media hora anterior a cada run, incluido el propio, fue de diez. En la muestra del issue fue de cuatro.

### Comparación con muestras más amplias

Se tomaron todos los runs `pull_request` en primer intento, con resultado `success` y cinco tandas E2E exitosas. **Antes** son los runs sin job de plan, creados entre el 9 y el 12 de diciembre. **Después** son los runs con job de plan, creados entre el 12 de diciembre a las 23:24 y el 16 de diciembre a las 06:57. Un run cuenta como **sin cola** si su plan terminó antes de 60 s y la tanda crítica esperó menos de 60 s.

| Grupo | n | Hasta último E2E p50 / p95 | Tests de la última tanda p50 / p95 | Preparación p50 |
| --- | ---: | ---: | ---: | ---: |
| Antes, todos | 15 | 2039 / 2464 | 1929 / 2393 | 52 |
| Después, todos | 109 | 2107 / 3372 | 1886 / 2086 | 49 |
| Antes, sin cola | 12 | 1986 / 2464 | 1929 / 2393 | 52 |
| Después, sin cola | 56 | 1984 / 2195 | 1895 / 2087 | 47 |
| Después, con cola | 53 | 2527 / 3719 | 1861 / 2082 | 52 |

Antes, 3 de 15 runs esperaron en cola. Después fueron 53 de 109. Por día, la mediana de lo que tarda hasta el último E2E fue de 2093 s el 13, 2597 s el 14, 2045 s el 15 y 1600 s el 16 (n = 30, 37, 27 y 12). Entre el 13 y el 16, solo el 14 tuvo una mediana de cola positiva para la tanda crítica: 454 s.

El p95 sí empeoró, de 2464 s a 3372 s. Pero la muestra de antes tiene solo 15 runs y casi ninguno coincidió con otros. Entre los runs sin cola, el p95 bajó de 2464 s a 2195 s.

### Hipótesis descartadas

- **Preparación.** En las 75 tandas de antes y las 545 de después, la mediana de la preparación fue de 54 y 57 s, la de `npm ci` de 3 y 3 s, la de la muestra de 2 y 2 s y la del navegador de 25 y 29 s. El navegador sube 4 s en la mediana. No alcanza para explicar mil segundos.
- **Duración de los tests y crecimiento de la suite.** La suite pasó de 225 pruebas (issue) a 231 y 233 (informes de la serie). La suma de los cinco pasos `E2E` por run tiene una mediana de 6277 s antes y 6190 s después. Los tests de la última tanda tampoco suben en las muestras amplias.
- **Reparto e histórico.** En los cien informes de la serie, con los pesos de `tools/ci/duraciones.json` de #715 que tenían esos runs, la previsión por tanda va de 893 a 975 s. En 60 de las 100 tandas, la duración real quedó por debajo de 1,2 veces la prevista. En 22 tandas quedó entre 1,2 y 1,7 veces, y en 18 fue de 1,7 veces o más. En una tanda lenta, casi todos sus archivos se vuelven lentos a la vez. Entre los archivos con un peso de al menos 10 s, cuando la tanda tardó más de 2,1 veces lo previsto, entre el 95 % y el 100 % pasaron de 1,5 veces su peso. En las tandas de menos de 1,2 veces, pasó a lo sumo el 5 %. Eso apunta a la velocidad del runner y no a pesos desactualizados. La brecha entre tandas no aumentó: tiene una mediana de 952 s antes y 941 s después. Por eso no se cambia el histórico.
- **Reintentos.** Todos los runs de las dos muestras son primeros intentos. Los cien informes de la serie tienen 0 reintentos de Playwright.
- **Cancelaciones por `concurrency`.** Entre las 00:00 y las 05:00 del 14 de diciembre, los runs cancelados ocuparon 4,6 de 65,8 horas de runner, un 7 %. Los 21 cancelados tenían un run posterior de la misma rama y evento. Sí ocupan lugares mientras corren, pero son una parte menor de la carga. Entre el 13 y el 16 de diciembre representaron el 15 %.

### Qué se podría hacer

No hay un arreglo chico y seguro en el código. La cola depende de cuántos runs coinciden, no de la configuración de un run. Opciones, de menor a mayor alcance:

1. **Espaciar los pushes de los agentes.** La serie salió de ráfagas de PR actualizados casi a la vez. Por ejemplo, seis runs de CI se crearon en 10 s el 14 de diciembre a las 01:42, entre ellos [49193491957](https://github.com/grunch/caracas/actions/runs/49193491957) a [49193509738](https://github.com/grunch/caracas/actions/runs/49193509738). Con más de dos runs completos a la vez, alguna tanda espera. Es una regla de coordinación, no de CI.
2. **Activar perfiles parciales** (fase 4 del issue). Un PR de documentación o de plan no ocuparía cinco tandas.
3. **Revisar el CI completo de cada push a `main`.** Entre el 13 y el 16 de diciembre ocupó el 22 % de las horas de runner: 61,1 h exitosas y 20,1 h canceladas por el push siguiente.
4. **El runner lento**, que no explica la subida pero sí la mitad del camino crítico. Con una previsión de unos 970 s por tanda, la tanda crítica tarda unos 1900 s en la mediana. Pasa porque en cinco tandas suele tocar al menos un runner de 1,4 o 2 veces más lento.

### Qué no se pudo determinar

- El plan de la cuenta y su límite exacto de trabajos simultáneos. La API no muestra el plan del propietario. Las cifras concuerdan con 20 trabajos, pero los instantes con 21 a 26 trabajos no tienen explicación completa. Tampoco se sabe si otros repositorios de la misma cuenta compartieron esos lugares.
- El hardware de los runners lentos. Los informes registran el nombre del runner y la imagen, que es la misma en las cien tandas (`20261129.29.1`), pero no la CPU. Registrar `nproc` y el modelo de CPU en el informe por tanda permitiría confirmarlo.
- Si el job de plan cambia el orden en la cola durante una ráfaga. Ahora las tandas de cada run se crean después de su plan, detrás de los trabajos de otros runs. No se aisló ese efecto.
