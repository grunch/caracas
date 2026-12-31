# Playwright al preparar y fusionar un PR

[CI](../.github/workflows/ci.yml) calcula un plan para el diff acumulado. El [planificador](../tools/ci/planificar.mjs) lo calcula al abrir o reabrir el PR y con cada commit. Editar el título o la descripción no crea ninguna ejecución. Tras cambiar la base, cerrar y reabrir el PR para calcularlo de nuevo. El triaje corre por separado.

| Revisión | Navegador | Otras comprobaciones |
|---|---|---|
| PR con código hacia `main`, incluido [el tren](#el-tren) | Ocho tandas completas | Vitest, build, presupuesto y pytest |
| PR apilado, con el perfil de pila activado | Solo los archivos de prueba que cambia. Ninguno, sin Playwright | Las mismas que para código hacia `main` |
| PR que solo toca documentación | Sin Playwright | Solo los tests que leen documentación |
| Push a `main`, manual y nocturna | Ocho tandas completas | Suite completa |
| Contenido que ya pasó la suite completa | Ninguno, enlaza esa ejecución | Ninguna |

El plan de un push a `main` espera 90 s en una sola máquina, salvo que su contenido ya esté probado. Si otra fusión lo cancela durante esa ventana, el push anterior aún no pidió sus ocho máquinas para Chromium. Los PR, el despliegue de Pages y las ejecuciones manuales no esperan. Los trabajos siguen teniendo un límite de 50 minutos y un trabajador por máquina.

## Lo que no se repite

- **El mismo contenido.** Cuando una suite completa termina en verde, el trabajo final deja un [sello](../tools/ci/sello.mjs). Es un artefacto cuyo nombre resume el árbol de git, el release de datos, la muestra, la imagen de la máquina, la versión de Node y el reparto. Si un PR, un push a `main` o la nocturna van a probar exactamente eso, enlazan la ejecución anterior y terminan. Cuenta el contenido y no el commit, porque fusionar un PR que está al día crea un commit nuevo con los mismos archivos.
- **El CI de un PR ya fusionado.** Al fusionar, [cierre.yml](../.github/workflows/cierre.yml) corta la ejecución que siga en marcha. Lo que entró se prueba en el push a `main`.

El sello dura 14 días y solo vale si viene de una ejecución de este repositorio que terminó en verde. Si no se puede comprobar, se prueba todo y la ejecución lleva un aviso con el motivo. Una ejecución manual nunca lo usa.

El plan corre antes de `npm ci`: baja la muestra y busca el sello sin ningún paquete instalado. Lo cuida `tests/unit/ci-sin-dependencias.test.js`.

El 31 de diciembre de 2026, 23 de los 29 pushes a `main` repitieron el contenido que acababa de pasar en su PR, con 43,6 de sus 56,4 horas de máquina. De los 45 PR anteriores, 30 se fusionaron antes de que terminara su CI, que gastó otras 86 horas después de la fusión.

## El tren

Una pila se prueba y se fusiona entera, con una sola suite completa. El número es el del último PR de la pila. Necesita `gh` con sesión iniciada y git 2.38 o posterior.

```sh
node tools/ci/tren.mjs 1235              # ensaya: qué PR entran, qué le falta a cada uno y dónde chocan
node tools/ci/tren.mjs 1235 --armar      # junta la pila en la rama tren/1235 y abre su PR en borrador
node tools/ci/tren.mjs 1235 --fusionar   # con «resultado para main» en verde, fusiona todo
```

- **Armar** fusiona cada rama sobre `main`, en orden, y sube solo la rama del tren. No toca las ramas de la pila ni el directorio de trabajo. Si después cambia un PR o `main`, repetirlo suma lo nuevo y vuelve a correr el CI. Si nada cambió, no corre nada. Con varios números junta varias pilas o PR sueltos.
- **Un check en rojo se mira antes de fusionar.** El CI del tren no dice por qué falló el de un PR. `--armar` anota en la descripción del tren cada corrida en rojo de sus PR, con una casilla. `--fusionar` se detiene hasta que alguien escriba la causa al final de la línea y marque la casilla. Si se repite cualquiera de sus trabajos y vuelve a fallar, `--armar` pone la casilla otra vez vacía.
- **Si `main` avanza después de armar**, `--fusionar` se detiene, porque la suma no se ha probado. `--armar` la prueba con otra suite. `--fusionar --sin-probar-la-suma` deja esa prueba para el push a `main`; antes conviene correr los tests unitarios sobre la suma. El #489, probado sobre un `main` viejo, ya lo dejó en rojo una vez.
- **Un choque con `main`** se resuelve una sola vez, en la rama del tren. El comando da los pasos.
- **Si un PR sale de la pila** después de armar, el comando pide rehacer el tren, porque su rama ya lleva esos cambios. Tampoco acepta commits subidos directamente a la rama del tren.
- **Si el CI falla**, se arregla en el PR que corresponde y se arma de nuevo. Una tanda que agotó el tiempo se repite con `gh run rerun <id> --failed`, sin subir otro commit.
- **Fusionar** exige que cada PR esté completo (`calidad:ok` e hilos resueltos), que cada check en rojo tenga su causa escrita, que el tren lleve su última versión y que el CI esté en verde. Pasa todas las bases a `main` y fusiona el tren con un commit de fusión. GitHub marca cada PR como fusionado, porque su última versión ya está en `main`. El comando no sabe si los revisores automáticos terminaron: hay que comprobarlo antes.

**Nunca squash ni rebase en un PR que tiene otro encima.** Los dos copian los cambios en un commit nuevo que la rama de arriba no conoce, y git encuentra lo mismo hecho dos veces. Por eso chocaron los #1216, #1217, #1224, #1225, #1226 y #1228. En esa misma pila, ningún PR chocó después de un commit de fusión.

La [cola de fusión](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request-with-a-merge-queue) de GitHub haría algo parecido, pero solo existe en repositorios de organizaciones. Sus [pilas de PR](https://docs.github.com/en/pull-requests/reference/stacked-pull-requests) piden una historia lineal, es decir, reescribir ramas ya publicadas.

## Cuándo se puede fusionar

El trabajo final se llama **resultado para main** únicamente en las ejecuciones de PR dirigidas a `main` que procesan un cambio. Las demás bases muestran **resultado preliminar**. La regla de `main` mira la última ejecución del CI sobre el commit. Hasta diciembre de 2026, editar la descripción creaba otra con todo omitido y GitHub rechazaba la fusión aunque el CI estuviera en verde; por eso el CI ya no escucha `edited`. Antes de integrar, comprobar el destino, la revisión actual y el resultado definitivo. Si se redirige una rama y falta el nuevo resultado, no usar el de la pila. Reabrir el PR o actualizar la rama para disparar el plan.

La [validación final](../tools/ci/resultado.mjs) rechaza el perfil de pila para `main`. Verifica los trabajos, la muestra, la versión de Playwright, el SHA, la ejecución y la cobertura exacta del inventario previsto. En una pila exige además al menos un caso aprobado por archivo seleccionado. Los informes indican omisiones y la prueba en curso si se interrumpe una tanda.

### Activación y reversión

Las variables son de Actions en el repositorio. La configuración inicial habilita solo la selección documental. El perfil de pila requiere un paso administrativo independiente.

1. Verificar en un PR hacia `main` que se publica **resultado para main**. Antes de exigirlo, actualizar los PR abiertos que aún usan el nombre anterior.
2. Proteger `main` exigiendo **resultado para main** de GitHub Actions. Comprobar que un resultado preliminar por sí solo no permite integrar y que editar la descripción no invalida una ejecución. Mantener el perfil de pila apagado hasta entonces.
3. Poner `CI_PERFILES=documentacion,pila`. Verificar en una pila que el hijo obtiene el resultado preliminar y que, al cambiar su base a `main` y reabrirlo, se exige la nueva ejecución definitiva.
4. Para desactivar solo la pila, volver a `CI_PERFILES=documentacion`. Para desactivar toda selección, usar `CI_SELECTIVO=false`. `CI_FORZAR=true` también evita los sellos y la espera de los pushes. `CI_TANDAS=6` devuelve los PR completos al reparto anterior. Las variables afectan a los planes nuevos.

## Cobertura y límites

El perfil documental vale para cualquier PR cuyos archivos sean todos `.md`, estén donde estén, o imágenes y videos de `docs/`, también si se borran o se mueven. Corre los tests de `tests/unit` que nombran algún `.md` o `docs/capturas`; el workflow los busca, así que un test nuevo entra solo. Si lo lee a través de otro módulo, nombrar el documento en un comentario del test. Con cualquier otro archivo en el PR, uno eliminado o movido, un diff incompleto, un error de la API o cambios de infraestructura, dependencias y helpers compartidos llevan al plan completo. El antiguo valor `parcial` de la variable de perfiles no activa recortes.

En un PR apilado, el [selector](../tools/ci/plan.mjs) elige los archivos `.spec.js` que el PR agrega o cambia, unos cuatro por máquina y hasta ocho máquinas. Un fallo en otra prueba aparece recién en la suite completa, cuando el cambio va hacia `main`. Se decidió así porque entre el 29 y el 31 de diciembre de 2026 las tandas preliminares no encontraron ningún fallo, y los cuatro de Playwright en las pilas salieron de suites completas. Una propuesta en observación queda registrada aunque se ejecute la suite completa.

Para verificar el reparto local sin abrir Chromium, desde la raíz:

```sh
CI=1 CI_PLAN='{"perfil":"completo","archivos":[],"tandas":[1,2,3,4,5,6,7,8]}' node tools/ci/playwright.mjs --verificar
npx vitest run tests/unit/ci-*.test.js
```

## Máquinas lentas

Las máquinas de GitHub no son iguales. En 578 tandas del 31 de diciembre de 2026, la más lenta tardó 2,1 veces lo normal y una de cada diez pasó de 1,6. Ese día, casi todos los fallos de las E2E fueron tests que se agotaron por eso, sin que fallara ninguna comprobación.

- **El tope de un test** es al menos 2,5 veces lo que tarda en una máquina normal. El del CI son 240 s; los tests más largos lo amplían con `test.setTimeout`.
- **Un test que dibuja muchos cuadros** puede dibujar con menos píxeles en el CI, si no comprueba ninguno: `window.lab.acabado.escalar(.35)`. Lo hace `cobertura-urbana.spec.js`, que tardaba 12 de los 15 minutos que tenía.
- **Las tandas son ocho**, también en `main`. Con seis, la más larga dura unos 31 minutos en una máquina normal y pasa del tope de 50 del trabajo en una lenta. Con ocho, unos 23. `CI_TANDAS=6` vuelve a seis.

Si aun así una tanda agota el tiempo, `gh run rerun <id> --failed` la repite en otra máquina.

## Cómo se eligieron los pesos

El peso de un archivo es lo que tarda en una máquina normal. `tools/ci/actualizar-pesos.mjs` divide el tiempo de cada informe por la lentitud de su máquina, que calcula comparando sus tests con la mediana de esos mismos tests en los demás informes. Por eso sirve cualquier corrida, también las de PR y las incompletas. Un archivo sin peso ocupa el percentil 75 y desarma el reparto: hay que recalcular cuando entran tests nuevos.

```sh
for id in 53004403664 53020764146 53033476475; do gh run download $id -p 'e2e-metricas-*' -D .cache/pesos/$id; done
node tools/ci/actualizar-pesos.mjs .cache/pesos > /tmp/duraciones.json   # revisar el diff y copiarlo a tools/ci/duraciones.json
```

Los pesos vigentes salen de 185 informes de 28 corridas del 31 de diciembre de 2026. Trece archivos no tenían peso. Duración de la tanda más larga, en minutos, calculada con esos mismos tiempos:

| Reparto | En una máquina normal | En una de cada diez | En la más lenta |
|---|---:|---:|---:|
| 8 tandas, pesos anteriores | 38 | 60 | 79 |
| 8 tandas, pesos nuevos y `cobertura-urbana` aligerado | 23 | 37 | 49 |
| 6 tandas, pesos nuevos y `cobertura-urbana` aligerado | 31 | 50 | 65 |

La tabla se calculó con 380 s para `cobertura-urbana`, una estimación. Su peso vigente, 205 s, ya se midió en el CI: 152 s en una máquina de 0,79 y 335 s en una de 1,56. El primer tren ([#1242](https://github.com/grunch/caracas/pull/1242)) confirmó el reparto: sus ocho tandas equivalen a entre 20 y 25 minutos en una máquina normal, y las dos que cayeron en máquinas de 1,6 y 1,7 terminaron en 40.

### Calibración anterior

Se usaron los cinco informes de cada push exitoso a `main` de 51983971410, 52036220356, 52131345485 y 52153560201. Los cuatro y los dos reservados para verificar comparten la misma muestra. Para repetir, descargar con `gh run download ID -p 'e2e-metricas-*' -D .cache/pesos/ID` y pasar los cuatro directorios de entrenamiento al generador de entonces, que solo admitía corridas completas de `main`. El reparto conserva cada archivo entero y asigna el percentil 75 a los que carecen de medidas.

Duración máxima simulada en segundos, conservando el tiempo por archivo del informe de validación. Los archivos íntegramente omitidos cuentan con cero segundos. Se excluyen la cola y la preparación.

| Push reservado | 6 con pesos anteriores | 6 con pesos nuevos | 8 con pesos anteriores | 8 con pesos nuevos |
|---|---:|---:|---:|---:|
| [52317701054](https://github.com/grunch/caracas/actions/runs/52317701054) | 1627 | 1606 | 1326 | 1287 |
| [52359373533](https://github.com/grunch/caracas/actions/runs/52359373533) | 1579 | 1548 | 1203 | 1125 |

Estas simulaciones no predicen la velocidad de cada máquina. Para evaluar el cambio en vivo, separar los perfiles, las ejecuciones concurrentes y los reintentos. Comparar desde creación hasta resultado, tiempo al primer fallo, consumo por fusión, cancelaciones, omisiones y topes de tiempo. En pilas, medir también hasta la fusión del último PR. Si con ocho tandas empeora el p95 en ráfagas o el coste por suite sube más del 5 %, volver a seis y revisar la cola.
