# Rendimiento: presupuesto, cómo medirlo y cómo está hecho

**Estado:** fases 0 a 5 del plan del issue [#172](https://github.com/grunch/caracas/issues/172) hechas en el
equipo de referencia. **Falta medir en teléfonos y en una GPU integrada** (§ 5). Tarea T76 en `specs/07`.

## 1. Para qué

El sitio levanta 39 mil casas, 37 mil árboles y decenas de hitos sobre un plano de 8192 px. Sin un número que
mirar, cada mejora visual lo hace un poco más lento y nadie lo nota hasta que un teléfono cierra la pestaña.
Este spec fija **qué se mide, cómo y contra qué tope**, y cuenta qué hace el sitio para llegar.

## 2. Cómo se mide

```sh
npm run build && node tools/rendimiento/servir.mjs dist --puerto 4173   # el sitio construido, con los datos completos; queda sirviendo
# en otra terminal (o con el servidor en segundo plano):
node tests/e2e/medir-rendimiento.mjs http://localhost:4173/ --gpu --salida medicion.json
```

`tests/e2e/medir-rendimiento.mjs` abre el sitio con `?sinintro` en Chromium (1280 × 800) y mide (lo nuevo se
agrega al JSON; ninguna clave anterior cambia de nombre ni de sentido):

| Qué | Cómo |
|---|---|
| **Hitos del arranque** (ms desde la navegación) | `window.lab.ready`, las primeras casas, todas las casas, la línea de tiempo y los árboles, cada uno cuando llega |
| **Marcas del arranque** (`marcas`, #663) | lo que ve quien abre el sitio, sin esperar a `window.lab.ready` (que espera a los hitos y a las marcas): `primerPlano`, `primeraBaldosa` y `centroListo`, cada una con su `ms` y con los `bytes` y `pedidos` que habían viajado hasta ese instante. Ver «Las marcas», abajo |
| **Tareas largas** del hilo principal | `PerformanceObserver` de `longtask`: cuántas, cuánto suman y la mayor |
| **Pedidos al abrir** | protocolo de DevTools, bytes que viajan (comprimidos como en GitHub Pages: ver «el servidor», abajo), hasta 4 s después del último hito, sin tocar nada y sin service worker (`?sinsw`); de una descarga que sigue en curso al cortar se cuenta lo que ya llegó |
| **Cambio de época** (`cambioDeEpoca`, con `--epoca`) | lo que cuesta pasar de 1772 a la época pedida, que ocurre después del corte de «pedidos al abrir»: `datosMs` hasta que llegan sus datos y arranca la ola, `olaMs` hasta que la ola termina (la ola dura lo suyo: es animación, no carga), los `bytes` que viajaron en esa ventana y los pedidos que empezaron en ella. `null` en 1772, donde no hay cambio |
| **Entrada con la bienvenida** (`entrada`, #663) | otra visita en frío, sin `?sinintro`, en un navegador recién abierto: las mismas marcas más `bienvenida`, el cierre con «Entrar», un arrastre de la vista (`gesto`) y la ciudad entera (`ciudadCompleta`). `--sin-entrada` la saltea |
| **Segunda visita** | la misma página abierta otra vez con el service worker ya instalado: lo que pide la página a la red y lo que pide el service worker por su cuenta |
| **Memoria** | heap de JS (`performance.memory`) y los arreglos de geometría que siguen vivos en JS, con la ciudad en pie y en color |
| **VRAM estimada** (`vram`) | las texturas que alcanzan la escena (materiales y sus uniforms, sombras), los uniforms de la ciudad y el acabado, por formato, tipo, capas y mipmaps; la geometría, por atributo (cuenta × elementos × bytes por valor; los que soltaron su arreglo al subirlo guardan `bytesPorValor`, `src/ciudad-geometria.js`). Es una estimación: `texturasSupuestas`/`atributosSupuestos` cuentan lo que se supuso a 4 bytes, y `enRenderer` cuántas texturas y geometrías tiene vivas three.js, para ver lo que no se alcanzó |
| **Cuadro** | llamadas de dibujo y triángulos de un cuadro entero (sombras incluidas) en tres vistas: centro, valle y cerca |
| **Reparto del cuadro** (`desglose`, #614) | el mismo cuadro dibujado a mano rehaciendo el mapa de sombras y reusándolo (solo el pase principal), entero y con cada pieza de la escena escondida: triángulos y llamadas de casas, hitos, El Silencio, árboles y suelo, en el pase principal y en el de sombras. El total coincide con el del cuadro |
| **Geometría por categoría** (`vram.geometriaPorCategoria`, #614) | los MB de geometría de cada categoría y cuánto es de cada atributo (`position`, `aTecho`, el índice…) |
| **Tiempo por cuadro** (solo con `--gpu`) | 40 cuadros por vista girando la cámara, sin tope de vsync, con un `readPixels` de 1 píxel para esperar a la GPU; mediana y percentil 90 |

**Las marcas (#663).** Los hitos de arriba se conservan como estaban, para no cortar la serie: `primerasCasas` y
`casas` exigen además `lab.ready`, así que en la práctica fechan los hitos modelados, no las casas. Las marcas
nuevas las anota la propia página, cuadro a cuadro, con un instrumento que el guion le inyecta antes de abrirla
(`instalarMarcas`, `tools/rendimiento/marcas-lib.mjs`): el sitio no cambia. Mira después de cada cuadro (un
mensaje pedido desde `requestAnimationFrame`, que corre cuando el sitio ya dibujó) y deja de mirar en cuanto
tiene lo suyo, para no estorbar a lo que se mide después.

| Marca | Qué fecha | Cómo se sabe |
|---|---|---|
| `primerPlano` | el primer plano pintado | el primer cuadro dibujado (`renderer.info.render.frame` avanza) con `plano/primero.webp` ya puesto (`lab.planoBase.puesto >= 0`); antes solo hay una cuadrícula. Como mucho un cuadro tarde: el cuadro en que se ve puesto pudo dibujarse antes de que llegara |
| `primeraBaldosa` | la primera baldosa de casas visible | el primer cuadro en que three.js dibujó una baldosa (`onAfterRender` de su malla, envuelto conservando el aviso del sitio). No es cuando llega: una baldosa de otra época o fuera de la vista no se dibuja. Con `?sinintro` la ciudad está acostada: lo que se dibuja es la casa todavía plana sobre el plano |
| `centroListo` | el centro listo para mover | el plano pintado, las cuatro baldosas del centro (`BALDOSAS_DEL_CENTRO`, `src/ciudad-centro.js`) dibujadas y la cámara creada. Si la copia no trae esas baldosas, vale cuando llegó la ciudad entera |
| `bienvenida` (solo en `entrada`) | el comienzo de la bienvenida | la primera mirada (una por cuadro del navegador) que encuentra `#intro.ver`. No es cuando se pinta: ahí empieza su transición de opacidad de 0,4 s (`src/acerca.css`). Depende de cuándo el navegador da su primer cuadro: sin GPU salió a los 0,1 s en dos corridas y a los 1,5 s en tres |

- **`centroListo` no es lo que ve quien abre el sitio.** Espera al plano, que en 1772 no se ve, y no mira cuándo se
  levanta la ciudad. Un cambio puede mejorarla y atrasar la entrada (§ 7, «El primer plano antes»). Para decidir
  sobre el arranque hay que medir también cuándo `lab.ciudad.U.uOla` pasa de 0, sin `?sinintro`, que apaga la entrada.
- **Los bytes de cada marca son los que habían viajado hasta ese instante**, no los que hacían falta para
  llegar a ella: cada trozo de cada pedido se anota con su hora (`Network.dataReceived` de DevTools) y la marca
  se lleva al mismo reloj. En un servidor local la red no frena nada y a los dos segundos ya bajó casi todo, lo
  necesite la marca o no: ese número dice algo con la red frenada (`--movil`) y casi nada sin ella. Un cambio
  que solo reordena los pedidos lo mueve aunque no ahorre nada.
- **El gesto** (`entrada.gesto`). Con el centro listo, el guion cierra la bienvenida con «Entrar», espera a que
  su hoja suelte el lienzo (se desvanece en 0,4 s) y arrastra la vista 120 px en doce pasos con el ratón (también
  con `--movil`: el puntero es de ratón, no un dedo). `hastaPrimerCuadroMs` va desde que el navegador recibió el
  primer movimiento (`timeStamp` del evento: si el hilo estaba ocupado, la espera cuenta) hasta el primer cuadro
  dibujado con la cámara ya movida; `cuadros` y `mayorEsperaMs`, los cuadros que salieron mientras duró el
  arrastre y la mayor espera entre dos. Es el gesto más temprano que puede hacer alguien: la ciudad entera
  todavía está llegando. `entrada.tareas` cuenta las tareas largas hasta el final del arrastre.
- La visita de `entrada` baja todo otra vez, pero el servidor y el sistema ya tienen los archivos en memoria: es
  fría para el navegador, no para el disco.
- **Varias corridas.** `node tools/rendimiento/resumir-corridas.mjs corrida-*.json` da la mediana y el rango de
  cada número de varias corridas de la misma variante (la mediana es un valor de la muestra, como en el resto de
  la medición). Para comparar dos variantes: al menos cinco corridas de cada una, intercaladas, con el mismo
  release de datos, equipo, navegador y red.

- `--gpu` usa la GPU del equipo. Sin él corre con SwiftShader (lo que hay en el CI): ahí el tiempo por cuadro no
  se mide, porque no dice nada de un equipo real.
- **Sin GPU se mide todo lo demás**: los bytes al abrir y en la segunda visita, las llamadas de dibujo y los
  triángulos (los cuenta three.js, no dependen de la GPU), la memoria de JS y los hitos del arranque. Los hitos y las tareas
  largas sí salen más lentos con SwiftShader, porque el hilo principal también dibuja: sirven para comparar
  `main` y la rama en la misma máquina, no contra los topes de un equipo con GPU. La corrida completa sin GPU
  tarda unos 2 minutos con la máquina quieta.
- Cada espera del guion tiene el mismo tope (5 minutos) y, si se agota, dice qué condición no llegó y cuáles sí
  (`mensajeDeEspera`), en vez de un `TimeoutError` pelado (#492). Sin GPU, la página anterior tarda en soltar
  cuando se vuelve a abrir el sitio (~10 s con la máquina quieta): con el tope por omisión de Playwright (30 s),
  la segunda visita se agotaba en cuanto la máquina estaba cargada.
- `--liviano` fuerza el modo liviano (`src/calidad.js`).
- `--movil` emula un teléfono (#422 D1, `tools/rendimiento/movil-lib.mjs`): 390 × 844 a 3×, táctil, con la CPU
  4 veces más lenta y la red «4G lenta» de Lighthouse por DevTools (562,5 ms de latencia, 1.474,56 kbps de
  bajada, 675 de subida; [las constantes](https://github.com/ChromeDevTools/devtools-frontend/blob/main/front_end/models/trace/lantern/simulation/Constants.ts)).
  El lado corto de 390 pone al sitio liviano por su cuenta, como a un teléfono (la medición trae `calidad`).
  El frenado se pone en la sesión de DevTools de la página antes de abrirla; lo que el service worker pide por
  su cuenta no se comprobó que vaya frenado. **No se compara con el presupuesto**, que es del equipo de referencia:
  sus topes móviles son D2. Una emulación no es un teléfono: la GPU y la memoria son las del equipo que mide.
- `--estricto` sale con error si un tope medido no pasa.
- La parte pura (resumir y comparar) está en `tools/rendimiento/rendimiento-lib.mjs`, con tests.
- Los tiempos dependen de cuántos núcleos están libres: con otra carga en la máquina, las casas tardan casi el
  doble. Se mide con la máquina quieta, y se mira el orden de magnitud.
- **El puerto, comprobado.** `npx vite preview --port N` **sin `--strictPort` se corre al siguiente puerto libre
  en silencio**: si otro checkout ya lo tiene, mides su sitio y no el tuyo. Pasó el 01-12-2026 y dio 12 687 008
  bytes con los campos de suelo en PNG, como si el #470 no estuviera. Usa `--strictPort` y comprueba que el
  `index.html` que te sirve el servidor trae el mismo chunk `assets/main-*.js` que tu `dist`.

- **El servidor comprime como GitHub Pages** (`tools/rendimiento/servir.mjs`, [#614](https://github.com/grunch/caracas/issues/614) fase 0.4). `vite preview` no comprime nada, y en el sitio publicado el HTML, el JS, el JSON y también los binarios de los datos (`application/octet-stream`: `ciudad.pak`, `relieve.bin`, `arboles.bin`) viajan con gzip; las imágenes no (comprobado el 06-12-2026 con `curl -I` en caracas.city). Con `vite preview` la primera visita medía 12 361 707 bytes; con este servidor, el mismo build, 11 509 143. zlib no llega justo a lo de Pages (`relieve.bin`: 907 kB acá, 886 allá). Si el puerto está ocupado, falla en vez de correrse a otro, y solo escucha en esta máquina. Las mediciones anteriores al 06-12-2026 se hicieron con `vite preview`: sus bytes no se comparan con las nuevas.

**En el equipo, sin herramientas: `?medir`.** Agrega un panel (`src/medir-panel.js`) con el tiempo por cuadro y
los cuadros por segundo (mediana de los últimos 60), las llamadas de dibujo y los triángulos del cuadro, el tamaño
del lienzo, los píxeles por punto, el nivel de calidad, la memoria de JS (donde el navegador la dice) y el nivel
del plano. Con él la vista se dibuja sin parar. Es lo que hay que abrir en un teléfono para anotar su línea base.

**La memoria del service worker: `tests/e2e/medir-memoria-sw.mjs`** (#663). Sobre el sitio construido, cada corrida
abre un navegador nuevo y hace tres visitas: `primera` (el service worker se registra y guarda lo que la página ya
bajó), `renovar` (con el service worker al mando y las cachés borradas: entrega lo que llega y lo copia para
guardarlo, el caso de una actualización de datos) y `caliente` (todo sale de la caché). Cada 100 ms pregunta por CDP
(`Runtime.getHeapUsage`) lo que ocupan el service worker, la página y sus workers, cada uno con su heap de V8 y sus
`ArrayBuffer`; antes de cada visita recolecta la basura, y `sw.subida.*` es lo que sube el service worker sobre lo
que ocupaba al empezar. `node tests/e2e/medir-memoria-sw.mjs http://localhost:4173/ --corridas 5 --salida m.json`
(abre el puerto de depuración 9473). No ve la memoria que el navegador tiene fuera de JS: los cuerpos de las
respuestas mientras viajan, el reparto (`tee`) de una respuesta copiada ni la escritura de la caché.

**Lo que no se mide:** la memoria de la GPU de verdad (se estima, ver `vram`), ni la red real de GitHub Pages.

## 3. El presupuesto

Los topes viven en `tools/rendimiento/presupuesto.json`. Equipo de referencia: escritorio con NVIDIA RTX 2060 y
16 núcleos, Chromium, servidor local.

**Un tope no es una meta** (decisión del 01-12-2026, [#421](https://github.com/grunch/caracas/issues/421)). La
**meta** es lo que el plan T76 quiere; el **tope** es la guardia que avisa de una subida, y vale lo medido más
un margen. Hasta esa fecha eran lo mismo, y cinco de los seis topes llevaban meses rebasados en `main`: un tope
que vive en rojo no avisa de nada, y cada PR que tocaba la carga o la geometría arrancaba con topes rojos que no
eran suyos, así que la regla de `CONTRIBUTING.md § Rendimiento` («nada empeora más que el ruido») no tenía punto
de partida. Separarlos **no acepta el costo**: las dos cifras viven en `presupuesto.json` (`topes` y `metas`) y
la medición imprime «meta N sin cumplir» en cada corrida.

Medido sobre `main` `1bc80d40` con los datos completos del release `datos-2026-12-01-1bc80d4` y **tres corridas
seguidas**. No se anotó la carga de la máquina en ese momento, así que no se afirma que estuviera quieta; lo
que sí se puede decir es que los valores coinciden con los que midió el responsable el 30-11-2026 en este
mismo equipo (`casasMs` 4 466 y 4 561, `msPorCuadroCentro` 8,1 a 8,5; [#421](https://github.com/grunch/caracas/issues/421)),
que es la única corroboración independiente que hay:

| Qué | Clave | Meta del plan | Tope (guardia) | Medido (3 corridas) |
|---|---|---|---|---|
| Todas las casas visibles | `casasMs` | 5 000 ms | 6 000 | 4 330 / 4 430 / 5 569 |
| Tarea más larga del hilo principal | `tareaMasLargaMs` | 200 ms | 500 | 346 / 404 / 369 |
| Bytes pedidos al abrir | `bytesAlAbrir` | 8 MB | 11,7 MB | 11 509 143 el 06-12-2026, una corrida con el servidor que comprime como Pages (#614); antes, con `vite preview`, 11 967 850 las tres iguales contra un tope de 12,2 MB |
| Heap de JS con la ciudad en pie | `heapMB` | 250 MB | 270 | 257 / 257 / 228 |
| Triángulos por cuadro, vista del centro | `triangulosCentro` | 2 millones | 2 millones (5,4 hasta el #614, 1.1: la meta se cumple y el tope queda en ella) | 5 241 486, las tres iguales |
| Tiempo por cuadro, vista del centro | `msPorCuadroCentro` | 16,6 ms | 16,6 | 8,2 las tres |

El **tiempo por cuadro** es el único que cumple su meta, y con el doble de margen: su tope no se mueve. Los
otros cinco siguen lejos, y las metas no se bajaron para que la tabla diera verde. Lo que falta de cada una:

- **Casas**: el pak se pide temprano y se reparte entre workers; lo que queda es leer el pak (1,5 s por worker)
  y levantar las casas. Bajaría generando la geometría en el pipeline en vez de en el navegador.
- **Tarea más larga**: subir geometría a la GPU y compilar shaders. Es lo más sensible a la carga de la máquina:
  con otra cosa corriendo se midió un 8× (2 938 ms, #421).
- **Bytes**: `datos/ciudad.pak` **6,37 MB, el 53 % de la primera visita**; `datos/relieve.bin` 1,38;
  `plano/suelo-2k.webp` 1,36; `datos/arboles.bin` 0,91; `plano/chico.webp` 0,68; `plano/crece.webp` 0,46. Sin
  tocar el pak no se llega a 8 MB.
- **Triángulos**: los árboles enteros cerca de la cámara y el pase de sombras, que dibuja todo otra vez.

**Las metas después del #614 y del #663 (cifras de los PR, no medidas para este spec).** Lo de arriba es del
01-12-2026. Desde entonces el #614 (fase 3.1) dejó `ciudad.pak` en 3,32 MB (§ 4; 3.322.332 bytes en el release
`datos-2026-12-09-5a40727`, § 5), y los PR del #663 midieron de nuevo en el mismo equipo de referencia. Dos
fuentes: la línea base de § 6 (`main` `27542d3d6`, cinco corridas intercaladas,
12-12-2026) y la columna `main` común a los [#709](https://github.com/grunch/caracas/pull/709),
[#710](https://github.com/grunch/caracas/pull/710), [#711](https://github.com/grunch/caracas/pull/711) y
[#712](https://github.com/grunch/caracas/pull/712) (`f2324eabd`, cinco corridas intercaladas, 13-12-2026; sus
descripciones no dicen con qué servidor). Los deterministas son de los [#664](https://github.com/grunch/caracas/pull/664) a
[#669](https://github.com/grunch/caracas/pull/669), con `tools/rendimiento/servir.mjs`, iguales en todas sus corridas. La máquina no estuvo quieta en
ninguna (§ 6):

| Clave (1772, escritorio) | Meta | Cifra | Fuente | ¿Se cumple? |
|---|---|---|---|---|
| `casasMs` (`hitos.casas`) | 5 000 ms | 5.104 (4.955 – 5.754) | § 6 | no, por poco |
| `tareaMasLargaMs` (`tareas.mayorMs`) | 200 ms | 386 (362 – 413); 364 (360 – 383) | § 6; #709–#712 | no |
| `bytesAlAbrir` (`pedidos.bytes`) | 8 MB | 7.388.744; 7.397.481 | § 6 y #664–#669; #709–#712 | **sí** |
| `heapMB` | 250 MB | 215 (202 – 215) | #709–#712 | **sí** |
| `triangulosCentro` | 2 millones | 1.664.197 | #664–#669 | **sí** (desde el #614) |
| `msPorCuadroCentro` (`cuadro.centro.medianaMs`) | 16,6 ms | 6,1 (5,9 – 6,7); 6,5 (5,8 – 6,8) | § 6; #709–#712 | **sí** |
| `triangulosValle` / `llamadasValle` | 1,5 millones / 200 | 1.236.202 / 144 | #664–#669 | **sí** |
| `vramGeometriaMB` / `vramTexturasMB` | 200 / 150 | 300,1 / 168,6 | #664–#669 | no |

`bytesAlAbrir` ya no está lejos: bajó a 7,39 MB con el pak de 3,32 MB, y el «sin tocar el pak» de arriba quedó
atrás. Siguen sin cumplirse las casas (por poco y con la máquina cargada), la tarea más larga y la VRAM. El
[#763](https://github.com/grunch/caracas/pull/763) midió una sola corrida por rama sobre el servidor de Vite, que
no comprime (§ 2): sus 27.539.843 bytes al abrir no se comparan con estos, y sus deterministas (1.665.137
triángulos en el centro, 1.236.288 en el valle, 147 llamadas, 302,1 MB de geometría) son de un `main` posterior.

**El valle, la VRAM y 1946** (06-12-2026, [#614](https://github.com/grunch/caracas/issues/614), fase 0.3). La tabla de arriba mira solo el centro en 1772, la época con que abre el sitio. Desde el #614 el presupuesto mira también la vista del valle (`triangulosValle`, `llamadasValle`) y la VRAM estimada (`vramGeometriaMB`, `vramTexturasMB`), y tiene un juego propio para 1946 en `porEpoca`: las claves que declara van sobre las generales (`presupuestoDeEpoca`), y lo demás (los tiempos, los bytes) usa el tope general. Con `--epoca 1946` la medición se compara con él. Los valores «era» se midieron sobre `main` `233198a3`, antes de las fases 1 y 2; los «medido» de `triangulosCentro`, `triangulosValle`, `vramGeometriaMB` y `vramTexturasMB`, el 06-12-2026 sobre `main` `fddc693f` (fases 1 y 2 enteras), y `llamadasValle` con el #631. Todo con los datos de `datos-2026-12-05-ee2da93`, **una corrida de cada época y con la máquina cargada** (las cuentas no dependen de eso; `heapMB` sí, y en 1946 dio 159 y 347 en dos corridas: ese tope se recalibra con la máquina quieta):

| Clave | 1772: medido / tope / meta | 1946: medido / tope / meta |
|---|---|---|
| `triangulosCentro` | 1 669 586 / 2 000 000 / 2 000 000 (era 2 852 936 antes del #614, 1.1: meta cumplida) | 3 763 148 / 3 900 000 / 2 500 000 (era 6 341 974) |
| `triangulosValle` | 1 238 859 / 1 500 000 / 1 500 000 (2 012 731 antes del #614, 1.2) | 3 715 082 / 3 900 000 / 2 500 000 (6 761 659 antes del #614, 1.2) |
| `llamadasValle` | 143 / 200 / 200 (era 293) | 404 / 420 / 300 (era 778) |
| `vramGeometriaMB` | 311,4 / 320 / 200 (era 366,2 antes del #614, fase 2) | 377,2 / 385 / 250 (era 454,4) |
| `vramTexturasMB` | 168,6 / 175 / 150 (era 213,4 antes del #614, 2.4); 173,2 desde las guacamayas (T45) | 251,7 / 300 / 300 (era 551,1 antes del #614, 2.3 y 2.4: meta cumplida); 256,3 desde las guacamayas (T45) |

Las metas de estas filas son las que proponen las fases 1 y 2 del #614 y **no están decididas**: son estimaciones de lo que se puede bajar, no compromisos.

**Los deterministas** (bytes, triángulos y llamadas de dibujo) son los únicos que sirven para comparar dos ramas
con una corrida cada una. Los de tiempo piden la máquina quieta y varias corridas: una sola por encima de su
tope no es evidencia de nada. Medido el mismo día, en el mismo árbol y con el mismo build de `main`, pero con
cuatro agentes más trabajando en paralelo (*load average* entre 16 y 33 en 16 núcleos): `casasMs` **4 628 /
8 986 / 12 701** y `msPorCuadroCentro` **8,4 / 12,2 / 16,8**. Son 2,7× y 2× sin que cambie una línea de código,
así que estos topes **no sirven como compuerta automática**: se calibran y se leen con la máquina quieta.

Un PR que toca la carga, la geometría, los shaders o las texturas corre la medición antes y después y pega las
dos en su descripción, en la sección **Rendimiento** de la plantilla. Las reglas (no empeorar más que el ruido,
qué hacer sin GPU) y lo que mira quien revisa están en `CONTRIBUTING.md § Rendimiento`; el bot de triaje revisa
que la medición esté (`specs/09` § 5.1).

**En el CI** se comprueba lo que se puede comprobar sin GPU: el tamaño del build
(`node tools/rendimiento/presupuesto-build.mjs`, después de `npx vite build`), con los topes de `build` en el
mismo `presupuesto.json`: el JS que se baja al abrir (tope 258 kB con gzip), los workers (tope 316), el service
worker (tope 3) y el texto de las fichas (por bloque, el mayor: tope 20). Lo último anotado, en los PR del #663 del
12 y 13-12-2026: entrada 257,5 kB ([#664](https://github.com/grunch/caracas/pull/664)), 256,0 tras el
[#709](https://github.com/grunch/caracas/pull/709) y 257,9 en el [#711](https://github.com/grunch/caracas/pull/711);
workers 313,4; service worker 1,8 ([#665](https://github.com/grunch/caracas/pull/665)); el mayor bloque de fichas,
16,1 (no se volvieron a anotar aquí después). Los topes son un tamaño medido más un margen: pasarlos tiene que
ser una decisión. Los tiempos y los triángulos no se comprueban en el CI: con
render por software y la muestra de datos no dicen nada.

**El texto de las fichas** (`src/fichas-datos.js`) tiene su propio tope, `fichasKB`, desde
[#445](https://github.com/grunch/caracas/issues/445). Desde el #429 viaja en su propio bloque, fuera del grafo
de entrada, así que dejó de subir `jsAlAbrirKB` —lo que pedía el #419— pero tampoco lo contaba nadie: creció de
35,3 a 45,1 kB en una sola tanda de PRs sin que el CI dijera una palabra. El tope no está pegado a lo medido,
como los otros: este bloque crece con cada lugar documentado y eso es su trabajo. Está en 60 kB, algo más del
0,5 % de lo que el sitio se baja al abrir, que es el umbral con que se juzga. **Se sigue pidiendo al arrancar**
(`fichas.precargar()`, `src/ficha-panel.js`), decidido el 01-12-2026 con la medición: el bloque y su trozo
puente son 46 912 bytes en 2 pedidos de los 11 967 850 en 33 de la primera visita, el **0,39 %**, y diferirlo
hasta que alguien abra una ficha pondría un «buscando el texto…» en la primera ficha justo en los equipos
lentos, que son los que ganarían esos 46 kB. Cuando el bloque llegue al tope (a 2–3 kB por lugar, unos cinco o
seis más) la decisión se vuelve a tomar: partirlo por época o pedirlo al abrir una ficha.

**Desde el 03-12-2026 las fichas van por partes** (rama `perf/fichas-por-partes`). Con el bloque en 59,9 de 60
se tomó la decisión que pedía el párrafo anterior: partirlo, no subir el tope. Cada `src/*-fichas.js` es un
bloque propio del build (`import.meta.glob` en `src/fichas-partes.js`; agregar fichas es crear
`src/<tema>-fichas.js` con su `FICHAS_<TEMA>`, sin registrarlo en ningún lado) y lo que vivía en
`src/fichas-datos.js` se repartió por zonas, así que ese archivo solo reúne las partes para los tests. El visor
pide todas las partes en paralelo **cuando el navegador queda libre** (`requestIdleCallback`, con plazo de 3 s) y
suma cada una en cuanto llega; abrir una ficha antes, o pasar sobre una marca, las pide enseguida. No se agrupan
por época porque una ficha muestra los párrafos de todas sus épocas, y no se pide solo el bloque de la ficha que
se abre porque saber cuál es exigiría un índice en el JS de entrada y una línea a mano por ficha. El tope es
ahora **por bloque**, `fichasParteKB` (el mayor; tope 20 kB): uno que lo pase se parte en dos archivos. El total
y cuántos bloques son se informan sin tope (15 bloques y 70,9 kB al partir: +11 kB por perder el diccionario
común del gzip, el 0,09 % de la primera visita) y cuentan en `bytesAlAbrir` si se piden dentro de su ventana
(4 s de quietud después del último hito). Al partirlas, el 03-12, las partes arrancaban a más tardar 3 s después de
enganchar las fichas; desde T76.G5a (§ 8) esos 3 s se cuentan desde que llegan las primeras casas del centro (o, si
se traban, desde los 20 s), que sigue siendo antes del corte. Una parte que siga bajando en ese momento cuenta solo
lo que ya llegó, y una que no haya arrancado no cuenta. La medición del 03-12, antes de ese cambio, dio 45 pedidos
contra 33 de `main`.

**Los hitos livianos** (04-12-2026, [#422](https://github.com/grunch/caracas/issues/422), Fase A4). La geometría
de los hitos la arma un worker, pero el hilo de la página importaba `src/hitos/datos/index.js` entero para leer
unos pocos campos, y con él las `partes` de los 120 hitos: 131 kB con gzip, el 30 % del JS de entrada. Ahora
la página lee `HITOS_LIVIANOS` (`src/hitos/livianos.js`): de cada hito solo los campos de `CAMPOS_LIVIANOS`
(`src/hitos/livianos-lib.js`: las huellas que suprimen techos y árboles, las terrazas, los suelos propios del
shader, la posición, el nombre y la vida que usan las marcas y el buscador). En desarrollo y en los tests se
calculan de los datos; en el build, el plugin `tools/rendimiento/hitos-livianos-vite.mjs` pone en su lugar el
mismo resultado ya calculado en JSON, y `src/hitos/datos/` queda fuera de la entrada. Un campo nuevo que lea la
página va en `CAMPOS_LIVIANOS`; `tests/unit/hitos-livianos.test.js` comprueba que los livianos dan lo mismo que
los hitos completos a cada consumidor. Medido: entrada 431,9 → 344,0 kB con gzip, primera visita −90 kB.
Quedaban en la entrada nueve módulos de hitos (11 kB) que las fichas importaban por sus constantes de fuentes;
esas constantes viven ahora en `src/hitos/fuentes.js` (T76.A7): entrada 344,1 → 334,4 kB. Una ficha que cite la
fuente de un hito la importa de ahí, no del módulo del hito: `tests/unit/entrada-sin-hitos.test.js` sigue los
imports estáticos desde `src/main.js` y falla si alguno llega a `src/hitos/datos/` (salvo `fases-geometricas.js`).
De los livianos, las huellas (`CAMPOS_HUELLAS`: `suprime`, `sinArboles`, sus fases por época, `solarCompleto` y
`poligonoConcavo`) eran el 80 % de los bytes y nadie las lee antes de que lleguen las casas y los árboles; desde
T76.A8 viajan en `src/hitos/huellas.js`, con el id y la vida de cada hito, que `src/main.js` pide con `import()`
al arrancar: baja junto con `ciudad.pak` y la entrada no la espera. `src/hitos/livianos.js` queda con
`CAMPOS_AL_ABRIR` (terrazas, suelos propios, posición, nombre y vida). El plugin reemplaza los dos módulos.
Medido: entrada 334,4 → 312,8 kB con gzip; el bloque de las huellas pesa 24,2 kB y se baja igual al abrir.

**Los nombres, aparte** (05-12-2026, T76.A9, [#422](https://github.com/grunch/caracas/issues/422)). Las marcas
(`src/marcas-datos.js` y los `src/*-datos.js` que reúne) eran el bloque de datos más grande que quedaba en la
entrada, y no hacen falta para el primer cuadro: la entrada arranca desde arriba, con la hoja, y los nombres
pueden aparecer un momento después. `src/main.js` los pide con `import()` al crear la capa de marcas, que nace
vacía y los recibe con `ponerMarcas`; las fichas buscan la marca en la capa al abrirse, no al engancharse. Las
fichas de los cuatro módulos que comparten archivo con sus marcas pasan a `src/fichas-con-marcas.js`, que
`src/fichas-partes.js` pide como una parte más. `lab.ready` y el aviso «lista» de la vitrina esperan a las
marcas. Medido: entrada 312,8 → 265,8 kB con gzip; los bloques de las marcas (38,6 kB) y de `industria-datos`
(9,5 kB, compartido por marcas y fichas) se bajan igual al abrir. Lo vigila `tests/unit/entrada-sin-marcas.test.js`:
ningún import estático desde `src/main.js` llega a `src/marcas-datos.js` ni a los módulos que reúne (tampoco a
`src/hitos/fuentes.js`, que ya solo pedían las marcas: sale de la entrada con ellas).

**three.js podado en los workers y los shaders sin comentarios** (06-12-2026, T76.A11,
[#422](https://github.com/grunch/caracas/issues/422)). Cada hito nuevo sumaba unos kB a los workers y la tanda
T81–T87 subió los topes a 316 y 265. Medido sobre `main` 233198a3, los workers se llevaban 313,4 kB y no por los
hitos: `import … from 'three'` da `build/three.module.js`, que trae entero `build/three.core.js` (animación,
texturas, cámaras, cargadores) porque Rollup no lo puede podar, y el worker de las casas, que solo usa
`ShapeUtils` y `Vector2`, pesaba 39,6 kB, casi todo de three.js. En los workers, el plugin
`tools/rendimiento/three-workers-vite.mjs` resuelve `'three'` a `three/src/Three.js`: el mismo código de la misma
versión, en módulos que el paquete declara sin efectos al importarse, que sí se podan uno a uno. La página no lo
usa: el build de three.js le quita los comentarios a sus shaders y con los fuentes la entrada crecía 3 kB. Y la
entrada llevaba los comentarios de nuestros shaders: los literales `/* glsl */` explican en español cada función,
y eso viajaba entero. `tools/rendimiento/glsl-min.mjs` (un plugin al servir y al construir, no en los tests, que
leen los shaders como están escritos) quita los comentarios y la sangría y conserva los saltos de línea (las
directivas del preprocesador terminan en el suyo), también los de los bordes de cada literal (los trozos se pegan
entre sí y con los `#include` de three.js: sin el del borde, una línea quedaba pegada a un `#endif` y el vértice
de las casas no compilaba), y cada interpolación `${…}`; un comentario que encierra una
queda tal cual, porque su valor podría cerrarlo antes. `tests/unit/glsl-min.test.js` comprueba en cada shader del
sitio que quedan las mismas palabras de GLSL en el mismo orden. Medido: entrada 264,7 → 252,4 kB, workers 313,4 →
283,7 kB (casas 39,6 → 16,5, hitos 273,8 → 267,1), primera visita −12.762 bytes; los mismos triángulos por
cuadro en las tres vistas y el mismo `casasMs` (el código de three.js es el mismo: en Node, con el pak real, las
casas salen con los mismos índices y no más lentas).

## 4. Cómo está hecho

**Arrancar sin congelar la página**

- Las casas se levantan en **workers** (`src/ciudad-trabajador.js`, `src/ciudad-pedido.js`): hasta 4, 2 en un
  equipo liviano, 1 con render por software o en el nivel mínimo (`cuantosTrabajadores`, `src/calidad.js`). Si no
  hay workers o uno falla, su parte se levanta en la página, cediendo el hilo entre baldosas.
  `?sintrabajador` lo fuerza. Con uno solo, el pak del centro y el entero lo comparten, uno detrás de otro: el
  entero espera a que el centro suelte el worker si lo está usando, no si todavía baja (`src/trabajador-unico.js`);
  antes abría un segundo worker. Cada worker recibe **solo su parte del pak** (`src/ciudad-reparto.js`, #422 C1): las
  casas de sus baldosas y el halo de vecinas que ellas miran para los lados libres y el alero; la geometría sale
  idéntica a la de preparar el pak entero, sin copiarlo a cada worker ni preparar todas las casas en cada uno. Las
  baldosas que ya llegaron con el pak del centro **no se levantan otra vez** (#663): cada parte sale con la lista de
  las que ya están en la escena, y sus casas quedan solo de vecinas.
  También **suprimen** ahí las casas que pisan un hito (`suprimirTechos`, #422 C1b): la página les manda las zonas
  de los hitos, cada worker suprime las casas que recibió antes de levantarlas y le devuelve la vida que les quedó
  (la que usa el modo a pie para chocar). Antes la página suprimía el pak entero antes de repartirlo: unos 180 ms
  en Node con el pak de `datos-2026-12-05-5d5bf49`, una tarea larga al abrir. No va al pipeline offline: la vida
  del pak dependería del código de los hitos, y cada hito nuevo dejaría sus casas en pie hasta regenerar los datos.
- Llegan por **baldosas** de 512 m (`src/baldosas.js`), las de la plaza primero, y en dos pases: primero lo que se
  ve en la época con que abre el sitio (una octava parte), después el resto. La entrada levanta la ciudad cuando
  llegó el primer pase.
- Los **hitos** se construyen en otro worker (`src/hitos-trabajador.js`). `window.lab.ready` pasa a `true`
  cuando ya están en la escena.
- Los datos imprescindibles (`ciudad.json`, `crece.json`, `ciudad-centro.pak`, `ciudad.pak` y
  `relieve-compacto.bin`, o `relieve.bin` si el release no trae el compacto) se piden desde un script en
  `index.html`, a la vez que el JS (`src/temprano.js`). Lo que solo sirve al 3D va con una señal de corte: si el
  visor no logra crear el renderer (sin WebGL), se cancela, y el pak entero no sale hasta que hay renderer
  ([#666](https://github.com/grunch/caracas/pull/666)).

**Bajar menos**

- El plano general sube de **nivel** (2048 → 4096 → 8192) según la vista de destino y los píxeles del lienzo
  (`src/plano-niveles.js`); el de 8192 (12 MB) solo se baja si hace falta. Las máscaras de suelo y de rótulos
  empiezan en 2048 y suben con el plano.
- El contenido del **«Acerca»** (los textos de `src/acerca.js` y sus elementos, `src/acerca-bloques.js`) no va en el JS
  de entrada (#663): se pide cuando ya llegaron las primeras casas del centro, o al abrir el panel si alguien se
  adelanta. La bienvenida sí queda en la entrada. El JS al abrir baja de 258,0 a 252,7 kB; el total que se baja en
  la visita no cambia, solo llega después.
- De cerca se bajan las teselas finas de **adonde va la vista**, no las del camino, y las que venían para otro destino
  se cortan (`src/teselas.js`, #663): cada una pesa más de 1 MB.
- La textura de 8192 de «lo de hoy» (1,5 MB; unos 272 MiB en la GPU, estimados) se pide cuando la vista se acerca
  tanto que el shader la usa, y se libera tras 30 s lejos o apagada (`src/hoy-capa.js`, #663).
- Un **service worker** (`src/sw.js`, `src/cache-datos.js`) guarda el JS, que lleva hash, y los datos con su
  sha256 de `datos/manifiesto.json` en la clave: después de un `datos:publicar` solo se baja lo que cambió. La
  página y el manifiesto van siempre a la red. Solo existe en el sitio construido; `?sinsw` lo da de baja. El JS de
  los builds anteriores se borra cuando la página es del build del service worker y no hay otra ventana abierta, que
  podría necesitarlo (`limpiarApp`, #663).

**Menos memoria**

- Cada baldosa de casas **suelta sus arreglos** de JS al subirlos a la GPU (`geometriaDePaquete`,
  `src/ciudad-geometria.js`). Quien necesite leer esa geometría después (un test, una herramienta) abre con
  `?arreglos`. Los hitos conservan los suyos.
- `aInfo` va en enteros de 16 bits. `aPared` y `aTecho` **no** se pueden compactar sin cambiar el aspecto: el
  shader sortea vanos y tejas con el largo de la pared y del faldón, y redondearlos cambia el sorteo.

**Dibujar menos**

- De cada baldosa de casas se mandan a dibujar solo los tramos de índices de las casas que **viven en la época
  que se mira** (`src/casas.js`, `ponerEpocas`); three.js saltea las baldosas **fuera de la vista** y del mapa de
  sombras. La esfera de cada baldosa cubre la hoja lisa y la baldosa levantada sobre el relieve. Las baldosas van
  antes que el suelo (`renderOrder`), como cuando eran una sola malla: el piso de los patios va a su misma altura.
- Las baldosas que no se vieron todavía se suben a la GPU de a una en los ratos sin cuadros (`subirUna`), para
  que cambiar de época no las suba todas juntas.
- Los **hitos**, igual (#422, B1): el worker reparte sus triángulos en baldosas de 512 m por el centro de cada
  uno (`src/hitos/baldosas-hitos.js`; la rejilla va corrida media baldosa para que la Plaza Bolívar quede entera
  en la 0,0) y los ordena por vida dentro de cada una. En la página (`src/hitos/malla.js`) son un grupo con una
  malla por baldosa que comparten los atributos y traen cada una sus índices; los tramos vivos siguen a los
  uniforms de las épocas antes de cada render, así que también los ve quien los cambia a mano, y las baldosas
  que no se vieron se suben en reposo como las de casas (`src/subir-geometria.js`). La esfera de cada baldosa
  se apoya en el relieve bajo su cuadrado y en las anclas de fuera (un hito largo toma la altura de su origen).
  `window.lab.hitos.geometry` sigue siendo la malla entera, en el orden de `userData.rangos`, sin dibujarse
  (con `?capture` o `?arreglos`, con sus índices).
- Los **árboles** van en grupos por baldosa de 2 km y por vida (`src/arboles.js`), con dos mallas instanciadas
  por grupo: el árbol entero y la copa sola en 20 triángulos. El entero se dibuja mientras un árbol de 10 m mida
  al menos 24 px en la vista (`distanciaDeDetalle`: unos 530 m en una ventana de 800 px de alto, y nunca más de
  1 200 m), con la distancia tomada a la caja de la baldosa. Antes el corte era fijo a 1 200 m de su esfera, y
  los árboles eran el 61–77 % de los triángulos del cuadro: con esto el centro baja de 2,85 M a 1,67 M en 1772
  y de 6,34 M a 4,56 M en 1946 (#614, fase 1.1). Baldosas de 1 km bajarían otros 0,3–0,4 M, pero duplican las
  llamadas del valle (293 → 644 en 1772, 778 → 1 111 en 1946): quedan para cuando se junten llamadas. No se
  dibujan los que no viven en la época ni, en tinta, el monte.
- Los árboles a más de 3 000 m de la cámara **no tiran sombra** tampoco en el modo completo (`ALCANCE_SOMBRA_ARBOLES_M`,
  `src/luz.js`; en liviano, 1 200 m): desde el valle su sombra mide uno o dos texeles del mapa y eran 0,63 M de
  triángulos en 1772 y 1,0 M en 1946, con más de cien llamadas (#614, fase 1.2).
- Las **baldosas de casas** a más de 6 000 m de la cámara no entran al mapa de sombras (`ALCANCE_SOMBRA_CONSTRUIDO_M`,
  `src/luz.js`; 2 500 m en liviano): desde el valle eran 1,2 M de triángulos y 190 llamadas en 1946. Los hitos no
  llevan alcance: con 4 500 m para casas e hitos la ciudad se veía plana a 5 km (#614, fase 1.2).
- **El Silencio tiene dos juegos de geometría** (`src/hitos/detalle.js`): el entero (447 mil triángulos) y uno reducido
  (78 mil: los mismos volúmenes, sin columnas torneadas, arcos, marcos ni balcones), y de cada baldosa se dibuja uno
  según lo lejos que quede de la cámara (entero hasta 900 m, reducido desde 1 000 m; 350 y 420 m en liviano). En
  1946 son 818 mil triángulos menos por cuadro en las vistas del centro y del valle, a cambio de 13,4 MB más de
  geometría, que la fase 2 del #614 recupera al compactar los atributos (#614, fase 1.3).
- **El suelo se lee solo donde hay suelo** (`src/material.js`): el fragmento de la ciudad leía el plano, la
  segmentación, los rótulos, las calles y el verde (más de doce texturas) también en paredes y techos, para
  multiplicarlo por cero. Ahora va en una rama que decide con varyings planos (`vInfo`, `vAlzada`) y `uColor`: la
  misma en todo el triángulo, así que las derivadas siguen definidas. La imagen no cambia (#614, fase 1.4; la idea
  es del B3 del #422, rama `feat/rendimiento-422-b3`, que quedó 122 commits atrás y no se pudo fusionar).
- **Los umbrales de detalle por nivel** (completo, liviano, mínimo) están en la tabla `DETALLE` de `src/calidad.js`:
  los píxeles que mide un árbol para dibujarse entero, los alcances de sombra de árboles y casas y las distancias
  del juego entero y del reducido de los hitos (#614, fase 1.6).
- **Los hitos van en baldosas de 1 024 m** (`LADO_BALDOSA_HITOS_M`, `src/hitos/baldosas-hitos.js`), no en las de 512 m de
  las casas: cada baldosa es una llamada de dibujo y otra en el pase de sombras, y eran 124 en el valle de 1946;
  ahora 44, con menos de 1 % más de triángulos. El juego de 1946 sigue en 512 m: su detalle va por baldosa (#614, 1.5).
- **Los atributos de los hitos van compactos** (`src/hitos/compactar.js`): la normal en bytes normalizados, la vida en
  bytes y `aHito` en enteros de 16 bits; 61 bytes por vértice en vez de 84. `aColor` (lleva parámetros de hasta 421),
  `aUv` (metros, leída al milímetro) y `aAncla` (la altura de apoyo) siguen en float32 (#614, fase 2.1).
- **Texturas en su formato justo**: la máscara de rótulos, que el shader lee solo en rojo, se sube con un canal
  (`deUnCanal`, `src/textura-canal.js`), y el mapa de sombras guarda la profundidad en 16 bits
  (`TIPO_DE_PROFUNDIDAD_DE_SOMBRA`, `src/acabado.js`): 44,8 MB menos (#614, fase 2.4).
  El mapa conserva la resolución y usa R8 para su color auxiliar (#1160). Solo se lee la profundidad.
  Frente a RGBA8 ahorra tres bytes por texel, 48 MiB a 4096² y 12 MiB a 2048².
  El perfil mínimo prescinde del mapa. El lienzo de la escena conserva su formato de color.
- **Sombras fuera de vista** (#1160). Se descartan las baldosas de casas y grupos de árboles cuya
  esfera está fuera de una cara del campo de visión por la que también sale la luz. Se dejan seis
  texeles para el sesgo y el filtro de la sombra. Se conservan los grupos exteriores que pueden
  proyectar hacia la cámara. La lista de piezas sigue formando parte de la firma del mapa.
- **Panorámica de 1946** (#1160). En el juego reducido de hitos se comparte un índice ordenado por
  baldosa. Cuando todas están en ese nivel y viven completas, se dibujan juntas si como máximo el 1 %
  de los índices queda en baldosas fuera de vista. En otro caso se recuperan los tramos separados.
  El módulo de detalle de El Silencio se solicita en paralelo con el juego reducido al entrar en
  1946. Si falla, sigue el entero. El servicio de caché guarda las huellas de ocho caracteres de
  los recursos sin separadores. La lista se reconstruye al iniciar el servicio.
  El [balance del paseo](../docs/realismo/limites.md) detalla el coste y la comparación con la base.
- **El plano de época va por niveles**, como el plano base: entra en 2048 y sube a 4096 u 8192 solo cuando la vista
  lo pide (`nivelDePlano`, `src/planos.js`). El de 1946 a 8192 son 272 MB; desde el valle quedan 17 (#614, fase 2.3).
- **El ancla de cada casa viaja en 16 bits** (`src/ancla.js`): lo que hay del vértice al centroide, en pasos de 2 cm,
  y el shader la arma (`position.xz + aAncla × paso`). 65 bytes por vértice en vez de 69: 11,9 MB menos (#614, fase 2.2).
  Ese paso sigue al de la posición de la baldosa: si una casa enorme no cabe en ±655 m, la baldosa dobla el paso
  hasta que quepa en vez de quedarse sin cargar (en los datos, el ancla más lejana está a 156 m).
- **La posición de las casas viaja compacta** (`src/posicion-compacta.js`): desde el origen de cada baldosa, la parte
  entera en 16 bits (pasos de 1/64 m) y la fracción en un byte por eje; la malla lleva el origen y el paso en su matriz
  y los shaders arman el punto del mundo (`enMundo`). 9 bytes en vez de 12: 9 MB menos. Con los enteros solos (1 cm)
  ahorraba 18, pero cambiaba qué pared se ve donde dos casas coinciden (#614, fase 2.2).
- **El pak no lleva vértices huérfanos** (`tools/empacar-lib.mjs`): el pipeline retira casas sin sacar sus vértices, y en
  el release del 05-12-2026 el 76 % no los usaba ningún techo. Sin ellos, `ciudad.pak` pasa de 6,66 a 3,46 MB con los
  mismos polígonos. Cuantizar los vértices se descartó: reabre las astillas de I1772-011 (#614, fase 3.1).
- **El centro llega primero**: `datos/ciudad-centro.pak` trae las casas de las cuatro baldosas de la plaza y sus
  vecinas a 64 m (`src/ciudad-centro.js`): 259 kB contra los megas del pak entero. `tools/empacar-centro.mjs` comprueba
  cada vez que esas baldosas salen idénticas a las del pak entero (#614, fase 3.2).
- **El sitio levanta el centro sin esperar al pak entero** (`src/centro-pedido.js`): con el pak del centro levanta las
  cuatro baldosas de la plaza; desde el [#711](https://github.com/grunch/caracas/pull/711) los workers no las
  levantan otra vez con el pak entero (antes se levantaban y se descartaban). `index.html` pide primero el pak del
  centro y el entero recién cuando ese terminó de bajar: juntos se reparten el ancho de banda. Si el centro pasa 8 s
  sin que llegue nada suyo (ni cabeceras ni un trozo más del cuerpo; `?esperacentro=ms` cambia el límite), se cancela
  y el entero sale sin él ([#668](https://github.com/grunch/caracas/pull/668)). En 4G lenta emulada las primeras casas
  pasaron de 46,7 s a 12,6 s (63,9 s con los datos de `datos-2026-12-05-ee2da93`, § 5). Un release sin pak del centro
  carga como antes.
- **El relieve y los árboles viajan compactos** (`src/datos-compactos.js`, `tools/compactar-datos.mjs`): los mismos
  datos, sin pérdida, en deltas y planos de bytes que el gzip del servidor aprovecha. Relieve: de 886 a 205 kB;
  árboles: de 540 a 219 kB. Los archivos clásicos siguen para las herramientas (#614, fase 3.4).
  El sitio pide los compactos y, si el release no los trae, los clásicos (`pedirBytes`).
- **Texturas comprimidas para GPU (KTX2/Basis), evaluadas y descartadas** (#614, fase 2.5). Prueba con una tesela fina
  de 3072² y `basisu` 1.16: la WebP pesa 1,4 MB; en UASTC, 8,7 MB (PSNR 41,0 dB, la letra chica intacta) o 7,9 MB con
  RDO (34,9 dB); en ETC1S, 1,8 MB a calidad máxima (33,0 dB) y la letra chica del plano se empasta. En la GPU serían
  12 MB por tesela en vez de 48. O se degrada justo lo que el sitio muestra (ETC1S), o las 35 teselas pasan de 39 a
  unos 300 MB de descarga (UASTC). No se probó dentro del sitio ni se midió el transcodificador.
- **Cuánta geometría precalcular (C2 del #422): nada** (#614, fase 3.3). Perfil de levantar la ciudad entera en Node
  (245 mallas, 3,1 millones de vértices; los porcentajes son del tiempo de CPU y no dependen de la carga de la
  máquina, los tiempos absolutos sí): el 57 % se va en `alzarCasa` (`src/alzado.js`: escalones 22 %, tejados 15 %,
  paredes 9 %), que es la geometría misma, y un 7 % más en escribirla; guardarla armada serían cientos de MB. De lo
  que se podía adelantar, los lados libres (7 %) y el entorno de los aleros (8 %) dependen de qué vecinas están en
  pie en cada tramo de épocas, y eso lo cambia la supresión por hitos, que se queda en el cliente (§ 4); solo las
  huellas simplificadas (5 %) son independientes, y no justifican un campo más en el pak. Lo que sí bajó la espera
  fue no depender del pak entero para ver las primeras casas (fase 3.2).
- **El contexto WebGL perdido** (`src/contexto-perdido.js`): si el equipo se queda sin memoria gráfica, el sitio
  recarga **un nivel de calidad más abajo** (completo → liviano → mínimo; la pérdida queda anotada en la pestaña,
  en `sessionStorage`) y en el mínimo avisa en vez de recargar. Antes recargaba igual y podía entrar en bucle. Es
  también la única señal para un iPhone, que no da `navigator.deviceMemory` y por sí solo nunca llegaba al mínimo.
  La GPU dedicada (`powerPreference: 'high-performance'`) se pide solo en calidad completa (#614, fase 4.1).
- **Resolución adaptable** (`src/resolucion.js`): si los cuadros salen lentos mientras la vista se mueve, se
  dibuja con menos píxeles por punto; quieta, con todos.
  Con la pasada de acabado (contorno o grano, lo normal), bajar la resolución **no recrea nada**: el lienzo se
  queda con sus píxeles y el acabado dibuja la escena en una esquina de su destino (`acabado.escalar`, con
  `viewport` y `scissor`) que la pasada final estira a la pantalla. Antes cada cambio recreaba el lienzo y las
  dos texturas del destino. Sin esa pasada (`?contorno=0&grano=0`) no hay destino que reusar y sigue cambiando
  los píxeles del lienzo con `setPixelRatio`, como antes (#614, fase 4.1).
- **Tres niveles de calidad** (`src/calidad.js`): completo, liviano (teléfonos, GPUs chicas, menos de 4 GB) y
  mínimo (`?minimo`, o 2 GB o menos: sin sombras, un píxel por punto, un worker).

**Parámetros de la página para probar:** `?medir`, `?liviano`, `?minimo`, `?pesado`, `?sintrabajador`, `?sinsw`,
`?arreglos`, `?sombras=N`, `?contorno=0`, `?grano=0`.

## 5. Equipos reales (pendiente)

Falta la línea base de un teléfono Android de gama media, un iPhone y una portátil con GPU integrada. En cada
uno: abrir el sitio con `?medir`, levantar la ciudad en color y anotar los cuadros por segundo quieta y moviendo
la vista, el nivel de calidad que eligió, cuánto tardan las casas, si se puede mover la vista mientras cargan y
si la pestaña se cierra. La meta de T70 (30 fps en un teléfono de gama media) se midió antes de que la ciudad
llegara a su tamaño de hoy.

**La emulación, mientras tanto (`--movil`, 05-12-2026).** Build de `main` `063f1545` con los datos de
`datos-2026-12-05-5386750`, RTX 2060 con `--gpu`, cuatro corridas intercaladas (dos de `main`, dos de la rama
del D1): el sitio se pone liviano solo, pero **baja lo mismo que en escritorio** (12.067.375 bytes contra
12.067.704), y con la red frenada eso es casi todo el arranque: la línea de tiempo llega a los 3,8–3,9 s, las
primeras casas a los 64,3 s, todas a los 67,0–67,3 s y los árboles a los 73,4–73,7 s (96,5 Mbit a 1.474,56 × 1.024
bit/s son unos 64 s). La tarea más larga, 867–895 ms con la CPU 4 veces más lenta. La VRAM estimada, 460,5 MB: 115,2 de
texturas (213,4 en escritorio) y 345,3 de geometría, la misma que en escritorio porque el liviano no cambia
las casas ni los hitos. El tiempo por cuadro de esas corridas es el de la GPU del equipo que mide, no el de un
teléfono.

**La emulación después del #614 (`--movil`, 06 y 07-12-2026).** Misma máquina, una corrida por fila, con otros
procesos corriendo (dos corridas iguales difirieron hasta en 5 s):

| | primeras casas | casas completas | árboles |
|---|---|---|---|
| `main` antes de la fase 3, con `datos-2026-12-05-ee2da93` | 63,9 s | 75,6 s | 81,1 s |
| `main` con la fase 3 y los datos regenerados en local con sus pasos nuevos | 17,2 s | 61,0 s | 65,0 s |

La segunda fila se midió con datos regenerados en local porque el release de entonces no traía `ciudad-centro.pak`,
`relieve-compacto.bin` ni `arboles-compacto.bin` (pasos `empacar-centro` y `compactar-datos`). **Hoy el release sí
los trae.** El más nuevo, [`datos-2026-12-09-5a40727`](https://github.com/grunch/caracas/releases/tag/datos-2026-12-09-5a40727)
(publicado el 09-12-2026, el que bajan `npm run datos:bajar` y el build de Pages), lleva en `datos.tar.gz` los tres
con su sha256 en `datos/manifiesto.json`: `ciudad-centro.pak` (229.882 bytes), `relieve-compacto.bin` y
`arboles-compacto.bin`, además de `ciudad.pak` (3.322.332 bytes) y los `relieve.bin` y `arboles.bin` de siempre,
que siguen para las herramientas. El manifiesto que sirve caracas.city es idéntico al del paquete (comprobado el
16-12-2026), y el #663 midió el 12-12-2026 los tres pedidos en el sitio publicado con gzip: 229.128, 226.967 y
235.211 bytes ([#663](https://github.com/grunch/caracas/issues/663), «Qué se midió»). Con ese release los tres 404
ya no ocurren; la emulación con él está en § 6 (primeras casas a los 12,1 s, todas a los 49,7 s).

**Lo que el #614 dejó sin medir en un equipo real** (fase 4.2: hace falta una persona con los equipos). No hay
topes móviles en `presupuesto.json` porque no hay de dónde sacarlos: la emulación frena la CPU y la red, pero
dibuja con la GPU del equipo que mide. En un Android de gama media, un iPhone y una portátil con GPU integrada,
en 1772 y en 1946, con `?medir`:

- lo de arriba (cuadros por segundo, nivel de calidad, cuánto tardan las casas, si la pestaña se cierra);
- **si el navegador le quita el contexto WebGL**: el sitio debería volver con un nivel menos de calidad y, en el
  mínimo, avisar (`src/contexto-perdido.js`). Es la única vía por la que un iPhone llega **solo** al nivel mínimo
  (a mano siempre se puede con `?minimo`), y solo se probó provocando la pérdida con `WEBGL_lose_context`;
- **cómo se ve la vista en movimiento cuando baja la resolución**: desde el #614 la estira la pasada de acabado
  (`acabado.escalar`) y no el navegador; en el equipo de referencia nunca baja sola;
- si en una portátil con dos GPU y pantalla chica dejar de pedir la dedicada (`preferenciaDeEnergia`) se nota.

Dos cosas de este trabajo **solo se pueden juzgar ahí**: si las llamadas de dibujo de más (de 8 a unas 150 por
cuadro) pesan en un teléfono, y si la resolución adaptable se activa cuando lo lento es la GPU (en el equipo de
referencia solo se pudo probar frenando la CPU).

## 6. Línea base del #663 (12-12-2026)

Antes del primer cambio del [#663](https://github.com/grunch/caracas/issues/663), con las marcas de § 2. `main`
`27542d3d6`, release `datos-2026-12-09-5a40727` (datos completos), build local con los cuatro topes de
`presupuesto-build.mjs` pasando (entrada 257,5 kB, workers 313,4), `tools/rendimiento/servir.mjs` y el Chromium
de Playwright 1.65, headless. Equipo: el de referencia de § 3 (RTX 2060 con `--gpu`, 16 hilos). **Cinco corridas
por variante, intercaladas** (1772, 1946, teléfono emulado; y otra vez), cada una en frío, en un navegador recién
abierto. En cada celda, la mediana y entre paréntesis el rango; tiempos en ms, tamaños en bytes.

| Qué | 1772 (`--gpu`) | 1946 (`--gpu --epoca 1946`) | teléfono emulado (`--gpu --movil`) |
|---|---:|---:|---:|
| `hitos.lineaDeTiempo` | 886 (829 – 1.037) | 1.081 (815 – 1.141) | 4.453 (4.445 – 5.023) |
| `hitos.listo` | 5.104 (4.955 – 5.754) | 5.309 (5.109 – 8.269) | 11.857 (11.819 – 13.354) |
| `hitos.primerasCasas` | 5.104 (4.955 – 5.754) | 5.309 (5.110 – 8.269) | 12.116 (12.093 – 13.356) |
| `hitos.casas` | 5.104 (4.955 – 5.754) | 5.309 (5.109 – 8.269) | 49.748 (49.628 – 53.794) |
| `hitos.arboles` | 4.383 (4.319 – 5.033) | 4.695 (4.435 – 7.283) | 52.516 (52.393 – 57.112) |
| `marcas.primerPlano.ms` | 997 (937 – 1.152) | 1.075 (922 – 1.296) | 15.773 (15.749 – 15.855) |
| `marcas.primerPlano.bytes` | 6.476.818 (6.476.818 – 6.476.818) | 4.998.437 (3.155.204 – 6.476.818) | 1.796.886 (1.793.886 – 1.802.164) |
| `marcas.primeraBaldosa.ms` | 1.477 (1.418 – 1.647) | 1.614 (1.443 – 1.896) | 12.086 (11.910 – 12.097) |
| `marcas.primeraBaldosa.bytes` | 7.161.482 (7.161.482 – 7.161.482) | 7.161.482 (7.129.231 – 7.161.482) | 1.105.375 (1.060.375 – 1.108.375) |
| `marcas.centroListo.ms` | 1.785 (1.690 – 2.006) | 1.920 (1.769 – 2.559) | 15.773 (15.749 – 15.855) |
| `marcas.centroListo.bytes` | 7.161.482 (7.161.482 – 7.161.482) | 7.161.482 (7.161.482 – 7.161.482) | 1.796.886 (1.793.886 – 1.802.164) |
| `pedidos.bytes` | 7.388.744 (7.388.744 – 7.388.744) | 7.388.744 (7.388.744 – 7.388.744) | 7.388.402 (7.388.402 – 7.388.402) |
| `tareas.mayorMs` | 386 (362 – 413) | 378 (375 – 461) | 991 (935 – 1.491) |
| `cambioDeEpoca.datosMs` | — | 1.975 (1.900 – 2.986) | — |
| `cambioDeEpoca.olaMs` | — | 5.745 (5.563 – 6.365) | — |
| `cambioDeEpoca.bytes` | — | 3.534.166 (3.534.166 – 3.534.166) | — |
| `entrada.marcas.bienvenida.ms` | 677 (621 – 866) | 681 (659 – 688) | 3.314 (3.304 – 3.500) |
| `entrada.marcas.bienvenida.bytes` | 2.455.282 (2.455.282 – 2.455.282) | 2.455.282 (2.455.282 – 5.776.896) | 281.108 (281.108 – 281.108) |
| `entrada.marcas.primerPlano.ms` | 1.087 (1.009 – 1.329) | 1.054 (954 – 1.105) | 16.003 (15.989 – 16.103) |
| `entrada.marcas.primerPlano.bytes` | 6.477.522 (6.477.522 – 6.477.522) | 6.477.522 (3.155.908 – 6.477.522) | 1.803.575 (1.800.811 – 1.805.239) |
| `entrada.marcas.primeraBaldosa.ms` | 1.449 (1.293 – 2.014) | 1.391 (1.352 – 1.436) | 12.056 (12.030 – 12.158) |
| `entrada.marcas.primeraBaldosa.bytes` | 7.496.264 (7.426.189 – 7.533.725) | 7.426.189 (7.426.189 – 7.426.189) | 1.066.261 (1.045.866 – 1.088.761) |
| `entrada.marcas.centroListo.ms` | 1.780 (1.599 – 2.411) | 1.744 (1.651 – 1.788) | 16.004 (15.990 – 16.103) |
| `entrada.marcas.centroListo.bytes` | 7.533.725 (7.533.725 – 7.533.725) | 7.533.725 (7.533.725 – 7.533.725) | 1.804.528 (1.800.811 – 1.805.239) |
| `entrada.gesto.hastaPrimerCuadroMs` | 12,4 (5,3 – 16,9) | 4,1 (3,5 – 12,1) | 22,2 (20,5 – 40,4) |
| `entrada.gesto.mayorEsperaMs` | 55,9 (19,4 – 60,7) | 55,1 (21,5 – 57,1) | 112,2 (109 – 169,5) |
| `entrada.tareas.mayorMs` | 430 (392 – 488) | 399 (381 – 531) | 461 (445 – 620) |
| `entrada.ciudadCompleta.ms` | 5.556 (4.645 – 6.695) | 5.203 (5.079 – 5.731) | 54.624 (54.487 – 56.175) |
| `entrada.ciudadCompleta.bytes` | 7.760.987 (7.760.987 – 7.760.987) | 7.760.987 (7.760.987 – 7.760.987) | 7.760.645 (7.760.645 – 7.760.645) |
| `cuadro.centro.medianaMs` | 6,1 (5,9 – 6,7) | 15 (14,2 – 17,9) | 11,2 (10,6 – 27,8) |
| `cuadro.valle.medianaMs` | 7,3 (7,2 – 7,6) | 11,7 (10,5 – 12,4) | 11,6 (10,9 – 27,6) |
| `cuadro.cerca.medianaMs` | 6,6 (6,5 – 7) | 9,3 (8,8 – 10,4) | 12 (11,6 – 31,6) |

Las columnas de 1772 y 1946 miden el mismo arranque (la época se elige después de las marcas): son diez corridas
del mismo comienzo, y su diferencia en `hitos`, `marcas` y `entrada` es ruido. Lo que cambia con la época son
`cambioDeEpoca` y `cuadro`.

**Cómo se corrió, y lo que eso le quita.**

- La máquina no estuvo quieta: la compartían otros procesos que corrían suites de tests. Cada corrida esperó a
  que la carga de un minuto bajara de 6 (de 16 hilos) antes de empezar, y aun así algunas terminaron con la carga
  en 7–13. Una corrida del teléfono terminó con la carga en 27 y se reemplazó por otra; las primeras, hechas con
  la carga entre 25 y 100, se descartaron enteras (`hitos.listo` daba de 11 a 16 s). Los máximos de los rangos
  (los 8,3 s de `hitos.listo` en 1946) son de las corridas con más carga: la mediana es lo que vale.
- En dos de las cinco corridas de 1946 un tope del presupuesto no pasó (`casasMs` 8.269 contra 6.000 en una,
  `msPorCuadroCentro` 17,9 contra 16,6 en otra); en las otras tres y en las cinco de 1772 pasaron todos.
- **Todo es emulación o escritorio.** El teléfono es `--movil`: CPU 4 veces más lenta y red «4G lenta», pero con
  la GPU y la memoria del equipo que mide; su tiempo por cuadro no es el de un teléfono. Ninguna cifra es de un
  equipo real (§ 5 sigue pendiente).
- **Todo es en frío** (sin caché ni service worker); la visita en caliente es `segundaVisita`: 0 bytes de la
  página y 12.355 del service worker en las quince corridas.
- El servidor local habla HTTP/1.1 (seis conexiones por origen); GitHub Pages, HTTP/2. El orden en que llegan
  los recursos con la red frenada puede no ser el del sitio publicado.
- Las dos primeras rondas se midieron antes de la corrección que fecha `entrada.ciudadCompleta` dentro de la
  página; en todas la ciudad entera llegó después del arrastre, así que el número no cambia.

**Lo que dice.**

- **`primerasCasas` no fechaba las primeras casas.** En escritorio la primera baldosa se dibuja a los 1,5 s y el
  centro está listo para mover a los 1,8 s; el hito, atado a `lab.ready`, marcaba 5,1 s.
- **Con la red frenada el plano llega después que las casas.** En el teléfono emulado la primera baldosa se
  dibuja a los 12,1 s y el primer plano recién a los 15,8 s. Eso no se ve al abrir: en 1772 la hoja está en blanco,
  con plano o sin él, y la cuadrícula provisoria solo queda a la vista hasta entonces si se elige 1936 en tinta
  (§ 7). `plano/primero.webp` (154.850 bytes) se pide a los 3,8 s y termina de bajar a los 15,7 s, detrás
  del paquete del centro (7,6 s), del relieve (7,3 s) y de los bloques de fichas del centro (una corrida aparte,
  con Resource Timing). Por eso `centroListo` (15,8 s) queda detrás de `hitos.listo` (11,9 s).
- **Hasta el centro listo viajaron 1,80 MB** en el teléfono emulado (1,11 MB hasta la primera baldosa), de los
  7,39 MB que se bajan al abrir. En escritorio la red local no frena nada y a los 1,8 s ya habían bajado 7,16 MB:
  ahí los bytes por marca no dicen lo que hacía falta (§ 2).
- **La ciudad entera** en la entrada con bienvenida: 5,6 s y 7,76 MB en escritorio; 54,6 s en el teléfono
  emulado (7,76 MB a 184 kB/s son unos 42 s de pura descarga).
- **El primer gesto** no espera: 4–12 ms hasta el primer cuadro en escritorio y 22 ms en el teléfono emulado,
  con la ciudad entera todavía llegando; la mayor espera entre dos cuadros del arrastre, 56 y 112 ms.
- **Pasar a 1946** cuesta 2,0 s hasta que llegan sus datos (5,7 s con la ola) y **3,53 MB** que no entran en
  «pedidos al abrir»: `plano/suelo-manzanas-modernas.webp` (2,36 MB), `plano/1946/chico.webp` (0,68) y
  `plano/1946/crece.webp` (0,49).

**Sin GPU (SwiftShader, lo que hay en el CI).** Las mismas cinco corridas de 1772 sin `--gpu`, en el mismo equipo,
para tener con qué comparar donde no hay GPU. No son tiempos de ningún equipo real: el hilo principal también dibuja.

| Qué | 1772 sin `--gpu` (n=5) |
|---|---:|
| `hitos.lineaDeTiempo` | 3.233 (3.041 – 3.535) |
| `hitos.listo` y `hitos.primerasCasas` | 8.664 (8.476 – 8.913) |
| `hitos.casas` | 16.515 (15.877 – 16.714) |
| `hitos.arboles` | 17.615 (16.400 – 18.055) |
| `marcas.primerPlano.ms` | 2.989 (2.937 – 3.170) |
| `marcas.primeraBaldosa.ms` | 3.829 (3.611 – 3.910) |
| `marcas.centroListo.ms` | 4.159 (4.090 – 4.297) |
| `pedidos.bytes` | 7.386.906 (igual en las cinco) |
| `entrada.marcas.centroListo.ms` | 4.279 (4.026 – 4.412) |
| `entrada.ciudadCompleta.ms` | 18.369 (16.738 – 19.684) |

**El gesto no se compara sin GPU.** Ahí la hoja de la bienvenida tarda más de 0,9 s en soltar el lienzo, el vuelo
de la entrada ya arrancó cuando llega el arrastre y la vista, más cerca, pide planos más finos: en cuatro de las
cinco corridas la entrada bajó 14,2 MB en vez de 7,76, y el primer cuadro tras el gesto tardó de 0,35 a 8,3 s.
Con `--gpu` (también con `--movil`) el arrastre empieza unos 0,45 s después del cierre, antes del vuelo, y es
siempre la misma escena.

**El instrumento no está en `27542d3d6`.** Las marcas, `entrada`, `cambioDeEpoca` y `resumir-corridas.mjs` entraron
después, en el [PR #667](https://github.com/grunch/caracas/pull/667) (`91397e873`), que no toca `src/`. Para repetir
la línea base hacen falta dos checkouts: en el de `27542d3d6`, con los datos de ese release, `npx vite build` y
`node tools/rendimiento/servir.mjs dist --puerto 4173`; en el de `91397e873`,
`node tests/e2e/medir-rendimiento.mjs http://127.0.0.1:4173/ --gpu --salida corrida-1.json` (con `--epoca 1946` o
`--movil` para las otras variantes) y después `node tools/rendimiento/resumir-corridas.mjs corrida-*.json`, una
variante por vez.

Los JSON de las corridas no se guardan en el repo. Para repetirla sobre un cambio: las mismas tres variantes, cinco
corridas de cada una intercaladas con las de `main`, y `node tools/rendimiento/resumir-corridas.mjs`.

## 7. Lo que se probó para el #663 y no se adoptó (13-12-2026)

Mediciones sobre `f2324eabd`, salvo donde se dice otra cosa, con el equipo y las condiciones de § 6: todo es
emulación o escritorio. Lo que se adoptó (los [#664](https://github.com/grunch/caracas/pull/664) a
[#669](https://github.com/grunch/caracas/pull/669), los [#709](https://github.com/grunch/caracas/pull/709) a
[#712](https://github.com/grunch/caracas/pull/712), fusionados el 12 y el 13-12-2026, y el
[#763](https://github.com/grunch/caracas/pull/763)) está en § 8, con sus cifras.

**El primer plano antes: descartado.** Pedir `plano/primero.webp` desde `index.html`, con prioridad alta, mejora las
marcas en el teléfono emulado: `centroListo` baja de 16,0 a 13,4 s (−16,5 %) y sus bytes, de 1,78 a 1,25 MB (−30 %).
Pero el plano ocupa antes la conexión y atrasa las casas, y la entrada real sale **1 s más tarde**. Mediana y rango
de cinco entradas por variante, intercaladas, en frío, con la bienvenida ya vista, sobre `66230f134`:

| Teléfono emulado, ms | `main` | primer plano antes |
|---|---:|---:|
| Primera baldosa en la escena | 12.217 (12.196 – 12.246) | 13.191 (13.184 – 13.210) |
| La ciudad empieza a levantarse (`uOla` > 0) | 14.017 (14.000 – 14.050) | 15.004 (14.993 – 15.016) |
| La cámara llega al centro (a menos de 2.500 m) | 17.163 (17.146 – 17.196) | 18.150 (18.138 – 18.176) |

A cambio no se ve nada antes: entre los 8 y los 14 s las dos versiones muestran la misma hoja en blanco. El plano
solo adelanta algo si en esos segundos se elige 1936: aparece a los 10 s y no a los 16 (una corrida, en tinta). La
meta de −20 % hasta el centro sigue sin cumplirse.

**Las máscaras de suelo y de rótulos, a 1024 al abrir: descartado.** El centro no llega antes (16,0 s en ambas), pero
en el teléfono emulado las casas terminan 5,4 s antes (50,0 → 44,6 s) y al abrir se bajan 6,38 MB en vez de 7,40. El
[ensayo por canal](../docs/mascaras-663.md) mostró lo que cuesta: 24.173 de los 32.441 puntos de agua bajan del
umbral y la ribera del Guaire se ve difusa, para ahorrar 840.166 bytes. Se mantiene la de 2048.

**Sacar las fichas y los recorridos del JS de entrada: descartado.** Ahorra 108 kB, pero el primer clic en una ficha
pasa de 17 a 465 ms y entrar a caminar, de 78 a 377 ms.

**Carga por zonas: descartado.** El [ensayo](../docs/prototipo-zonas-663.md) da las mismas mallas (245 de 245), pero en
Chromium el valle por zonas tarda 14.892 ms en frío contra 12.763 del paquete entero y baja 397.940 bytes más.

**Las metas del #663, al 16-12-2026.** El issue propone tres, para discutir después de la línea base, y ninguna está
cumplida; quedan como referencia ([estado al 23-12-2026](../docs/cierre-rendimiento-663.md)). Comparado con la línea base de § 6 (teléfono emulado, mediana de cinco corridas), con la
columna «esta rama» del [#711](https://github.com/grunch/caracas/pull/711), el último cambio del arranque, medido
sobre `f2324eabd`:

| Meta propuesta | Línea base (§ 6) | Después (#711) | Cambio |
|---|---:|---:|---:|
| −20 % de tiempo hasta el centro (`marcas.centroListo.ms`) | 15.773 | 15.987 | +1,4 % (su `main` dio 16.000) |
| −15 % de bytes hasta el centro (`marcas.centroListo.bytes`) | 1.796.886 | 1.784.680 | −0,7 % (su `main`, 1.783.120) |
| 30 cuadros por segundo de mediana en movimiento en el teléfono de referencia | sin medir | sin medir | — |

El issue pide además el tiempo y los bytes hasta la ciudad completa: `entrada.ciudadCompleta.ms` 54.624 en § 6 y
54.548 en la rama del #711 (54.846 en su `main`); `pedidos.bytes` 7.388.402 y 7.397.199. `centroListo` no es lo que
ve quien abre el sitio (§ 2); con `uOla`, la única medición está arriba, en «El primer plano antes». El tiempo por
cuadro del teléfono emulado es el de la GPU del equipo que mide, no el de un teléfono, así que la tercera meta solo
se puede medir en un equipo real.

**Falta todavía** medir en teléfonos reales (§ 5) y en el sitio publicado, que usa HTTP/2.


### Medición de cuadros del 14 de diciembre de 2026

Se alternaron cinco visitas a 1772 y cinco a 1946 sobre el mismo checkout (9dcc3bf39) con Chromium, Vite, los datos locales completos y una GeForce RTX 2060, ventana de 1280 × 800 y calidad normal. Se usó `--gpu --sin-entrada --epoca AÑO`. Cada visita mide 40 cuadros por vista. Las columnas p50 y p95 son las medianas de los cinco percentiles por corrida, en milisegundos. La última columna suma los cuadros de las cinco visitas. La actividad de desarrollo concurrente y el servidor local limitan la comparación con producción.

| Año | Vista | p50 (ms) | p95 (ms) | Rango de p95 (ms) | Cuadros |
| --- | --- | ---: | ---: | ---: | ---: |
| 1772 | centro | 6.2 | 214.7 | 15.7–340.0 | 200 |
| 1772 | valle | 6.8 | 8.1 | 7.3–8.3 | 200 |
| 1772 | cerca | 6.5 | 41.9 | 31.9–50.5 | 200 |
| 1946 | centro | 14.9 | 606.0 | 221.5–631.8 | 200 |
| 1946 | valle | 11.6 | 13.7 | 12.2–14.9 | 200 |
| 1946 | cerca | 8.9 | 83.3 | 73.1–92.6 | 200 |

## 8. Lo que se adoptó para el #663

Las cifras de cada uno son las de su PR, en el equipo de referencia y con la máquina compartida con otros agentes
salvo donde se dice. Ninguna es de un teléfono real ni del sitio publicado. Los tiempos de los PR del 12-12-2026
(#664 a #669) se midieron con carga media de entre 6 y 58 en 16 hilos: no sirven para compararlos con los topes, y
sus autores lo dicen.

**Sin WebGL no se pide la ciudad entera ([#666](https://github.com/grunch/caracas/pull/666)).** Con
`getContext('webgl*')` devolviendo `null`, una visita bajó 4.077.622 bytes en `main` y 543.274 en la rama:
`ciudad.pak` ya no se pide y el relieve se cancela en vuelo. `bytesAlAbrir` con WebGL: 7.388.744 → 7.389.260 (+516,
el script de `index.html`); triángulos, llamadas y VRAM iguales.

**El centro que no avanza no retiene a la ciudad ([#668](https://github.com/grunch/caracas/pull/668)).** Con
`ciudad-centro.pak` retenido sin responder, a los 45 s `main` no tenía casas ni árboles y la rama tenía las 245
baldosas y los árboles. `bytesAlAbrir` +1.128 junto con el #666. En `casasMs` la rama salió más lenta en 5 de 6 pares
(mediana 9.386 contra 9.280 ms, con `main` entre 5,7 y 11 s): el PR no descarta un costo de pocos cientos de ms y
pide repetirlo con la máquina quieta, cosa que no se hizo.

**1946 espera a El Silencio y a su entorno con un tope ([#669](https://github.com/grunch/caracas/pull/669)).**
`bytesAlAbrir` +402 (el módulo nuevo); triángulos, llamadas y VRAM iguales en 1772 y en 1946. Los tiempos de sus
seis corridas no son concluyentes.

**El service worker pide la página y el manifiesto a la vez ([#664](https://github.com/grunch/caracas/pull/664)).**
Con el manifiesto demorado 600 ms a propósito, en la segunda visita el pedido de la página llega al servidor 1 ms
(0 – 3) después del del manifiesto en vez de 632 (624 – 645), y `responseStart − fetchStart` de la navegación baja de 649 a
17 ms. Cinco corridas por rama, no intercaladas, con SwiftShader.

**El service worker entrega lo bajado sin esperar a guardarlo ([#665](https://github.com/grunch/caracas/pull/665)).**
Con el cuerpo de `ciudad.pak` repartido en 2 s, las cabeceras llegan a la página a los 21 ms en vez de 2.082. Medido
sobre `6d45abb19`, antes de los últimos commits del PR. Los picos de memoria se midieron después, sobre `main`
(`f4bbff746`), con `tests/e2e/medir-memoria-sw.mjs` (§ 2): cinco corridas con SwiftShader, los datos completos
locales (manifiesto `cecda4acb447…`, `ciudad.pak` de 3,3 MB) y la máquina compartida con otros agentes. Mediana
(rango) de lo que sube el service worker sobre lo que ocupaba al empezar cada visita:

| Visita | Service worker: heap + ArrayBuffer | De eso, ArrayBuffer | Página (heap + ArrayBuffer, pico) |
|---|---:|---:|---:|
| `primera` (guarda lo que la página ya bajó) | 3,0 MB (3,0 – 3,0) | 2,0 MB | 49,4 MB (49,2 – 51,0) |
| `renovar` (entrega y copia, #665) | 3,9 MB (3,8 – 5,7) | 3,8 MB (3,8 – 5,2) | 54,5 MB (36,0 – 74,4) |
| `caliente` (todo de la caché) | 0,2 MB (0,2 – 0,4) | 0 | 211,6 MB (206,0 – 216,3) |

El pico del service worker al renovar ronda el tamaño de `ciudad.pak` (3,3 MB): la copia que se lee entera para
sacarle el sha256 antes de guardarla. En estas corridas el tope de seis copias a la vez (`COPIAS_A_LA_VEZ`) no juntó
varias grandes (el pico no pasó de 5,2 MB de `ArrayBuffer`), y lo leído no queda retenido: tras recolectar, la
visita caliente empieza con el service worker en 0 MB de `ArrayBuffer`. La columna de
la página no mide el efecto del service worker: la ventana de cada visita termina en un momento distinto de la
carga (la caliente llega a `lab.ready` con la ciudad entera ya armada) y la copia de la respuesta se reparte fuera
de JS, donde esta medición no ve. Tampoco se midió en un teléfono.

**«Hoy» baja su textura de 8192 solo cuando la vista la usa ([#709](https://github.com/grunch/caracas/pull/709)).**
Mirando el valle ya no se pide `hoy-cerca.webp`; diez ciclos de acercarse, apagar y alejarse dejan siempre 23 texturas
con ella y 22 sin ella. Con «Hoy» apagada el arranque no cambia; el JS de entrada baja de 257,8 a 256,0 kB.

**Las teselas del destino primero ([#710](https://github.com/grunch/caracas/pull/710)).** Con una red de 10 Mb/s el
vuelo baja de 13,7 a 3,5 MB y cuatro búsquedas de 26,7 a 7,3 MB; arrastrar despacio no ahorra nada. El p90 del
cuadro sube en «centro» (7 → 16,4 ms) y en «cerca» (7,4 → 10,9): la subida de las teselas a la GPU cuesta lo mismo
(unos 430 ms), pero en dos tirones de unos 210 ms en vez de uno de unos 410.

**No levantar dos veces el centro ([#711](https://github.com/grunch/caracas/pull/711)).** En escritorio todos los
rangos se cruzan. En el teléfono emulado, `hitos.casas` 49.991 → 49.641 ms, `entrada.ciudadCompleta.ms` 54.846 →
54.548 y `memoria.heapMB` 141 → 65, con la salvedad de que el heap depende de cuándo pasa el recolector.

**La caché no acumula JS viejo ni revalida lo recién bajado ([#712](https://github.com/grunch/caracas/pull/712)).**
Con un servidor que responde como Pages (ETag y 304): en la primera visita, 8 archivos revalidados tras bajarlos →
ninguno; el JS guardado tras un despliegue, 2.903 → 2.363 kB. La segunda visita sigue en 0 bytes de la página y
13.689 del service worker. El arranque no cambia.

**El instrumento ([#667](https://github.com/grunch/caracas/pull/667) y [#747](https://github.com/grunch/caracas/pull/747)).**
El #667 trajo las marcas, `entrada`, `cambioDeEpoca` y `resumir-corridas.mjs` (§ 2 y § 6). El #747 separa equipos y
vistas en las mediciones y trajo la medición de cuadros del 14-12-2026 de § 7, que se hizo con el servidor de Vite.

**Las fichas se piden después de las casas del centro (T76.G5a, 20-12-2026).** Con la red lenta, el reposo de
`requestIdleCallback` llegaba enseguida: a los ~5 s salían las 36 partes de las fichas (110 kB) con prioridad alta,
en medio del pak del centro, el relieve y las marcas. Ahora `engancharFichas` recibe `despues` (en `src/main.js`, las
primeras casas del centro) y cuenta el reposo desde ahí, con un tope de 20 s por si el centro y la ciudad se traban
(`plazoDespuesMs`; en 4G lenta las primeras casas llegan hacia los 8–13 s, así que no cambia lo medido). Abrir una ficha o pasar sobre una marca las sigue pidiendo
enseguida. Esperar solo a que *baje* el pak del centro no sirve: las fichas compiten entonces con los hitos y la
ola empieza 0,15 s *más tarde* que en `main`. Medido sobre `0371f1666` con los datos completos, en el teléfono emulado
(`--movil`: CPU ×4, 4G lenta), con `--gpu`, en frío y sin service worker. La mediana (rango) de cinco corridas
intercaladas, servidas por **HTTP/2** como Pages (`tests/e2e/servir-h2.mjs`) y medidas con `tests/e2e/medir-primer-clic.mjs`:

| Teléfono emulado, HTTP/2, ms | `main` | esta rama |
|---|---:|---:|
| Entrada con bienvenida: la ciudad empieza a levantarse (`uOla` > 0) | 10.058 (9.965 – 10.073) | 9.529 (9.399 – 9.626) |
| Entrada: la cámara llega al centro (a menos de 2.500 m) | 13.165 (13.160 – 13.230) | 12.682 (12.559 – 12.812) |
| Entrada: espera del texto de una ficha abierta justo cuando arranca la ola | 31 (30 – 35) | 1.152 (1.122 – 1.171) |
| `?sinintro`: llega `ciudad-centro.pak` | 7.448 (7.360 – 7.512) | 6.550 (6.494 – 6.987) |
| `?sinintro`: las marcas a la vista | 7.642 (7.610 – 7.646) | 6.703 (6.646 – 6.709) |
| `?sinintro`: espera del texto de una ficha abierta en cuanto aparecen las marcas | 38 (34 – 40) | 2.342 (2.324 – 2.374) |
| `?sinintro`: `centroListo` | 12.487 (12.459 – 12.510) | 12.398 (12.385 – 12.407) |

Tres corridas más por variante, sin abrir fichas: `lab.ready` 18.037 → 17.941 ms y la primera baldosa 9.087 → 8.154.
**Lo que cuesta:** quien abre una ficha antes de que lleguen las partes ve «Buscando lo que se sabe de este lugar…»
hasta 1,2 s en la entrada y 2,3 s con `?sinintro`. En la entrada, las partes llegan antes que la cámara: a los
10,7 s, y la cámara llega a los 12,7. Después de eso el primer clic tarda lo mismo que en `main`, unos 35 ms.
Con `medir-rendimiento.mjs --movil --gpu` y `servir.mjs` (**HTTP/1.1**, seis conexiones por origen), mediana de
tres corridas intercaladas por variante: `marcas.centroListo.ms` 16.411 → 12.199, sus bytes 1.816.649 →
1.554.979 (−14 %), `entrada.ciudadCompleta.ms` 55.271 → 52.329 y `hitos.casas` 50.063 → 47.387. Pero `hitos.listo`
sube de 11.792 a 13.175 y `entrada.marcas.primeraBaldosa.ms` de 12.592 a 12.965. Por HTTP/2 `lab.ready` no empeora,
así que eso se atribuye al tope de conexiones de HTTP/1.1, que Pages no tiene, y no a la espera de las fichas.
`pedidos.bytes` +32 (7.426.068 → 7.426.100); el JS de entrada queda en 257,6 kB. **Los recorridos no se
tocaron.** Por HTTP/1.1, elegir «Volar» a los 20 s, con la ciudad entera todavía bajando, tardaba 4,2 s: los nueve
módulos del menú se ponían en fila por las seis conexiones. Por HTTP/2 tarda 0,49 s, una ida y vuelta. «Caminar»
espera a la ciudad entera (`datosCiudad`, a los ~50 s en 4G lenta) y, desde ahí, entra en 1,0 s por HTTP/1.1. Nada
de eso es la prioridad de los módulos: queda como está (los mismos guiones, escenarios `volar` y `caminar`).
Ninguna cifra es de un teléfono real ni del sitio publicado.

**Los tramos de firme de 1936, en una tabla.** El suelo llevaba escrita una llamada por cada uno de los 30 tramos
documentados (`src/graficos/pavimentos.js`; eran 11 antes del [#1017](https://github.com/grunch/caracas/pull/1017)).
Una tarjeta gráfica salta las ramas que no tocan; SwiftShader, el render de la CI, las calcula en cada píxel de la
hoja, también en 1772, donde no hay ninguno. Ahora los tramos van en una tabla constante y un bucle recorre solo los del
recuadro donde cae el punto. CPU del proceso gráfico por cuadro en la vista del centro, 640 × 360 en cuatro hilos,
14 cuadros por variante alternados en el mismo navegador, mediana (mínimo) en ms:

| Época | Antes | Después |
|---|---:|---:|
| 1772 | 6.750 (6.720) | 6.520 (6.500) |
| 1946 | 11.040 (11.030) | 10.670 (10.650) |

Son un 3,4 % menos en las dos épocas, casi lo mismo que había agregado el #1017 (6.160 → 6.400 ms, medido igual). La
máquina tenía otras tareas (carga 14 a 15 en 16 hilos), pero el mínimo y la mediana casi coinciden. Con GPU el tiempo
por cuadro no cambia, y 36 de 38 vistas de las seis épocas salen idénticas píxel a píxel; las otras dos difieren como
mucho en 2 de 255 niveles. A cambio, la primera compilación en un equipo tarda unos 120 ms más (3.507 → 3.626, teléfono
emulado con una RTX 2060); con los programas ya guardados no hay diferencia.

**Teselas finas en color ([#763](https://github.com/grunch/caracas/pull/763)).** El modo color estable de 1772 a 1911 y de 1946 evita las cuatro teselas de 1936 en la vista cercana. El corte de 1936, la tinta, el fundido y la opción de planos conservan el detalle. [Comprobación de los seis cortes](../docs/teselas-color-663.md). Su medición es una corrida por rama en 1772, con el servidor de Vite: triángulos, llamadas y VRAM iguales a la base; los tiempos y el heap de una sola corrida no permiten comparar. El mismo PR trajo el prototipo offline de carga por zonas (§ 7).

### Gráficos de las seis épocas (T82.G13)

[Comparación y límites](../docs/cierre-grafico.md). En la medición prolongada se espera a que cada baldosa de viviendas e hitos se haya subido. El visor hace parte del trabajo cuando la cámara está quieta. Se mide siempre la vuelta al valle de 1772 después de pasar por las seis épocas. El contador de geometrías y texturas del renderizador se contrasta con la retirada de las instancias y teselas próximas. La prueba en Chromium con GPU y 50 vueltas registró 596 geometrías y 23 texturas desde la primera tras incluir el arbolado de 1911 en el recorrido. Las cifras de la página tras recolectar excluyen los trabajadores. Los tiempos en emulación de pantalla no sustituyen la medida en un teléfono físico. Se conservan los límites de presupuesto.json.

En las tres corridas aisladas de la última versión de G13, la mediana de casas fue 5727 ms, la tarea larga 598 ms, los bytes al abrir 10 547 117, el heap 215 MB y el centro 6,5 ms por cuadro. La tarea larga excede el tope de 500 ms. El [detalle de la comparación con G04 y de la emulación](../docs/cierre-grafico.md#rendimiento-comparado) registra también el coste anterior y las metas aún pendientes.
