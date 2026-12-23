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

## Las pruebas que pasan del 60 % de su plazo

Los tiempos agotados aparecían de a uno porque cada tanda corre en un servidor distinto. En 22 ejecuciones de Actions del 23 de diciembre (110 tandas) comparé cada prueba con su propia mediana. En 14 tandas todo tardó entre 1,6 y 2,04 veces más. En esas tandas la demora es pareja: en la tanda 1 de la [ejecución 51333814596](https://github.com/grunch/caracas/actions/runs/51333814596), que se cortó a los 50 minutos, el 80 % central de las pruebas tardó entre 1,70 y 2,24 veces su mediana.

Para cada prueba tomé las ejecuciones con la versión de `main` de su archivo, dividí cada duración por la razón de su tanda y multipliqué la mediana por 2,04, el peor servidor visto. El riesgo es el mayor entre esa estimación y el máximo observado, sobre el plazo de la prueba. Pasan del 60 %:

| Prueba | Máximo visto (s) | Estimado (s) | Plazo (s) | Qué se hizo |
|---|---:|---:|---:|---|
| Puente de Hierro | 185 | 222 | 180 | lienzo de 640 × 360 |
| Cielo: la bruma | 181 | 216 | 180 | un modo por prueba |
| La Sabana | 177 | 150 | 180 | ventana de 961 × 541 |
| El Restaurador y Dolores | 131 y 125 | 173 y 167 | 180 | lienzo de 640 × 360 |
| Hospital Vargas | 123 | 164 | 180 | lienzo de 640 × 360 |
| «Ver el plano de {año}» | 161 | 158 | 180 | el visor y el suelo, en dos pruebas |
| Manzanas de 1843 y 1889 | 122 y 135 | 150 y 127 | 180 | lienzo de 640 × 360 |
| Habitantes | 99 | 124 | 150 | lienzo de 640 × 360 |
| Asistencia y hospitales | 134 y 125 | 148 y 134 | 180 | lienzo de 640 × 360 |
| Bienvenida y «Acerca» | 118 | 136 | 180 | ventana de 780 × 560 |
| «Recorrer» | 129 | 136 | 180 | ventana de 961 × 541 |
| Capturas de referencia, La Torre | 339 | 292 | 480 | sin cambio |
| Plaza Venezuela | 115 | 123 | 180 | ventana de 961 × 541 |
| Fichas: fotos y Escape | 106 y 105 | 122 y 114 | 180 | modo liviano, sin sombras |
| Rótulo aproximado (marcas) | 99 | 91 | 150 | modo liviano, sin sombras |
| Riberas | 76 | 99 | 150 | lienzo de 640 × 360 |
| Santa Capilla | 106 | 114 | 180 | modo liviano, sin sombras |
| Puente Sucre | 74 | 112 | 180 | ya usa 640 × 360 (#1033) |
| Iluminación | 103 | 112 | 180 | lienzo de 640 × 360 |

No cambian los plazos ni se quitan aserciones. El lienzo de 640 × 360 queda para las pruebas que leen la malla, los uniforms o los datos. Las que tocan la interfaz conservan la de escritorio: por debajo de 961 px cambian la leyenda y los botones, y el menú del «Acerca» cambia a los 760 px. La del plano lee píxeles, así que conserva su ventana y se divide. La de la bruma ya usaba 900 × 560 y recorría los tres modos en una página. Las capturas de referencia prueban tamaños y cámara fijos, y les queda un 29 % de margen. De las manzanas de 1911, 1936 y 1946 no hay mediciones con la versión actual del archivo.

En Chromium local, con la muestra, una vuelta con el archivo original y otra con el cambio (La Sabana, dos), con la máquina compartida (carga de 12 a 37):

| Prueba | Antes (s) | Después (s) |
|---|---:|---:|
| La Sabana, dos vueltas | 72 y 84 | 45 y 59 |
| Hospital Vargas | 72 | 38 |
| Asistencia | 49 | 41 |
| Hospitales | 40 | 32 |
| Manzanas de 1843 y 1889 | 35 y 36 | 22 y 25 |
| Iluminación | 54 | 40 |
| Habitantes | 34 | 22 |
| Riberas | 31 | 19 |
| Plaza Venezuela | 40 | 32 |
| Santa Capilla | 50 | 46 |
| Fichas: fotos y Escape | 72 y 45 | 49 y 39 |
| Rótulo aproximado | 43 | 26 |
| Bienvenida y «Acerca» | 41 | 29 |

«Recorrer» bajó de 40 a 30 s. La bruma sigue costando lo mismo en total: con los tres modos en una página tardaba 43 y 46 s, y por separado, 45, 54 y 60 s con más carga. Lo que cambia es que cada prueba tiene ahora su plazo. Con el plano pasa igual: sus dos pruebas tardaron 34 y 47 s.

Una vuelta por versión da el sentido del cambio, no su tamaño. En Actions, la [ejecución 51362608134](https://github.com/grunch/caracas/actions/runs/51362608134) pasó con tandas de 21 a 26 minutos de pruebas, sin que le tocara ningún servidor lento. Falta verla en uno.

## El límite de 50 minutos por tanda

El reparto no carga de más la tanda 1: sus medianas son 24, 28, 21, 23 y 31 minutos de la 1 a la 5, y la 1 es la tercera. Las 14 tandas lentas se reparten entre la 3 (siete), la 1 (tres), la 4 (tres) y la 5 (una). Con un servidor el doble de lento, una tanda de 25 minutos llega a 50, que es el límite del trabajo, aunque ninguna prueba agote su plazo. En la corrida cortada, la tanda 1 sumaba 47 minutos de pruebas con 52 de 53 terminadas. La 5, con mediana de 31, llegaría a unos 63.

Aligerar las pruebas de esta lista acorta esas tandas, pero no garantiza que quepan. Quedan dos opciones, que son decisión de quien mantiene el repositorio: seis tandas, que según la [simulación de colas](ci-colas.md) piden más plazas, o relanzar la tanda cortada.
