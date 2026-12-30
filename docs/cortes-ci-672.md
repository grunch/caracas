# Pruebas de manzanas de 1911, 1936 y 1946

El [fallo de 1946](https://github.com/grunch/caracas/actions/runs/49003504463/job/150725548165) agotó el plazo en la ola. En una ejecución local con la ciudad completa regenerada para #997, la prueba de 1911 lo agotó antes de pedir la época, mientras esperaba las casas. Repitiendo solo esa prueba pasó en 32,2 segundos. En ambos casos interesa conservar el estado aunque no se alcance la transición.

## Cobertura anterior y actual

| Aserción anterior por corte | Caso que la conserva |
| --- | --- |
| El índice publicado ofrece ese canal | Ambos consultan el índice y conservan los dos motivos de salto por versión. |
| Ninguna casa desaparecida sin explicación R13, con aviso aparte cuando la calzada no está disponible | Continuidad y paletas, con el paquete y los campos servidos. |
| Todas las casas vivas tienen paleta | Continuidad y paletas, con la misma función que se prueba con entradas sintéticas en Vitest. |
| El visor carga las casas, selecciona la época y completa la ola | Transición real a 800 × 600. |
| El canal de la época vale uno, hay mallas de detalle y no hay errores del visor ni del shader | La misma transición en Chromium. |

Los tres casos de paquete usan el cliente HTTP de Playwright en Node. El navegador sigue cargando los datos para los tres casos visuales. Se mantienen la calidad de escritorio y el presupuesto de 180 segundos para cada transición. Se pueden ejecutar por separado con `npx playwright test tests/e2e/manzanas-modernas.spec.js -g 'paquete servido'` y `-g 'transición'`. Si el paquete de una época está roto, el informe ya distingue el resultado de sus datos del que obtuvo el visor. No se valida así la salida de un nuevo generador en CI.

El adjunto JSON de cada transición registra la última observación, las peticiones en curso, errores y tiempos acumulados desde la navegación. El tiempo de detalle es el de la primera lectura positiva después de verificar el canal. No mide cuándo terminó de dibujar la GPU. La escritura se hace al desmontar la prueba. En una copia temporal sin visor, con una página vacía y plazo de 3,5 segundos, el caso de 1911 falló y el informe conservó la etapa de casas y los tres indicadores de carga en falso.

## Comprobación con la muestra original

La [muestra de diciembre](https://github.com/grunch/caracas/releases/tag/datos-2026-12-09-5a40727) utilizada en ese trabajo contiene 1609 techos y 12 128 árboles. El SHA-256 local de `muestra.tar.gz` es `bf3045460bb2cc467c05f95f187355b2854aa34c51eab285384e4b0f53f740b4`. Se comprobaron las sumas del manifiesto en dos copias aisladas. La primera utiliza el commit de la ejecución, `98f2b5a215188792312f6e7dff558a8f311f450b`. La segunda usa la base de esta rama con la prueba nueva. El archivo de dependencias es idéntico. Se ejecuta `CI=1 npx playwright test tests/e2e/manzanas-modernas.spec.js -g 1946 --workers=1` en cada una.

Con el visor y el test originales la prueba pasó en 29,8 segundos, con una advertencia al inicializar el relieve. También ejecuté únicamente la parte visual instrumentada sobre el visor original, sin los imports del paquete que todavía no existían. El problema de los 180 segundos no se reprodujo en esta máquina.

| Visor | Muestra | Casas (ms) | Época (ms) | Ola (ms) | Canal (ms) | Detalle (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 98f2b5a2 | 9 de diciembre | 8803 | 17740 | 21461 | 22257 | 23015 |
| 54310c0b0 | 9 de diciembre | 11196 | 22064 | 28457 | 29470 | Falló |
| 54310c0b0 | 22 de diciembre | 10177 | 21415 | 26564 | 27681 | 28713 |

En la combinación de versiones de la segunda fila pasó la continuidad del paquete. La transición falló en la última comprobación con época 6, ola 9000, canal 1, cero mallas y sin errores ni pedidos pendientes. La muestra antigua carece de `historia1946`, pero eso por sí solo no determina la causa. Se mantiene la aserción de mallas visibles. Con la muestra vigente `datos-2026-12-22-54310c0` y con los datos completos de esa fecha pasaron ambas partes. Los tiempos de una sola ejecución por combinación con carga variable no sirven para comparar el rendimiento de estos commits.

## La espera que no podía terminar

La ejecución que falló corresponde al commit que puso el tope de 20 segundos a la espera de 1946. Ese tope también contaba lo que tarda el worker en construir los edificios. Si vence, el visor vuelve a la época anterior y la prueba sigue esperando 1946 hasta agotar su plazo.

El 23 de diciembre repetí la prueba original con ese commit y la misma muestra, retrasando 25 segundos la respuesta del worker. El visor avisó «1946 no respondió en 20000 ms» y la prueba agotó los 180 segundos en la misma línea que en Actions. Con el código de `main` de ese día, el mismo retraso da el mensaje de la [ejecución que dejó main en rojo](https://github.com/grunch/caracas/actions/runs/51266920866). Es la causa más probable de ambos fallos. No está probada directamente: los informes no guardaron el aviso del visor. Lo corrige el [PR #1036](https://github.com/grunch/caracas/pull/1036).

## El plazo que vencía con la respuesta en la cola

El #1036 no bastó. En la [ejecución 51369502833](https://github.com/grunch/caracas/actions/runs/51369502833), con ese arreglo dentro, el visor volvió a desistir de 1946. Fue en un servidor lento. El informe muestra que cada lectura de la página esperaba unos 6 s, lo que dura un cuadro, y que el aviso salió unos 44 s después de elegir la época. No venció el plazo de 60 s para construir. Tuvo que vencer uno de los dos de 20 s: el arranque del worker o el entorno. El informe no dice cuál.

Lo repetí en local con cuadros que ocupan el hilo un tiempo fijo:

| Cuadro | Tope | Qué pasó con `main` |
|---:|---:|---|
| 4 s | 20 s | 1946 llega; el entorno, a los 16,8 s |
| 6 s | 20 s | 1946 llega; el entorno, a los 24,7 s |
| 8 s | 20 s | vence el entorno a los 32,8 s; la red había contestado antes de los 8 s |
| 3 s | 6 s | vence el arranque del worker |

La red contesta enseguida, pero cada paso de la carga (cabeceras, datos, imagen, árboles, avisos del worker) espera un hueco entre cuadros. El plazo contaba tiempo de reloj y vencía con la respuesta en la cola. Ahora se cuenta en diez turnos del hilo (`plazo`, en `src/pedido-reintentable.js`), y en cada hueco se atiende también lo que llegó. Vale para el arranque del worker, la construcción y el entorno.

Con cuadros de 8 s, 1946 llega a los 61 s. Con el hilo libre y un servidor que no contesta, el aviso sale a los 20,6 s. Con el hilo ocupado tarda más: diez cuadros, o sea 80 s si duran 8. En una pestaña oculta, donde el navegador frena los temporizadores, también puede tardar más.

Si vuelve a pasar, el error de la prueba trae lo que el visor escribió en la consola, que dice qué plazo venció.

## Una semana después

Entre el 23 de diciembre, con el [PR #1045](https://github.com/grunch/caracas/pull/1045) en `main`, y el 29 terminaron 90 ejecuciones del CI, 70 en verde y 20 en rojo. En los 21 trabajos de Playwright que fallaron no aparece ninguna vuelta a la época anterior. Las causas fueron otras:

| Prueba | Trabajos | Qué pasó | Arreglo |
|---|---:|---|---|
| `marcas.spec.js`, marcas con el teclado | 7 | el botón «Explorar la Plaza Bolívar» también respondía al nombre de la marca, en las ramas de una misma pila | `b47af5942` |
| `capturas-referencia.spec.js`, La Torre | 6 | cinco veces la foto cambió mientras se generaba el atlas; una agotó los 480 s | [PR #1075](https://github.com/grunch/caracas/pull/1075) |
| `firma.spec.js`, cartel en el teléfono | 4 | la ayuda de Caminar era larga y tapaba los años a 320 px (en una, además, `cielo.spec.js`) | [PR #1052](https://github.com/grunch/caracas/pull/1052) |
| `espera-1946.spec.js` | 2 | el aviso tardaba más de los 28 s de la prueba, con el commit anterior al que cuenta turnos | `89401e4d8` |
| `acabado.spec.js` | 1 | esperaba el sol del perfil clásico | [PR #1075](https://github.com/grunch/caracas/pull/1075) |
| `a-pie.spec.js`, mando táctil | 1 | el gesto se atiende en el hueco entre cuadros y vencían los 5 s por defecto | abajo |

El caso del mando se repite en local ocupando el hilo 2 s por cuadro: falla en la misma línea y con los mismos valores que en la [ejecución 52592024950](https://github.com/grunch/caracas/actions/runs/52592024950). Con 60 s de espera pasa, así que el gesto llega tarde pero no se pierde. El visor queda igual. La prueba espera ahora hasta 60 s cada gesto, con su límite total de 240 s.

El 30 de diciembre fallaron por la misma espera de 5 s otras dos pruebas en un solo trabajo de Playwright del [PR #1094](https://github.com/grunch/caracas/actions/runs/52667198197/job/162989840821), que no toca nada de lo que miran: el texto de la ficha de la casa Miranda al cambiar de época y la foto de la firma. Por eso la espera por defecto de cada `expect` pasa en el CI de 5 a 30 s (`playwright.config.js`); fuera del CI sigue en 5 s, y el límite total de cada prueba no cambia. Con cuadros de 2,5 s, el mando con las esperas de `main` falla a los 5 s y pasa con 30. El caso de la ficha no se pudo repetir en local: con esos mismos cuadros pasó también con 5 s, así que su causa es una inferencia. El de la firma no se intentó.

## Otro candidato descartado

El [caso de balcones de main](https://github.com/grunch/caracas/actions/runs/51167568132/job/158029863459) agotó los 180 segundos en el regreso a 1772. En local, con los datos completos y otros procesos en curso, pasó en 1,1 minutos a la resolución original y en 1,3 minutos a 800 × 600. Un par de ejecuciones no demuestra una diferencia estable. Se mantuvo el tamaño original.
