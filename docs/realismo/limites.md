# Límites de detalle por visita

En un cuadro estable se cuentan lotes instanciados de personas, individuos visibles, hojas y bytes adicionales de geometría y animación. No se suma otra vez el atlas compartido. La cifra tampoco incluye la memoria privada del controlador de vídeo. El límite de llamadas solo cubre los lotes de personas en una pasada de color.

| Nivel | Lotes | Personas | Hojas | MiB |
|---|---:|---:|---:|---:|
| Bajo | 0 | 0 | 0 | 0 |
| Medio | 4 | 6 | 400 | 2 |
| Alto | 4 | 12 | 1760 | 6 |

Ejecutar `npx vitest run tests/unit/limites-detalle.test.js` y `npx playwright test paseo-detalle` con datos. El segundo prueba también la descarga inicial en Bajo y la liberación al volver al valle. Para tiempos usar el sitio compilado y `node tests/e2e/uso-sostenido.mjs URL carpeta auto,bajo,medio,alto 3 300`. Anotar SHA, release, resolución, controlador, navegador, temperatura y carga de fondo. Comparar los percentiles del primer y último minuto por caché y revisar las pausas por separado.

| Equipo y navegador | Evidencia disponible | Recomendación para ampliar |
|---|---|---|
| Chromium con RTX 2060 | [24 recorridos de cinco minutos](serie-escritorio.md) y [prueba de promoción](estado-produccion.md) | [Inicio gradual hasta Medio en Linux con el perfil aprobado](equipos.md) |
| Chromium por software | Lógica y límites | Bajo |
| Android modesto y reciente | Pendiente en equipos físicos | Bajo |
| Safari móvil | Pendiente en equipo físico | Bajo |
| Gráficos integrados y otros navegadores de escritorio | Sin serie térmica | Bajo |

Los recorridos con capacidades simuladas prueban el cambio de nivel. No acreditan fluidez. Fuera del [perfil validado](equipos.md) sigue el inicio de #1206 y la cobertura habitual de 1911. Las recomendaciones de Bajo para otros equipos son una alternativa de menor coste. El selector conserva el techo de cada equipo. Si aumenta el coste, desactivar las familias por separado y repetir la misma cámara antes de asignar la causa.

## Memoria de las sombras y del paseo

El mapa de sombras se comparte entre la ciudad y el paseo. La [reducción del color auxiliar](../../specs/10-rendimiento.md) conserva la profundidad en 16 bits. El 1 de enero de 2027 se compararon `cf11df95` y el cambio de formato de `5e118403` con el mismo release completo `datos-2026-12-30-de0e94a`, Chromium 159, RTX 2060, Linux y 1280 × 800. El inventario de texturas del perfil completo bajó de 180,1 a 132,1 MiB en 1772 y de 263,2 a 215,2 MiB en 1946. Se obtuvieron las mismas cifras en las tres vueltas de cada año, con el orden de las versiones invertido en la segunda.

Para repetir, servir los dos sitios compilados con gzip y ejecutar en cada uno `node tests/e2e/medir-rendimiento.mjs URL --gpu --epoca AÑO --salida ARCHIVO`. El inventario estima el tamaño de los recursos accesibles, incluidos los niveles de mipmap. No mide la reserva interna del controlador.

### Coste adicional en 1911

Con un contexto nuevo por nivel y la preferencia fijada antes de navegar, abrir `?sinintro&sinsw&detalleZona=1&ensayoEpocas`. Consultar `lab.detallePlaza().bytes` al inicio, en color a pie frente al banco (−9,88, 18,83, giro 0,167), después de mantener W 2,25 s y al volver al mapa a 2500 m de la plaza. Las dos versiones dieron los mismos bytes en esta pasada.

| Nivel efectivo | Entrada | Banco | Caminata | Valle |
|---|---:|---:|---:|---:|
| Bajo | 0 | 0 | 0 | 0 |
| Medio | 0 | 221 336 | 248 984 | 0 |
| Alto | 0 | 300 530 | 328 178 | 0 |

En el banco se contaron 210 200 y 289 394 bytes de geometría en Medio y Alto, respectivamente. En ambos se compartió entre los lotes una textura de poses de 11 136 bytes. La tabla de marcha añadió 27 648 bytes en movimiento. La memoria de las sombras se cuenta una sola vez en la ciudad. El atlas ya se comparte. Las poses cambian en tiempo real y se escriben en una textura de datos, sin descargar una imagen ni arrancar un decodificador. No hay una ruta KTX2 alternativa en este visor.

En Resource Timing, con gzip local, el módulo de zona transfirió 5291 bytes en los tres niveles. En Medio y Alto se sumaron 3155 de destinos, 1318 de espera y 6883 de instancias. Entre esos cuatro módulos se observó como máximo una petición en vuelo. El máximo de preparaciones simultáneas de la zona fue uno. Los lotes de personas compartieron material y se observó un solo enlace del programa con `posesPaseo` en cada visita con detalle. Bajo no enlazó el programa ni pidió los tres módulos adicionales.

Desde la navegación hasta la primera malla de paseantes visible, Medio tardó 17,07 s en la base y 16,24 s en la rama. Alto tardó 15,65 y 14,65 s. Son observaciones de una visita instrumentada con otras pruebas en curso e incluyen la preparación de la cámara. Para la fluidez y la dispersión de los tiempos de primer uso consultar la [serie de cinco minutos](serie-escritorio.md).

## Resultado conjunto

Con solo el cambio de formato, el tiempo mediano por cuadro del centro aumentó más del 5 %. Se añadió el recorte de sombras y la agrupación del juego reducido de 1946. Para aislar sus efectos se repitió la medición tres veces por versión y año sin otras pruebas simultáneas. Se rotó el orden y se intercaló una cuarta versión de prueba del giro ante el banco, medida por separado. La tabla muestra medianas y, cuando variaron, el rango observado. Base corresponde a `cf11df95`, un canal a `5e118403` y el conjunto al código de `9fc19bb5`.

### 1772 en perfil completo

| Medidor | Base | Un canal | Rama completa | Tope |
|---|---:|---:|---:|---:|
| casasMs | 5468 (5287 a 5545) | 5348 (5183 a 5528) | 5245 (5241 a 5416) | 6000 |
| tareaMasLargaMs | 425 (423 a 429) | 399 (349 a 406) | 360 (341 a 380) | 500 |
| bytesAlAbrir | 7784058 | 7784062 | 7783939 | 11700000 |
| heapMB | 228 (150 a 242) | 257 (141 a 273) | 228 | 270 |
| triangulosCentro | 1588180 | 1588180 | 1548368 | 2000000 |
| msPorCuadroCentro | 7.4 (7.4 a 7.5) | 8.1 (7.7 a 8.2) | 8.1 (7.7 a 8.5) | 16.6 |
| triangulosValle | 1168555 | 1168555 | 1168555 | 1500000 |
| llamadasValle | 146 (145 a 146) | 145 | 145 | 200 |
| vramGeometriaMB | 309.4 | 309.4 | 309.4 | 320 |
| vramTexturasMB | 180.1 | 132.1 | 132.1 | 175 |
| segunda.pagina | 0 | 0 | 0 | — |
| segunda.servicio | 17161 | 17160 | 17162 | — |

### 1946 en perfil completo

| Medidor | Base | Un canal | Rama completa | Tope |
|---|---:|---:|---:|---:|
| casasMs | 5364 (5344 a 5563) | 5146 (5076 a 5147) | 5113 (5052 a 5376) | 6000 |
| tareaMasLargaMs | 405 (396 a 425) | 373 (361 a 381) | 350 (347 a 380) | 500 |
| bytesAlAbrir | 7784058 | 7784062 | 7783939 | 11700000 |
| heapMB | 307 (150 a 326) | 326 | 307 (242 a 326) | 380 |
| triangulosCentro | 4064560 | 4064560 | 3795997 | 3900000 |
| msPorCuadroCentro | 11.5 (11.3 a 17.8) | 14.5 (11.8 a 14.7) | 14.2 (10.9 a 14.3) | 16.6 |
| triangulosValle | 3795860 | 3795860 | 3795287 | 3900000 |
| llamadasValle | 441 (441 a 442) | 441 | 403 (403 a 404) | 420 |
| vramGeometriaMB | 376.7 | 376.7 | 376.7 | 385 |
| vramTexturasMB | 263.2 | 215.2 | 215.2 | 300 |
| segunda.pagina | 0 | 0 | 0 | — |
| segunda.servicio | 17161 | 17160 | 17162 | — |


La apertura bajó 119 bytes comprimidos. El recorte y la agrupación ahorraron 268 563 triángulos en el centro de 1946 y 38 llamadas en la panorámica. En el diagnóstico por separado, agrupar añadió 80 triángulos frente al recorte solo y ahorró 37 llamadas. Las texturas bajaron 48 MiB en ambas épocas. Los topes se conservaron. En la prueba anterior a diferir el módulo hubo una lectura de heap de 273 MiB en 1772 frente al límite de 270. En las tres repeticiones finales de la rama dio 228 MiB. La medida incluye memoria pendiente de recogida y no aísla la asignación privada del controlador.

### Variación del tiempo de dibujo

Las medianas de los 40 cuadros del medidor subieron un 9,5 % y un 23,5 %. En 1946 incluso la base osciló entre 11,3 y 17,8 ms. En la serie previa a diferir el detalle, con el mismo código de dibujo, habían pasado de 7,7 a 7,8 ms y de 12,5 a 11,9 ms. Para distinguir el coste sostenido se repitió el giro con una sola página cada vez. Se descartó una prueba con tres pestañas que se disputaban la GPU.

Se usó el Chromium del medidor con las mismas opciones de GPU, pantalla, datos y vista en color. Se abrieron tres contextos nuevos por versión, cerrando cada uno antes del siguiente. En cada visita se midieron 1772 y 1946, esperando las casas, la ola completa y el juego lejano de El Silencio en 1946. Tras cuatro segundos de reposo, se centró en (0, 0) a 1500 m con inclinación 0,8. Para cada bloque se giró 0,002 radianes por cuadro, desde el índice −12 hasta el 99, pidiendo un cuadro y leyendo un píxel con WebGL como en el medidor. Se descartaron los doce cuadros iniciales de cada bloque y el primer bloque de cinco. Se resumieron doce bloques de cien cuadros por época y versión. Los valores son las medianas de los p50 y p90 de esos bloques.

| Época | p50 base → rama (ms) | p90 base → rama (ms) | Rango de p50 en la rama (ms) |
|---|---:|---:|---:|
| 1772 | 8,35 → 8,25 | 9,75 → 8,90 | 7,6 a 9,3 |
| 1946 | 10,95 → 11,15 | 13,65 → 12,70 | 10,6 a 12,4 |

El cambio sostenido fue de −1,2 % y +1,8 %. En la rama se alternó además una variante que deshabilitaba la escritura de color en los materiales de profundidad. Dio 8,10 y 11,25 ms respectivamente. Se descartó porque no aceleró ambas épocas. Estas series no demuestran que el primer giro siempre cueste lo mismo.

Se compararon once cámaras de las seis épocas en color, con semilla 1101 y reloj de captura a 14 s, esperando a que el juego reducido estuviera disponible. Diez parejas coincidieron píxel a píxel. El [antes](../capturas/v10-valle/1946-valle-antes.png) y el [después](../capturas/v10-valle/1946-valle-despues.png) de la panorámica de 1946 difieren en 13 de 576 000 píxeles. Cámara centrada en la plaza, distancia 7000 m, giro 0,1 e inclinación 0,8. El orden de dibujo puede cambiar al agrupar las baldosas. Para repetir el centro de 1946 hay que conservar la trayectoria anterior. Entrar desde el coche de 1936 o desde una vista lejana puede dar niveles distintos en la franja de histéresis.

Estas medidas no avalan un cambio de nivel automático en otros dispositivos.
