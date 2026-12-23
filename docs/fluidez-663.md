# Fluidez en movimiento y reposo

En 1946, manejar por el centro dibujó 5,71 millones de triángulos por cuadro y llevó 6,5 ms de CPU en el dibujo, frente a 2,95 millones y 5,4 ms en 1772. Al acercar la cámara a la ciudad, activar Hoy duplicó aproximadamente el tiempo de preparación de cada cuadro de 1772. Las dos épocas mantuvieron una mediana próxima a 60 cuadros por segundo en esta máquina. Al detenerse no hubo dibujos en las 30 ventanas de un segundo y la escala fue siempre 1.

Antes de añadir detalle conviene repetir la prueba de 1946 en equipos con poca memoria. La estimación de recursos alcanzables rondó 1,26 GiB tras la visita a Hoy y el cambio de época. Las texturas de Hoy se conservan temporalmente. El recorrido acumula recursos y el orden importa.

## Reproducción

Con los datos completos del [22 de diciembre](https://github.com/grunch/caracas/releases/tag/datos-2026-12-22-54310c0), construir el visor y servirlo con gzip. En dos terminales, con el puerto elegido libre y reclamado según AGENTS.md, ejecutar

```sh
npm run build
node tools/rendimiento/servir.mjs dist --puerto 5437
# En la segunda terminal
node tests/e2e/medir-movimiento.mjs http://localhost:5437/ .cache/movimiento 5
```

Se usó el [build de la base](https://github.com/grunch/caracas/commit/003c992d0), Chromium 159.0.8154.6, NVIDIA GeForce RTX 2060, ANGLE sobre GL, sincronización vertical activa, 1280 × 720, densidad 1, calidad completa, sombras de 4096, nombres activos, semilla 663 y movimiento reducido. Cinco contextos nuevos del mismo navegador, con el servicio de caché desactivado. Se entra por la portada y se espera a que el visor levante las casas. No se usa el adelanto de la ola de las capturas porque durante su regreso habría dibujos en reposo.

Cada visita recorre primero 1772 y después 1946. En cada corte gira 0,18 radianes en 90 cuadros en cada vista, repite la vista cercana con Hoy y sus calles y pulsa W en cada recorrido. La medición falla si no cambia la posición de la cámara. En reposo se dejan pasar 1,5 segundos y se cuentan las llamadas a dibujar durante el segundo siguiente. La lectura de memoria se hace fuera del intervalo de movimiento.

## Resultados

[Serie completa de cinco corridas](mediciones/fluidez-663/serie.json) con navegador, GPU y mediciones por escena. Los pares indican medianas de los p50 y p95 de cada corrida. Cuadro es el intervalo en ms entre dibujos. JS previo mide desde la entrada al callback de animación hasta el dibujo. Render CPU mide la llamada a dibujar y contiene el tiempo de enviar geometría mediante bufferData y bufferSubData, en la columna Subida. No se suma dos veces. No se bloqueó la GPU para medir la terminación de sus comandos. Los tiempos de los workers quedan fuera.

Heap y VRAM son medianas en MiB. El primero mide JavaScript en la página. La segunda estima texturas y geometrías con el inventario de medir-rendimiento. Las tareas largas son la suma de las que empezaron durante cada ventana. Hubo una de 50 ms. Las 70 muestras dieron 6300 dibujos. Los FPS calculados como inversa del intervalo mediano variaron de 54,9 a 60,2.

| Año | Vista | Cuadro | JS previo | Render CPU | Subida | Llamadas | Triángulos | Heap | VRAM | Tareas largas |
|---|---|---|---|---|---|---|---|---|---|---|
| 1772 | centro | 16.7 / 17.7 | 1 / 1.4 | 2.9 / 6.1 | 0 / 0 | 162 / 167 | 1571911 / 1610354 | 210 | 590.7 | 0 |
| 1772 | valle | 16.7 / 17.5 | 0.7 / 0.9 | 3.4 / 5.6 | 0 / 0 | 148 / 149 | 1183109 / 1183169 | 212 | 590.7 | 0 |
| 1772 | cerca | 16.7 / 17.3 | 1 / 1.4 | 2.4 / 3.9 | 0 / 0 | 124 / 124 | 2011450 / 2039352 | 227 | 590.7 | 0 |
| 1772 | hoy | 16.8 / 20.1 | 2.1 / 2.8 | 3 / 4.7 | 0 / 0 | 124 / 124 | 2011450 / 2039352 | 233 | 879.3 | 1 |
| 1772 | caminar | 16.7 / 17.9 | 0.9 / 1.9 | 3.2 / 5.6 | 0 / 0.1 | 152 / 294 | 2103336 / 2911597 | 89 | 886 | 0 |
| 1772 | manejar | 16.6 / 17.5 | 0.8 / 1.3 | 5.4 / 6.9 | 0 / 0.1 | 320 / 321 | 2945519 / 2945555 | 98 | 886 | 0 |
| 1772 | volar | 16.7 / 17.5 | 1 / 1.5 | 3.3 / 4.7 | 0 / 0 | 163 / 165 | 2658662 / 2679773 | 117 | 879.4 | 0 |
| 1946 | centro | 16.7 / 18 | 1.4 / 2.2 | 4.9 / 8.6 | 0 / 0 | 284 / 286 | 3716249 / 3743509 | 148 | 1284.2 | 0 |
| 1946 | valle | 16.6 / 17.5 | 0.7 / 1 | 5.1 / 10.1 | 0 / 0 | 444 / 448 | 3879834 / 3905177 | 80 | 1284.2 | 0 |
| 1946 | cerca | 16.7 / 17.5 | 1.1 / 1.6 | 4.5 / 6.1 | 0 / 0 | 188 / 192 | 4574533 / 4627442 | 73 | 1284.2 | 0 |
| 1946 | hoy | 16.7 / 18.5 | 2.1 / 3.2 | 3.9 / 5.7 | 0 / 0 | 188 / 192 | 4574533 / 4627442 | 77 | 1284.2 | 0 |
| 1946 | caminar | 16.6 / 18 | 1.3 / 2.1 | 3.3 / 6.4 | 0 / 0.1 | 197 / 198 | 3473259 / 3473979 | 107 | 1286.7 | 0 |
| 1946 | manejar | 16.7 / 17.9 | 1.3 / 1.8 | 6.5 / 10 | 0 / 0.1 | 431 / 431 | 5714018 / 5714018 | 130 | 1286.8 | 0 |
| 1946 | volar | 16.7 / 17.5 | 1.5 / 2.3 | 4.9 / 7.8 | 0 / 0 | 298 / 304 | 5437214 / 5506455 | 124 | 1284.2 | 0 |

| Vista | 1772 | 1946 |
|---|---|---|
| Centro | [Captura](capturas/fluidez23/1772-centro.webp) | [Captura](capturas/fluidez23/1946-centro.webp) |
| Valle | [Captura](capturas/fluidez23/1772-valle.webp) | [Captura](capturas/fluidez23/1946-valle.webp) |
| Cerca | [Captura](capturas/fluidez23/1772-cerca.webp) | [Captura](capturas/fluidez23/1946-cerca.webp) |

La prueba se hizo con otras tareas en curso. No representa la batería ni la memoria de un teléfono, ni el arranque en una red móvil. Tampoco compara dos variantes de código. Faltan las mediciones físicas en Android, iPhone y GPU integrada.
