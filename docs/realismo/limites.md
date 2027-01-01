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
| Chromium con RTX 2060 | Recorridos de plaza y épocas, medición puntual | Solo ensayo hasta repetir en reposo |
| Chromium por software | Lógica y límites | Bajo |
| Android modesto y reciente | Pendiente en equipos físicos | Bajo |
| Safari móvil | Pendiente en equipo físico | Bajo |
| Gráficos integrados y otros navegadores de escritorio | Sin serie térmica | Bajo |

Los recorridos con capacidades simuladas prueban el cambio de nivel. No acreditan fluidez. El selector existente de #1206 mantiene su política durante la evaluación. Conservar la ampliación por épocas fuera del inicio común. Si aumenta el coste, desactivar las familias por separado y repetir la misma cámara antes de asignar la causa.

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

Con solo el cambio de formato, el tiempo mediano por cuadro del centro aumentó más del 5 %. Se añadió el recorte de sombras y la agrupación del juego reducido de 1946. Para aislar sus efectos se repitió la medición tres veces por versión y año sin otras pruebas simultáneas. Se rotó el orden de las tres versiones en cada vuelta. La tabla muestra medianas y, cuando variaron, el rango observado. Base corresponde a `cf11df95`, un canal a `5e118403` y el conjunto al código de `2195dd8a`.

### 1772 en perfil completo

| Medidor | Base | Un canal | Con recorte y agrupación | Tope |
|---|---:|---:|---:|---:|
| casasMs | 5374 (5022 a 5416) | 5121 (4795 a 5513) | 5310 (5270 a 5484) | 6000 |
| tareaMasLargaMs | 395 (394 a 401) | 361 (356 a 387) | 383 (376 a 394) | 500 |
| bytesAlAbrir | 7784058 | 7784062 | 7784607 | 11700000 |
| heapMB | 242 (141 a 242) | 242 (159 a 273) | 228 (228 a 273) | 270 |
| triangulosCentro | 1588180 | 1588180 | 1548368 | 2000000 |
| msPorCuadroCentro | 7.7 (7.6 a 7.8) | 8.3 (7.4 a 9.9) | 7.8 (7.5 a 8.6) | 16.6 |
| triangulosValle | 1168555 | 1168555 | 1168555 | 1500000 |
| llamadasValle | 145 (145 a 146) | 145 | 145 | 200 |
| vramGeometriaMB | 309.4 | 309.4 | 309.4 | 320 |
| vramTexturasMB | 180.1 | 132.1 | 132.1 | 175 |
| segunda.pagina | 0 | 0 | 0 | — |
| segunda.servicio | 17161 | 17160 | 17160 | — |

### 1946 en perfil completo

| Medidor | Base | Un canal | Con recorte y agrupación | Tope |
|---|---:|---:|---:|---:|
| casasMs | 5135 (5100 a 5149) | 5300 (5027 a 5387) | 5385 (5233 a 5473) | 6000 |
| tareaMasLargaMs | 424 (396 a 432) | 375 (369 a 391) | 382 (378 a 413) | 500 |
| bytesAlAbrir | 7784058 | 7784062 | 7784607 | 11700000 |
| heapMB | 215 (141 a 228) | 326 (202 a 326) | 242 (215 a 326) | 380 |
| triangulosCentro | 4064560 | 4064560 | 3795997 | 3900000 |
| msPorCuadroCentro | 12.5 (11.4 a 14.8) | 14.6 (11.4 a 15.3) | 11.9 (11.1 a 15.5) | 16.6 |
| triangulosValle | 3795860 | 3795860 | 3795287 | 3900000 |
| llamadasValle | 441 | 442 (441 a 442) | 403 | 420 |
| vramGeometriaMB | 376.7 | 376.7 | 376.7 | 385 |
| vramTexturasMB | 263.2 | 215.2 | 215.2 | 300 |
| segunda.pagina | 0 | 0 | 0 | — |
| segunda.servicio | 17161 | 17160 | 17160 | — |

El coste de entrada aumentó 549 bytes comprimidos. La geometría estimada se mantuvo. En 1946 se ahorraron 268 563 triángulos en el centro y 38 llamadas en la panorámica. La agrupación envió 80 triángulos más que el recorte solo en el valle, a cambio de 37 llamadas menos en la pasada de diagnóstico. Los topes se conservaron. Una medición de memoria de JavaScript en 1772 dio 273 MiB con un canal y otra con el conjunto, frente al tope de 270. El valor observado incluye los objetos que el navegador aún no ha recogido. Esta medición no aísla la causa de esa variación.

Se compararon once cámaras de las seis épocas en color, con semilla 1101 y reloj de captura a 14 s, esperando a que el juego reducido estuviera disponible. Diez parejas coincidieron píxel a píxel. El [antes](../capturas/v10-valle/1946-valle-antes.png) y el [después](../capturas/v10-valle/1946-valle-despues.png) de la panorámica de 1946 difieren en 13 de 576 000 píxeles. Cámara centrada en la plaza, distancia 7000 m, giro 0,1 e inclinación 0,8. El orden de dibujo puede cambiar al agrupar las baldosas. Para repetir el centro de 1946 hay que conservar la trayectoria anterior. Entrar desde el coche de 1936 o desde una vista lejana puede dar niveles distintos en la franja de histéresis.

Estas medidas no avalan un cambio de nivel automático en otros dispositivos.
