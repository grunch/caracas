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
