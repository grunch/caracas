# Cómo contribuir

Gracias por querer ayudar a levantar la Caracas de antes. Esta guía resume cómo se trabaja en el repo. Las
reglas completas están en [`AGENTS.md`](AGENTS.md) (para personas y para agentes) y las convenciones, en
[`CLAUDE.md`](CLAUDE.md).

## Qué puedes aportar

- **Fuentes**: planos, fotos o grabados de Caracas que sean de dominio público o tengan licencia libre, con
  autor, fecha, institución y enlace. Cada uno va en su carpeta de `fuentes/` con su `ficha.json`.
- **Historia**: correcciones o datos nuevos para las fichas de los lugares (`src/fichas-datos.js`) o los
  nombres de cada época (`src/marcas-datos.js`), siempre con su fuente.
- **Código**: una tarea del plan ([`specs/07-plan-de-implementacion.md`](specs/07-plan-de-implementacion.md)),
  un bug o una mejora. Antes de diseñar algo, lee los [`specs/`](specs/README.md).
- **Errores**: abre un issue que diga qué viste, dónde (año, lugar, pantalla) y qué esperabas.

## Antes de empezar

```sh
git clone https://github.com/grunch/caracas.git && cd caracas
npm install
npm run datos:bajar        # los datos del sitio, que no van a git (con -- --muestra, solo 1 km²: lo que usa el CI)
npx playwright install --with-deps chromium   # una vez: el navegador de los tests E2E (el mismo del CI)
npm run dev
```

Para tocar el pipeline en Python (`tools/geo/`):

```sh
python3.12 -m venv .venv
.venv/bin/pip install -r tools/geo/requirements.txt
```

## El flujo

1. **Una rama por tarea**, desde `main`: `feat/…`, `fix/…`, `refactor/…`, `docs/…`, `chore/…`.
2. **Primero el test**. Toda lógica pura (formatos, coordenadas, pipeline, textos que salen de datos) se escribe
   con el test antes, en rojo, y después la implementación. Cobertura de 80 % o más en `src/` y `tools/`.
3. **Todo verde** antes de subir:
   ```sh
   npx vitest run
   npx playwright test
   .venv/bin/python -m pytest tools/geo/tests -q   # si tocaste tools/geo
   ```
4. **Commits convencionales, en español**: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, `ci:`.
5. **PRs chicos**: hasta 3000 líneas de código cambiadas, sin contar tests ni documentación. Una tarea más
   grande se parte en varias, un PR cada una. Para medir:
   ```sh
   git diff --stat origin/main...HEAD -- . ':(exclude)tests' ':(exclude)tools/geo/tests' ':(exclude)*.md' ':(exclude)specs' | tail -1
   ```
6. **El PR**, con título y cuerpo en español, llena **cada sección de la
   [plantilla](.github/pull_request_template.md)** (ver [El estándar de calidad](#el-estándar-de-calidad)). Si
   corresponde a una tarea del plan, actualiza su fila.
   Abre el PR como **Ready for review** y registra los resultados y los límites de las pruebas ejecutadas.
7. **Revisión y fusión.** El agente a cargo revisa los cambios directamente o con subagentes. Atiende las
   observaciones de CodeRabbit y Codex y responde cada hilo, explicando también las que no apliquen.
   Si un servicio no está disponible, documenta el límite y completa la revisión por agentes.
   Con autorización de fusión, espera los informes disponibles y resuelve los hilos. El agente decide
   la fusión cuando el triaje y la CI del último cambio hayan terminado en verde. No hace falta una
   aprobación humana adicional. Si hay PR apilados, revisa de nuevo cada uno al cambiar de base.

## El estándar de calidad

Antes de que alguien lea el diff, un PR tiene que probar dos cosas: que el problema que resuelve existe, y que el
cambio no rompe nada más. Y en este proyecto, una tercera: que lo que dice de la historia de Caracas tiene fuente.
Las reglas son sobre la evidencia que trae el PR, no sobre cómo se escribió.

1. **Se pueden usar herramientas de IA.** Respondes por cada línea y tienes que poder explicar cualquiera cuando
   te lo pregunten. «Lo escribió la herramienta» no es una respuesta.
2. Un PR que no sigue la [plantilla](#la-plantilla), no enlaza un [issue aceptado](#issue-antes-del-pr) cuando hace
   falta, o no cumple el [Test en rojo](#test-en-rojo) o las
   [Fuentes](#fuentes) o la [medición de Rendimiento](#rendimiento) **se cierra sin revisión técnica**, con el [mensaje de siempre](.github/mensaje-de-cierre.md).
   Lo puedes reabrir cuando lo cumpla.
3. Un PR cuya descripción no coincide con su diff, o cuyos pasos de la Prueba a mano no funcionan cuando alguien
   los sigue, se cierra igual. Lo mismo un dato histórico inventado o con una fuente que no dice lo que el PR dice.
4. Una cuenta que abre una y otra vez PRs cerrados por esto puede quedar bloqueada.

**Exentos** del issue, la plantilla, la Prueba a mano, el Test en rojo y la medición de Rendimiento: los PRs que solo cambian archivos Markdown
(pero un Markdown en `fuentes/` igual lleva sus fuentes), los de bots y los que quien mantiene el repo etiqueta
`calidad:exento`. Esa etiqueta es una decisión explícita de quien mantiene el repo y también salta la revisión de
fuentes del bot: quien la pone responde por las fuentes de ese PR. Quien mantiene el repo no necesita issue aceptado, pero sus PRs (y los que abren sus agentes de IA)
también llenan la plantilla. El tamaño (3000 líneas de código; 400 en un primer PR) vale para todos menos los bots.

Un bot ([`tools/triaje/`](tools/triaje/triaje-lib.mjs)) revisa cada PR y le pone `calidad:ok` o
`calidad:falta-info`, con un comentario que dice qué falta. Por ahora **solo etiqueta**: no cierra nada. El diseño está en [`specs/09-estandar-de-calidad.md`](specs/09-estandar-de-calidad.md).

### Issue antes del PR

Cada PR de alguien de afuera enlaza un issue que quien mantiene el repo etiquetó `estado: aceptado`. El error o la
idea se discute primero en el issue: ahí, «esto no es un error» o «eso no pasó así» cuesta un comentario y no la
revisión de un diff entero.

- Se enlaza con una palabra de cierre en la descripción (`Closes #123`, `Fixes #123`). Mencionarlo no basta.
- Solo quien mantiene el repo pone `estado: aceptado`, cuando está de acuerdo en que el problema es real y entra en
  el proyecto. Si todavía no hay issue aceptado, comenta en el issue en vez de abrir el PR.

### La plantilla

Llena cada sección de [`.github/pull_request_template.md`](.github/pull_request_template.md). Una sección que
falta, vacía o con solo su comentario cuenta como no llenada.

- **Qué toca** nombra las épocas (1772, 1874…), los modos (tinta, color, hoy), las vistas o recorridos (mapa, a pie,
  en avión, manejando, fichas, buscador) y los archivos donde vive ese comportamiento.
- **Qué más podría romperse** nombra lo que también lee o escribe lo que cambiaste (los uniforms y shaders que
  comparten casas, hitos y árboles; los datos que genera el pipeline; las otras épocas) y dice por qué no se rompe.
  Una respuesta genérica o equivocada en cualquiera de las dos es motivo de cierre.

### Prueba a mano

La sección **Prueba a mano** es un procedimiento paso a paso que prueba este PR en el sitio corriendo. El agente
puede ejecutar los pasos con Playwright y verificar el resultado observable. Indica qué se ejecutó,
qué se observó y si hubo emulación. Quien revise debe poder repetir la prueba.

- **Preparación** dice cómo corriste el sitio: `npm run dev` con los datos completos (`npm run datos:bajar`) o con la
  muestra (`-- --muestra`), el navegador, y los parámetros de la URL si usaste alguno (`?sinintro`, `?capture`).
- **Pasos** van numerados. Cada uno dice una acción (elegir una época, pasar a color, acercarse a un lugar, caminar
  hasta una esquina, buscar una dirección) y una línea `Se ve:` con algo observable: lo que aparece en pantalla en
  esa época y vista, el texto de una ficha o de una marca, un valor de `window.lab`, un error en la consola.
- **En un fix**, un paso va marcado **(falla en main)** y dice qué hace `main` en su lugar. Si ningún paso falla en
  `main`, el PR no mostró que el error existe.
- **Regresión**: al menos un paso prueba algo vecino nombrado en **Qué más podría romperse** (otra época, el otro
  modo, otro recorrido) y muestra que sigue igual.
- **Rendimiento**: si el PR toca la carga, la geometría, los shaders o las texturas, corre
  `node tests/e2e/medir-rendimiento.mjs` antes y después (cómo, en [`specs/10-rendimiento.md`](specs/10-rendimiento.md))
  y pega las dos mediciones.
- **Capturas**. Si hay un cambio visible, incluye [una comparación antes y después](#capturas-para-revisión)
  en la descripción del PR. Si no hay cambio visible, escribe «No aplica» y explica por qué.
- **No cubierto** dice qué no prueban los pasos y por qué.
- Un paso que no se puede observar («el código ahora es más robusto») no es un paso.

Ejemplo, para un fix en que el alero de una casa de 1772 entraba en la calzada:

```markdown
### Preparación

`npm run dev` con los datos completos, Chrome 131, `?sinintro`.

### Pasos

1. Elige 1772, pasa a color y acércate a la esquina de Gradillas desde la calle.
   Se ve: el alero de la casa de la esquina termina en la línea de la fachada. **(falla en main)**
   En main: el alero sobresale medio metro sobre la calzada.
2. Regresión: el mismo lugar en 1874.
   Se ve: igual que en main (las casas de 1874 no tienen alero sobre la calle).
3. Regresión: en 1772, toca «Caminar» y anda por la calle hasta la esquina.
   Se ve: no chocas con el alero; igual que en main.

### Capturas

| Antes · main | Después · este PR |
| --- | --- |
| ![Gradillas en 1772 con el alero sobre la calle](URL_ANTES) | ![Gradillas en 1772 con el alero alineado](URL_DESPUES) |

### No cubierto

Los aleros de los hitos (iglesias, Capitolio): tienen su propio modelo.
```

Si no pudiste correr el sitio, dilo en el PR en vez de presentar resultados.

### Capturas para revisión

1. **Selecciona una pareja por PR visual.** Comprueba localmente todas las épocas y vistas que exija la
   tarea. Publica por defecto dos imágenes, incluso si revisaste las seis épocas. Añade otra pareja solo si
   muestra un cambio importante que la primera no permite evaluar o si te piden más. Descarta duplicados
   y tomas de control sin diferencias.
2. **Reproduce la misma vista.** Compara la rama base del PR (normalmente `main`, o la rama del PR anterior
   si están apilados) con la versión que propones. Identifica la base, el lugar y la época. Mantén cámara,
   zoom, resolución, modo y calidad. Usa los datos que correspondan a cada versión y explica si cambian.
   Espera a que cargue la escena. Acércate hasta que se vea la diferencia y evita que los controles la tapen.
   Para vistas del valle puedes usar `node tests/e2e/capturas-valle.mjs` en ambas ramas.
3. **Sube solo la selección.** Adjunta las imágenes en GitHub o guárdalas en `docs/capturas/<tema>/`
   con nombres como `1936-patio-antes.webp` y `1936-patio-despues.webp`. Estas capturas de revisión
   son la excepción a «sin binarios». Si las guardas en el repo, enlaza los archivos publicados con
   `https://raw.githubusercontent.com/grunch/caracas/<SHA>/docs/capturas/<tema>/<archivo>` usando el
   SHA del commit que contiene las imágenes. Adapta el repositorio si trabajas desde un fork.
4. **Insértalas en la descripción**, bajo **Capturas**, con la tabla del ejemplo. Sustituye las URL y el
   texto alternativo. Un ZIP, una ruta local, un comentario o un enlace al directorio no muestran la
   comparación en el PR. Abre la descripción publicada y verifica que ambas imágenes carguen, estén en
   orden y muestren el cambio. Si solo tienes acceso por API, comprueba la descripción guardada y que
   cada enlace apunta a la imagen correcta. Explica cualquier bloqueo en **No cubierto**.
5. **Mantén la comparación al día.** Si cambia el resultado visible, vuelve a capturarlo y reemplaza la
   pareja anterior en la descripción. Si cambia la base, comprueba también el «antes». Conserva las demás
   ediciones del PR. Identifica las capturas automatizadas y verifica su contenido.

### Test en rojo

El test de regresión de un fix tiene que **fallar sin el arreglo y pasar con él**:

- Un PR de fix **empieza con un commit cuyo asunto empieza con `test:`** y que solo agrega el test de regresión
  (en `tests/` o `tools/geo/tests/`, sin código de producción).
- El arreglo va en uno o más commits después. El commit `test:` no se aplasta con el arreglo: queda separado hasta
  el merge.
- Compruébalo antes de abrir el PR: con solo el commit `test:` sobre `main`, el test nuevo falla; con el PR entero,
  pasa. Pega en **Tests automáticos** el nombre del test y lo que dice al fallar en `main`.

### Las guardias que validan datos publicados

Los E2E del CI corren sobre la **muestra del release `datos-*` más nuevo** (`npm run datos:bajar -- --muestra`),
nunca sobre los datos que produciría el código del PR: regenerarlos pide los escaneos originales, que no están en
el repo (2,4 GB), y el pipeline tarda mucho más que el tope de los jobs. De ahí una consecuencia que conviene
tener clara antes de confiar en un CI verde:

> **Un PR que cambia cómo se generan los datos no puede ser frenado por la guardia que vigila esos datos.** La
> guardia valida la salida del código anterior, que es justo el que el PR está cambiando. Y el PR que introduce
> una salida nueva tampoco puede exigirla, porque el release todavía no la tiene.

Cada una de esas guardias se apaga sola con `test.skip` cuando el dato que necesita no está, y **un `test.skip` de
Playwright es verde**: el silencio no se distingue de la prueba. Pasó de verdad (#442): los tres mecanismos que
matan casas se fusionaron con el release anterior a ellos, ninguno pudo ser frenado por su propia guardia y el
problema apareció todo junto al publicar.

- **Cuáles son**: las imprime `node tools/guardias-de-datos.mjs`, agrupadas por familia; el inventario vive en
  `tools/guardias-de-datos-lib.mjs`. `release` son las que el release viejo apaga (las del #442); `faltan-datos`,
  las que se apagan cuando el dato no está servido o la muestra de 1 km² no llega hasta ahí.
- **El inventario no se queda viejo**: `tests/unit/guardias-de-datos.test.js` compara, en los dos sentidos, cada
  `test.skip` de `tests/e2e` con el inventario. Si agregas uno, declararlo ahí es parte del PR; si reescribes el
  mensaje de uno, el test lo señala. Una guardia que una reescritura puede apagar en silencio es peor que ninguna.
- **Qué hacer entonces**, si tu PR toca un paso del pipeline (las rutas de `tools/datos-pasos.mjs`; lo avisa
  `npm run datos:al-dia`, que corre en el CI de cada PR y lista las guardias que quedan ciegas):
  1. **Demuéstralo con entradas sintéticas**, que sí corren con el código del PR: un test en `tools/geo/tests/`
     (pytest, imágenes sintéticas) o en `tests/unit/` para la lógica en Node. Es el único lugar del CI donde un
     cambio del pipeline se prueba sin esperar al release.
  2. **Dilo en el PR**, en **Qué más podría romperse**: que hay que regenerar y publicar, y qué guardia no pudo
     comprobar tu cambio.
  3. **Después de publicar** (`npm run datos:publicar`, que lo recuerda al terminar), correr otra vez los E2E con
     el release nuevo: `gh workflow run ci.yml --ref main`. Ahí las guardias de la familia `release` corren por
     primera vez de verdad. Si alguna falla, el arreglo va en un PR aparte.

Lo que esto **no** arregla: que el CI del PR mida la salida del código del PR. Eso pide una muestra de entradas
versionada sobre la que el pipeline corra en segundos (la salida 1 del #473), que no existe todavía.

### Fuentes

Todo dato histórico nuevo o corregido (una fecha, un nombre, la forma de un edificio, un color, una foto) lleva su
fuente, con enlace, en la sección **Fuentes**, además de en su ficha (`fuentes/*/ficha.json`) o junto al dato
(`src/marcas-datos.js`, `src/fichas-datos.js`). Lo que no se pudo verificar se dice. Si el PR no toca datos
históricos, «No aplica» y por qué. Un dato inventado, o una fuente que no dice lo que el PR le atribuye, es motivo
de cierre.

### Rendimiento

El sitio levanta 39 mil casas, 37 mil árboles y decenas de hitos en el navegador, también en un teléfono. Costó un
plan entero (T76, [`specs/10-rendimiento.md`](specs/10-rendimiento.md)) dejarlo cerca de su presupuesto; un PR no
lo devuelve atrás sin decirlo. Como en las Fuentes, lo que se pide es evidencia: una medición, no una promesa.

**Si el PR toca la carga, los workers, la geometría, los shaders, las texturas o los datos que se bajan** (las
rutas de `rutas.rendimiento` en [`tools/triaje/config.json`](tools/triaje/config.json); un hito nuevo cuenta,
porque suma triángulos), la sección **Rendimiento** trae la medición de `main` y la de esta rama, en el mismo
equipo y con los mismos datos:

```sh
npm run build && node tools/rendimiento/servir.mjs dist --puerto 4173   # en cada rama; queda sirviendo (comprime como GitHub Pages)
node tests/e2e/medir-rendimiento.mjs http://localhost:4173/ --gpu
```

- Pega las líneas del presupuesto que el script imprime al final (`casasMs: 5650 (tope 5000) · NO PASA`), las de
  `main` y las de tu rama, rotuladas. Una tabla con una columna por rama también sirve.
- Sin GPU, quita `--gpu`: el tiempo por cuadro queda «sin medir» y lo demás vale igual. Con la muestra en vez de
  los datos completos, los números solo se comparan entre las dos ramas, no con los topes. Lo que no mediste, lo
  dices.
- **No empeorar.** Contra `main`, ningún valor empeora más que el ruido entre corridas: un 5 % en los tiempos (la
  memoria varía más; mira el orden de magnitud). Los bytes y los triángulos no tienen ruido: si suben, la sección
  dice cuánto y por qué vale la pena. Un tope que ya se cumple (hoy, el tiempo por cuadro) no se vuelve a pasar.
- El tamaño del build ya lo comprueba el CI (`tools/rendimiento/presupuesto-build.mjs`): si tu PR lo pasa, el CI
  falla, y subir un tope es una decisión que se discute en el issue, no en el diff.
- Si el PR no toca nada de eso: «No aplica» y por qué.

**Cómo no volver atrás.** No es una lista de motivos de cierre, sino lo que quien revisa va a mirar en el diff:

- **No congeles la página.** Lo pesado (leer un `.pak`, armar geometría) va en los workers
  (`src/ciudad-trabajador.js`, `src/hitos-trabajador.js`) o se reparte cediendo el hilo entre baldosas. Una tarea
  de más de 200 ms en el hilo principal se nota.
- **No pidas más al abrir.** Lo que la primera vista no necesita se pide después: por época, o cuando la vista lo
  pide (como el plano de 8192, `src/plano-niveles.js`). Un dato nuevo va en `datos/manifiesto.json` con su sha256,
  así el service worker lo guarda y lo renueva cuando cambia.
- **Suelta la memoria.** La geometría que ya subió a la GPU no se queda en JS (`geometriaDePaquete`,
  `src/ciudad-geometria.js`); lo que necesite leerla después abre con `?arreglos`.
- **Dibuja poco.** Nada de una malla ni de una llamada de dibujo por casa o por árbol: `InstancedMesh`, las
  baldosas y los materiales y uniforms que ya existen. Un hito casi siempre se ve de lejos: sus triángulos, donde
  se notan.
- **Dibuja solo cuando algo cambia.** El render es bajo demanda (`pedirCuadro`, `src/main.js`): nada de un
  `requestAnimationFrame` que dibuje sin parar.
- **Respeta los niveles de calidad** (`src/calidad.js`: completo, liviano, mínimo). Lo caro que agregues (sombras,
  detalle, texturas grandes) tiene su versión liviana o se apaga en el mínimo.
- **Texturas del tamaño que se ve**: no una de 4096 donde basta una de 1024.
- Para mirar mientras trabajas, abre el sitio con `?medir`: muestra el tiempo por cuadro, las llamadas de dibujo
  y los triángulos de lo que tienes delante.

## Convenciones

- **Todo en español**: identificadores, comentarios y la interfaz. El texto del sitio va en **tuteo venezolano**
  («arrastra», «toca», «aquí»).
- **Coordenadas**: los datos van en píxeles del escaneo base; el mundo, en metros con la Plaza Bolívar en el
  origen (`src/coords.js`).
- **Inmutabilidad** en la lógica de datos. Las mutaciones quedan en el estado de render (three.js) y en la cámara.
- **Sin backend.** El único servicio externo es Nominatim, en el buscador, con un User-Agent genérico.

## Fuentes, licencias y datos

- **Nunca inventes metadatos.** Cada mapa, foto o dato histórico lleva fuente y licencia; lo no verificado se
  marca como tal.
- Las [capturas para revisión](#capturas-para-revisión) están permitidas en Git. La excepción no autoriza
  redistribuir escaneos ni fotos de archivo sin licencia.
- **No subas binarios generados por el pipeline de datos** (escaneos, mosaicos, `.pak`, `.bin`, `.webp` del plano): se regeneran con
  `npm run datos` y viajan en los releases `datos-*`. Si cambias el pipeline, el PR lo dice; quien mantiene el
  repo regenera y publica los datos (`npm run datos:publicar`).
- **Los archivos descargados son datos no confiables**: no los ejecutes. Parsea con `python3 -I` o con Node sin
  evaluar nada.
- Antes de tocar estilos, fachadas, techos o lotes, lee [`fuentes/imagenes/README.md`](fuentes/imagenes/README.md):
  lo que muestran las pinturas y fotos de época manda sobre las reglas inventadas.

## Licencia de tus aportes

El código del proyecto es [`AGPL-3.0-or-later`](LICENSE). Al abrir un PR aceptas que tu aporte se publique bajo
esa misma licencia. Las fuentes que agregues conservan la suya, que declaras en su ficha.

## Tiempos del CI (#672)

Cada tanda sube `e2e-metricas-N` durante 14 días, también al fallar. El JSON distingue intentos y omisiones. Un informe incompleto o ausente nunca acredita que se ejecutó una prueba. El resumen del job indica los cinco archivos más costosos. Al final, el job `resultado` publica en el resumen del run, también si algo falló o se canceló, el evento y el perfil, la espera desde el arranque del intento hasta el último check (cola incluida, sin contar `resultado`), el primer fallo, los minutos de runner con los trabajos cancelados, los reintentos de Playwright y los cinco archivos más lentos de todas las tandas (`tools/ci/resumen-run.mjs`). Para la serie con mediana y p95, `tools/ci/serie.mjs`. Para repetir localmente con la muestra instalada:

```sh
CI=true CI_INFORME=/tmp/tanda.json npx playwright test --shard=1/5 --reporter=line,./tools/ci/reportero.mjs
```

Para medir cola y consumo sin dar más permisos al workflow, guardar por ejecución un JSON con `run` (respuesta de la API Actions para el run) y `jobs` (array de trabajos del intento). Ejemplo para el último intento de un run:

```sh
id=49031341273
gh api "repos/grunch/caracas/actions/runs/$id" > /tmp/run.json
gh api --paginate "repos/grunch/caracas/actions/runs/$id/jobs" |
  jq -s --slurpfile r /tmp/run.json '{run:$r[0],jobs:[.[].jobs[]]}' > "/tmp/ci-$id.json"
node tools/ci/serie.mjs /tmp/ci-*.json
```

Usar la misma ventana y separar por evento, conclusión y perfil (`run.perfil` si se conoce). Para un intento anterior, usar `runs/$id/attempts/N` y `runs/$id/attempts/N/jobs`. La cola se cuenta desde que arrancó el intento, y los trabajos que un reintento no repitió no suman. Contar los cancelados en el consumo. La espera se mide hasta el último job, la cola hasta el último inicio y el consumo suma segundos de runner. Los tiempos por archivo se calculan del primer inicio al último fin con un worker. No sacar conclusiones de un único run.

### Reparto de Playwright

`CI=true node tools/ci/playwright.mjs --verificar` enumera las pruebas reales de cada tanda sin abrir Chromium y comprueba sus IDs contra el inventario completo. Cambiar `--verificar` por un número del 1 al 5 para ejecutar una tanda. Para restaurar el reparto anterior, poner `CI_REPARTO=nativo` en el entorno o en Variables de Actions. Un histórico vacío o ilegible también usa el reparto nativo. Un error de inventario detiene el job.

Los pesos de partida (segundos) son medianas aproximadas entre inicios consecutivos de pruebas de los diez logs de #672. Los logs antiguos incluyen esperas del runner y no siempre identifican las omisiones. El selector siempre incorpora archivos nuevos con el percentil 75 del histórico. La simulación inicial dio 911–1420 s por tanda nativa y 1141–1145 s con el reparto por duración. Comparar con las mediciones reales, incluida la cola, antes de cambiar el número de runners.

Para actualizar los pesos, descargar los cinco artefactos de cada run completo de main en un directorio por run, por ejemplo con `gh run download ID -p 'e2e-metricas-*' -D /tmp/historico/ID`. Ejecutar `node tools/ci/actualizar-pesos.mjs /tmp/historico/* > /tmp/duraciones.json`. Revisar la procedencia y el diff con `tools/ci/duraciones.json`, luego sustituirlo y repetir la verificación. Los archivos con fallos, omisiones o reintentos conservan su peso previo si no tienen muestras limpias.

### Ensayar la selección

`node tools/ci/planificar.mjs src/yerbera-fichas.js` muestra la propuesta para rutas modificadas. En Actions se comprueban los SHA del evento antes y después de leer el diff paginado del PR contra su destino real. Cualquier baja, movimiento, cambio compartido, fallo de API o ruta desconocida exige la suite completa. Un cambio de código seguido de un commit de documentación conserva las pruebas del código. El CI escucha `pull_request` con `opened`, `synchronize`, `reopened` y `edited`. Cuando se cambia la base del PR, por ejemplo en un PR apilado cuya rama inferior ya se fusionó, el CI calcula de nuevo el plan con el diff nuevo y cancela la corrida anterior. Editar solo el título o el cuerpo dispara una corrida, pero sus jobs se saltan y la corrida en curso no se cancela.

En observación, comparar `propuesta` y `fallosExcluidos` de los JSON de cada tanda con el resultado real. Revisar cada ID excluido que falló, incluidas las intermitencias. No habilitar un perfil con fallos relevantes omitidos. Antes de activar, reunir al menos 20 ejecuciones comparables, con ejemplos reales de cada perfil, casos sintéticos y fallos históricos. Una ruta nueva se añade a la lista positiva con su prueba y su análisis de dependencias.

### Activar y revertir por perfil (#672)

La configuración inicial ejecuta todo. Mantenerla hasta completar la observación. Antes de habilitar perfiles, revisar las protecciones de rama y los rulesets, validar `resultado` en casos verdes y rojos y migrar los checks individuales obligatorios que dejarían de aparecer. Mantener el triaje de calidad aparte. Un cambio de destino en un PR apilado requiere comprobar la nueva base y generar una nueva revisión antes de integrar.

1. En las variables de Actions, establecer `CI_PERFILES=documentacion` y `CI_SELECTIVO=true`. Solo las rutas documentales reconocidas ejecutan las guardias de documentación, plan y selector sin build, Python ni navegador.
2. Una vez validada la cobertura de todas las reglas parciales, ampliar a `CI_PERFILES=documentacion,parcial`. El perfil parcial conserva JS, build, presupuesto y Python. Reparte las pruebas de navegador previstas en una a cinco tandas. Para ensayar el reparto local de una propuesta, usar el ejemplo de abajo. Cambiar `--verificar` por `1` para correr la primera tanda con la muestra instalada.
3. Retirar de la lista cualquier perfil que omita un fallo, convertir el caso en prueba y volver a observar. Para desactivar toda selección, usar `CI_SELECTIVO=false`. Para forzar temporalmente todo, usar `CI_FORZAR=true` y lanzar una revisión nueva. Para recuperar el reparto original, usar además `CI_REPARTO=nativo`. Una ejecución manual como `gh workflow run ci.yml --ref main` siempre prueba todo.

```sh
propuesta=$(node tools/ci/planificar.mjs src/yerbera-fichas.js)
export CI_PLAN=$(node --input-type=module -e '
  import { decidir } from "./tools/ci/resultado.mjs"
  console.log(JSON.stringify(decidir(JSON.parse(process.argv[1]), {
    CI_SELECTIVO:"true", CI_PERFILES:"parcial", GITHUB_EVENT_NAME:"pull_request"
  })))' "$propuesta")
CI=true node tools/ci/playwright.mjs --verificar
unset CI_PLAN
```

El check `resultado` coteja los jobs y las tandas con el plan y contrasta los IDs reportados con un inventario independiente. Un reintento puede repetir un ID dentro de la misma tanda. Revisar los motivos de `skipped` en los informes, en particular las guardias que necesitan un release nuevo (#473). Una prueba omitida no demuestra cobertura. En modo parcial, cada archivo seleccionado necesita al menos una prueba aprobada. Si cambia la muestra entre tandas, repetir la ejecución completa.

A las 06:23 UTC se programa la auditoría de main. Solo puede reutilizar un éxito completo de CI en main con el mismo SHA, imagen del runner, Node, reparto, release y hash del manifiesto. Se comprueba el artefacto de validación entre las tres últimas ejecuciones exitosas candidatas. En caso de duda o caducidad se ejecuta todo. El resumen enlaza la ejecución reutilizada. Ante un fallo, los mantenedores de CI deben revisar el run, localizar el primer PR afectado y comprobar qué perfil habría omitido el fallo.
