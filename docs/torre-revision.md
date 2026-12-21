# La Torre a la altura de la calle

T82.G02.7 · [Revisión #850](https://github.com/grunch/caracas/issues/850) · [Plan #819](https://github.com/grunch/caracas/issues/819)

**Dictamen de los agentes. Aprobado para la manzana U1772-0095 en 1772 y 1936, con activación explícita.** Se conserva el clásico al abrir Caracas. Para comparar, [abrir la esquina](https://caracas.city/?torre=1&graficos=experimental) y pulsar **Clásico** y **Piloto**. Al extender el tratamiento habrá que medir cuántas fachadas caben a la vez y separar el coste del acercamiento inicial.

## Dónde mirar

[Ocho pares con las cámaras y los pasos de reproducción](torre-piloto.md) · [Plano y patios](torre-trazado.md) · [Materiales y volumen](torre-fachadas.md) · [Suelo y árboles](torre-calle.md)

| 1772 · Calle hacia la Catedral | Misma luz y encuadre con las cuatro capas |
| --- | --- |
| ![Alzado clásico con vanos planos](capturas/torre-g02/1772-oeste-clasico.webp) | ![Rejas y alero proyectados sobre la fachada](capturas/torre-g02/1772-oeste-experimental.webp) |

- **Desde la calle** se lee la separación entre la reja y el muro por la sombra de la repisa. En los altos se distinguen las barandas y las jambas. El reloj de la Catedral permite verificar el encuadre.
- **Desde el sur** se compara el borde de tierra en 1772 con la acera y el brocal en 1936. En este último corte se respeta la reserva del Hotel Madrid. Se conserva el hueco que deja la casa genérica al desaparecer.
- **Desde arriba** se reconocen los mismos patios y la misma silueta de la cuadra. Cambian la variación de las cubiertas y las copas. Conviene mirar a pie para valorar el volumen.
- Las ocho vistas clásicas coincidieron byte a byte con los PNG de la base en Chromium. Se reprodujeron los 16 PNG tras corregir el panel. Las imágenes publicadas son copias WebP. El cambio de capa se comprobó también con teclado y pantalla táctil emulada.

El [estudio de la esquina](esquina-la-torre.md) sustenta la ubicación y la sucesión de hitos. Los nueve patios de 1772 y los ocho de 1936 pertenecen a la reconstrucción. Los acabados, las juntas y el desgaste son interpretaciones a partir de [referencias visuales](referencias-visuales.md). Se mantuvieron las posiciones de la vegetación del modelo y se omitió mobiliario sin localización documentada.

## Coste en Chromium

Se comparó [la base tras #663](https://github.com/grunch/caracas/commit/e760ee915ad94f6cb2381730fea960e2284e7f52) con [el piloto](https://github.com/grunch/caracas/commit/4f08cf01b831a9d5a25389aea64b7ea342ccf63c), compilados con los mismos datos completos y servidos con gzip. Equipo compartido con RTX 2060. Medianas de tres ejecuciones independientes por versión. El orden se invirtió en la segunda. En cada celda se lee base → piloto.

- E72 y E36 son escritorio a 1280 × 800 en 1772 y 1936. L36 y N36 fuerzan liviano y mínimo en 1936. El mínimo omite el módulo.
- M36 emula 390 × 844 a 3× con entrada táctil, CPU ralentizada cuatro veces y red 4G lenta. Usa la GPU de escritorio y el perfil liviano. Falta medir en un teléfono físico.
- La esquina fija usa 40 cuadros. Cada ejecución incluye tres caminatas de 40 cuadros y el regreso al mapa. Se toma la mediana de los tres tramos para el tiempo y para el percentil 90. La distancia caminada varía con el tiempo de cuadro. Las llamadas y los triángulos corresponden a la cámara fija, con sombras.

| Perfil | Esquina (ms) | p90 | A pie (ms) | p90 a pie | Llamadas | Triángulos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| E72 | 5,9 → 6,9 | 6,3 → 7,2 | 5,7 → 6,2 | 6,2 → 6,6 | 108 → 115 | 2575293 → 2695133 |
| E36 | 9,4 → 9,0 | 10,2 → 9,8 | 8,4 → 9,0 | 9,0 → 9,5 | 191 → 198 | 3966781 → 4085325 |
| L36 | 7,8 → 7,9 | 8,5 → 8,7 | 7,9 → 8,1 | 8,5 → 8,5 | 185 → 190 | 3915211 → 3959411 |
| N36 | 5,8 → 5,9 | 6,4 → 6,5 | 6,0 → 5,8 | 6,4 → 6,3 | 104 → 104 | 2889974 → 2889974 |
| M36 | 13,8 → 13,5 | 14,9 → 14,6 | 12,5 → 12,8 | 14,8 → 13,8 | 146 → 151 | 3783045 → 3827245 |

| Perfil | Red (MB) | Centro listo (ms) | Casas (ms) | Heap JS | Geometría | Texturas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| E72 | 7,42 → 20,94 | 2074 → 3108 | 5442 → 5784 | 215 → 368 | 301,5 → 305,4 | 283,2 → 283,2 |
| E36 | 7,42 → 20,94 | 1890 → 2980 | 5197 → 5723 | 228 → 69 | 301,7 → 306,4 | 541,3 → 541,3 |
| L36 | 7,42 → 11,04 | 1770 → 2753 | 5404 → 5935 | 54 → 347 | 301,7 → 303,3 | 160,3 → 160,3 |
| N36 | 7,40 → 7,40 | 1593 → 1644 | 8168 → 8083 | 58 → 61 | 301,5 → 301,5 | 136,3 → 136,3 |
| M36 | 7,42 → 11,04 | 12173 → 20454 | 47319 → 63040 | 48 → 51 | 301,7 → 303,3 | 158,1 → 158,1 |

La red se expresa en MB decimales y la memoria en MiB. El centro y las casas se miden al abrir en 1772, antes de elegir el año. La base abre en su vista habitual y el comparador encuadra la esquina desde el principio. La descarga incluye las hojas del plano que pide el zoom. Para medir la memoria, ambas versiones se situaron en la esquina elegida y se esperaron cuatro segundos más un intervalo de 500 ms sin solicitudes de plano pendientes ni nuevas. Esto mide la inactividad de la red. La decodificación y la subida a la GPU pueden terminar después. La [estimación de VRAM](../tools/rendimiento/movil-lib.mjs) excluye costes internos del controlador. El heap es una lectura puntual.

### Qué limita la ampliación

- **Dibujo.** En completo se añaden siete llamadas y hasta 4,7 MiB de geometría. A pie en 1936 se pasa de 8,4 a 9,0 ms. En liviano, la vista fija sube de 7,8 a 7,9 ms. En mínimo las llamadas y los triángulos se conservan. En las 30 ejecuciones los recuentos de geometrías y texturas de las tres caminatas y las llamadas al volver al mapa se mantuvieron constantes dentro de cada ejecución. Esto solo cubre tres vueltas.
- **Apertura directa.** En escritorio completo, el zoom solicita, entre otros, `plano/suelo.webp`, `plano/medio-4k.webp` y hojas finas. La apertura del piloto supera los topes de 11,7 MB de red y 500 ms de tarea larga. En ambos lados las texturas de la esquina superan los 175 MiB de la vista general. El heap varía mucho y supera los 270 MiB en algunas pruebas. En 1936 la base ya rebasa límites de geometría dibujada del centro o del valle. Se conservaron los presupuestos vigentes.
- **Móvil emulado.** El centro tarda 8,28 s más en estar listo con el acercamiento inicial. En la primera serie, una pausa fija de cuatro segundos daba 93,8 MiB de texturas en la base y 158,1 MiB en el piloto. Al esperar a que terminaran las descargas del plano, la mediana fue de 158,1 MiB en ambos. El detalle suma 1,6 MiB de geometría en la esquina. No hay un tope móvil homologado. Antes de ampliar la cobertura conviene probar si diferir las hojas finas hasta el primer gesto reduce la espera.
- **Apertura normal sin `?torre=1`.** En tres pares de 1772 se cumplieron los diez topes. El paquete inicial pasó de 257,5 a 257,8 kB gzip (tope 258). La descarga pasó de 7.422.826 a 7.423.136 bytes. El centro mantuvo 1.663.168 triángulos, con 6,6 → 6,3 ms. La geometría se mantuvo en 301,5 MiB y las texturas en 168,6 MiB. Una ejecución adicional con `--estricto` también pasó.

## Revisión y correcciones

- [Trazado #852](https://github.com/grunch/caracas/pull/852). A petición de CodeRabbit se aisló la proyección de los patios y se comprobó con geometría sintética. Se verificaron también la supresión de casas por hitos y el corte de 1911.
- [Piloto #853](https://github.com/grunch/caracas/pull/853). Se revisaron los shaders compilados, el ajuste de las piezas a los vanos, la altura de las copas y la continuidad del detalle al alejarse. Al activar el volumen se evita duplicar el detalle de #212 en esta cuadra.
- Codex y la revisión independiente detectaron que los controles de recorrido sobrescribían los encuadres. Se ocultan esos botones durante el recorrido y se mantienen las capas. Playwright comprobó la entrada por el menú táctil y la salida a la vista del mapa.
- La auditoría detectó que el medidor esperaba la bienvenida que el comparador omite. Se eliminó esa espera en este modo, se preservaron las claves de la serie histórica y se descartaron las primeras mediciones tomadas con zoom desigual.
- En la siguiente revisión de CodeRabbit se corrigieron la pérdida de detalle al volver a Clásico en el límite de distancia, el uso de Espacio en el panel durante un recorrido y el arranque si falla la descarga del módulo. También se conservan las cámaras personalizadas del medidor y se excluye la lectura de archivos locales del cronómetro.
- La barra inferior ocultaba parte del panel en pantallas estrechas. El panel responde a su altura y se comprobó en 18 tamaños. En CI, la prueba conjunta se agotó con renderizado por software. Se [separaron las comprobaciones](https://github.com/grunch/caracas/commit/7ab2d72918e6fcf6c511dc6425184b76fb949b5b) y se leen las dos posiciones en el mismo cuadro. Las seis pruebas pasaron en Chromium con GPU y con SwiftShader.

## Cómo repetir la prueba

Usar el medidor del PR #853 para ambos servidores, cambiando el puerto y el archivo de salida. Consultar la [línea base G00](rendimiento-g00.md) para los perfiles y el [presupuesto](../tools/rendimiento/presupuesto.json) para los topes. Con los datos instalados en cada árbol, ejecutar `npm run build` y servir cada `dist` con `node tools/rendimiento/servir.mjs dist --puerto 5493`.

```sh
node tests/e2e/medir-rendimiento.mjs http://localhost:5493/ --gpu --epoca 1772 --salida normal.json
node tests/e2e/medir-rendimiento.mjs http://localhost:5493/ --gpu --torre --epoca 1772 --salida E72.json
node tests/e2e/medir-rendimiento.mjs http://localhost:5493/ --gpu --torre --epoca 1936 --salida E36.json
```

Para L36, N36 y M36 añadir respectivamente `--liviano`, `--minimo` y `--movil` al último comando. Comparar `cuadro.torre_esquina`, `recorridoTorre.pasos`, `memoria` y `vram`. El recorrido requiere GPU. La entrada con bienvenida se mide en la ruta normal.
