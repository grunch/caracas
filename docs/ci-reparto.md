# Revisión del reparto E2E (#672)

Muestra descriptiva de PR verdes antes de #674 y después de #677.
Segundos entre primera y última línea fechada de los logs de los jobs,
suma de esas duraciones y diferencia entre la mayor y menor tanda.
Excluye la cola previa al primer job. No es tiempo facturado ni un ensayo controlado.

| PR | Intervalo | Suma | Brecha |
|---|---:|---:|---:|
| [#664](https://github.com/grunch/caracas/actions/runs/48990439205) | 2524 | 7485 | 1624 |
| [#665](https://github.com/grunch/caracas/actions/runs/48990325993) | 1687 | 6643 | 804 |
| [#666](https://github.com/grunch/caracas/actions/runs/48990430220) | 2304 | 6157 | 1284 |
| [#684](https://github.com/grunch/caracas/actions/runs/49127901528) | 1163 | 5480 | 153 |
| [#685](https://github.com/grunch/caracas/actions/runs/49119421453) | 1383 | 5709 | 478 |
| [#690](https://github.com/grunch/caracas/actions/runs/49136182986) | 1765 | 6863 | 671 |
| [#707](https://github.com/grunch/caracas/actions/runs/49148798724) | 2161 | 6782 | 1078 |

## Pesos

Materializar los cinco artefactos e2e-metricas por ejecución en directorios separados.
Usar solo pushes completos de main. Playwright 1.65.1, huella de datos 28f4c25e.
Ejecutar `node tools/ci/actualizar-pesos.mjs 49095796490 49127080494`.
Se conserva la mediana inferior del script y se excluyen reintentos y omisiones.
La tercera ejecución queda fuera del cálculo.

| Ejecución | Intentos | Mayor tanda antes | Mayor tanda con pesos nuevos |
|---|---:|---:|---:|
|[49095796490](https://github.com/grunch/caracas/actions/runs/49095796490)|229|1888|1264|
|[49127080494](https://github.com/grunch/caracas/actions/runs/49127080494)|230|1100|1066|
|[49149599351](https://github.com/grunch/caracas/actions/runs/49149599351)|231|1803|1380|

Simulación por ejecución. Pasar todos los archivos de intentos a `repartir` con 5 grupos,
sumar en cada uno las duraciones por archivo de `resumen(intentos)` (cero si todos omitidos)
y tomar el máximo. Excluye arranque y variación del runner. La mejora debe comprobarse
en nuevas ejecuciones. Para revertir restaurar duraciones.json del padre.
El selector sigue en observación. Esto no acredita veinte comparaciones por perfil.

`node tools/ci/serie.mjs *.json` agrega p50/p95 de brecha entre jobs completos y tiempo
hasta el cierre del primer paso o job fallido del intento. Para el instante de la primera
aserción fallida consultar el reportero de Playwright. Ausencias se excluyen de los percentiles.
