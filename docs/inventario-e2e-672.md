# Inventario E2E: qué necesita navegador y qué es lógica pura (#672, fase 3)

Primera casilla de la fase 3 del #672: inventariar en `tests/e2e/` lo que requiere navegador real y lo que se
decide con funciones puras. Este documento es la foto de `main` en `178ccbafb` (16-12-2026). **No migra ninguna
prueba**: dice cuáles conviene migrar primero y con qué cuidado.

Para repetirlo:

```sh
node tools/ci/inventario-e2e.mjs                       # resumen legible
node tools/ci/inventario-e2e.mjs --json inventario.json   # además, el JSON por prueba (señales, grupo y motivos)
```

La herramienta lee el código, no lo ejecuta. Es determinista: el mismo árbol da el mismo JSON. Las duraciones salen
de `tools/ci/duraciones.json`, que guarda la mediana por archivo del #674.

## Cifras

| | Pruebas | Segundos estimados¹ |
|---|---:|---:|
| **a** · necesitan navegador (WebGL, render, interacción, red) | 34 | 615 |
| **b** · solo comprueban lógica pura | 10 | 243 |
| **c** · mixtas | 180 | 4602 |
| **Total** | **224** | **5458** |

¹ La mediana del archivo repartida en partes iguales entre sus pruebas. No hay tiempos por prueba en el
histórico, y en un archivo con una prueba lenta y otras rápidas el reparto engaña.

- Son **224 declaraciones `test(...)` en 100 specs**. `playwright test --list` cuenta **233**, porque 8
  declaraciones viven en un bucle (`for … of`) y Playwright las cuenta una vez por vuelta (`enBucle` en el JSON).
  La diferencia está en `calvario`, `cielo`, `manzanas-modernas`, `museos`, `parques`, `puentes-cruces-modelos` y
  `visor`. En `maternidad`, el bucle tiene una sola vuelta.
- Ninguna prueba de los specs hace capturas (`screenshot`/`toHaveScreenshot`). Las capturas viven en los guiones
  `capturas-*.mjs`, que el CI no corre como pruebas.
- c es la mayoría: casi toda prueba fija la época escribiendo los uniforms (`U.uEpocaA`) o pide un cuadro, y luego
  lee `window.lab`. De las 180:
  - 135 además tocan el DOM o interactúan;
  - 30 solo dependen del render (WebGL o ciclo de cuadros), y ahí está la costura más fácil de abrir;
  - 6 solo dependen de la red.

### `waitForTimeout`

En `tests/e2e/` hay **250** llamadas, las «unas 246» del issue. Solo **22 están en los specs**: en 10 archivos, con
38,5 s de espera fija en total (sumando por prueba las de sus ayudantes). Las otras **228 están fuera de las
pruebas**: 224 en los guiones `capturas-*.mjs` (99 archivos) y 4 en `medir-rendimiento.mjs`. Quitar pausas fijas de
los guiones de capturas no acorta el CI.

| Spec | `waitForTimeout` |
|---|---:|
| visor.spec.js | 5 |
| entrada.spec.js | 4 |
| tranvias-mov.spec.js | 3 |
| manejar.spec.js | 2 |
| sin-webgl.spec.js | 2 |
| trenes.spec.js | 2 |
| buscador.spec.js | 1 |
| centro-pendiente.spec.js | 1 |
| contexto-perdido.spec.js | 1 |
| rendimiento.spec.js | 1 |

**Al 23-12-2026** quedan 15, en ocho specs: las cinco del visor y las dos de manejar pasaron a esperar señales del
sitio (#1018 y #1033). Leídas una por una, las 15 comprueban que algo **no** ocurre durante un rato, y para eso no hay
señal que esperar: suman 29 s por corrida completa.

| Spec | Pausas | Qué comprueba que no ocurre |
|---|---:|---|
| entrada | 4 | la ciudad no se levanta con la bienvenida abierta, en `?quieto` ni tras acostarla; con movimiento reducido no se anima |
| tranvias-mov, trenes | 5 | no hay capa ni vehículos en una época sin tranvías o en reposo (leen el estado del visor, no la red), y los vehículos quietos no se mueven |
| sin-webgl | 2 | el paquete entero y el relieve clásico no se piden como respaldo |
| buscador | 1 | la respuesta tardía de una búsqueda vieja no reemplaza el aviso |
| centro-pendiente | 1 | el centro que contesta tarde no duplica mallas ni pedidos |
| contexto-perdido | 1 | la página no se recarga sola |
| rendimiento | 1 | los campos de manzanas no se bajan al abrir |

Fuera de los specs, los que más tienen son `capturas-marcas.mjs` (6), `capturas-acabado.mjs`, `capturas-intro.mjs`
y `capturas-techos.mjs` (5 cada uno), y `medir-rendimiento.mjs` y `capturas-papel.mjs` (4). La lista completa está
en `fueraDeSpecs.porArchivo` del JSON.

## Criterio

Para cada `test(...)` (también `test.skip`/`only`/`fixme`/`fail` con título, dentro o fuera de `describe`), la
herramienta junta el texto que se ejecuta:

- el callback, sin el título: el nombre de la prueba no decide su grupo, pero sí cuentan los selectores y eventos
  que el callback escribe como literales (`locator('canvas')`, `page.on('worker')`);
- los ganchos `beforeEach`/`beforeAll`/`afterEach`/`afterAll` del archivo;
- los ayudantes que alcanza, con sus llamadas entre ellos: las `function` y las `const f = (…) =>` del spec, y las
  que importa de módulos vecinos de `tests/e2e/` (`datos.js`, `capturas-epocas-lib.mjs`…).

Lo lee sin comentarios, con un escáner que respeta cadenas, plantillas y regex. En ese texto busca estas señales:

| Señal | Qué busca | Cuenta como |
|---|---|---|
| `webgl` | `canvas`, `webgl`, `getContext`, `readPixels`, `toDataURL`, `renderer`, `pedirCuadro`, `shader` | navegador |
| `cuadros` | uniforms (`U.u…`, `.uniforms`, `uOla…`), `requestAnimationFrame`, `levantar(`, la cámara (`cam.`, `camera.`) | navegador (ciclo de render) |
| `capturas` | `screenshot(`, `toHaveScreenshot`, `toMatchSnapshot` | navegador |
| `interaccion` | `click`, `fill`, `press`, `hover`, `keyboard.`, `mouse.`… | navegador |
| `dom` | `locator`, `getBy…`, `page.$`, `frames()` | navegador |
| `asercionesNavegador` | `await expect(…)`: las aserciones web de Playwright sobre un localizador | navegador |
| `workers` | `page.on('worker')`, `?sintrabajador` | navegador |
| `red`, `intercepta` | `waitForRequest/Response`, eventos de pedidos, `page.route` | navegador (red) |
| `evaluate`, `lab` | `page.evaluate`/`waitForFunction`, y qué partes de `window.lab.*` lee | lógica, si hay aserciones de valor |
| `funcionesNode` | funciones importadas de `src/` o `tools/` que la prueba usa en Node | lógica, si hay aserciones de valor |
| `leeDatos` | `page.request.get`, `fetch`, `readFileSync` | lógica, si hay aserciones de valor |
| `asercionesValor` | `expect(valor)` y `expect.poll` | lógica |
| `waitForTimeout`, `msEsperados` | pausas fijas y la suma de sus milisegundos literales | (solo se informa) |
| `skipCondicional`, `erroresDePagina`, `enBucle` | `test.skip(cond)`, `page.on('pageerror')`, declaración dentro de un bucle | (solo se informa) |

La regla:

- con alguna señal de navegador y aserciones de valor, la prueba es **c**;
- con alguna señal de navegador y sin aserciones de valor, es **a**;
- sin señales de navegador y con aserciones de valor sobre `evaluate`, funciones de `src/` o datos servidos, es
  **b**, y también si la prueba no pide `page`;
- sin señales de ningún tipo, es **a**: no hay lógica que llevar a vitest.

## Revisión a mano

La herramienta se ajustó en dos pasadas de lectura. La primera versión ponía 29 pruebas en b. Al leer
`manzanas-1843:5` se vio que espera a que la ola avance por cuadros, y de ahí salió la señal `cuadros`. Con ella
quedaron 17 en b. Leí esas 17 completas y otras 5 de a y c (`visor:85`, `issue-90-1772:2`, `trenes:18`,
`fichas:57` y `manzanas-1843:5`), 22 pruebas en total. 7 de las 17 no eran b. Cada error se volvió una regla, con su
caso en los tests de la herramienta:

| Prueba | Por qué no era b | Regla añadida |
|---|---|---|
| `manzanas-1843:5` (primera pasada) | además de decodificar el paquete, espera a que la ola avance por cuadros | uniforms y `uOla…` son ciclo de render. Con ella pasaron a c también `manzanas-1889:6` y `detalle-colonial:4`, que no leí |
| `capturas-epocas:7` | los clics viven en `capturas-epocas-lib.mjs` | seguir los ayudantes importados de módulos vecinos |
| `visor:148` | espera a que la ola de `levantar` llegue al Ávila y mira la cámara | `levantar(` y la cámara son ciclo de render |
| `rendimiento:4`, `rendimiento:26` | prueban que las casas se levantan en workers | señal `workers` |
| `edificios:91` | carrera entre el iframe del visor y un módulo retenido con `page.route` | `frames()` es DOM; `page.route` es red |
| `centro-primero:10`, `centro-primero:44` | prueban el orden de carga reteniendo o negando un `.pak` | `page.route` es red |

Con las reglas nuevas, de las 10 b que quedan, 9 son lógica pura de verdad. La décima, `hitos:158`, lee las mallas
de casas que levantan los workers y rehace en el navegador la cuenta del shader: se podría rehacer en Node desde el
paquete, pero es una prueba mixta disfrazada. En a, `visor:85` comprueba con `waitForFunction` que la textura de
«Hoy» baja al apretar `H`: es navegador de verdad, aunque la herramienta no ve su aserción. Las 10 `issue-9x`
caen en a por el clic sobre la marca, pero lo que comprueban época por época es lógica: ver la primera candidata.

## Candidatas para migrar

Las diez b ordenadas por tiempo sirven de punto de partida. Esta lista sale de leerlas, y de leer las que la
herramienta no podía ver. Ninguna se migra en este PR. Para cada migración, la fase 3 pide registrar la aserción
original, la prueba que la sustituye y el flujo E2E que se conserva.

1. **La familia `issue-90-1772` … `issue-103-caracas`: 10 pruebas, grupo a, unos 199 s.** Cada una corta los
   datos pesados, fija una época, hace clic en una marca y comprueba el nombre, la época y el texto de su ficha en
   dos épocas. El texto por época es `contenidoDeFicha` (`src/fichas.js`) y `nombreEn` (`src/marcas.js`): sale en
   vitest, como `tests/unit/yerbera.test.js`. El clic, el panel y el cambio de época con la ficha abierta ya los
   cubren `fichas.spec.js:57` y `:80`. Es la familia con más tiempo recuperable, y es el ejemplo de ficha del issue.
   **Migrada**: ver [Migraciones](#migraciones).
2. **`santa-capilla.spec.js:12`, b, unos 27 s.** Comprueba `[hito, nace, px, py]` de la marca y que los dos hitos
   estén en la malla. La marca sale de `normalizarMarcas(MARCAS, { hitos, coords })` y los rangos de
   `construirHitos`. `tests/unit/santa-capilla.test.js` ya usa las dos funciones: faltan dos aserciones.
   **Migrada**: ver [Migraciones](#migraciones).
3. **`plaza-19-de-abril.spec.js:6`, b, unos 21 s.** La marca nace en 1911, sin hito, y no hay rango propio.
   `tests/unit/plaza-19-de-abril.test.js` ya comprueba que no lleva hito y que nace en 4. Probablemente sobra:
   confirmar aserción por aserción y retirarla. **Migrada**: ver [Migraciones](#migraciones).
4. **`plaza-republica-paraiso.spec.js:6` y `:13`, b, unos 15 s cada una.** `:13` mide los vértices del hito y su
   vida desde 1911, lo mismo que `tests/unit/plaza-republica-paraiso.test.js` con `construirHitos` («desde 1911 está
   y no cambia hasta 1946»). `:6` agrega que la marca sale del hito, y es una línea en ese test.
   **Migradas**: ver [Migraciones](#migraciones).
5. **`casas-coloniales-centro.spec.js:17`, b, unos 17 s.** Las tres casas tienen marca sin hito y no tienen rango.
   `tests/unit/casas-coloniales-centro.test.js` ya lo comprueba («tiene marca con punto propio, sin hito que la
   sostenga» y «no debe haber un hito»). Candidata a retirarse. **Migrada**: ver [Migraciones](#migraciones).
6. **`puente-hierro.spec.js:60` y `puente-sucre.spec.js:62`, b, unos 41 y 33 s.** Importan `src/pak.js` y
   `src/hitos/suprimir.js` dentro de `page.evaluate` y comparan `suprimirTechos` con y sin el puente sobre el
   `ciudad.pak` servido. Es lógica pura, pero necesita la muestra, y **el job JS del CI no la baja** (solo los E2E
   corren `npm run datos:bajar -- --muestra`). En vitest se saltarían en el CI: sería una guardia apagada, lo que
   advierte `CONTRIBUTING.md § Las guardias que validan datos publicados`. El paso seguro es pasarlas a pruebas de
   Playwright **sin página**, como `avenida-bolivar-1946.spec.js:18`: `page.request.get` del `.pak` y la cuenta en
   Node. Ahorran el arranque del visor sin perder los datos. Para vitest haría falta bajar la muestra también en
   el job JS. **Migradas**: ver [Migraciones](#migraciones).
7. **`puentes-cruces-modelos.spec.js:64`, b, unos 60 s.** Hace lo mismo con los dos cruces, más los árboles
   (`arboles.bin`). Tiene la misma salvedad de datos y el mismo paso seguro que la anterior. **Migrada**: ver
   [Migraciones](#migraciones).
8. **`manzanas-1843.spec.js:5`, c, unos 47 s.** La primera mitad decodifica el paquete y comprueba la continuidad
   de 1772 a 1843 en Node. La segunda cambia de época y cuenta las mallas del detalle colonial en el navegador.
   Separar la primera mitad en una prueba sin página y conservar la segunda es el ejemplo de 1946 del issue,
   aplicado a 1843. `manzanas-1889.spec.js:6` tiene la misma forma. **Separadas**: ver [Migraciones](#migraciones).

Quedan fuera:

- **`hitos:158`**: migrarla exige rehacer en Node el levantado de casas por baldosa.
- **`avenida-bolivar-1946:18`**: ya no abre página y tarda 1 s. Es el modelo a seguir, no una candidata.
- **Las 30 c que solo dependen del render**: hace falta leerlas una por una.

## Migraciones

Cada migración registra la aserción original, la prueba que la sustituye y el flujo E2E que se conserva. Las cifras
de arriba siguen siendo la foto de `178ccbafb`; `node tools/ci/inventario-e2e.mjs` da las de hoy.

### Familia `issue-90-1772` … `issue-103-caracas` (10 pruebas, unos 199 s por corrida completa)

Se retiraron los diez specs y sus pesos de `tools/ci/duraciones.json` (22 + 21 + 20 + 22 + 17 + 18 + 18 + 18 + 24 +
19 s). Cada aserción pasó al `tests/unit/issue-*.test.js` del mismo número, con el ayudante
`tests/unit/ficha-de-issue.js` (`fichaEn`: lo que `contenidoDeFicha` le da al panel, que lo pinta tal cual en
`dibujar`, `src/ficha-panel.js`).

| Aserción original (Chromium) | Prueba que la sustituye (vitest) |
|---|---|
| `#marcas .marca.ver .tag` con el nombre, con la cámara a 450 m sobre `aMundo(x, y)` | `vivaEn` en la época (`fichaEn(…).existe`) y la marca a menos de `CERCA_PX` (250 px, 125 m) de `(x, y)` |
| `#ficha h2` tiene el nombre | `fichaEn(id, época).titulo` |
| `#ficha .era` dice «Hacia AÑO» tras cambiar de época | `fichaEn(id, época).cuando` |
| `#ficha .texto p.epoca.rige` contiene el texto | `fichaEn(id, época).rige`, solo el texto del párrafo: más estricto que la E2E, que también aceptaba el año del rótulo `<b>` |
| `issue-97`: el Teatro Municipal sin marca en 1772 y la iglesia sin marca en 1889 | ya lo comprobaba el primer `it` de `tests/unit/issue-97-1772.test.js` (`vivaEn` de las dos marcas en cada época) |

**Flujo que se conserva en Chromium**: tocar una marca, abrir el panel con su título enfocado, la época y el texto
que rige (`fichas.spec.js`, «tocar una marca abre su ficha…»), y cambiar de época con la ficha abierta
(«con la ficha abierta, al cambiar la época cambian el nombre y el texto que rige»).

**Lo que deja de probarse en el navegador**: que el cartel de esas diez marcas concretas no quede tapado por otro en
esa vista (el reparto de carteles lo prueba `marcas.spec.js` en general, no lugar por lugar).

**Las sustitutas fallan con el defecto**: con `src/fichas.js` alterado a mano, sin commitear, fallan las diez si
`cuando` usa el año de la época anterior; ocho (todas menos `issue-97` y `issue-101`) si rige siempre el primer
párrafo; seis si el título es siempre el último nombre. Sin alterar, pasan las 27 pruebas de `tests/unit/issue-*`.

### `santa-capilla:12`, `plaza-19-de-abril:6`, `plaza-republica-paraiso:6` y `:13`, `casas-coloniales-centro:17` (5 pruebas, unos 55 s estimados por corrida completa)

Las cinco leían de `window.lab` lo que el visor arma con funciones puras: `marcasDelMapa` y los rangos (y `aVida`) de
la malla de hitos. Pasan a un `describe` «…como la(s) ve el visor» al final del `tests/unit/<lugar>.test.js` de cada
una, con el ayudante `tests/unit/escena-sin-navegador.js`, que calcula lo mismo que `src/main.js`:
`normalizarMarcas(MARCAS, { hitos: HITOS_LIVIANOS, coords })` y `datosDeHitos(plano)` (src/hitos-pedido.js), que es lo
que el worker manda a `window.lab.hitos`. Las fichas de esos cuatro specs (abrir el panel y cambiar de época) siguen en
Playwright.

El inventario estimaba unos 95 s repartiendo la mediana de cada archivo en partes iguales entre sus pruebas. Lo
medido es menos: la mediana de cada prueba en los cinco runs completos de `main` del 19 y el 20-12-2026 (50487990461,
50566488853, 50577277740, 50587256837 y 50598794412; `intentos[].ms` de los `e2e-metricas-*`) da 10,6 + 11,9 + 10,7 +
10,9 + 11,0 = **55 s**. Es una estimación con las medianas de las pruebas retiradas, no una medición antes y después:
el ahorro real en Actions falta medirlo con el resumen del job `resultado`. Las fichas que quedan son las lentas (la de
la Santa Capilla, 45 s). Los pesos de
`tools/ci/duraciones.json` bajan eso mismo, redondeado: santa-capilla 54 → 43, plaza-19-de-abril 42 → 30,
plaza-republica-paraiso 44 → 22 y casas-coloniales-centro 68 → 57.

| Aserción original (Chromium) | Prueba que la sustituye (vitest) |
|---|---|
| `santa-capilla:12`: `[hito, nace, px, py]` de la marca es `['santa-capilla', 1, 8949, 6487]` | `marcasDelMapa('santa-capilla')` es `[['santa-capilla', 'santa-capilla', 1, 0]]` y `[px, py]` de la marca es `[8949, 6487]` (más estricta: también exige una sola marca y que no muera) |
| `santa-capilla:12`: los ids de `lab.hitos.userData.rangos` contienen `san-mauricio` y `santa-capilla` | `idsDeLaEscena()`, los rangos de `datosDeHitos(PLANO)` |
| `plaza-19-de-abril:6`: las marcas con ese id son `[[id, null, 4, 0]]` | `marcasDelMapa(ID)` es `[[ID, null, 4, 0]]` |
| `plaza-19-de-abril:6`: ningún rango de la malla lleva ese id | `tieneGeometria(ID)` es falso: ningún hito de `HITOS_GEOMETRIA`, de donde salen los rangos de toda malla de hitos (también la de 1946), lleva ese id |
| `plaza-republica-paraiso:6`: las marcas con ese id son `[[id, id, 4, 0]]` | `marcasDelMapa(ID)` es `[[ID, ID, 4, 0]]` |
| `plaza-republica-paraiso:13`: el rango existe, tiene vértices y la x de `aVida` es 4 en todos | `vidaEnLaEscena(ID)`: rango de `datosDeHitos(PLANO)`, vértices > 0 y `vidas[2i]` es `[4]` |
| `casas-coloniales-centro:17`: `[id, hito, nace, muere]` de las tres casas, sin hito, con muere 0, 0 y 5 | `marcasDelMapa(id)` de cada una, una sola marca con la misma tupla |
| `casas-coloniales-centro:17`: ninguna tiene rango en la malla | `tieneGeometria(id)` es falso para las tres |

**Flujo que se conserva en Chromium**: las fichas de los cuatro lugares por época (`santa-capilla.spec.js`,
`plaza-19-de-abril.spec.js`, `plaza-republica-paraiso.spec.js` y las tres de `casas-coloniales-centro.spec.js`). Que la
malla de hitos llegue a la escena no lo garantiza esperar `window.lab.ready`: si `pedirHitos` falla, `src/main.js` lo
avisa y pone `ready` igual, con `window.lab.hitos` en `null`. Lo comprueba `hitos.spec.js` («los hitos son una sola malla
con los atributos de su material y los uniforms de la ciudad»), y que la Santa Capilla cambie con la época en esa malla,
«la Catedral aparece en 1772…; en la esquina de San Mauricio el edificio cambia con la época» del mismo archivo.

**Lo que deja de probarse en el navegador**: que la malla que el worker transfiere al visor conserve esos rangos y esa
`aVida` en esta plaza concreta (lo prueba `tests/unit/hitos-pedido.test.js` en general: los arrays del worker son los
de `datosDeHitos`), y el build con `HITOS_LIVIANOS` en JSON (`tools/rendimiento/hitos-livianos-vite.mjs`, con sus
propios tests) en vez del módulo de `src/`.

**Las sustitutas fallan con el defecto**: con el código alterado a mano, sin commitear, y restaurado después de cada
corrida (`vitest run … -t "ve el visor"`, 8 pruebas):

| Defecto | Fallan |
|---|---|
| `datosDeHitos` arma solo los hitos que nacen antes de 1889 (`h.nace<3` en vez de `<6`) | 2: los rangos de la Santa Capilla y el suelo de la Plaza La República |
| `normalizarMarcas` pierde el hito (`hito: null`) | 2: las marcas de la Santa Capilla y de la Plaza La República |
| `normalizarMarcas` ignora `muere` | 1: las tres casas (la del Conde muere en 1936) |
| `normalizarMarcas` repite las marcas sin hito que nacen en 1911 | 1: la marca de la Plaza 19 de Abril |
| `compactarHitos` adelanta una época el nacimiento de cada vértice | 1: el suelo de la Plaza La República |
| `HITOS_GEOMETRIA` gana dos hitos con los ids `casa-miranda` y `plaza-19-de-abril` | 2: las dos que niegan geometría |

Sin alterar, pasan las 79 pruebas de los cuatro `tests/unit/<lugar>.test.js`.

### `puente-hierro:60`, `puente-sucre:62` y `puentes-cruces-modelos:64` a Playwright sin página; `manzanas-1843:5` y `manzanas-1889:6` partidas (unos 55 s estimados por corrida completa)

Estas cinco hacen cuentas sobre los datos servidos (`ciudad.pak`, `arboles.bin` y, en 1889, los campos de manzanas),
que el job JS del CI no baja. En vitest se saltarían en el CI. Por eso siguen en Playwright, pero sin página: piden los
datos con el fixture `request` (un `APIRequestContext`, sin Chromium) y hacen la cuenta en Node con las mismas funciones
de `src/`, como `avenida-bolivar-1946.spec.js:18`. Los ayudantes nuevos están en `tests/e2e/datos.js`:
`paqueteServido` decodifica un `.pak` como `cargarPak` (gzip o crudo), `bytesServidos` baja un dato y `cajaDeLaMuestra`
reconoce la muestra por la `caja` de su manifiesto. `muertesSinR13En` (`tests/e2e/continuidad-r13-pagina.js`) pide ahora
un `APIRequestContext` en vez de la página, y `manzanas-modernas.spec.js` le pasa `page.request`.

| Aserción original | Prueba que la sustituye |
|---|---|
| `puente-hierro:60`, en `page.evaluate`: `cargarPak('datos/ciudad.pak')` y `suprimirTechos` con y sin el puente no difieren en ninguna casa | `puente-hierro:64`, sin página: `paqueteServido` y la misma comparación en Node, y además que `suprimirTechos` da una vida por casa |
| `puente-sucre:62`: lo mismo con el Sucre | `puente-sucre:65`, igual |
| `puentes-cruces-modelos:64`: lo mismo con los dos cruces de 1911; ninguna casa en pie en 1911 (`enPieEn`) ni árbol vivo en 1911 dentro de las cuatro zonas (`suprime` y `sinArboles`) | `puentes-cruces-modelos:72`, sin página: las mismas cuentas en Node, con `decodificarArboles` sobre los bytes de `bytesServidos` |
| `manzanas-1843:5`, primera mitad (ya en Node): continuidad de 1772 a 1843 en el paquete | `manzanas-1843:15`, sin página, con las mismas aserciones |
| `manzanas-1843:5`, segunda mitad: mallas y balcones del detalle colonial iguales en 1843; en 1911, mallas si el paquete lo continúa | `manzanas-1843:23`, con página, igual que antes |
| `manzanas-1889:6`, primera mitad: `muertesSinR13En(…, 3)` vacía, más casas en 1889 con los datos completos, paleta y historia | `manzanas-1889:16`, sin página, con las mismas aserciones |
| `manzanas-1889:6`, segunda mitad: el detalle colonial en 1889 y en 1911 | `manzanas-1889:31`, con página, igual que antes |

**Flujo que se conserva en Chromium**: que cada puente se dibuje en sus épocas, con su marca, y que recorrer la línea de
tiempo sobre él no rompa el render (la primera prueba de cada archivo de puentes), y el detalle colonial de las dos
pruebas de manzanas con página. Las dos de manzanas se saltan con el mismo motivo de antes si el release no trae la
continuidad, porque las dos llaman al mismo ayudante del archivo.

**Las del puente estaban ciegas en el CI, y lo siguen**: los cuatro puentes quedan unos 800 m o más al sur del borde de la
caja de la muestra (y de 9437 a 10122 px; la caja llega a 7839, a 0,5 m por px), así que el paquete de la muestra no tiene casas ni árboles que
contar ahí, y las E2E pasaban sin comprobar nada. Ahora lo dicen: con la muestra se saltan con «la muestra no llega al
puente» o «… a los cruces», declarados en `tools/guardias-de-datos-lib.mjs` como `faltan-datos`. Corren con los datos
completos (`npm run datos:bajar`).

**Lo que deja de probarse en el navegador**: que `cargarPak` (con `DecompressionStream`) y `decodificarArboles` lean lo
mismo en Chromium que en Node. El visor los usa en cada carga (`src/main.js` y `src/arboles.js`), así que los ejercen
todas las E2E que abren el sitio, y en vitest `decodificarPak` lo prueba `tests/unit/pak.test.js` y `decodificarArboles`,
`tests/unit/arboles-lib.test.js`.

**Las sustitutas fallan con el defecto**: con el código alterado a mano, sin commitear, y restaurado después de cada
corrida, con los datos completos de `datos-2026-12-19-f4bbff7`:

| Defecto | Falla | Con la muestra |
|---|---|---|
| El cauce de 1936 del Puente de Hierro mide 60 m en vez de 22 (`ANCHO_CAUCE_1936_M`) | `puente-hierro:64`: 1 casa cambia de vida | se salta |
| El cauce del Sucre se alarga 150 m por cada cabeza y se ensancha 150 m (`puentes-sur7.js`) | `puente-sucre:65`: 32 casas | se salta |
| El cauce de los cruces de 1911 se ensancha 100 m (`puentes-dolores-restaurador.js`) | `puentes-cruces-modelos:72`: 15 árboles en las zonas | se salta |
| `suprimirArbolesDeHitos` no suprime nada | `puentes-cruces-modelos:72`: 11 árboles | se salta |
| `hitosConPlanta` pierde el Gran Hotel Caracas, así que su recinto ya no excusa a las casas de 1843 | `manzanas-1889:16`: casas con «su manzana sigue en pie» | también falla |
| `decodificarPak` invierte un bit de la vida (`^ 32` en el byte bajo de cada registro de 4 bytes) | `manzanas-1843:15` | también falla |

Sin alterar, las cinco pasan con los datos completos (`5 passed`). Con la muestra pasan las dos de manzanas y las tres
del puente se saltan. Dos defectos que probé antes no hicieron fallar nada, y por eso la tabla trae otros: ensanchar el
cauce del Sucre a 152 m sin alargarlo no cambia ninguna casa, y correr un registro en `desordenar` corre todas las partes
del paquete a la vez, así que las cuentas no cambian.

El ahorro sale de la mediana de cada prueba retirada en los cinco runs completos y verdes de `main` del 20-12-2026
(50577277740, 50587256837, 50598794412, 50603545782 y 50606501000; `intentos[].ms` de los `e2e-metricas-*`):
`puente-hierro:60` 18,5 s, `puente-sucre:62` 18,4 s y `puentes-cruces-modelos:64` 18,9 s, unos **55 s**. Las
sustitutas tardan de 0,2 a 0,7 s en esta máquina con los datos completos, y con la muestra se saltan. Las de manzanas no
ahorran: la mitad con página sigue, y la mitad en Node ya no abría nada (0,1 a 0,6 s). Es una estimación con medianas, no
una medición antes y después: el ahorro real en Actions falta medirlo con el resumen del job `resultado`. Los pesos de
`tools/ci/duraciones.json` bajan eso mismo, redondeado: puente-hierro 82 → 64, puente-sucre 98 → 80 y
puentes-cruces-modelos 179 → 160. Los de manzanas no cambian.

## Límites de la clasificación

- **Lee texto, no ejecuta.** No sabe qué hace por dentro una función de `window.lab`: `lab.casas.cuenta` y
  `lab.fichas.contenidoDeFicha(…)` pesan igual. Una prueba b puede depender de lo que el visor construyó en workers,
  como `hitos:158`.
- **«Navegador» es cualquier señal**, aunque sea preparación. Fijar la época con un uniform o cortar datos pesados
  con `page.route` vuelve mixta una prueba cuya aserción es pura, así que c está inflado a propósito. Antes de
  descartar una c, hay que mirar sus motivos en el JSON.
- **Las aserciones con `waitForFunction`** («espera hasta que X») no cuentan como aserciones de valor: una prueba
  que solo comprueba así cae en a, como `visor:85`.
- **Ayudantes**: sigue las `function` y las `const f = (…) =>` del spec y de los módulos relativos que importa, por
  nombre. No sigue métodos de objetos ni funciones pasadas por variable, ni respeta el alcance de un `describe`:
  un gancho dentro de un `describe` se aplica a todo el archivo.
- **Bucles**: marca la declaración (`enBucle`), pero no cuenta las vueltas. Para el número real de pruebas, usar
  `playwright test --list`.
- **Tiempos**: es la mediana del archivo repartida entre sus pruebas. Si un archivo no tiene histórico
  (`tranvias-mov.spec.js`), queda sin tiempo y sus candidatas van al final.
- **Regex**: decide si una `/` abre una regex por el carácter anterior, la heurística de siempre. Con el código de
  hoy no falla, y los tests de la herramienta cubren regex con paréntesis sin cerrar, `regex.test(…)` y
  plantillas con `test(` dentro, pero un caso raro podría cortar mal un cuerpo.

## Por archivo

| Archivo | Pruebas | a | b | c | waitForTimeout | s (mediana) |
|---|---:|---:|---:|---:|---:|---:|
| a-pie.spec.js | 1 | 0 | 0 | 1 | 0 | 32 |
| acabado.spec.js | 4 | 0 | 0 | 4 | 0 | 71 |
| accesibilidad.spec.js | 2 | 0 | 0 | 2 | 0 | 45 |
| acerca.spec.js | 1 | 0 | 0 | 1 | 0 | 38 |
| andar-puentes.spec.js | 1 | 0 | 0 | 1 | 0 | 44 |
| asistencia.spec.js | 1 | 0 | 0 | 1 | 0 | 52 |
| avenida-bolivar-1946.spec.js | 1 | 0 | 1 | 0 | 0 | 1 |
| buscador.spec.js | 9 | 3 | 0 | 6 | 1 | 72 |
| calvario.spec.js | 2 | 0 | 0 | 2 | 0 | 79 |
| campos-webp.spec.js | 1 | 0 | 0 | 1 | 0 | 17 |
| capitolio.spec.js | 1 | 0 | 0 | 1 | 0 | 22 |
| capturas-epocas.spec.js | 1 | 0 | 0 | 1 | 0 | 57 |
| carmelitas.spec.js | 2 | 0 | 0 | 2 | 0 | 51 |
| casa-amarilla.spec.js | 1 | 0 | 0 | 1 | 0 | 19 |
| casa-natal.spec.js | 3 | 0 | 0 | 3 | 0 | 49 |
| casas-coloniales-centro.spec.js | 4 | 3 | 1 | 0 | 0 | 68 |
| cementerio-sur.spec.js | 1 | 0 | 0 | 1 | 0 | 36 |
| centro-pendiente.spec.js | 3 | 0 | 0 | 3 | 1 | 44 |
| centro-primero.spec.js | 2 | 0 | 0 | 2 | 0 | 29 |
| cielo.spec.js | 1 | 0 | 0 | 1 | 0 | 77 |
| cine-continental.spec.js | 3 | 1 | 0 | 2 | 0 | 59 |
| civiles-1935.spec.js | 2 | 0 | 0 | 2 | 0 | 41 |
| club-paraiso.spec.js | 1 | 0 | 0 | 1 | 0 | 32 |
| colegio-la-salle.spec.js | 1 | 0 | 0 | 1 | 0 | 19 |
| contexto-perdido.spec.js | 3 | 0 | 0 | 3 | 1 | 96 |
| convento-san-francisco.spec.js | 1 | 0 | 0 | 1 | 0 | 23 |
| cuadra-bolivar.spec.js | 2 | 0 | 0 | 2 | 0 | 55 |
| datos-compactos.spec.js | 1 | 0 | 0 | 1 | 0 | 30 |
| detalle-colonial.spec.js | 1 | 0 | 0 | 1 | 0 | 57 |
| edificios.spec.js | 5 | 1 | 0 | 4 | 0 | 72 |
| el-silencio.spec.js | 3 | 1 | 0 | 2 | 0 | 75 |
| entrada.spec.js | 5 | 0 | 0 | 5 | 4 | 75 |
| escuela-musica.spec.js | 2 | 0 | 0 | 2 | 0 | 55 |
| espera-1946.spec.js | 2 | 0 | 0 | 2 | 0 | 69 |
| fichas-por-partes.spec.js | 2 | 0 | 0 | 2 | 0 | 35 |
| fichas.spec.js | 10 | 3 | 0 | 7 | 0 | 223 |
| hijos-dios.spec.js | 1 | 0 | 0 | 1 | 0 | 22 |
| hitos.spec.js | 7 | 0 | 1 | 6 | 0 | 97 |
| hospital-vargas.spec.js | 1 | 0 | 0 | 1 | 0 | 49 |
| hospitales.spec.js | 1 | 0 | 0 | 1 | 0 | 49 |
| hotel-avila.spec.js | 2 | 0 | 0 | 2 | 0 | 48 |
| hotel-klindt.spec.js | 1 | 0 | 0 | 1 | 0 | 29 |
| instituto-anatomico.spec.js | 2 | 0 | 0 | 2 | 0 | 37 |
| issue-100-cementerio.spec.js | 1 | 1 | 0 | 0 | 0 | 22 |
| issue-101-calvario.spec.js | 1 | 1 | 0 | 0 | 0 | 21 |
| issue-103-caracas.spec.js | 1 | 1 | 0 | 0 | 0 | 20 |
| issue-90-1772.spec.js | 1 | 1 | 0 | 0 | 0 | 22 |
| issue-91-san-carlos.spec.js | 1 | 1 | 0 | 0 | 0 | 17 |
| issue-92-vargas.spec.js | 1 | 1 | 0 | 0 | 0 | 18 |
| issue-93-bellas-artes.spec.js | 1 | 1 | 0 | 0 | 0 | 18 |
| issue-96-1772.spec.js | 1 | 1 | 0 | 0 | 0 | 18 |
| issue-97-1772.spec.js | 1 | 1 | 0 | 0 | 0 | 24 |
| issue-99-1772.spec.js | 1 | 1 | 0 | 0 | 0 | 19 |
| la-sabana.spec.js | 1 | 0 | 0 | 1 | 0 | 55 |
| letrero-modo.spec.js | 2 | 0 | 0 | 2 | 0 | 51 |
| manejar.spec.js | 1 | 0 | 0 | 1 | 2 | 63 |
| manzanas-1843.spec.js | 1 | 0 | 0 | 1 | 0 | 47 |
| manzanas-1889.spec.js | 1 | 0 | 0 | 1 | 0 | 65 |
| manzanas-modernas.spec.js | 1 | 0 | 0 | 1 | 0 | 113 |
| marcas.spec.js | 5 | 0 | 0 | 5 | 0 | 124 |
| maternidad.spec.js | 2 | 0 | 0 | 2 | 0 | 46 |
| mercado-san-pablo.spec.js | 2 | 0 | 0 | 2 | 0 | 51 |
| museo-boliviano.spec.js | 1 | 0 | 0 | 1 | 0 | 20 |
| museos.spec.js | 2 | 0 | 0 | 2 | 0 | 81 |
| palacio-arzobispal.spec.js | 1 | 0 | 0 | 1 | 0 | 17 |
| palacio-municipal.spec.js | 2 | 0 | 0 | 2 | 0 | 54 |
| panteon.spec.js | 1 | 0 | 0 | 1 | 0 | 18 |
| papel.spec.js | 3 | 0 | 0 | 3 | 0 | 111 |
| paraiso.spec.js | 2 | 0 | 0 | 2 | 0 | 45 |
| parques.spec.js | 3 | 0 | 0 | 3 | 0 | 99 |
| plaza-19-de-abril.spec.js | 2 | 1 | 1 | 0 | 0 | 42 |
| plaza-republica-paraiso.spec.js | 3 | 1 | 2 | 0 | 0 | 44 |
| plaza-venezolano.spec.js | 2 | 1 | 0 | 1 | 0 | 66 |
| plaza-venezuela.spec.js | 1 | 0 | 0 | 1 | 0 | 40 |
| puente-hierro.spec.js | 2 | 0 | 1 | 1 | 0 | 82 |
| puente-sucre.spec.js | 3 | 0 | 1 | 2 | 0 | 98 |
| puentes-cruces-modelos.spec.js | 3 | 0 | 1 | 2 | 0 | 179 |
| quinta-anauco.spec.js | 2 | 0 | 0 | 2 | 0 | 46 |
| recorrer.spec.js | 2 | 0 | 0 | 2 | 0 | 75 |
| rendimiento.spec.js | 8 | 0 | 0 | 8 | 1 | 166 |
| rotunda-concordia.spec.js | 1 | 0 | 0 | 1 | 0 | 16 |
| san-agustin.spec.js | 1 | 0 | 0 | 1 | 0 | 22 |
| san-carlos.spec.js | 2 | 0 | 0 | 2 | 0 | 39 |
| san-francisco.spec.js | 1 | 0 | 0 | 1 | 0 | 18 |
| san-jacinto.spec.js | 2 | 0 | 0 | 2 | 0 | 48 |
| santa-capilla.spec.js | 2 | 1 | 1 | 0 | 0 | 54 |
| sin-webgl.spec.js | 5 | 3 | 0 | 2 | 2 | 5 |
| suelo-moderno-1946.spec.js | 2 | 0 | 0 | 2 | 0 | 57 |
| teatro-ayacucho.spec.js | 1 | 0 | 0 | 1 | 0 | 20 |
| teatro-municipal.spec.js | 1 | 0 | 0 | 1 | 0 | 13 |
| teatros.spec.js | 2 | 0 | 0 | 2 | 0 | 41 |
| telefono.spec.js | 2 | 0 | 0 | 2 | 0 | 40 |
| templos-parroquiales.spec.js | 5 | 0 | 0 | 5 | 0 | 110 |
| tranvias-mov.spec.js | 2 | 0 | 0 | 2 | 3 | — |
| trenes-ficha.spec.js | 2 | 0 | 0 | 2 | 0 | 102 |
| trenes.spec.js | 2 | 0 | 0 | 2 | 2 | 39 |
| universidad.spec.js | 1 | 0 | 0 | 1 | 0 | 21 |
| vialidad-hoy.spec.js | 1 | 0 | 0 | 1 | 0 | 19 |
| visor.spec.js | 18 | 5 | 0 | 13 | 5 | 419 |
| volar.spec.js | 1 | 0 | 0 | 1 | 0 | 28 |
