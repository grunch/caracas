# Movimiento sostenido en escritorio

Chromium 159.0.8154.6, NVIDIA GeForce RTX 2060, Linux, 1280 × 800, datos completos de datos-2026-12-30-de0e94a, Vite con la pila local hasta V11.2, inicio habitual y ensayo por épocas, antes de las seis correcciones de revisión y de la reducción de tamaño del servicio de caché. La página alternó marcha, giros y cambios entre 1911 y 1946. Se hicieron tres repeticiones con un contexto nuevo por ajuste y una segunda visita en el mismo contexto. Había otros navegadores y compilaciones activos. Los intervalos de animación incluyen carga de CPU y esperas del navegador. No equivalen al tiempo de dibujo de la GPU.

## Cinco minutos por visita

Los percentiles son intervalos en ms. Los dos últimos percentiles corresponden al primer y último minuto. Las pausas duran más de 250 ms. La última columna es el máximo de bytes del detalle leído al soltar cada tecla. El primer nivel corresponde a la primera muestra tras elegir el ajuste. La prueba no fuerza el perfil de hardware.

| Elección | Visita | Vuelta | Efectivo | p50 | p90 | p99 | p90 inicial | p90 final | Pausas | Bytes |
|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| alto | caliente | 1 | alto | 16.7 | 20.8 | 32.2 | 19.4 | 25.2 | 3 | 466784 |
| alto | fría | 1 | alto | 16.7 | 19.5 | 22.6 | 19.5 | 19.6 | 2 | 466784 |
| alto | caliente | 2 | alto | 16.6 | 20.3 | 54.2 | 20.1 | 20.3 | 2 | 466784 |
| alto | fría | 2 | alto | 16.6 | 20.7 | 66.7 | 21.1 | 20.4 | 2 | 466784 |
| alto | caliente | 3 | alto | 16.7 | 19.8 | 24.1 | 20 | 19.7 | 3 | 466784 |
| alto | fría | 3 | alto | 16.7 | 20.2 | 24.6 | 19.9 | 20.5 | 3 | 466784 |
| auto | caliente | 1 | alto → medio → bajo | 17.5 | 26.7 | 118.9 | 28.2 | 24.5 | 21 | 466784 |
| auto | fría | 1 | alto → medio | 18 | 25.7 | 53.2 | 27.7 | 25 | 10 | 466784 |
| auto | caliente | 2 | alto | 16.6 | 20.3 | 27.5 | 19.8 | 20.1 | 2 | 466784 |
| auto | fría | 2 | alto → medio | 16.8 | 23.3 | 66.4 | 31.4 | 21.8 | 9 | 328178 |
| auto | caliente | 3 | alto → medio → bajo | 16.6 | 20.4 | 70.2 | 20 | 20.1 | 2 | 466784 |
| auto | fría | 3 | alto → medio | 16.6 | 20.4 | 61.9 | 20.2 | 20.7 | 3 | 466784 |
| bajo | caliente | 1 | bajo | 17.4 | 23.8 | 36.4 | 24.3 | 23.8 | 7 | 0 |
| bajo | fría | 1 | bajo | 17 | 23.8 | 54.6 | 21.5 | 23.2 | 5 | 0 |
| bajo | caliente | 2 | bajo | 16.6 | 20.6 | 49.8 | 21.4 | 20.7 | 4 | 0 |
| bajo | fría | 2 | bajo | 16.6 | 20 | 59.8 | 19.9 | 20 | 2 | 0 |
| bajo | caliente | 3 | bajo | 16.7 | 19.2 | 21.6 | 19 | 19.1 | 2 | 0 |
| bajo | fría | 3 | bajo | 16.7 | 19.7 | 38.3 | 20 | 19.5 | 3 | 0 |
| medio | caliente | 1 | medio | 16.6 | 21.9 | 62.8 | 25.6 | 20.8 | 4 | 312806 |
| medio | fría | 1 | medio | 17.6 | 24.8 | 67.7 | 28 | 24.7 | 11 | 312806 |
| medio | caliente | 2 | medio | 16.6 | 20.8 | 34.1 | 20.6 | 20.7 | 2 | 312806 |
| medio | fría | 2 | medio | 16.6 | 20.9 | 28.4 | 20.5 | 21.2 | 5 | 312806 |
| medio | caliente | 3 | medio | 16.7 | 19.3 | 21.8 | 19.1 | 19.3 | 2 | 312806 |
| medio | fría | 3 | medio | 16.7 | 19.3 | 21.9 | 19.2 | 19.3 | 2 | 312806 |

No hubo errores de página en las 24 visitas. Bajo mantuvo cero bytes de detalle y los tres ajustes manuales conservaron su nivel. Automático descendió al menos una vez en cinco de las seis visitas. Esta cifra corresponde al algoritmo anterior a la revisión, bajo carga concurrente.

## Corrección de la medición inicial

En la primera versión del guion, elegir el ajuste después de llegar a la plaza atribuía a Bajo una figura del nivel anterior durante el primer cuadro. Las series de cinco minutos anteriores sirven para estudiar el movimiento después de elegir. Se descartó su tiempo hasta la primera figura y no se comparó su arranque entre perfiles. El guion corregido prepara la preferencia antes de cargar el sitio y conserva la elección en la segunda visita. Repetir con `node tests/e2e/uso-sostenido.mjs URL carpeta auto,bajo,medio,alto 3 300`.

En la comprobación corta de 20 segundos por visita con el guion corregido se registró el primer contacto observado desde el comienzo de la navegación. Incluye la preparación de la cámara de 1911 y el cambio de año.

| Elección | Caché | Primer contacto observado en ms |
|---|---|---:|
| alto | caliente | 9412 |
| alto | fría | 13726 |
| auto | caliente | 23100 |
| auto | fría | 21613 |
| bajo | caliente | Sin medición en Bajo |
| bajo | fría | Sin medición en Bajo |
| medio | caliente | 23809 |
| medio | fría | 24045 |

## Control tras corregir el visor y el guion

Se repitió Automático con el código de [V11.3](https://github.com/grunch/caracas/tree/81f7d360), el release completo y la misma GPU. Se usó la compilación de Vite con los valores de inicio habituales. El guion activa el ensayo por épocas, omite la entrada y fija la preferencia antes de navegar. Para repetir, ejecutar `node tests/e2e/uso-sostenido.mjs URL carpeta auto 1 300`. Se dejaron terminar las otras pruebas locales de navegador antes de iniciar estas dos visitas de cinco minutos. Se registró el primer contacto desde el comienzo de la navegación, antes de colocar la cámara. Una repetición por caché permite comprobar el guion pero no fijar nuevos umbrales.

| Visita | Primer contacto en ms | Niveles | p50 | p90 | p99 | p90 inicial | p90 final | Pausas | Bytes máx. |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| caliente | 6333 | alto | 16.7 | 19.3 | 21.9 | 19.2 | 19.4 | 2 | 466784 |
| fría | 7201 | alto | 16.7 | 19.3 | 21.8 | 19.4 | 19.4 | 2 | 466784 |

En las dos visitas se mantuvo Alto y no hubo errores de página. Se registraron 29 intervalos superiores a 33,34 ms en frío y 26 al repetir. Las dos pausas de cada visita se produjeron en el primer minuto. Cambiaron el código y la carga del equipo entre las dos series, por lo que no se puede atribuir la diferencia a una sola corrección.

## Comprobación con el código de producción

Se repitió Automático en la compilación local del árbol de [4ca5a1fe](https://github.com/grunch/caracas/commit/4ca5a1fe), servida en el puerto 5303. Se usaron el mismo equipo, resolución, navegador y datos completos con `?detalleZona=1&ensayoEpocas&sinintro`. El comando fue `node tests/e2e/uso-sostenido.mjs http://localhost:5303/ uso auto 3 300`. Cada vuelta abrió un contexto y a continuación otra pestaña en ese contexto. Parte de la serie coincidió con las comprobaciones de producción y otros navegadores en el equipo.

El tiempo hasta el primer contacto de una figura y los intervalos están en ms. La columna >33 cuenta intervalos mayores de 33,34 ms, incluidas las pausas. Los bytes son el máximo estimado de detalle entre las muestras de cada visita. Las seis visitas duraron cinco minutos cada una y terminaron sin errores de página.

| Vuelta | Caché | Primer contacto | Efectivo | p50 | p90 | p99 | p90 inicial | p90 final | >33 | Pausas | Bytes |
|---:|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | caliente | 6440 | alto | 16.7 | 19.4 | 21.9 | 19.2 | 19.4 | 26 | 2 | 466784 |
| 1 | fría | 6737 | alto | 16.7 | 19.4 | 21.8 | 19.2 | 19.3 | 30 | 2 | 466784 |
| 2 | caliente | 6392 | alto | 16.7 | 20.1 | 25.2 | 19.4 | 21.1 | 41 | 3 | 466784 |
| 2 | fría | 6306 | alto | 16.7 | 20 | 24.6 | 19.3 | 19.8 | 39 | 3 | 466784 |
| 3 | caliente | 6154 | alto | 16.7 | 19.4 | 22 | 19.5 | 19.2 | 29 | 2 | 466784 |
| 3 | fría | 14933 | alto | 16.7 | 19.9 | 25.4 | 20.8 | 19.5 | 82 | 3 | 466784 |

## Cuatro ajustes en la versión integrada

Entre el 31 de diciembre de 2026 y el 1 de enero de 2027 UTC se repitieron las 24 visitas sobre la compilación local de `4ca5a1fe` sin lanzar otras pruebas simultáneas en esta sesión. No se aisló la máquina de otros usuarios ni de procesos del sistema. Se mantuvieron los datos completos, la RTX 2060 con controlador 580.178.04 y Chromium 159 a 1280 × 800. Para reproducirlo, servir la compilación en el puerto 5304 y ejecutar lo siguiente.

```sh
node tests/e2e/uso-sostenido.mjs http://localhost:5304/ estable auto,bajo,medio,alto 3 300
```

En paralelo se muestreó la temperatura de la tarjeta con `nvidia-smi` cada cinco segundos. El intervalo en °C incluye todas las muestras de los 300 segundos anteriores a guardar cada visita. La temperatura corresponde a la tarjeta entera. Los bytes estiman solo la memoria del detalle. El primer contacto se mide desde el inicio de navegación. En Bajo todas las muestras dieron cero bytes de detalle. El [observador](../../tests/e2e/uso-sostenido.mjs#L35) omite el contador de contactos cuando el nivel efectivo es Bajo. El guion indica esa ausencia de medición con un valor nulo, representado aquí por un guion. No hubo errores de página.

| Ajuste | Vuelta | Caché | Primer contacto | Techo | Efectivo | p50 | p90 | p99 | p90 inicial | p90 final | >33 | Pausas | Bytes | °C |
|---|---:|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| auto | 1 | fría | 6834 | alto | alto | 16.7 | 19.4 | 22 | 19.3 | 19.4 | 27 | 2 | 466784 | 51–56 |
| auto | 1 | caliente | 6464 | alto | alto | 16.7 | 19.3 | 21.9 | 19.2 | 19.3 | 26 | 2 | 466784 | 51–56 |
| bajo | 1 | fría | — | alto | bajo | 16.7 | 19.1 | 21.4 | 18.9 | 19.2 | 24 | 2 | 0 | 51–54 |
| bajo | 1 | caliente | — | alto | bajo | 16.7 | 19.1 | 21.4 | 19 | 19.1 | 25 | 2 | 0 | 51–55 |
| medio | 1 | fría | 6406 | alto | medio | 16.7 | 19.3 | 21.7 | 19.1 | 19.4 | 25 | 2 | 312806 | 51–56 |
| medio | 1 | caliente | 6266 | alto | medio | 16.7 | 19.3 | 21.8 | 19.2 | 19.4 | 27 | 2 | 312806 | 50–55 |
| alto | 1 | fría | 6260 | alto | alto | 16.7 | 19.3 | 21.7 | 19.2 | 19.3 | 30 | 2 | 466784 | 51–56 |
| alto | 1 | caliente | 6037 | alto | alto | 16.7 | 19.2 | 21.7 | 19.1 | 19.3 | 26 | 2 | 466784 | 51–55 |
| auto | 2 | fría | 6342 | alto | alto | 16.7 | 19.4 | 21.8 | 19.2 | 19.4 | 27 | 2 | 466784 | 51–56 |
| auto | 2 | caliente | 6195 | alto | alto | 16.7 | 19.3 | 21.7 | 19.1 | 19.2 | 26 | 2 | 466784 | 50–55 |
| bajo | 2 | fría | — | alto | bajo | 16.7 | 19.1 | 21.1 | 19 | 19.1 | 22 | 2 | 0 | 51–56 |
| bajo | 2 | caliente | — | alto | bajo | 16.7 | 19.1 | 21.1 | 18.9 | 19.2 | 23 | 2 | 0 | 51–55 |
| medio | 2 | fría | 6396 | alto | medio | 16.7 | 19.3 | 21.6 | 19.1 | 19.3 | 27 | 2 | 312806 | 50–55 |
| medio | 2 | caliente | 6179 | alto | medio | 16.7 | 19.3 | 21.8 | 19.1 | 19.3 | 28 | 2 | 312806 | 51–55 |
| alto | 2 | fría | 6233 | alto | alto | 16.7 | 19.4 | 22 | 19.2 | 19.4 | 30 | 2 | 466784 | 50–55 |
| alto | 2 | caliente | 6087 | alto | alto | 16.7 | 19.3 | 21.9 | 19.2 | 19.3 | 26 | 2 | 466784 | 51–56 |
| auto | 3 | fría | 6486 | alto | alto | 16.7 | 19.4 | 21.9 | 19.2 | 19.4 | 27 | 2 | 466784 | 50–55 |
| auto | 3 | caliente | 6143 | alto | alto | 16.7 | 19.3 | 21.9 | 19.3 | 19.4 | 30 | 2 | 466784 | 50–54 |
| bajo | 3 | fría | — | alto | bajo | 16.7 | 19.1 | 21.4 | 19 | 19.1 | 26 | 2 | 0 | 50–55 |
| bajo | 3 | caliente | — | alto | bajo | 16.7 | 19.1 | 21.3 | 19 | 19.1 | 28 | 2 | 0 | 50–55 |
| medio | 3 | fría | 6359 | alto | medio | 16.7 | 19.2 | 21.6 | 19.1 | 19.1 | 28 | 2 | 312806 | 51–55 |
| medio | 3 | caliente | 6184 | alto | medio | 16.7 | 19.3 | 21.7 | 19.1 | 19.2 | 28 | 2 | 312806 | 51–55 |
| alto | 3 | fría | 6307 | alto | alto | 16.7 | 19.3 | 21.7 | 19.1 | 19.4 | 27 | 2 | 466784 | 51–55 |
| alto | 3 | caliente | 6150 | alto | alto | 16.7 | 19.3 | 21.8 | 19.2 | 19.3 | 28 | 2 | 466784 | 51–55 |

## Lectura de la serie de 4ca5a1fe

En esa serie, Automático mantuvo Alto en las seis visitas. La mediana de los intervalos por visita fue de 16,7 ms, el p90 quedó entre 19,1 y 19,4 ms y el p99 entre 21,1 y 22,0 ms. Hubo dos pausas superiores a 250 ms por visita en los cuatro ajustes, incluido Bajo. Con detalle, el primer contacto tardó entre 6037 y 6834 ms. La tarjeta osciló entre 50 y 56 °C en los recorridos.

Conservar los umbrales actuales. Estas mediciones no permiten atribuir las pausas al nivel de detalle ni estimar el consumo eléctrico exclusivo del visor o la memoria privada de la GPU. Faltan mediciones de teléfonos físicos y gráfica integrada antes de extender la activación.


## Repetición con la sombra y el giro corregidos

El 1 de enero de 2027 UTC se repitió el comando anterior durante dos horas de movimiento en la RTX 2060. La compilación local de [bafcbe7c](https://github.com/grunch/caracas/commit/bafcbe7c) contiene el mismo código del visor y del medidor que [f37761c9](https://github.com/grunch/caracas/commit/f37761c959e2cd29e48c2f795610ef4c1e5e3d2a), tras integrar [el ahorro de texturas](limites.md) y [el giro ante el banco](revision-plaza.md). Mismos datos completos, navegador, tamaño, controlador, recorrido, unidades y orden. En esta sesión no se lanzaron otras pruebas de dibujo en la GPU durante la serie. Se tomaron 1476 muestras de la tarjeta cada cinco segundos, incluidos los arranques. No hubo errores de página.

| Ajuste | Vuelta | Caché | Primer contacto | Techo | Efectivo | p50 | p90 | p99 | p90 inicial | p90 final | >33 | Pausas | Bytes | °C |
|---|---:|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| auto | 1 | fría | 6754 | alto | alto | 16.7 | 19.2 | 21.7 | 19 | 19.2 | 30 | 2 | 466784 | 50–56 |
| auto | 1 | caliente | 6257 | alto | alto | 16.7 | 19.2 | 21.7 | 19 | 19.2 | 28 | 2 | 466784 | 51–56 |
| bajo | 1 | fría | — | alto | bajo | 16.7 | 18.9 | 21 | 18.8 | 19 | 28 | 2 | 0 | 51–56 |
| bajo | 1 | caliente | — | alto | bajo | 16.7 | 19 | 21.1 | 19 | 19.1 | 23 | 2 | 0 | 50–55 |
| medio | 1 | fría | 6180 | alto | medio | 16.7 | 19.2 | 21.6 | 19.1 | 19.2 | 28 | 2 | 312806 | 51–54 |
| medio | 1 | caliente | 6262 | alto | medio | 16.7 | 19.1 | 21.5 | 18.9 | 19.3 | 28 | 2 | 312806 | 50–54 |
| alto | 1 | fría | 6109 | alto | alto | 16.7 | 19.2 | 21.6 | 19.1 | 19.3 | 29 | 2 | 466784 | 50–55 |
| alto | 1 | caliente | 6096 | alto | alto | 16.7 | 19.3 | 21.9 | 19.2 | 19.3 | 31 | 2 | 466784 | 50–56 |
| auto | 2 | fría | 6250 | alto | alto | 16.7 | 19.2 | 21.7 | 19.1 | 19 | 28 | 2 | 466784 | 51–56 |
| auto | 2 | caliente | 6087 | alto | alto | 16.7 | 19.2 | 21.9 | 19.2 | 19.2 | 26 | 2 | 466784 | 50–55 |
| bajo | 2 | fría | — | alto | bajo | 16.7 | 19.1 | 21.3 | 18.9 | 19.1 | 25 | 2 | 0 | 50–55 |
| bajo | 2 | caliente | — | alto | bajo | 16.7 | 19 | 21.1 | 18.7 | 19 | 21 | 2 | 0 | 50–55 |
| medio | 2 | fría | 6199 | alto | medio | 16.7 | 19.1 | 21.3 | 19 | 19.2 | 25 | 2 | 312806 | 50–55 |
| medio | 2 | caliente | 6132 | alto | medio | 16.7 | 19.1 | 21.5 | 19 | 19 | 27 | 2 | 312806 | 50–56 |
| alto | 2 | fría | 6377 | alto | alto | 16.7 | 19.2 | 21.8 | 19 | 19.2 | 26 | 2 | 466784 | 50–56 |
| alto | 2 | caliente | 6268 | alto | alto | 16.7 | 19.2 | 21.6 | 19.1 | 19.1 | 26 | 2 | 466784 | 50–55 |
| auto | 3 | fría | 6488 | alto | alto | 16.7 | 19.2 | 21.5 | 19.1 | 19.2 | 25 | 2 | 466784 | 49–55 |
| auto | 3 | caliente | 6140 | alto | alto | 16.7 | 19.2 | 21.7 | 19.1 | 19.2 | 24 | 2 | 466784 | 51–56 |
| bajo | 3 | fría | — | alto | bajo | 16.7 | 18.9 | 20.9 | 18.8 | 19 | 24 | 2 | 0 | 50–55 |
| bajo | 3 | caliente | — | alto | bajo | 16.7 | 19 | 21 | 18.8 | 19 | 29 | 2 | 0 | 50–56 |
| medio | 3 | fría | 6259 | alto | medio | 16.7 | 19.1 | 21.5 | 18.9 | 19.2 | 30 | 2 | 312806 | 50–55 |
| medio | 3 | caliente | 6193 | alto | medio | 16.7 | 19.1 | 21.5 | 18.9 | 19.1 | 26 | 2 | 312806 | 50–55 |
| alto | 3 | fría | 6311 | alto | alto | 16.7 | 19.3 | 21.9 | 19.2 | 19.4 | 30 | 2 | 466784 | 51–56 |
| alto | 3 | caliente | 6152 | alto | alto | 16.7 | 19.2 | 21.6 | 19.1 | 19.1 | 25 | 2 | 466784 | 50–56 |

### Dónde ocurrieron las pausas

En cada visita se cruzaron los intervalos de `cuadros` de más de 250 ms con las marcas de tiempo de `traza` del [guion](../../tests/e2e/uso-sostenido.mjs). Las 48 pausas quedaron entre la décima muestra (1911) y la undécima (1946). Esa ventana incluye el primer cambio de época y la recolocación de la cámara. La primera pausa duró entre 309 y 358 ms y la segunda entre 1134 y 1224 ms. Aparecen también en Bajo. En las 24 visitas de `4ca5a1fe` las 48 pausas caían en la misma ventana, con duraciones de 317 a 359 ms y de 1139 a 1254 ms. El registro no permite atribuirlas a una operación concreta de la transición. El p99 por sí solo oculta esta espera.

### Dictamen

Automático mantuvo Alto en las seis visitas. El p50 por visita fue de 16,7 ms, el p90 de 18,9 a 19,3 ms y el p99 de 20,9 a 21,9 ms. El p90 del último minuto no superó 19,4 ms. Con detalle, el primer contacto tardó entre 6087 y 6754 ms. La tarjeta osciló entre 49 y 56 °C durante los recorridos. Al incluir los arranques, la mínima fue de 48 °C. El [contraste con V00](balance-v00.md) mide cuadros sin límite de refresco. Sus tiempos no son comparables directamente con los intervalos de este recorrido.

Se mantienen las ventanas de ajuste y la alternativa Bajo. La serie respalda el ensayo en este escritorio. No certifica navegadores de teléfono, gráfica integrada ni la activación general de Automático.

## Visita habitual en las seis épocas

Se midió el código del visor de [#1255](https://github.com/grunch/caracas/pull/1255), compilado en `6b5c5a00` y cotejado con [f9596400](https://github.com/grunch/caracas/commit/f959640001bd3ad1ed636de57d4111b42a3c9ada). El código fuente del visor coincide. Los módulos principales compilados solo difieren en el SHA mostrado en la ayuda. Linux, RTX 2060, Chromium 159.0.8154.6, 1280 × 800, color, release completo datos-2026-12-30-de0e94a. La [prueba de seis épocas en producción](estado-produccion.md#sitio-publicado-tras-1255) se hizo aparte. El recorrido sostenido alterna 1911 y 1946 en el sitio compilado localmente.

Con el [procedimiento de medición](uso-sostenido.md) se ejecutó `node tests/e2e/uso-sostenido.mjs http://localhost:5301/ resultados auto,bajo,medio,alto 3 300 habitual`. Cada par corresponde a un contexto nuevo y a otra pestaña en ese mismo contexto. Se registró la primera figura desde el inicio de navegación, salvo en Bajo, donde el observador la omite. El ascenso a Medio se mide desde el comienzo del recorrido. El registro de intervalos comienza una vez cargada la visita, con la cámara colocada en 1911. Los percentiles y las pausas incluyen los cambios de año y las esperas durante el recorrido. Se expresa el tiempo en ms.

En la segunda vuelta de Bajo la visita caliente agotó 120 s al esperar el fin de la ola de 1946. Coincidió con valores del 100 % de utilización de la GPU. No se aisló la causa. Se descartó ese par, incluida la visita fría, y se conservaron los primeros cinco pares completos. Se repitió el par de Bajo y se completaron los restantes con el mismo guion, un ajuste y una vuelta por proceso en carpetas separadas, sin cambiar el plazo. El número de vuelta de la tabla indica el orden de los pares por ajuste. Los reintentos quedaron separados de la prueba del sitio desplegado.

Las columnas inicial y final dan el p90 del primer y del último minuto. El recuento sobre 33,34 ms incluye las pausas superiores a 250 ms. La columna de cambio cuenta cuántas de esas pausas cayeron entre las muestras que encierran el primer paso de 1911 a 1946, incluida la recolocación de la cámara. Los bytes son el máximo del detalle de zona observado al soltar cada tecla.

| Ajuste | Vuelta | Caché | Efectivo | A Medio | Primera figura | p50 | p90 | p99 | Inicial | Final | >33,34 | Pausas | Cambio | Bytes |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| alto | 1 | caliente | alto | — | 5983 | 16,7 | 19,1 | 21,4 | 18,9 | 19 | 27 | 2 | 2 | 466784 |
| alto | 1 | fría | alto | — | 6436 | 16,7 | 19,2 | 21,6 | 19,1 | 19,2 | 27 | 2 | 2 | 466784 |
| auto | 1 | caliente | bajo → medio | 24106 | 31566 | 16,7 | 19,1 | 21,2 | 18,9 | 19,1 | 31 | 2 | 2 | 312806 |
| auto | 1 | fría | bajo → medio | 27106 | 37600 | 16,7 | 19 | 21,1 | 18,8 | 19 | 28 | 2 | 2 | 312806 |
| bajo | 1 | caliente | bajo | — | — | 16,7 | 18,9 | 20,8 | 18,8 | 18,8 | 24 | 2 | 2 | 0 |
| bajo | 1 | fría | bajo | — | — | 16,7 | 18,8 | 20,6 | 18,6 | 18,8 | 26 | 2 | 2 | 0 |
| medio | 1 | caliente | medio | — | 6000 | 16,7 | 19 | 21,1 | 18,9 | 19 | 30 | 2 | 2 | 312806 |
| medio | 1 | fría | medio | — | 6236 | 16,7 | 19 | 21,1 | 18,9 | 18,9 | 29 | 2 | 2 | 312806 |
| alto | 2 | caliente | alto | — | 6212 | 16,7 | 19,2 | 21,6 | 19 | 19,1 | 30 | 2 | 2 | 466784 |
| alto | 2 | fría | alto | — | 6917 | 16,7 | 19,1 | 21,5 | 19 | 19,1 | 30 | 2 | 2 | 466784 |
| auto | 2 | caliente | bajo → medio | 24106 | 31351 | 16,7 | 19,1 | 21,5 | 18,9 | 19,2 | 28 | 2 | 2 | 312806 |
| auto | 2 | fría | bajo → medio | 15101 | 30413 | 16,7 | 19 | 21,3 | 18,9 | 19 | 31 | 2 | 2 | 312806 |
| bajo | 2 | caliente | bajo | — | — | 16,7 | 18,9 | 20,9 | 19 | 18,9 | 25 | 2 | 2 | 0 |
| bajo | 2 | fría | bajo | — | — | 16,7 | 19 | 21,2 | 18,8 | 19 | 26 | 2 | 2 | 0 |
| medio | 2 | caliente | medio | — | 6343 | 16,7 | 19,2 | 21,7 | 19,2 | 19,3 | 30 | 2 | 2 | 312806 |
| medio | 2 | fría | medio | — | 6969 | 16,7 | 19,1 | 21,3 | 18,9 | 19,1 | 29 | 2 | 2 | 312806 |
| alto | 3 | caliente | alto | — | 7670 | 16,7 | 19,4 | 45,6 | 19,4 | 19,5 | 242 | 8 | 2 | 466784 |
| alto | 3 | fría | alto | — | 7070 | 16,7 | 19,3 | 24,9 | 19 | 19,6 | 133 | 2 | 2 | 466784 |
| auto | 3 | caliente | bajo → medio | 24102 | 31595 | 16,7 | 19,1 | 21,6 | 18,9 | 19 | 29 | 2 | 2 | 312806 |
| auto | 3 | fría | bajo → medio | 15064 | 30876 | 16,7 | 19 | 21,4 | 18,9 | 19,1 | 32 | 2 | 2 | 312806 |
| bajo | 3 | caliente | bajo | — | — | 16,7 | 18,9 | 20,7 | 18,8 | 18,9 | 27 | 2 | 2 | 0 |
| bajo | 3 | fría | bajo | — | — | 16,7 | 19 | 21,1 | 18,9 | 18,9 | 23 | 2 | 2 | 0 |
| medio | 3 | caliente | medio | — | 6711 | 16,7 | 19,7 | 23,9 | 19 | 19,1 | 35 | 3 | 2 | 312806 |
| medio | 3 | fría | medio | — | 7033 | 16,7 | 19,3 | 24,5 | 19,1 | 20 | 127 | 3 | 2 | 312806 |

Las 24 visitas incluidas terminaron sin errores de página. Automático ascendió una sola vez a Medio en cada visita, a los 15,06–27,11 s. El p50 fue de 16,7 ms y los p90 de visita estuvieron entre 18,8 y 19,7 ms. Los máximos de detalle fueron 0 bytes en Bajo, 312 806 en Medio y Automático y 466 784 en Alto. Las 1602 lecturas de temperatura de la GPU a intervalos de cinco segundos dieron de 49 a 67 °C. Incluyen arranques y el intento interrumpido. Hubo carga concurrente en la GPU durante parte de la serie.

De las 56 pausas mayores de 250 ms, 48 coincidieron con el primer cambio de año, dos por visita. En la tercera vuelta de Medio se registraron además 316 ms durante 1911 en frío y 586 ms al volver a 1911 en caliente. Las otras seis se concentraron entre los segundos 158 y 164 de la última visita caliente de Alto, al pasar a 1946 y justo después. En esa visita el p99 llegó a 45,6 ms. No se atribuyen las pausas a una familia concreta sin aislarla. Se conserva Alto manual y la alternativa Bajo. La serie no certifica teléfonos ni GPU integrada.
