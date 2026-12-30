# Playwright al preparar y fusionar un PR

[CI](../.github/workflows/ci.yml) calcula un plan para el diff acumulado. El [planificador](../tools/ci/planificar.mjs) lo calcula al abrir o reabrir el PR y con cada commit. Editar el título o la descripción no crea ninguna ejecución. Tras cambiar la base, cerrar y reabrir el PR para calcularlo de nuevo. El triaje corre por separado.

| Revisión | Navegador | Otras comprobaciones |
|---|---|---|
| PR con código hacia `main` | Ocho tandas completas | Vitest, build, presupuesto y pytest |
| PR apilado, con el perfil de pila activado y cambios reconocidos | Dos tandas preliminares | Las mismas que para código hacia `main` |
| PR que solo toca archivos `.md` | Sin Playwright | Solo los tests que leen Markdown |
| Push a `main`, manual y nocturna | Seis tandas completas | Suite completa. La nocturna admite el sello previo del mismo entorno y datos |

El plan de un push a `main` espera 90 s en una sola máquina. Si otra fusión lo cancela durante esa ventana, el push anterior aún no pidió sus seis máquinas para Chromium. Los PR, el despliegue de Pages y las ejecuciones manuales no esperan. Los trabajos siguen teniendo un límite de 50 minutos y un trabajador por máquina.

## Cuándo se puede fusionar

El trabajo final se llama **resultado para main** únicamente en las ejecuciones de PR dirigidas a `main` que procesan un cambio. Las demás bases muestran **resultado preliminar**. La regla de `main` mira la última ejecución del CI sobre el commit. Hasta diciembre de 2026, editar la descripción creaba otra con todo omitido y GitHub rechazaba la fusión aunque el CI estuviera en verde; por eso el CI ya no escucha `edited`. Antes de integrar, comprobar el destino, la revisión actual y el resultado definitivo. Si se redirige una rama y falta el nuevo resultado, no usar el de la pila. Reabrir el PR o actualizar la rama para disparar el plan.

La [validación final](../tools/ci/resultado.mjs) rechaza el perfil parcial para `main`. Verifica los trabajos, la muestra, la versión de Playwright, el SHA, la ejecución y la cobertura exacta del inventario previsto. En una pila exige además al menos un caso aprobado por archivo seleccionado. Los informes indican omisiones y la prueba en curso si se interrumpe una tanda.

### Activación y reversión

Las variables son de Actions en el repositorio. La configuración inicial habilita solo la selección documental. El perfil de pila requiere un paso administrativo independiente.

1. Verificar en un PR hacia `main` que se publica **resultado para main**. Antes de exigirlo, actualizar los PR abiertos que aún usan el nombre anterior.
2. Proteger `main` exigiendo **resultado para main** de GitHub Actions. Comprobar que un resultado preliminar por sí solo no permite integrar y que editar la descripción no invalida una ejecución. Mantener el perfil de pila apagado hasta entonces.
3. Poner `CI_PERFILES=documentacion,pila`. Verificar en una pila que el hijo obtiene el resultado preliminar y que, al cambiar su base a `main` y reabrirlo, se exige la nueva ejecución definitiva.
4. Para desactivar solo la pila, volver a `CI_PERFILES=documentacion`. Para desactivar toda selección, usar `CI_SELECTIVO=false`. `CI_FORZAR=true` también evita la reutilización nocturna y la espera de los pushes. `CI_TANDAS=6` devuelve los PR completos al reparto anterior. Las variables afectan a los planes nuevos.

## Cobertura y límites

El perfil documental vale para cualquier PR cuyos archivos sean todos `.md`, estén donde estén, también si se borran o se mueven. Corre los tests de `tests/unit` que nombran algún `.md`; el workflow los busca, así que un test nuevo entra solo. Si lo lee a través de otro módulo, nombrar el documento en un comentario del test. Con cualquier otro archivo en el PR, uno eliminado o movido, un diff incompleto, un error de la API o cambios de infraestructura, dependencias y helpers compartidos llevan al plan completo. El antiguo valor `parcial` de la variable de perfiles no activa recortes.

El [selector](../tools/ci/plan.mjs) reconoce una pila cuando otro PR abierto del mismo repositorio tiene como cabeza exactamente la rama y el SHA de la base. Comprueba entrada, marcas, buscador, manzanas modernas y capturas de referencia, incluidas las de 1946. Suma los archivos de prueba modificados y las áreas reconocidas. Si el máximo previsto en dos tandas supera el del reparto completo, faltan los pesos o se pide reparto nativo, se ejecuta todo. Un fallo fuera de esa selección puede aparecer recién al redirigir la rama. Una propuesta en observación queda registrada aunque se ejecute la suite completa.

Para verificar el reparto local sin abrir Chromium, desde la raíz:

```sh
CI=1 CI_PLAN='{"perfil":"completo","archivos":[],"tandas":[1,2,3,4,5,6,7,8]}' node tools/ci/playwright.mjs --verificar
npx vitest run tests/unit/ci-*.test.js
```

## Cómo se eligieron los pesos

Se usaron los cinco informes de cada push exitoso a `main` de 51983971410, 52036220356, 52131345485 y 52153560201. Los cuatro y los dos reservados para verificar comparten la misma muestra. Para repetir, descargar con `gh run download ID -p 'e2e-metricas-*' -D .cache/pesos/ID` y pasar los cuatro directorios de entrenamiento a `CI_TANDAS_HISTORICAS=5 node tools/ci/actualizar-pesos.mjs`. El reparto conserva cada archivo entero y asigna el percentil 75 a los que carecen de medidas.

Duración máxima simulada en segundos, conservando el tiempo por archivo del informe de validación. Los archivos íntegramente omitidos cuentan con cero segundos. Se excluyen la cola y la preparación.

| Push reservado | 6 con pesos anteriores | 6 con pesos nuevos | 8 con pesos anteriores | 8 con pesos nuevos |
|---|---:|---:|---:|---:|
| [52317701054](https://github.com/grunch/caracas/actions/runs/52317701054) | 1627 | 1606 | 1326 | 1287 |
| [52359373533](https://github.com/grunch/caracas/actions/runs/52359373533) | 1579 | 1548 | 1203 | 1125 |

Estas simulaciones no predicen la velocidad de cada máquina. Para evaluar el cambio en vivo, separar los perfiles, las ejecuciones concurrentes y los reintentos. Comparar desde creación hasta resultado, tiempo al primer fallo, consumo por fusión, cancelaciones, omisiones y topes de tiempo. En pilas, medir también hasta la fusión del último PR. Si con ocho tandas empeora el p95 en ráfagas o el coste por suite sube más del 5 %, volver a seis y revisar la cola.
