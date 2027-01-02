# V12 · Fluidez del paseo

## Primer cambio de 1911 a 1946

Construir con los datos completos y servir la compilación como en [la guía de rendimiento](../../specs/10-rendimiento.md). Usar una carpeta de salida nueva por revisión.

```sh
node tests/e2e/medir-cambio-epoca.mjs http://localhost:4173/ resultados 3 alto ambos
```

El guion parte a pie en la plaza, en color a 1280 × 800. El recorrido `boton` pulsa 1946 y deja que la ola termine a su velocidad normal. El recorrido `control` reproduce la toma de [uso sostenido](uso-sostenido.md), que sale del modo a pie, adelanta la ola y vuelve a colocar la cámara. Se alterna el orden de las rutas. Cada par abre dos pestañas sucesivas de un contexto nuevo. La segunda conserva la caché de la primera.

El reloj comienza en el clic o al iniciar el control. Cada intervalo de más de 250 ms se cuenta una sola vez, en el tramo donde empezó. Se distinguen la preparación hasta observar la época de destino en un cuadro, la ola y la estabilización posterior. En el control se marca además el inicio de la recolocación de cámara. El registro continúa tres segundos después de la transición y de la recolocación, si la hay. Los JSON conservan los tiempos brutos en milisegundos. Una pausa puede cruzar varias marcas. El tramo por sí solo no identifica la causa.

### Referencia inicial

En d29c713c, Chromium 159 sobre Linux con RTX 2060, datos-2026-12-30-de0e94a y Alto efectivo, el botón dio 3 y 3, 5 y 5, 2 y 3 pausas en las tres parejas fría y caliente. El control dio dos por visita. Parte de esta primera exploración coincidió con pruebas de CPU. Para evaluar las mejoras hay que repetir las dos versiones en condiciones comparables, sin perfilar durante la medición.

En un recorrido separado se muestreó el hilo de la página con el perfilador de Chromium. En dos intervalos de 1171 y 608 ms predominaron las llamadas a `texSubImage2D`. Al cronometrarlas en otra visita, la subida de `plano/1946/grande.webp` (8192 × 6518) ocupó 1158 ms y cuatro teselas de 3072 × 3072 ocuparon entre 181 y 206 ms cada una. También se observó el cálculo de las rutas de tren y la reconstrucción de la rejilla peatonal. Estos tiempos incluyen las esperas del navegador. No miden por separado la ejecución en la GPU.

### Primer cambio con la GPU libre

Se repitió la ruta del botón sin el perfilador ni otras pruebas de rendimiento en paralelo. En cada fila se alternan visitas con caché fría y caliente, en ese orden. Mismo navegador, resolución, perfil, equipo y datos que en la referencia inicial.

| Versión | Pausas de más de 250 ms en cada visita | Total | Peor intervalo |
|---|---|---:|---:|
| Base de V12 | 3, 3, 2, 3, 3, 3 | 17 | 1763 ms |
| V12.2 | 0, 0, 0, 0, 0, 0 | 0 | 238 ms |

La primera optimización del cambio de época acumuló los tiempos del tren en una pasada y eliminó arreglos temporales en la rejilla peatonal. El coste mayor venía de las texturas. Las teselas finas y el plano de 1946 se decodifican desde el archivo con la inversión vertical que necesita WebGL. Se cierra cada bitmap al soltar la textura. El navegador puede volver al cargador de imágenes si rechaza las opciones.

Al entrar en 1946 en color, el suelo usa el recorte de la hoja y anula su dibujo. Se conserva la hoja de 2048 píxeles para el recorte. En tinta y con `?planos` se sigue pidiendo la resolución que requiere la cámara. Una hoja grande ya cargada permanece disponible al volver al color. El módulo que recorta el bosque se carga junto con el campo y los árboles de 1946. Si el bosque inicial llega tarde, se le aplica la misma máscara.

La comparación mide el primer paso con el botón en este equipo. El coste de ampliar el plano al entrar en tinta se paga al solicitarlo. El resultado no garantiza cuadros de menos de 250 ms en otros recorridos.

En Alto se compararon nueve capturas de 1280 × 800 con la misma cámara y semilla. Las ocho vistas en color coincidieron píxel a píxel, entre ellas el mercado de 1772 y La Torre de 1843. Al volver a tinta en 1946 se cargó la hoja de 8192 píxeles. La diferencia media absoluta de los canales RGB, dividida por 255, fue del 0,033 % en esa toma.

## Memoria de las casas en 1772

Al subir las casas a WebGL, Three.js avisa cuándo terminó la copia de cada atributo y del índice. Los paquetes de las casas tienen un búfer transferible independiente por arreglo. En la ruta que descarta los arreglos, el visor desconecta los búferes completos con `transfer(0)` y conserva los bytes por valor para el inventario gráfico. En motores sin ese método, los arreglos quedan a cargo del recolector. Las vistas parciales, los índices compartidos de los hitos y la opción de diagnóstico `?arreglos` siguen su ruta anterior.

Seis ejecuciones consecutivas de `node tests/e2e/medir-rendimiento.mjs http://localhost:5311/ --gpu --epoca 1772` sobre V12.3, sin forzar una recolección, dieron **169, 169, 190, 169, 169 y 190 MB** de heap. El máximo de las seis lecturas quedó 80 MB por debajo del límite. La estimación gráfica siguió en 441,5 MB y el centro dibujó 1 548 368 triángulos. Las nueve capturas coincidieron con V12.2.

El medidor toma la lectura con la ciudad en pie. No mide el pico instantáneo durante la construcción ni la memoria total del proceso. En [la entrega anterior](estado-produccion.md) el máximo de seis lecturas había alcanzado 273 MB.

## Giro del centro en 1772

A 1500 m de la plaza no se cargan los paseantes detallados. En el diagnóstico de doce bloques por variante, la mediana de los p90 fue de 9,40 ms en la vista normal, 9,35 ms sin personas y 9,25 ms sin superficies. El detalle de personas permaneció en nivel cero con cero bytes. Esas diferencias no permiten atribuir el coste del giro a los modelos que se ven al bajar al mercado. No se redujo la calidad de los modelos ni la de las superficies.

El suelo ahora se dibuja en franjas de ocho filas sobre GPU. Se selecciona un intervalo de índices que contiene las franjas dentro de la vista. La cota vertical incluye el plano, el relieve, las terrazas, los taludes y la exageración. Los bloques de ocho por ocho conservan los vértices y el sentido de cada triángulo. El terreno se sigue enviando en una llamada. Por software se conserva el recorrido original.

Con solo las franjas el p90 de 1772 pasó de 9,70 a 9,65 ms. Al medir por separado los materiales se encontró trabajo innecesario en el fragmento del suelo. En el conjunto actual, ninguno de los trece polígonos con pavimento propio puede tapar el terreno en 1772. El shader usa la primera fecha de los recintos y sus fases para saltarse esas pruebas antes de que empiece a aparecer el primero. Consulta la fecha interpolada en cada punto para conservar la transición en ambos sentidos.

Se siguió el [método del giro](limites.md) con una página a la vez, Chromium 159, Linux y RTX 2060. Se alternaron la base de V12.3 y la rama. En cada serie se abrieron seis contextos por versión y se midieron 1772 y 1946 en color. Después de estabilizar la escena se pidió una recolección de basura y se esperó un segundo antes del giro. Esta preparación solo se usó para comparar los cuadros. En cada visita se descartaron el primer bloque y doce cuadros iniciales de cada bloque. Cada serie conservó 24 bloques de 100 cuadros por versión y época. Para cada columna se tomó la mediana de los percentiles por bloque.

| Año | Serie | p50 base → rama (ms) | p90 base → rama (ms) |
|---|---|---:|---:|
| 1772 | Primera | 8,20 → 7,75 | 9,10 → 9,05 |
| 1772 | Segunda | 8,25 → 7,45 | 9,10 → 8,70 |
| 1772 | 48 bloques | 8,20 → 7,60 | 9,10 → 8,90 |
| 1946 | Primera | 11,10 → 10,70 | 12,65 → 12,65 |
| 1946 | Segunda | 11,45 → 10,70 | 13,15 → 12,75 |
| 1946 | 48 bloques | 11,10 → 10,70 | 12,85 → 12,70 |

La primera serie quedó 0,10 ms por encima de la meta. Al repetir el ensayo completo y juntar los 48 bloques se obtuvo **8,90 ms** en 1772. El margen de 0,05 ms es menor que la variación entre series. No se puede garantizar el límite en cada giro.

El medidor corto pasó de 1 548 368 a 1 430 096 triángulos en el centro de 1772 y de 3 795 997 a 3 677 725 en 1946. Las estimaciones de memoria gráfica permanecieron en 441,5 y 591,9 MB. En Alto, con semilla 1101 y 1280 × 800, ocho de las nueve parejas coincidieron píxel a píxel. En La Torre de 1843 ([antes](../capturas/fluidez-v12/1843-torre-antes.png) y [después](../capturas/fluidez-v12/1843-torre-despues.png)) cambiaron cuatro píxeles de 1 024 000, con una diferencia máxima de 1 sobre 255 por canal.

## Diez vueltas por ajuste

Con la compilación de producción y el mismo equipo, ejecutar `node tests/e2e/ciclos-paseo.mjs http://localhost:5311/`. Se abre un contexto por ajuste con movimiento reducido. En cada vuelta se baja a pie a la plaza en 1911, se pulsa 1946, se vuelve a 1911 y se sale al valle a 2500 m. Se comprueban la posición y los dos ángulos en ambos cambios, las filas de pose de los paseantes visibles, los bytes del detalle y los contadores de WebGL al salir.

Las cargas diferidas continuaron tras la primera retirada. En la prueba inicial el contador de geometrías pasó de 449 a 597. La preparación admite hasta diez vueltas y exige tres salidas consecutivas con el mismo número de geometrías y texturas. A partir de ahí, ninguna de las diez salidas medidas puede superar esa referencia.

| Ajuste | Efectivo en la plaza | Vueltas de preparación | Bytes de detalle en la plaza | Geometrías al salir | Texturas al salir |
|---|---|---:|---:|---:|---:|
| Auto | Bajo | 7 | 0 | 597 | 27 |
| Bajo | Bajo | 7 | 0 | 597 | 27 |
| Medio | Medio | 7 | 248 984 | 597 | 28 |
| Alto | Alto | 6 | 300 530 | 597 | 28 |

Las 40 retiradas dejaron el detalle a cero, sin filas activas ni bytes de paseo. Se mantuvo la cámara a pie en los 80 cambios de año y no se duplicaron filas. Auto permaneció en Bajo en este recorrido sin marcha sostenida. Los contadores cubren los recursos de Three.js y del paseo. No miden la memoria residente del navegador.

### Comprobación de la salida en producción

En [693cd1e9](https://github.com/grunch/caracas/commit/693cd1e90ad7dcf1055a70fb04a2b523ca873d19) se repitió el recorrido con `node tests/e2e/ciclos-paseo.mjs https://caracas.city/`. La prueba anterior guardaba la última posición a pie al regresar al valle. Ahora se comprueba el modo mapa y se leen el centro (0, 0), la distancia de 2500 m, el giro de 0 y la inclinación de 1 radián de la cámara orbital.

En el primer intento, Medio se quedó tres vueltas en 503 geometrías y después llegó a 597. En reposo, el visor sube a la GPU las baldosas aún sin dibujar. Para evitar tomar la referencia a mitad de esa carga se espera en la primera retirada a que las casas, los hitos y las dos mallas de El Silencio terminen de subir sus baldosas. Se siguen exigiendo tres retiradas de preparación estables y diez medidas por ajuste.

En la repetición, cada ajuste necesitó tres vueltas de preparación. Las 40 salidas medidas llegaron al encuadre previsto sin baldosas pendientes y con cero filas y bytes de paseo. Las 597 geometrías y las 27 o 28 texturas según el ajuste coincidieron con el resultado local. En los 80 cambios de año se conservaron la posición y la dirección de la cámara a pie.

## Balance del sitio publicado

El 2 de enero de 2027 UTC comprobamos [6ffbc8d6](https://github.com/grunch/caracas/commit/6ffbc8d6196567b38de2e579899f922062df74c9) en [caracas.city](https://caracas.city/). [Pages](https://github.com/grunch/caracas/actions/runs/53226598821) sirvió `main-ult6cdTj.js`. El [manifiesto](https://caracas.city/datos/manifiesto.json) coincidió con el del [release completo](https://github.com/grunch/caracas/releases/tag/datos-2026-12-30-de0e94a), SHA-256 `189d07bb2eb26b46487f5f881202172a840206167914ef743a4798901cc42f9a`. La [CI de main](https://github.com/grunch/caracas/actions/runs/53226598812) completó las ocho tandas de navegador, JS y Python. Algunas ejecuciones de los PR se cancelaron al fusionarse.

El botón de cambio de época pasó de 17 pausas largas a cero en las seis visitas de la comparación local. El máximo de heap de 1772 bajó a 190 MB en las seis lecturas de V12.3. El giro quedó dentro del objetivo por 0,05 ms en el agregado de V12.4. Son ensayos distintos de la caminata que sigue.

### Dos horas de recorrido en producción

```sh
node tests/e2e/uso-sostenido.mjs https://caracas.city/ resultados auto,bajo,medio,alto 3 300 habitual
```

Chromium 159.0.8154.6 en Linux, RTX 2060 con controlador 580.178.04, ventana de 1280 × 800 en color. Se añadió al registro la URL del módulo principal. Durante la primera vuelta cambió el despliegue y repetimos al final los pares de Automático, Bajo y Medio. Conservamos 24 visitas de 300 segundos con la misma versión y sin errores de página. Cada par abre primero una pestaña en un contexto nuevo y luego otra que comparte la caché. El guion camina, gira, cambia entre 1911 y 1946 y recoloca la cámara.

| Ajuste | p50 mediano (ms) | p90 mediano (ms) | Rango del p90 (ms) | p99 mediano (ms) | Pausas >250 ms |
|---|---:|---:|---:|---:|---:|
| Automático | 16,7 | 19,1 | 19,1–19,3 | 21,4 | 0 |
| Bajo | 16,7 | 19,0 | 18,9–19,4 | 20,75 | 0 |
| Medio | 16,7 | 19,1 | 19,1–19,7 | 21,35 | 1 |
| Alto | 16,7 | 19,15 | 19,1–19,6 | 21,7 | 0 |

La única pausa larga duró 279,1 ms. Terminó a los 33,715 s de la tercera visita caliente en Medio, entre la última muestra de 1911 y la primera de 1946. El guion adelanta la ola y mueve la cámara. Ese intervalo no permite separar cuánto tardó cada operación. En Bajo, vuelta 3 en frío, el p90 subió de 18,7 a 20,7 ms entre el primer y el último minuto. La temperatura de la GPU alcanzó 70 °C en la serie. El escritorio no estuvo aislado de la carga de fondo. Con estas medidas no podemos atribuirle una causa a esa variación ni extrapolar a otros equipos.

En las seis visitas de Automático el nivel pasó de Bajo a Medio entre 14,54 y 24,11 s desde el inicio de la medición de cuadros. El primer contacto de una figura se detectó entre 30,21 y 35,16 s desde la navegación. Los relojes tienen orígenes distintos. Bajo mantuvo cero bytes de detalle en todas las muestras.

<details>
<summary>Las 24 visitas en orden de ejecución</summary>

Tiempos en milisegundos. Figura indica el primer contacto desde la navegación. Inicio y fin son el p90 del primer y último minuto. Las dos columnas siguientes cuentan intervalos sobre cada umbral. Los bytes son el máximo de las muestras del paseo y la temperatura viene de nvidia-smi cada cinco segundos.

| Ajuste | Vuelta | Caché | Figura | Techo | Efectivo | p50 | p90 | p99 | Inicio | Fin | >33,34 | >250 | Bytes | °C |
|---|---:|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| alto | 1 | fría | 9373 | alto | alto | 16,7 | 19,2 | 21,7 | 19,1 | 19,2 | 27 | 0 | 466784 | 52–56 |
| alto | 1 | caliente | 6504 | alto | alto | 16,7 | 19,1 | 21,4 | 19,1 | 19,1 | 24 | 0 | 466784 | 52–56 |
| auto | 2 | fría | 33556 | alto | bajo → medio | 16,7 | 19,1 | 21,2 | 19 | 19,2 | 24 | 0 | 312806 | 52–56 |
| auto | 2 | caliente | 30207 | alto | bajo → medio | 16,7 | 19,1 | 21,1 | 18,8 | 19,2 | 33 | 0 | 312806 | 52–56 |
| bajo | 2 | fría | — | alto | bajo | 16,7 | 18,9 | 20,7 | 18,8 | 18,9 | 25 | 0 | 0 | 52–55 |
| bajo | 2 | caliente | — | alto | bajo | 16,7 | 18,9 | 20,7 | 18,7 | 18,9 | 25 | 0 | 0 | 52–55 |
| medio | 2 | fría | 9588 | alto | medio | 16,7 | 19,1 | 21,4 | 18,9 | 19,1 | 30 | 0 | 312806 | 52–56 |
| medio | 2 | caliente | 6340 | alto | medio | 16,7 | 19,1 | 21,3 | 19 | 19,1 | 27 | 0 | 312806 | 52–56 |
| alto | 2 | fría | 9370 | alto | alto | 16,7 | 19,2 | 21,9 | 19,3 | 19,1 | 26 | 0 | 466784 | 53–59 |
| alto | 2 | caliente | 6591 | alto | alto | 16,7 | 19,1 | 21,7 | 18,9 | 19,4 | 29 | 0 | 466784 | 55–60 |
| auto | 3 | fría | 33234 | alto | bajo → medio | 16,7 | 19,3 | 21,9 | 19,2 | 19,5 | 30 | 0 | 312806 | 53–62 |
| auto | 3 | caliente | 32275 | alto | bajo → medio | 16,7 | 19,1 | 21,6 | 19,2 | 19,1 | 25 | 0 | 312806 | 55–67 |
| bajo | 3 | fría | — | alto | bajo | 16,7 | 19,4 | 22,8 | 18,7 | 20,7 | 27 | 0 | 0 | 56–66 |
| bajo | 3 | caliente | — | alto | bajo | 16,7 | 19 | 21,9 | 18,9 | 19,2 | 77 | 0 | 0 | 55–67 |
| medio | 3 | fría | 8879 | alto | medio | 16,7 | 19,2 | 22,1 | 18,9 | 19,2 | 27 | 0 | 312806 | 56–70 |
| medio | 3 | caliente | 17748 | alto | medio | 16,7 | 19,7 | 25,3 | 21,3 | 19,5 | 100 | 1 | 312806 | 57–68 |
| alto | 3 | fría | 10338 | alto | alto | 16,7 | 19,6 | 23,9 | 19 | 19,1 | 32 | 0 | 466784 | 55–69 |
| alto | 3 | caliente | 6354 | alto | alto | 16,7 | 19,1 | 21,4 | 19 | 19 | 25 | 0 | 466784 | 53–57 |
| auto | 1 | fría | 33943 | alto | bajo → medio | 16,7 | 19,2 | 21,8 | 18,8 | 19,2 | 30 | 0 | 312806 | 52–61 |
| auto | 1 | caliente | 35163 | alto | bajo → medio | 16,7 | 19,1 | 21,1 | 19 | 19 | 25 | 0 | 312806 | 53–59 |
| bajo | 1 | fría | — | alto | bajo | 16,7 | 19 | 20,8 | 18,9 | 18,9 | 28 | 0 | 0 | 52–55 |
| bajo | 1 | caliente | — | alto | bajo | 16,7 | 19 | 20,7 | 18,9 | 19 | 25 | 0 | 0 | 52–55 |
| medio | 1 | fría | 9510 | alto | medio | 16,7 | 19,1 | 21,1 | 18,9 | 19,2 | 26 | 0 | 312806 | 52–55 |
| medio | 1 | caliente | 6589 | alto | medio | 16,7 | 19,1 | 21,1 | 18,9 | 19,1 | 25 | 0 | 312806 | 52–55 |

</details>

### Modos, cámaras y detalle visible

En la [matriz de producción](estado-produccion.md#matriz-de-144-combinaciones-en-producción), a 960 × 600, se probaron seis años, cuatro ajustes, color, tinta y hoy en dos visitas sucesivas. Las 144 combinaciones usaron `main-ult6cdTj.js` sin errores de página. Automático permaneció en Bajo con la cámara quieta. En Bajo, tinta y hoy el nivel de zona fue cero. Al volver con un perfil de Chromium que ya tenía Medio guardado, el selector conservó la preferencia. Alternar Alto, Bajo y Medio mantuvo el encuadre a pie y el año 1911.

En orden de visita (1772, 1843, 1889, 1911, 1936, 1946 y regreso a 1843), a tres metros del ocupante próximo con el reloj en marcha se contaron **3, 3, 1, 1, 2, 1 y 3** personas articuladas en Alto. El enlace de ensayo dio los mismos recuentos. Con la cámara fija del [guion de aceptación](../../tests/e2e/visita-validada.mjs), Medio y Alto dieron **2, 2, 1, 1, 1, 1 y 2** y Bajo dio cero en las siete vistas. Son encuadres concretos del escritorio validado.

Durante las comprobaciones siguientes se publicó [el tranvía de #1267](https://github.com/grunch/caracas/pull/1267). Las once capturas de control y la cámara fija corresponden a esta etapa posterior. Se revisaron las vistas de mercado, Torre, estación, plaza, La Pastora, coche y cinco encuadres de 1946 con semilla 1101 en Alto. Frente al cierre de V11, cuatro tomas coincidieron píxel a píxel y en cinco cambiaron entre 5 y 196 píxeles de 576 000. En mercado y Torre las diferencias fueron mayores, con bordes menos definidos. La resolución de dibujo de esas capturas no quedó registrada. No se puede atribuir la diferencia a un cambio concreto.

En la calle de Torre en 1843 (x 65, z −47, giro −0,559), el nivel era Alto y se veían peatones sencillos, con cero bytes de detalle de personas. En el mercado de 1772 (x −2, z 6, giro 0,61) convivían las dos representaciones. El [umbral de esa versión](https://github.com/grunch/caracas/blob/51dcc38fc4d56b03f615fdc5bb33d9515a892231/src/graficos/habitantes.js#L311) era de 100 píxeles estimados para iniciar la carga. Los recuentos verifican que se activó el detalle en las cámaras de aceptación. La apariencia de las figuras, los materiales uniformes y la iluminación de los puestos requieren una comparación visual propia.

### Presupuesto de apertura

Sobre `693cd1e9`, [#1265](https://github.com/grunch/caracas/pull/1265) agrupó tres archivos de Three.js que ya se descargaban al abrir. El indicador pasó de 258,1 a 256,8 kB y el medidor contó 2063 bytes menos en la apertura completa. Con [#1264](https://github.com/grunch/caracas/pull/1264) ya integrado, al compilar `6ffbc8d6` el presupuesto dio 256,7 kB de 258 al abrir, 314,5 de 316 en trabajadores, 3 de 3 en el servicio y 16,6 de 20 en la mayor parte de fichas. Se conservaron los topes.

### Retirada con el tranvía integrado

Se volvió a ejecutar [ciclos-paseo.mjs](../../tests/e2e/ciclos-paseo.mjs) en producción tras [51dcc38f](https://github.com/grunch/caracas/commit/51dcc38fc4d56b03f615fdc5bb33d9515a892231), incluida la comprobación de que las casas habían terminado de cargar. Cada ajuste completó tres vueltas de preparación y diez medidas. Se mantuvo la cámara a pie en los 80 cambios de año. Las 40 retiradas dieron la misma cámara del valle, 597 geometrías, 27 texturas en Automático y Bajo o 28 en Medio y Alto, cero baldosas pendientes y cero bytes de paseo.
