# Tandas de Playwright con PR simultáneos

## Seis tandas desde el 28 de diciembre de 2026

La suite creció y la tanda más lenta volvió a rozar el tope de 50 minutos. En 24 corridas de PR con las cinco tandas terminadas, la peor duró 42,5 minutos de mediana y 49,4 en el p95. En 17 pasó de 40 minutos y en una el tope cortó dos tandas ([52387391036](https://github.com/grunch/caracas/actions/runs/52387391036)). Dos días antes ya había cortado la tanda 5 de otra, sin que fallara ninguna prueba ([52002401484](https://github.com/grunch/caracas/actions/runs/52002401484)).

Se simuló el reparto con las diez últimas corridas verdes de `main`. Los tiempos salen de los registros de cada trabajo, entre inicios consecutivos de pruebas, porque los informes no estaban al alcance. Minutos de prueba de la tanda más lenta, sin preparación ni cola. Las tres corridas son las que no se usaron para recalibrar:

| Ejecución | 5, pesos actuales | 6, pesos actuales | 5, recalibrados | 6, recalibrados |
| --- | ---: | ---: | ---: | ---: |
| [52153560201](https://github.com/grunch/caracas/actions/runs/52153560201) | 46,2 | 27,2 | 31,8 | 25,7 |
| [52317701054](https://github.com/grunch/caracas/actions/runs/52317701054) | 46,2 | 27,1 | 30,4 | 25,5 |
| [52359373533](https://github.com/grunch/caracas/actions/runs/52359373533) | 31,9 | 26,3 | 29,6 | 24,6 |

Seis tandas dan el margen sin tocar los pesos, a cambio de una plaza y una preparación más por corrida. Los pesos también están viejos: once archivos no tienen ninguno y `cielo.spec.js` pesa 179 s y tarda 417. Recalibrarlos es el paso siguiente, con seis informes por corrida.

La simulación conserva el tiempo que cada archivo tuvo en su máquina. En una más lenta tardaría más. Lo que sigue es la medición anterior, con cinco.

## Decisión del 22 de diciembre

Mantener cinco tandas por ahora. En la simulación con 20 plazas, pasar de cinco a cuatro baja la mediana unos 9 minutos. Con 16 plazas aumenta 8 minutos. La preparación se repite por tanda y la ventaja de dividir el trabajo depende de cuántas puedan avanzar a la vez.

## Qué se midió

En el [grupo de 12 PR del 22 de diciembre](tiempos-ci-672.md) hubo como máximo 20 trabajos E2E simultáneos. Conté cada intervalo desde `started_at` hasta `completed_at`, sin incluir el instante final. El máximo observado sirve para el escenario de referencia. La capacidad disponible para Playwright varía cuando se ejecutan otras tareas.

Para repetir el recuento, obtener los trabajos del primer intento con `gh api repos/grunch/caracas/actions/runs/ID/attempts/1/jobs` y filtrar los que empiezan por «E2E (». Los identificadores son 51134831448, 51134836097, 51134839231, 51134851661, 51134856786, 51134859920, 51134869184, 51134873033, 51134878184, 51134885035, 51134890672 y 51134896771.

## Qué se simuló

Se reutilizan los [diez informes completos de main](ci-calibracion-pesos.md), con los pesos recalibrados. Cada ejecución aporta sus archivos, omisiones, reintentos y duraciones. Las diez se ponen en cola juntas, como diez PR listos tras el plan. El orden de llegada se rota diez veces. Las cien observaciones por escenario proceden de diez muestras. Siete se usaron en el ajuste de pesos.

```sh
for plazas in 10 16 20
do
  node tools/ci/colas.mjs "$plazas" 52 .cache/serie/*
done
node tools/ci/colas.mjs 20 307 .cache/serie/*
```

Cada plaza atiende una tanda a la vez. Se encolan juntas las tandas de cada PR en orden numérico. Se suman 52 segundos de preparación por tanda, la mediana del grupo de diciembre. El escenario adverso aplica el p95 de preparación (307 s) a todas. Cada celda refleja p50 y p95 en segundos. La espera llega al inicio de la última tanda del PR. El final corresponde a la última en terminar. El consumo suma el tiempo de las máquinas, incluida la preparación.

| Plazas | Preparación | Tandas | Espera | Final | Consumo |
|---:|---:|---:|---:|---:|---:|
| 10 | 52 | 4 | 2622 / 6801 | 4801 / 8754 | 7921 / 9706 |
| 10 | 52 | 5 | 3453 / 7085 | 5093 / 8825 | 7973 / 9758 |
| 10 | 52 | 6 | 3446 / 7354 | 5115 / 8854 | 8025 / 9810 |
| 16 | 52 | 4 | 1868 / 3985 | 3951 / 6160 | 7921 / 9706 |
| 16 | 52 | 5 | 1727 / 4360 | 3464 / 5965 | 7973 / 9758 |
| 16 | 52 | 6 | 1700 / 4325 | 3355 / 5779 | 8025 / 9810 |
| 20 | 52 | 4 | 0 / 2532 | 2622 / 4755 | 7921 / 9706 |
| 20 | 52 | 5 | 1583 / 3200 | 3183 / 5050 | 7973 / 9758 |
| 20 | 52 | 6 | 1405 / 3261 | 2981 / 4613 | 8025 / 9810 |
| 20 | 307 | 4 | 0 / 2787 | 2877 / 5265 | 8941 / 10726 |
| 20 | 307 | 5 | 1838 / 3710 | 3693 / 5815 | 9248 / 11033 |
| 20 | 307 | 6 | 1660 / 3771 | 3491 / 5378 | 9555 / 11340 |

La simulación omite el despacho interno de GitHub, los otros trabajos del plan y la variación de capacidad durante la tanda. El p95 de seis tandas con 20 plazas sube por encima del de cuatro al aplicar la preparación adversa. Antes de cambiar el workflow conviene medir los perfiles efectivos por separado y seguir contando cancelaciones y fallos.
