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
