# Cuánto tarda el visor en Playwright

Conservar `visor.spec.js` en un archivo. Cambiar el tamaño de tres pruebas de interacción y esperar señales de la aplicación donde antes se dormía un tiempo fijo. Mantener cinco tandas y un trabajador por tanda.

## Reparto de los archivos

Usé los informes `e2e-metricas-*` de 26 primeros intentos verdes del perfil completo de los días 22 y 23 de diciembre. Cada intento aporta las cinco tandas. Según los tiempos de Playwright, el archivo del visor ocupa 519 s de mediana y 844 s en p95. Lo más lento es mostrar y ocultar los nombres de calles de Hoy (76 y 133 s). La línea de tiempo (30 y 55 s) y la prueba de la leyenda de Hoy (28 y 55 s) siguen necesitando el render normal.

Para ensayar la división, agrupé los intentos por archivo y sumé `ms`. Los diez primeros runs por ID dan el peso de cada archivo en segundos, mediana redondeada al entero con mínimo 1. Los siguientes 16 quedan para comprobar la propuesta. Apliqué [repartir](../tools/ci/repartir.mjs) con cinco tandas a los archivos presentes en cada ejecución, conservando todos los tiempos observados. Para cada tanda redondeé la suma de segundos de sus casos al entero. La brecha es la diferencia entre la más lenta y la más rápida.

| Agrupación del visor | Máximo p50 / p95 (s) | Brecha p50 / p95 (s) |
|---|---:|---:|
| Un archivo | 1902 / 2148 | 381 / 543 |
| Separar Hoy y la tecla H | 1889 / 2231 | 371 / 689 |
| Separar además las pruebas de escena | 1887 / 2193 | 298 / 503 |

En los títulos originales, el grupo de Hoy se selecciona con `/hoy|la H /`. Entre los demás, el de escena con `/árboles|relieve|material|teselas|máscara|Jesurún|índice/`. Dividir ahorraría entre 13 y 15 segundos de mediana, pero aumentaría el p95 entre 45 y 83 segundos. Con 16 muestras el p95 es el máximo y depende mucho de una ejecución. Es una simulación de ejecución, sin efectos de caché al cambiar el orden, instalación ni espera de runners. La [simulación de colas](ci-colas.md) estudia esa espera aparte.

Runs de entrenamiento y prueba para reproducir el reparto con los informes originales mientras estén disponibles en Actions.

```text
51134851661 51134859920 51134869184 51134873033 51134890672
51134896771 51157402646 51183548470 51185109403 51185279294

51187465454 51193256016 51196110441 51197040631
51197594732 51198846302 51199442715 51199558111
51201402411 51203338888 51204860502 51206095396
51206865895 51207926936 51210546588 51211869489
```

## Ensayo local en Chromium

Ejecuté en un trabajador con render por software y datos completos del 22 de diciembre las mismas aserciones de Espacio sobre un botón, H con el foco en un botón y aparición y desaparición de nombres de calles. Alterné el orden de las configuraciones (ABC, BCA, CAB) y barajé los tres casos dentro de cada bloque con Python y semilla 672. Cada prueba empezó en su propia página. Las 27 pasaron sin omisiones ni reintentos.

| Configuración | Tres sumas de tiempos de los casos (s) | Mediana (s) |
|---|---:|---:|
| A · 1280 × 720 | 127, 70, 76 | 76 |
| B · 800 × 600 | 77, 75, 64 | 75 |
| C · 800 × 600, movimiento reducido, liviano y sombras apagadas | 68, 61, 55 | 61 |

El orden de las columnas corresponde a las tres vueltas. Hubo carga concurrente en la máquina. El primer bloque de A fue el más lento. Se conserva C para estos tres casos. No se atribuye el ahorro a una opción concreta ni se extrapola a GitHub. Las otras 16 pruebas conservan su configuración, incluidas las de textura, cambio de época, aspecto adaptable, shader y giro en la vitrina.

Se mantienen las comprobaciones de foco, alternancia con el teclado, rótulos visibles, eventos del puntero y retirada de los rótulos. La prueba de vialidad sigue abriendo Hoy con el ratón. Para la vitrina se comprueba el giro antes del primer movimiento y la estabilidad de la orientación tras pedir nuevos dibujos.

## El puente Sucre y el piloto colonial

En el [primer intento de la avenida Sucre](https://github.com/grunch/caracas/actions/runs/51240253480/attempts/1) se agotaron los 180 segundos de dos pruebas, la de balcones al volver a 1772 y la del puente al pedir un render en uno de los seis cortes. La prueba del puente volvió a agotar el plazo en el [primer intento del visor](https://github.com/grunch/caracas/actions/runs/51243089650/attempts/1). El cambio de teclado no intervenía en esas pruebas.

En estos dos archivos se dibuja a 640 × 360 conservando 1280 × 720 como pantalla del navegador. La relación de aspecto es la misma y el criterio de calidad de `src/main.js` sigue leyendo el mismo lado corto de `screen`. Se mantiene la velocidad de la ola, los materiales y la generación de geometría. El archivo de balcones sigue probando nivel cercano, desaparición a distancia y regreso a 1772. El del puente sigue recorriendo las seis épocas, comprobando los apoyos, la vida y la relación con las casas y las manzanas.

En Chromium local con los datos completos, el archivo de balcones tardó 1,4 min y las tres pruebas del puente 2,0 min con el tamaño original en la rama de la avenida. Con el lienzo menor en esta rama, los dos casos que excedieron el límite en Actions pasaron en 49,4 y 55,4 s respectivamente. La muestra local es una corrida de cada caso sobre ramas distintas. No permite estimar por sí sola la tasa de fallos. Para revertir este ajuste, quitar el `test.use` de los dos archivos.

## Los demás puentes

La prueba del Puente de Hierro recorre las seis épocas igual que la del Sucre y también rozaba el plazo de 180 segundos: en 18 ejecuciones de Actions del 23 de diciembre su mediana fue de 109 s y su máximo de 176 s. Las de Dolores y El Restaurador llegaron a 125 y 131 s. Las tres pasan al mismo lienzo de 640 × 360 con pantalla de 1280 × 720. Leen la malla, la vida, los apoyos, la marca y los errores del render. Ninguna mira píxeles ni la interfaz, así que las aserciones y los plazos no cambian.

En Chromium local, con la muestra y la máquina compartida, las tres juntas tardaron 2,4 y 1,8 min con el lienzo menor frente a 3,0 y 2,8 min con el original, en vueltas alternadas. La carga bajó de 49 a 21 durante el ensayo. Falta medir el efecto en Actions.

Con plazo de 180 s, en esas mismas ejecuciones quedan cerca del límite `la-sabana.spec.js` (177 s) y la prueba de la bruma de `cielo.spec.js` (176 s). La Sabana toca carteles y fichas, y a menos de 960 px cambia la interfaz. La bruma ya usa 900 × 560. No se tocan aquí.
