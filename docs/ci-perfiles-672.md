# Cobertura de los PR y espera de Playwright en diciembre

Mantener la suite completa. La selección parcial en observación habría perdido [un fallo del cambio de época](https://github.com/grunch/caracas/actions/runs/51204607694/job/158170059458). Pasó al repetirlo. La propuesta de ese intento incluía entrada, marcas, buscador, manzanas modernas, manejar y visor. Este cambio añade capturas de referencia a la base de las propuestas parciales. Conservar el caso real de La Torre permite detectar de nuevo esa espera de 60 segundos sin elevar el límite ni retirar la aserción del plano de 1946. El [otro fallo observado en una propuesta parcial](https://github.com/grunch/caracas/actions/runs/51198934455/job/158139720030) era de conducción y sí habría quedado incluido.

## Dos ventanas de 100 ejecuciones de PR

Se usaron los 100 registros de CI terminados en cada ventana, incluidos los que se cancelaron. Se consultaron los intentos por separado. Para comparar tiempos de éxito se eligieron únicamente primeros intentos con cinco tandas y resultado favorable. Se muestran p50 y p95 en segundos, por el método de rango más próximo. Cada tanda aporta un valor de espera tras plan, preparación y ejecución. Los demás valores son por intento.

| Medida | 13–14 dic | 22–23 dic |
|---|---:|---:|
| Primeros intentos verdes | 44 | 26 |
| Tandas en esos intentos | 220 | 130 |
| Desde crear el run hasta el último trabajo | 2577 / 3756 | 4939 / 6965 |
| Cola inicial | 49 / 1017 | 133 / 2201 |
| Espera tras el plan por tanda | 213 / 1524 | 810 / 4667 |
| Preparación por tanda | 57 / 77 | 46 / 171 |
| Ejecución de Playwright por tanda | 1056 / 2045 | 1592 / 2569 |
| Diferencia entre la más larga y la más corta | 1002 / 1206 | 1147 / 1569 |
| Consumo acumulado de runners por intento | 6891 / 8343 | 8826 / 10358 |
| Tiempo al primer fallo en intentos fallidos | 1249 / 2535 | 5359 / 6774 |

El consumo de esos éxitos sumó 5145,9 y 3878,1 minutos de máquina respectivamente. Cambió el tamaño de la muestra. Tanto el consumo por intento como la espera empeoraron en el segundo corte. La cola y el tiempo de ejecución crecieron a la vez. La carga del repositorio, el contenido de las pruebas y los runners no se controlaron. Los datos no permiten atribuir la diferencia al reparto ni medir el efecto de los nuevos pesos, integrados después de buena parte de esta serie.

## Cobertura observada

| Medida | 13–14 dic | 22–23 dic |
|---|---:|---:|
| Runs exitosos / fallidos / cancelados / omitidos | 47 / 4 / 49 / 0 | 30 / 2 / 32 / 36 |
| Intentos con trabajos disponibles | 96 | 65 |
| Intentos de perfil completo | 84 | 58 |
| Repeticiones del workflow | 4 | 4 |
| Intentos completos con fallo | 8 | 6 |
| Cancelaciones con perfil completo | 29 | 22 |
| Cancelaciones con perfil sin determinar | 12 | 7 |
| Informes de tanda observados | 324 | 216 |
| Pruebas ejecutadas en esos informes | 12922 | 9411 |
| Pruebas omitidas en esos informes | 54 | 144 |
| Reintentos de Playwright en la misma tanda | 0 | 0 |

Se distinguen los reintentos del navegador de las repeticiones del workflow. Un éxito tras repetir un trabajo fallido puede indicar intermitencia aunque el reportero no registre reintentos. Una tanda sin artefacto no acredita ninguna prueba. Los 8 y 39 runs sin trabajos disponibles incluyen cancelaciones y, en el último grupo, 36 omisiones del workflow.

En la segunda ventana hubo 54 propuestas completas, [una documental](https://github.com/grunch/caracas/actions/runs/51183548470) y tres parciales registradas, contando también la repetición de La Torre. Se ejecutó el perfil completo en todas. Para perfiles efectivos parciales y documentales hay cero observaciones verificadas. No se les atribuyen tiempos ni una tasa de intermitencia. Una reducción de cobertura necesita evidencia nueva.

## Cómo repetir la consulta

1. Consultar la [API de CI](https://api.github.com/repos/grunch/caracas/actions/workflows/ci.yml/runs?event=pull_request&status=completed&per_page=100) con el intervalo de creación UTC y paginar hasta cubrir las dos ventanas, de [49381884226](https://github.com/grunch/caracas/actions/runs/49381884226) a [49171068399](https://github.com/grunch/caracas/actions/runs/49171068399) y de [51231723444](https://github.com/grunch/caracas/actions/runs/51231723444) a [51134851661](https://github.com/grunch/caracas/actions/runs/51134851661). El estado y la disponibilidad de datos pueden cambiar con repeticiones posteriores.
2. Por cada intento acceder a `actions/runs/ID/attempts/N` y su colección de jobs. Seleccionar los de ese número de intento y leer el perfil efectivo del CI_PLAN del trabajo resultado. Mantener desconocido si falta. La propuesta se obtiene del resumen cuando está disponible.
3. Unir los JSON de los artefactos e2e-metricas por run, intento y tanda. Usar `incidenciasPorPerfil` de `tools/ci/serie.mjs` para contar pruebas. Para los tiempos, aplicar `tiempos` del mismo módulo y `percentil` de `tools/ci/metricas.mjs` a las listas por campo. El primer fallo toma todos los intentos fallidos del perfil completo. El consumo incluye resultado.
4. Para revertir la ampliación de la propuesta retirar capturas de referencia de la lista básica y su guardia. Con el selector apagado siguen ejecutándose todas las pruebas.
