# Entrada a Caracas en 4G lenta emulada

[Seguimiento de rendimiento](https://github.com/grunch/caracas/issues/663) · [Fluidez en movimiento](fluidez-663.md) · [Método y objetivos](../specs/10-rendimiento.md)

## Condiciones

Se comparan dos versiones de la entrada en 1772. La primera es [003c992d0](https://github.com/grunch/caracas/commit/003c992d0). La segunda es [29fb8a079](https://github.com/grunch/caracas/commit/29fb8a079), que ya incorpora la caminata, los cambios de color y los destinos del buscador. La comparación mide el efecto conjunto. Las dos sirven el mismo [paquete del 22 de diciembre](https://github.com/grunch/caracas/releases/tag/datos-2026-12-22-54310c0). Se comprobó que el SHA-256 de ciudad.pak coincide en ambos builds.

Se ejecutaron cinco pares alternando el orden, AB, BA, AB, BA y AB. Cada versión se sirvió desde un puerto propio en localhost, con gzip. Chromium usó una RTX 2060, pantalla emulada de 390 × 844, DPR 3, CPU ralentizada cuatro veces y el [perfil de red de Lighthouse del proyecto](../tools/rendimiento/movil-lib.mjs). El visor eligió liviano. La máquina ejecutaba otras tareas de CPU, incluida la regeneración de datos. Se conservan todos los resultados, también los extremos.

Para repetir, construir con `npm run build` en cada revisión y levantar `node tools/rendimiento/servir.mjs dist --puerto PUERTO` en cada una con puertos libres. Desde el código de la segunda revisión, por cada turno de medición ejecutar

```sh
node tests/e2e/medir-rendimiento.mjs "http://localhost:$PUERTO/" --gpu --movil --salida "$DESTINO"
```

Usar un destino distinto por corrida. El primer grupo mide una apertura en frío sin bienvenida ni service worker. El segundo incluye la bienvenida y el primer arrastre en otra apertura en frío. La segunda visita mide transferencias tras calentar la caché. Los tiempos de un grupo no se restan de los de otro. Los bytes al habilitar el centro incluyen las peticiones que avanzan en paralelo mientras se dibuja la escena.

## Medianas y rangos

Tiempos en milisegundos y tamaños en bytes. Las claves permiten localizar cada medida en el JSON.

| Medida | A · 003c992d0 | B · 29fb8a079 |
|---|---:|---:|
| marcas.primerPlano.ms | 7941 (7719–8672) | 8387 (7785–16855) |
| marcas.centroListo.ms | 16459 (16216–16601) | 17320 (16663–21540) |
| marcas.centroListo.bytes | 2392464 (2307288–2404788) | 2498817 (2417220–3276041) |
| hitos.casas | 48635 (48075–49530) | 51029 (48483–55935) |
| tareas.mayorMs | 1257 (1252–1926) | 2267 (1225–8630) |
| entrada.marcas.centroListo.ms | 16550 (16324–16819) | 16501 (15755–18231) |
| entrada.marcas.centroListo.bytes | 2390147 (2335866–2454837) | 2395553 (2245542–2753656) |
| entrada.tareas.mayorMs | 800 (577–1069) | 718 (658–1376) |
| entrada.gesto.hastaPrimerCuadroMs | 58.7 (24.7–91.7) | 28.5 (23.6–126.5) |
| entrada.gesto.mayorEsperaMs | 245.7 (122.9–547.6) | 347.9 (112.2–359.5) |
| entrada.ciudadCompleta.ms | 56504 (55362–66258) | 54264 (53370–59260) |
| entrada.ciudadCompleta.bytes | 7933214 (7933214–7933214) | 7935146 (7935146–7935146) |
| segundaVisita.pagina.bytes | 0 (0–0) | 0 (0–0) |
| segundaVisita.servicio.bytes | 13577 (13577–13577) | 13628 (13628–13628) |

## Qué cambió al entrar

Con la bienvenida, la mediana del centro interactivo se mantiene alrededor de 16,5 s. El primer cuadro después del arrastre llega 30,2 ms antes, pero la mediana de la mayor pausa durante el gesto sube 102,2 ms. Los rangos se cruzan en ambos casos. La ciudad completa llega 2,24 s antes en la mediana con 1932 bytes adicionales. Al volver, la página recibe cero bytes de la red en ambas versiones y el servicio transfiere unos 13,6 kB.

Sin bienvenida, el centro tarda 861 ms más (+5,2 %) y al llegar se han transferido 106353 bytes más (+4,4 %). En esa visita los rangos del centro no se cruzan y la tarea más larga pasa de 1257 a 2267 ms de mediana. El primer intento de B acumuló una tarea de 8630 ms. Aun retirando el par inicial, el tiempo máximo del centro de A sigue por debajo del mínimo de B. La descarga de la ciudad completa crece mucho menos que los bytes medidos al dibujar el centro. Para explicar el retraso hace falta separar la preparación gráfica del trabajo de carga y repetir sin otras tareas en la máquina.

La propuesta del issue de reducir un 20 % el tiempo y un 15 % los bytes del centro no se alcanza en esta comparación. La referencia A ya incluye mejoras previas a esta serie. La GPU de escritorio impide concluir si se sostienen 30 FPS en un teléfono. La [comparación de movimiento y reposo](fluidez-663.md) mide ese equipo por separado.

## Registros por pareja

Tiempo al centro y tarea más larga en cada visita en frío, en milisegundos. Los registros omiten el nombre del equipo, rutas locales y direcciones de red.

| Par | Variante | Centro sin bienvenida | Tarea | Centro con bienvenida | Tarea | Primer cuadro del gesto | Mayor pausa del gesto |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | A | 16459 | 1257 | 16324 | 800 | 68.2 | 245.7 |
| 1 | B | 21540 | 8630 | 18231 | 1376 | 74.2 | 180.4 |
| 2 | B | 17320 | 2533 | 16498 | 658 | 28.5 | 359.5 |
| 2 | A | 16601 | 1254 | 16819 | 634 | 58.7 | 547.6 |
| 3 | A | 16539 | 1252 | 16755 | 866 | 29.3 | 491.3 |
| 3 | B | 17354 | 1225 | 16517 | 717 | 126.5 | 349.3 |
| 4 | B | 16663 | 2058 | 15755 | 718 | 23.6 | 347.9 |
| 4 | A | 16246 | 1926 | 16550 | 1069 | 91.7 | 161.5 |
| 5 | A | 16216 | 1262 | 16437 | 577 | 24.7 | 122.9 |
| 5 | B | 17257 | 2267 | 16501 | 908 | 24.8 | 112.2 |
