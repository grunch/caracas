# Arco de la Federación: adaptación del estudio Sculta

Origen: [grunch/miraflores, PR #5](https://github.com/grunch/miraflores/pull/5), revisión `5b2094d`. La receta, generador, compilador y GLB original se conservan allí. Para sincronizar, regenerar el estudio y copiar `src/arco-federacion.js` como `src/hitos/arco-federacion-modelo.js`, y `src/arco-federacion-malla.js` con el mismo nombre. El identificador SHA-256 del GLB de origen va en `HUELLA_SCULTA`. No se incorpora Sculta/WASM como dependencia del sitio.

## Qué se sustituye

Solo la parte visual del hito `arco-federacion`. Se conserva el centro `[7568.5,6834.7]`, eje `[0.986,-0.167]`, nacimiento en la época 4 (1911), reserva de 18 × 6,9 m, supresión de árboles y casas, y el paso de 4,6 m. El constructor genérico `arcoDeTriunfo` sigue disponible y no cambia.

El adaptador `arco-federacion-sculta.js` ajusta por tramos las coordenadas del estudio: ancho interior de 8,2→4,6 m, cuerpo 16→12,9 m; arranque, clave, cornisa y ático conservan las cotas del modelo anterior. Las esculturas sobresalen aproximadamente 3,76 m sobre el ático. Es una adaptación interpretativa al calce previo, no un nuevo levantamiento. El frente decorado queda hacia +b, al sur, como la cámara histórica existente.

Los pedestales amplían solo el frente de las colisiones de los dos machones, dentro de la misma reserva; el vano queda abierto. Los pedestales y sus figuras toman el apoyo del suelo local bajo cada grupo para no quedar enterrados en la ladera. El lienzo común integra las geometrías en la malla de hitos, con sus atributos de vida, tinta/color y apoyo en el relieve. No hay 231 draw calls: los objetos temporales se liberan tras pasarlos al lienzo.

## Calidad y límites

El nivel ciudad usa 231 piezas y 7.592 triángulos; reduce segmentos de esferas, cilindros y tubos respecto del visor de estudio. Conserva las dos mallas evaluadas por Sculta (CSG del cuerpo e inscripción); las primitivas se reconstruyen con Three.js, con distinta triangulación. El motor Sculta no corre en el navegador.

Relieves, heráldica y figuras son esquemáticos. La foto moderna se usa para detalle visual, sin afirmar que documente idéntico acabado en 1911. El reverso se aproxima simétricamente. El modelo previo usaba `MAT.SILLAR`; aquí las juntas están en la geometría y se utiliza `MAT.LISO`, manteniendo el shader histórico común.

## Fuentes

- [MPPC, 27/10/2022](https://www.mincultura.gob.ve/eventos/28-de-octubre-se-inaugura-el-arco-de-la-federacion-en-caracas/): inauguración en 1895, autores y descripción. Publica 22 × 17 m sin método de medición; se conserva el calce anterior en el mapa y se declara la discrepancia.
- [Muago, 30/10/2021, Wikimedia Commons, CC0](https://commons.wikimedia.org/wiki/File:Arco_de_la_Federaci%C3%B3n_3.jpg): referencia visual del estudio; no se distribuye la fotografía ni se usa como textura.
- [Detroit Publishing Co., ca. 1900–1906, Library of Congress, dominio público](https://commons.wikimedia.org/wiki/File:Monument_to_the_Venezuelian_(sic)_Federation,_Caracas,_Venezuela.tif): referencia histórica ya utilizada por el calce anterior, con esculturas y relieves que aquel omitía.
- Plano DCN de 1936 y coordenadas de OSM: se conserva la procedencia documentada en `src/hitos/datos/calvario.js` y `docs/calvario-georreferencia.json`.

## Validación

El test añadido falla contra main porque la coronación anterior no supera 20 m. Las pruebas comprueban una sola instancia, geometría finita, vida desde 1911, ancho libre y colisión en ambos pedestales. Las pruebas previas del constructor genérico y de El Calvario siguen vigentes.

Se ejecutan capturas antes/después con la misma cámara en 1911, medición del build y medición runtime con los mismos datos. Los resultados se adjuntan en esta carpeta de capturas y en la descripción del PR. La prueba a mano de una persona y las revisiones de CodeRabbit/Codex son requisitos pendientes antes de fusionar; las verificaciones de navegador del agente no se presentan como prueba humana.

No cambia el pipeline ni se requiere publicar un nuevo release de datos por este cambio.

## Comparación medida

Builds de main `5a40727ab` y esta rama, datos completos `datos-2026-12-07-e2ca9ae`, época 1946, misma RTX 2060, escritorio y modo color. Medición estándar con `node tests/e2e/medir-rendimiento.mjs URL --epoca 1946 --gpu --salida archivo.json`. Son ejecuciones individuales: no se infiere una mejora de velocidad de las diferencias de tiempo.

| Magnitud | main | Sculta |
| --- | ---: | ---: |
| Entrada, kB gzip | 257,4 | 257,5 |
| Workers, kB gzip | 297,6 | 313,4 |
| Casas listas, ms | 6923 | 5310 |
| Tarea más larga, ms | 422 | 397 |
| Triángulos, vista central | 3.631.986 | 3.646.938 |
| Tiempo por cuadro central, ms | 14,1 | 11,3 |
| Llamadas de dibujo, valle | 406 | 406 |
| VRAM de geometría estimada, MB | 365,3 | 366,0 |
| VRAM de texturas estimada, MB | 251,7 | 251,7 |

El presupuesto de carga de casas (6000 ms) falla en esa medición de main y pasa en la rama. El presupuesto de workers se propone subir de 298 a 316 kB por los 15,8 kB añadidos; no se oculta el coste del nuevo modelo. La malla del arco pasa de 208 a 7.592 triángulos; las vistas pueden dibujar la geometría en varias pasadas.

La lectura automática de heap antes de recoger basura varió de 58 a 290 MB. Para distinguir memoria retenida de temporales se ejecutó `node tools/arco-sculta/medir-heap.mjs URL_MAIN URL_RAMA`: después de `HeapProfiler.collectGarbage`, `Runtime.getHeapUsage` dio 11,77 → 11,90 MB usados y 30,187 → 24,440 MB de backing storage. No se presenta el salto transitorio como memoria retenida ni se omite del informe original.

Los JSON completos y las capturas comparables de 1911 están en [capturas/arco-federacion-sculta](capturas/arco-federacion-sculta). No se midieron teléfonos ni otras GPU. La suite E2E puede usar la GPU disponible sin cambiar sus aserciones: `PUERTO_E2E=5262 CI=true npx playwright test --config tools/arco-sculta/playwright-gpu.config.mjs --workers=4`.

## Fallos generales reproducidos en main

Con la misma muestra y GPU, `tests/e2e/hitos.spec.js:89` y `:97` fallan tanto en main `5a40727ab` como en la rama: la diferencia de color entre el mercado de Plaza Bolívar de 1772 y 1843 es `4.262777758545481`, contra un límite `< 3`. El test y la plaza no se modifican en este PR; no se amplía la tolerancia. El contraste contra main terminó con 2 fallos y 1 aprobado en 45,6 s. Se conserva la salida en `capturas/arco-federacion-sculta/e2e-plaza-main.txt`.

Las tres pruebas de recuperación del contexto WebGL pasan con el backend habitual (3 aprobadas en 3,3 min), usando un servidor separado en el puerto 5263. La configuración auxiliar permite las escenas con GPU real y conserva el backend habitual para recuperación del contexto, sin cambiar aserciones ni eliminar casos. La salida está en `capturas/arco-federacion-sculta/e2e-contexto-software.txt`.

## Resultado final de las pruebas

- Miraflores: 109 tests, build y validador del visor aprobados; [PR #5](https://github.com/grunch/miraflores/pull/5).
- Caracas: 334 archivos unitarios aprobados, 4.604 tests aprobados y 1 omitido (checkout sin datos, como CI); 1.366 tests Python aprobados. Las 29 pruebas específicas del arco y El Calvario pasan. Build y presupuesto del build pasan.
- Navegador: 213 aprobadas y 2 fallos previos de Plaza Bolívar en la ejecución de escenas con GPU (11 min). Las 3 pruebas de recuperación del contexto se ejecutaron por separado con el backend habitual: 3 aprobadas (3,3 min). Total: **216 aprobadas y 2 fallos reproducidos en main**. La primera salida indica 3 no ejecutadas por la dependencia entre proyectos usada entonces; se cubrieron en la segunda ejecución y no se cuentan dos veces.

El PR de integración es [#662](https://github.com/grunch/caracas/pull/662). Queda por documentar la prueba humana antes de fusionar. Las salidas completas están en `e2e-rama.txt`, `e2e-contexto-software.txt` y `e2e-plaza-main.txt` dentro de la carpeta de capturas.

La revisión de Codex señaló que los ocho pliegues de las túnicas debían compartir el apoyo de sus figuras. Se corrigió el agrupamiento y se añadió una regresión que verifica el apoyo de cada vértice de esos pliegues. Tras la corrección: 4.600 unitarias aprobadas y 1 omitida; 29 pruebas específicas aprobadas; 3 E2E de El Calvario aprobadas (47,3 s); build y presupuesto aprobados. Se actualizó la captura de 1911. No cambian el número de triángulos ni las dimensiones; el build de workers sigue en 313,4 kB gzip.

La revisión de la espera de memoria detectó que la época podía estar lista antes que los árboles iniciales y el worker lejano de El Silencio. Se reemplazaron las muestras tras esperar explícitamente `lab.arboles` y `lab.hitosSilencioLejos`, además de casas, escena y transición a 1946. Se mantiene el timeout de 180 s si una carga no termina. El JSON nuevo registra ambas cargas completas; las muestras anteriores no permiten establecer si la carrera ocurrió. Cuatro regresiones cubren cargas que terminan en distinto orden y estados incompletos; una comprobación con Playwright verificó la espera de señales tardías y el timeout. Resultado unitario final: 4.604 aprobadas y 1 omitida en 334 archivos.
