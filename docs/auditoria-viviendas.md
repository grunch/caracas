# Auditoría de las viviendas por época y zona (T82.G00.2)

Tarea `T82.G00.2` del proyecto [#819](https://github.com/grunch/caracas/issues/819), issue
[#821](https://github.com/grunch/caracas/issues/821). Rastrea dónde se pierden el estilo, los pisos, la cubierta, el
vuelo del alero, la paleta y el patio de las casas corrientes en las seis épocas visibles (1772, 1843, 1889, 1911,
1936 y 1946). **Documenta el contrato actual sin corregirlo**: la corrección es `T82.G03.1` (historial) y
`T82.G03.2` (1946 separado de 1936).

## Cómo se reproduce

```sh
# Con el paquete datos-2026-12-20-7925089 ya instalado y los derivados de la misma generación
node tools/auditar-viviendas.mjs --version datos-2026-12-20-7925089 \
  --derivados fuentes/derivados --md informe.md --json informe.json
npx vitest run tests/unit/auditar-viviendas.test.js tests/unit/auditar-viviendas-sinteticas.test.js
.venv/bin/python -m pytest tools/geo/tests/test_estilos_1946.py -q
npx playwright test tests/e2e/historia-viviendas.spec.js
```

Sin `--derivados` audita solo el paquete; con él, también cada salida intermedia del pipeline (las que escribe cada
paso de `tools/datos-pasos.mjs`) y los `resumen.json` de los pasos de retiro. La herramienta solo lee: no escribe datos.

**Qué se corrió para este documento** (20-12-2026):

- Paquete: release `datos-2026-12-20-7925089`, `ciudad.pak` con sha256
  `c546e844ab0e7c81fab118a79665c933e42f1fd8cb99a35d4ec1b85392bdf1e8` (coincide con su `manifiesto.json`).
- La última salida intermedia, `retiro1946/ciudad.json`, produce exactamente el `ciudad.pak` publicado al empacarla de nuevo. El recorte de ese paquete coincide con `ciudad-centro.pak`. El release no publica huellas de las etapas previas.
- Auditoría sobre `main` en `600358304`. Se verificaron los conteos con los datos completos y se ejecutó el GLSL en WebGL2 con Chromium 159 y la RTX 2060.

## La unidad contada

**Registro de techo en pie en la época**: una entrada de `techos` cuya vida (`[nace, muere)`, sin su hueco) cubre la
época. Una casa puede tener varios registros (uno por tramo de vida: el pipeline parte y copia registros en cada paso).
Son registros del modelo, **no un censo histórico**. El estilo y los pisos son los del byte de la historia que lee el
visor en esa época (`historiaEnEpoca`, `src/ciudad.js`); la cubierta, `cubiertaDe` (`src/techos.js`); «patio con ala»,
que su marco traiga un ala `PATIO`, y «levantado», que además `esDePatio` (`src/alas.js`). **Centro**: hasta 350 m de la
Plaza Bolívar, el radio en que la centralidad de `tools/geo/estilos.py` es plena (`CENTRO_M[0]`); resto, lo demás.

## Lo que se encontró

### Dónde se pierde cada dato

En el paquete publicado, **en las seis épocas, todos los registros en pie son coloniales, con vuelo 0, teja y paleta
colonial**, y de uno o dos pisos (12 de dos pisos de 1772 a 1889, 9 en 1911–1946). La variedad que asigna
`tools/geo/estilos.py` (diez estilos, de uno a cuatro pisos, azotea y zinc) existe en la fuente y se pierde en el paso
que «hace» cada época:

| Época | Primera etapa que la pierde | Qué hace esa etapa |
|---|---|---|
| 1772 | `manzanas-1772` (`integrarManzanas1772`, `reemplazarTodo`) | retira de 1772 todo lo que estaba en pie (6.259 registros) y pone 3.150 casas generadas, coloniales |
| 1843 | `manzanas-1843` (`integrarManzanasEpoca`, época 2) | ver abajo: saca de la época todo registro que no sea una generada heredada |
| 1889 | `manzanas-1889` (época 3) | ídem |
| 1911 | `retiro-1911` (`tools/manzanas-modernas.mjs`, época 4) | ídem |
| 1936 | `retiro-1936` (época 5) | ídem: de 35.550 registros variados quedan 16.163 coloniales |
| 1946 | `retiro-1946` (época 6) | ídem, también para los 9.167 que agrega `mapa-1946` |

**Estilo, pisos y cubierta** se pierden juntos en esas etapas, porque la cubierta sale del estilo. **Vuelo**: las
casas del plano traen 255 («sin tope», `vuelos_1772` de `tools/geo/epocas.py`); toda casa generada nace con vuelo 0 y
la recortada por un hito lo pierde (`vuelos[k]=0`). **Paleta**: la ponen las etapas de manzanas (0 = sin paleta colonial);
no se pierde, se agrega con las generadas. **Patio**: las generadas traen ala de patio; en 1936 y 1946, 581 y 570
registros generados no la traen (por `casaDeLote`, un lote de frente sin fondo para patio lleva solo la crujía; inferido del código, no verificado registro por registro).

### El contrato actual, paso por paso

- **`estilos`** (`tools/geo/estilos.py`): la historia es un byte por época (`estilo + 16·pisos`) en **seis
  posiciones, 1578…1936; no hay posición para 1946** (`EPOCAS = 6`). Antes de nacer, la casa repite lo de su época.
- **`manzanas-1772`** (`integrarManzanas1772`): con `reemplazarTodo`, todo registro en pie en 1772 termina en 1772
  y vuelve en 1843 con su historia intacta; las casas nuevas llevan `historia = [16·pisos] × 6` (colonial en las seis),
  vuelo 0, vida `[1, 2]` y una paleta de `PERFIL_COLONIAL`.
- **`integrarManzanasEpoca`** (`tools/manzanas-1843-lib.mjs`; la usan `manzanas-1843`, `manzanas-1889`, los
  `retiro-1843/1889` y los `retiro-1911/1936/1946` de `manzanas-modernas.mjs`):
  - **heredada** = registro con paleta > 0 que muere justo en la época (las generadas antes): se alarga a la época
    siguiente y **su byte de la época se sobrescribe con el de la anterior** (`h[epoca] = h[epoca-1]`, salvo en 1946,
    que no tiene byte). Una generada que se reformara perdería la reforma en su primera herencia.
  - **toda otra** casa en pie en la época (las del plano, paleta 0) cuenta como **sustituida**: se corta en
    `[nace, época)` y renace en la época siguiente (en 1946 no renace). **No importa si una manzana nueva la pisa o
    no**: el corte es para todas. Por eso la historia de estilos sigue en el registro pero nunca está en pie en la
    época en que se leería (y en `retiro-1946` esos registros desaparecen del todo del pak).
  - **retirada por hito, plaza, cuadra o calle**: termina en la época, con sus datos intactos en las anteriores.
  - **recortada por un hito** (#491): termina en la época y sigue con la huella recortada, el mismo marco, la misma
    historia y paleta, y **vuelo 0**.
  - **nueva**: como en 1772 (colonial en las seis posiciones, vuelo 0).
- **`mapa-1946`** (`tools/geo/mapa_1946.py`): las 9.167 casas de la ampliación de 1946 nacen con pisos 2 si
  `semilla % 5 == 0`, estilo guzmancista si `semilla % 3 == 0`, la misma historia en las seis posiciones, vuelo 0 y
  paleta `semilla % 36 + 1`. `retiro-1946` las sustituye como a las demás.
- **`empacar`** (`tools/empacar-lib.mjs`): copia historia, vida, vuelos, paletas, marcos y alas sin perder nada, pero
  **exige seis épocas** por historia: una de siete se rechaza. **El reparto a los workers** (`src/ciudad-reparto.js`)
  y el **pak del centro** (`ciudad-centro.pak`) llevan las mismas partes (el centro, comprobado arriba).
- **Lectura en 1946**: la CPU (`historiaEnEpoca`, `src/ciudad.js`; y la supresión de hitos, `src/hitos/suprimir.js`)
  y la GPU (`enEpoca`, `src/shader/vertice.js`) acotan la época a 5: **1946 lee el byte de 1936**. `etapasDe`
  (`src/techos.js`) recorre las épocas 0…5, así que una casa no cambia de forma entre 1936 y 1946.

### Casos sintéticos (tests)

`tests/unit/auditar-viviendas-sinteticas.test.js` pasa cinco casas por las funciones reales (`integrarManzanas1772`,
`integrarManzanasEpoca` de 1843 a 1946, `partesDeCiudad` + `codificarPak` + `decodificarPak`, `historiaEnEpoca`, el
`enEpoca` del shader pasado a JS línea por línea y `etapasDe`) y nombra la primera etapa que pierde cada dato:

| Casa | Resultado |
|---|---|
| Heredada (generada en 1772, sin reforma) | llega al pak con estilo, pisos, vuelo, paleta y patio en las seis épocas: no pierde nada |
| Reformada, generada | la reforma de 1843 se pierde en `manzanas-1843`, la de 1889 en `manzanas-1889`, los pisos de 1911 en `retiro-1911`, los de 1936 en `retiro-1936`; 1946 la muestra perdida en `retiro-1946` (lee el byte que ya pisó `retiro-1936`) |
| Reformada, del plano (paleta 0) | 1772 se pierde en `manzanas-1772`, cada época siguiente en su paso, y en `retiro-1946` el registro sale del pak |
| Retirada por un hito (1889) | deja de estar en pie en `manzanas-1889`; sus datos de 1772 y 1843 quedan intactos |
| Recortada por un hito (1911) | sigue desde 1911 con la huella recortada, pero su vuelo pasa a 0 en `retiro-1911` |
| Con cambio entre 1936 y 1946 | no hay dónde escribirlo: una historia de siete épocas se rechaza al empacar; la herencia de 1946 no toca la historia; CPU y GPU leen en 1946 el byte de 1936; `etapasDe` no parte la casa en 1946 |

`tools/geo/tests/test_estilos_1946.py` fija el lado de la fuente: seis posiciones y ninguna para 1946.

### Diferencias con los 16.163 registros de 1936 que cita #819

Con la misma unidad (registros en pie en 1936, antes de suprimir por hitos) el paquete `datos-2026-12-20-7925089`
da **exactamente** lo que cita #819: 16.163 registros, 16.154 de un piso y 9 de dos, todos coloniales y con vuelo 0
(diferencia 0 en cada campo). Después de la supresión de hitos del visor quedan 16.039 (124 suprimidos).

## Comprobado y limitaciones

**Comprobado**: los números del informe de abajo salen de correr la herramienta sobre el paquete y las salidas
intermedias descritas; el reempacado reproduce el pak publicado; el pak del centro coincide con el recorte; los casos
sintéticos pasan por el código real del pipeline y del visor.

**Limitaciones**:

- La unidad son registros del modelo, no casas ni edificios históricos; una casa con varias etapas de vida cuenta una
  vez por época en que está en pie, y las etapas que `etapasDe` arma en el visor no se cuentan aparte.
- «Centro» es un radio fijo de 350 m (la constante de `estilos.py`), no una zona histórica; las zonas de `T82.G03.3`
  (comercio, parroquias, periferia…) no existen todavía en los datos.
- La supresión de hitos se cuenta con `zonasDeSupresion(HITOS_CON_HUELLAS)`, la misma que usa `src/main.js`; las
  supresiones del pipeline salen de lo que informa cada `resumen.json` (el de `retiro-1772` no informa casas).
- La prueba unitaria traslada la función a JS. [La prueba WebGL2](../tests/e2e/historia-viviendas.spec.js) compila la función de vértice real y lee siete píxeles para contrastar los siete índices con la CPU. En la historia sintética, 1936 y 1946 dieron estilo 4 y tres pisos en ambos caminos.
- Las salidas intermedias de antes de `retiro-1946` no tienen una huella publicada contra la que cotejarlas.
- Los vectorizados (`vectorizar`) no traen vida: su tabla cuenta todos los techos en cada época.

## El informe

Salida de `node tools/auditar-viviendas.mjs` (arriba, el comando). La línea «Código» es el commit de la rama donde se
corrió.

#### Encabezado

- Paquete: `datos-2026-12-20-7925089` · sha256 de ciudad.pak `c546e844ab0e7c81fab118a79665c933e42f1fd8cb99a35d4ec1b85392bdf1e8` · coincide con manifiesto.json: sí
- Código: `2f7a51fd013296126c9bb572c82d66f02e06efad`
- Unidad: registro de techo en pie en la época: una entrada de «techos» cuya vida cubre la época (una casa puede tener varios registros, uno por tramo de vida); son registros del modelo, no es un censo histórico.
- Zonas: centro = hasta 350 m de la Plaza Bolívar (centro de la huella); resto = lo demás; total = todo.
- Estilo y pisos: el byte de la historia que lee el visor en cada época (1946 lee el de 1936); cubierta: cubiertaDe (src/techos.js); patio «levantado»: con ala de patio y esDePatio (src/alas.js).
- El pak del centro (ciudad-centro.pak) sale igual a recortar el pak entero: sí
- Empacar la ciudad de retiro-1946 da el mismo ciudad.pak: sí (`c546e844ab0e7c81fab118a79665c933e42f1fd8cb99a35d4ec1b85392bdf1e8`)

### Paquete, antes de la supresión de hitos del visor

#### Total

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3131 | colonial 3131 | 1p 3119 · 2p 12 | 3131 (100,0 %) | teja 3131 | 3131 · 3131 | 3131 (100,0 %) (36) |
| 1843 | 4123 | colonial 4123 | 1p 4111 · 2p 12 | 4123 (100,0 %) | teja 4123 | 4123 · 4123 | 4123 (100,0 %) (36) |
| 1889 | 4723 | colonial 4723 | 1p 4711 · 2p 12 | 4723 (100,0 %) | teja 4723 | 4723 · 4723 | 4723 (100,0 %) (36) |
| 1911 | 5752 | colonial 5752 | 1p 5743 · 2p 9 | 5752 (100,0 %) | teja 5752 | 5752 · 5752 | 5752 (100,0 %) (36) |
| 1936 | 16163 | colonial 16163 | 1p 16154 · 2p 9 | 16163 (100,0 %) | teja 16163 | 15582 · 15582 | 16163 (100,0 %) (36) |
| 1946 | 19851 | colonial 19851 | 1p 19842 · 2p 9 | 19851 (100,0 %) | teja 19851 | 19281 · 19281 | 19851 (100,0 %) (36) |

#### Centro

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 452 | colonial 452 | 1p 440 · 2p 12 | 452 (100,0 %) | teja 452 | 452 · 452 | 452 (100,0 %) (36) |
| 1843 | 452 | colonial 452 | 1p 440 · 2p 12 | 452 (100,0 %) | teja 452 | 452 · 452 | 452 (100,0 %) (36) |
| 1889 | 428 | colonial 428 | 1p 416 · 2p 12 | 428 (100,0 %) | teja 428 | 428 · 428 | 428 (100,0 %) (36) |
| 1911 | 406 | colonial 406 | 1p 397 · 2p 9 | 406 (100,0 %) | teja 406 | 406 · 406 | 406 (100,0 %) (36) |
| 1936 | 446 | colonial 446 | 1p 437 · 2p 9 | 446 (100,0 %) | teja 446 | 413 · 413 | 446 (100,0 %) (36) |
| 1946 | 446 | colonial 446 | 1p 437 · 2p 9 | 446 (100,0 %) | teja 446 | 413 · 413 | 446 (100,0 %) (36) |

### Paquete, después de la supresión de hitos del visor (src/hitos/suprimir.js)

#### Total

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3123 | colonial 3123 | 1p 3111 · 2p 12 | 3123 (100,0 %) | teja 3123 | 3123 · 3123 | 3123 (100,0 %) (36) |
| 1843 | 4107 | colonial 4107 | 1p 4095 · 2p 12 | 4107 (100,0 %) | teja 4107 | 4107 · 4107 | 4107 (100,0 %) (36) |
| 1889 | 4614 | colonial 4614 | 1p 4602 · 2p 12 | 4614 (100,0 %) | teja 4614 | 4614 · 4614 | 4614 (100,0 %) (36) |
| 1911 | 5639 | colonial 5639 | 1p 5630 · 2p 9 | 5639 (100,0 %) | teja 5639 | 5639 · 5639 | 5639 (100,0 %) (36) |
| 1936 | 16039 | colonial 16039 | 1p 16030 · 2p 9 | 16039 (100,0 %) | teja 16039 | 15458 · 15458 | 16039 (100,0 %) (36) |
| 1946 | 19669 | colonial 19669 | 1p 19660 · 2p 9 | 19669 (100,0 %) | teja 19669 | 19099 · 19099 | 19669 (100,0 %) (36) |

#### Centro

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 446 | colonial 446 | 1p 434 · 2p 12 | 446 (100,0 %) | teja 446 | 446 · 446 | 446 (100,0 %) (36) |
| 1843 | 446 | colonial 446 | 1p 434 · 2p 12 | 446 (100,0 %) | teja 446 | 446 · 446 | 446 (100,0 %) (36) |
| 1889 | 420 | colonial 420 | 1p 408 · 2p 12 | 420 (100,0 %) | teja 420 | 420 · 420 | 420 (100,0 %) (36) |
| 1911 | 396 | colonial 396 | 1p 387 · 2p 9 | 396 (100,0 %) | teja 396 | 396 · 396 | 396 (100,0 %) (36) |
| 1936 | 416 | colonial 416 | 1p 407 · 2p 9 | 416 (100,0 %) | teja 416 | 383 · 383 | 416 (100,0 %) (36) |
| 1946 | 411 | colonial 411 | 1p 402 · 2p 9 | 411 (100,0 %) | teja 411 | 378 · 378 | 411 (100,0 %) (36) |

#### Registros que suprime el visor

| Época | Antes | Después | Suprimidos |
|---|---:|---:|---:|
| 1772 | 3131 | 3123 | 8 |
| 1843 | 4123 | 4107 | 16 |
| 1889 | 4723 | 4614 | 109 |
| 1911 | 5752 | 5639 | 113 |
| 1936 | 16163 | 16039 | 124 |
| 1946 | 19851 | 19669 | 182 |

### Diferencias con los 16.163 registros de 1936 que cita #819 (antes de suprimir)

```json
{"registros":0,"pisos":{"1":0,"2":0},"estilos":{"colonial":0},"vueloCero":0}
```

### Primera etapa que cambia / que deja uniforme cada dato (total, desde estilos)

Las paletas se comparan por identificador. El JSON guarda su frecuencia en `porId` y la cobertura por separado. En 1946 todos los registros publicados tienen paleta colonial, pero se conservan 36 identificadores. El retiro cambia el reparto sin volverlo uniforme.

Cada celda: la primera etapa cuyo reparto difiere del de la anterior / la primera en que un valor cubre el 99,9 % de los registros (si en la fuente no lo cubría, o era otro valor). — = no pasa.

| Época | estilos | pisos | vuelo | cubiertas | patios | paletas |
|---|---|---|---|---|---|---|
| 1772 | manzanas-1772 / — | manzanas-1772 / — | manzanas-1772 / manzanas-1772 | manzanas-1772 / — | manzanas-1772 / manzanas-1772 | retiro-1772 / — |
| 1843 | manzanas-1843 / manzanas-1843 | manzanas-1843 / — | manzanas-1843 / manzanas-1843 | manzanas-1843 / — | manzanas-1843 / manzanas-1843 | retiro-1843 / — |
| 1889 | manzanas-1889 / manzanas-1889 | manzanas-1889 / — | manzanas-1889 / manzanas-1889 | manzanas-1889 / manzanas-1889 | manzanas-1889 / manzanas-1889 | retiro-1889 / — |
| 1911 | retiro-1911 / retiro-1911 | retiro-1911 / — | retiro-1911 / retiro-1911 | retiro-1911 / retiro-1911 | retiro-1911 / retiro-1911 | — / — |
| 1936 | retiro-1936 / retiro-1936 | retiro-1936 / retiro-1936 | retiro-1936 / retiro-1936 | retiro-1936 / retiro-1936 | retiro-1936 / — | — / — |
| 1946 | mapa-1946 / retiro-1946 | mapa-1946 / retiro-1946 | mapa-1946 / retiro-1946 | mapa-1946 / retiro-1946 | mapa-1946 / — | retiro-1946 / — |

### Cada etapa del pipeline, total

Una etapa sin «vida» (vectorizar) cuenta todos sus techos en cada época; sin «historia», estilo y pisos salen del techo.

#### vectorizar

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 40045 | colonial 39215 · publico 830 | 1p 35190 · 2p 4826 · 3p 29 | 0 (0,0 %) | teja 40045 | 10846 · 10846 | 0 (0,0 %) (0) |
| 1843 | 40045 | colonial 39215 · publico 830 | 1p 35190 · 2p 4826 · 3p 29 | 0 (0,0 %) | teja 40045 | 10846 · 10846 | 0 (0,0 %) (0) |
| 1889 | 40045 | colonial 39215 · publico 830 | 1p 35190 · 2p 4826 · 3p 29 | 0 (0,0 %) | azotea 830 · teja 39215 | 10846 · 10846 | 0 (0,0 %) (0) |
| 1911 | 40045 | colonial 39215 · publico 830 | 1p 35190 · 2p 4826 · 3p 29 | 0 (0,0 %) | azotea 830 · teja 39215 | 10846 · 10846 | 0 (0,0 %) (0) |
| 1936 | 40045 | colonial 39215 · publico 830 | 1p 35190 · 2p 4826 · 3p 29 | 0 (0,0 %) | azotea 830 · teja 39215 | 10846 · 10846 | 0 (0,0 %) (0) |
| 1946 | 40045 | colonial 39215 · publico 830 | 1p 35190 · 2p 4826 · 3p 29 | 0 (0,0 %) | azotea 830 · teja 39215 | 10846 · 10846 | 0 (0,0 %) (0) |

#### epocas

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 6259 | colonial 6259 | 1p 5025 · 2p 1234 | 5 (0,1 %) | teja 6259 | 2857 · 2857 | 0 (0,0 %) (0) |
| 1843 | 10062 | colonial 10062 | 1p 9135 · 2p 927 | 0 (0,0 %) | teja 10062 | 2997 · 2997 | 0 (0,0 %) (0) |
| 1889 | 11440 | colonial 11403 · publico 37 | 1p 10221 · 2p 1210 · 3p 9 | 0 (0,0 %) | azotea 37 · teja 11403 | 3995 · 3995 | 0 (0,0 %) (0) |
| 1911 | 13948 | colonial 13856 · publico 92 | 1p 12322 · 2p 1615 · 3p 11 | 0 (0,0 %) | azotea 92 · teja 13856 | 5272 · 5272 | 0 (0,0 %) (0) |
| 1936 | 35550 | colonial 34720 · publico 830 | 1p 32022 · 2p 3499 · 3p 29 | 0 (0,0 %) | azotea 830 · teja 34720 | 7750 · 7750 | 0 (0,0 %) (0) |
| 1946 | 35550 | colonial 34720 · publico 830 | 1p 32022 · 2p 3499 · 3p 29 | 0 (0,0 %) | azotea 830 · teja 34720 | 7750 · 7750 | 0 (0,0 %) (0) |

#### estilos

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 6259 | colonial 6259 | 1p 6105 · 2p 154 | 5 (0,1 %) | teja 6259 | 2857 · 2857 | 0 (0,0 %) (0) |
| 1843 | 10062 | colonial 5236 · republicano 672 · orillas 4154 | 1p 9876 · 2p 186 | 0 (0,0 %) | teja 10062 | 2997 · 2997 | 0 (0,0 %) (0) |
| 1889 | 11441 | colonial 4077 · republicano 1828 · guzmancista 1240 · orillas 4254 · galpon 5 · publico 37 | 1p 11070 · 2p 362 · 3p 9 | 0 (0,0 %) | azotea 37 · teja 11399 · zinc 5 | 3995 · 3992 | 0 (0,0 %) (0) |
| 1911 | 13952 | colonial 2877 · republicano 4274 · guzmancista 2132 · eclectico 520 · quinta 133 · orillas 3916 · galpon 8 · publico 92 | 1p 13053 · 2p 864 · 3p 35 | 0 (0,0 %) | azotea 374 · teja 13570 · zinc 8 | 5274 · 4997 | 0 (0,0 %) (0) |
| 1936 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |
| 1946 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |

#### manzanas-1772

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3150 | colonial 3150 | 1p 3136 · 2p 14 | 3150 (100,0 %) | teja 3150 | 3150 · 3150 | 3150 (100,0 %) (36) |
| 1843 | 10062 | colonial 5236 · republicano 672 · orillas 4154 | 1p 9876 · 2p 186 | 0 (0,0 %) | teja 10062 | 2997 · 2997 | 0 (0,0 %) (0) |
| 1889 | 11441 | colonial 4077 · republicano 1828 · guzmancista 1240 · orillas 4254 · galpon 5 · publico 37 | 1p 11070 · 2p 362 · 3p 9 | 0 (0,0 %) | azotea 37 · teja 11399 · zinc 5 | 3995 · 3992 | 0 (0,0 %) (0) |
| 1911 | 13952 | colonial 2877 · republicano 4274 · guzmancista 2132 · eclectico 520 · quinta 133 · orillas 3916 · galpon 8 · publico 92 | 1p 13053 · 2p 864 · 3p 35 | 0 (0,0 %) | azotea 374 · teja 13570 · zinc 8 | 5274 · 4997 | 0 (0,0 %) (0) |
| 1936 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |
| 1946 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |

#### manzanas-1843

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3150 | colonial 3150 | 1p 3136 · 2p 14 | 3150 (100,0 %) | teja 3150 | 3150 · 3150 | 3150 (100,0 %) (36) |
| 1843 | 4169 | colonial 4169 | 1p 4155 · 2p 14 | 4169 (100,0 %) | teja 4169 | 4169 · 4169 | 4169 (100,0 %) (36) |
| 1889 | 11441 | colonial 4077 · republicano 1828 · guzmancista 1240 · orillas 4254 · galpon 5 · publico 37 | 1p 11070 · 2p 362 · 3p 9 | 0 (0,0 %) | azotea 37 · teja 11399 · zinc 5 | 3995 · 3992 | 0 (0,0 %) (0) |
| 1911 | 13952 | colonial 2877 · republicano 4274 · guzmancista 2132 · eclectico 520 · quinta 133 · orillas 3916 · galpon 8 · publico 92 | 1p 13053 · 2p 864 · 3p 35 | 0 (0,0 %) | azotea 374 · teja 13570 · zinc 8 | 5274 · 4997 | 0 (0,0 %) (0) |
| 1936 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |
| 1946 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |

#### manzanas-1889

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3150 | colonial 3150 | 1p 3136 · 2p 14 | 3150 (100,0 %) | teja 3150 | 3150 · 3150 | 3150 (100,0 %) (36) |
| 1843 | 4169 | colonial 4169 | 1p 4155 · 2p 14 | 4169 (100,0 %) | teja 4169 | 4169 · 4169 | 4169 (100,0 %) (36) |
| 1889 | 4828 | colonial 4828 | 1p 4814 · 2p 14 | 4828 (100,0 %) | teja 4828 | 4828 · 4828 | 4828 (100,0 %) (36) |
| 1911 | 13952 | colonial 2877 · republicano 4274 · guzmancista 2132 · eclectico 520 · quinta 133 · orillas 3916 · galpon 8 · publico 92 | 1p 13053 · 2p 864 · 3p 35 | 0 (0,0 %) | azotea 374 · teja 13570 · zinc 8 | 5274 · 4997 | 0 (0,0 %) (0) |
| 1936 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |
| 1946 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |

#### mapa-1946

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3150 | colonial 3150 | 1p 3136 · 2p 14 | 3150 (100,0 %) | teja 3150 | 3150 · 3150 | 3150 (100,0 %) (36) |
| 1843 | 4169 | colonial 4169 | 1p 4155 · 2p 14 | 4169 (100,0 %) | teja 4169 | 4169 · 4169 | 4169 (100,0 %) (36) |
| 1889 | 4828 | colonial 4828 | 1p 4814 · 2p 14 | 4828 (100,0 %) | teja 4828 | 4828 · 4828 | 4828 (100,0 %) (36) |
| 1911 | 13952 | colonial 2877 · republicano 4274 · guzmancista 2132 · eclectico 520 · quinta 133 · orillas 3916 · galpon 8 · publico 92 | 1p 13053 · 2p 864 · 3p 35 | 0 (0,0 %) | azotea 374 · teja 13570 · zinc 8 | 5274 · 4997 | 0 (0,0 %) (0) |
| 1936 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |
| 1946 | 44717 | colonial 8208 · republicano 18874 · guzmancista 7287 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 39884 · 2p 4710 · 3p 95 · 4p 28 | 9167 (20,5 %) | azotea 2212 · teja 40637 · zinc 1868 | 7750 · 6549 | 9167 (20,5 %) (36) |

#### retiro-1772

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3131 | colonial 3131 | 1p 3119 · 2p 12 | 3131 (100,0 %) | teja 3131 | 3131 · 3131 | 3131 (100,0 %) (36) |
| 1843 | 4169 | colonial 4169 | 1p 4155 · 2p 14 | 4169 (100,0 %) | teja 4169 | 4169 · 4169 | 4169 (100,0 %) (36) |
| 1889 | 4828 | colonial 4828 | 1p 4814 · 2p 14 | 4828 (100,0 %) | teja 4828 | 4828 · 4828 | 4828 (100,0 %) (36) |
| 1911 | 13952 | colonial 2877 · republicano 4274 · guzmancista 2132 · eclectico 520 · quinta 133 · orillas 3916 · galpon 8 · publico 92 | 1p 13053 · 2p 864 · 3p 35 | 0 (0,0 %) | azotea 374 · teja 13570 · zinc 8 | 5274 · 4997 | 0 (0,0 %) (0) |
| 1936 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |
| 1946 | 44717 | colonial 8208 · republicano 18874 · guzmancista 7287 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 39884 · 2p 4710 · 3p 95 · 4p 28 | 9167 (20,5 %) | azotea 2212 · teja 40637 · zinc 1868 | 7750 · 6549 | 9167 (20,5 %) (36) |

#### retiro-1843

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3131 | colonial 3131 | 1p 3119 · 2p 12 | 3131 (100,0 %) | teja 3131 | 3131 · 3131 | 3131 (100,0 %) (36) |
| 1843 | 4123 | colonial 4123 | 1p 4111 · 2p 12 | 4123 (100,0 %) | teja 4123 | 4123 · 4123 | 4123 (100,0 %) (36) |
| 1889 | 4828 | colonial 4828 | 1p 4814 · 2p 14 | 4828 (100,0 %) | teja 4828 | 4828 · 4828 | 4828 (100,0 %) (36) |
| 1911 | 13952 | colonial 2877 · republicano 4274 · guzmancista 2132 · eclectico 520 · quinta 133 · orillas 3916 · galpon 8 · publico 92 | 1p 13053 · 2p 864 · 3p 35 | 0 (0,0 %) | azotea 374 · teja 13570 · zinc 8 | 5274 · 4997 | 0 (0,0 %) (0) |
| 1936 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |
| 1946 | 44717 | colonial 8208 · republicano 18874 · guzmancista 7287 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 39884 · 2p 4710 · 3p 95 · 4p 28 | 9167 (20,5 %) | azotea 2212 · teja 40637 · zinc 1868 | 7750 · 6549 | 9167 (20,5 %) (36) |

#### retiro-1889

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3131 | colonial 3131 | 1p 3119 · 2p 12 | 3131 (100,0 %) | teja 3131 | 3131 · 3131 | 3131 (100,0 %) (36) |
| 1843 | 4123 | colonial 4123 | 1p 4111 · 2p 12 | 4123 (100,0 %) | teja 4123 | 4123 · 4123 | 4123 (100,0 %) (36) |
| 1889 | 4723 | colonial 4723 | 1p 4711 · 2p 12 | 4723 (100,0 %) | teja 4723 | 4723 · 4723 | 4723 (100,0 %) (36) |
| 1911 | 13952 | colonial 2877 · republicano 4274 · guzmancista 2132 · eclectico 520 · quinta 133 · orillas 3916 · galpon 8 · publico 92 | 1p 13053 · 2p 864 · 3p 35 | 0 (0,0 %) | azotea 374 · teja 13570 · zinc 8 | 5274 · 4997 | 0 (0,0 %) (0) |
| 1936 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |
| 1946 | 44717 | colonial 8208 · republicano 18874 · guzmancista 7287 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 39884 · 2p 4710 · 3p 95 · 4p 28 | 9167 (20,5 %) | azotea 2212 · teja 40637 · zinc 1868 | 7750 · 6549 | 9167 (20,5 %) (36) |

#### retiro-1911

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3131 | colonial 3131 | 1p 3119 · 2p 12 | 3131 (100,0 %) | teja 3131 | 3131 · 3131 | 3131 (100,0 %) (36) |
| 1843 | 4123 | colonial 4123 | 1p 4111 · 2p 12 | 4123 (100,0 %) | teja 4123 | 4123 · 4123 | 4123 (100,0 %) (36) |
| 1889 | 4723 | colonial 4723 | 1p 4711 · 2p 12 | 4723 (100,0 %) | teja 4723 | 4723 · 4723 | 4723 (100,0 %) (36) |
| 1911 | 5752 | colonial 5752 | 1p 5743 · 2p 9 | 5752 (100,0 %) | teja 5752 | 5752 · 5752 | 5752 (100,0 %) (36) |
| 1936 | 35550 | colonial 2142 · republicano 18874 · guzmancista 4186 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 32500 · 2p 2927 · 3p 95 · 4p 28 | 0 (0,0 %) | azotea 2212 · teja 31470 · zinc 1868 | 7750 · 6549 | 0 (0,0 %) (0) |
| 1946 | 44717 | colonial 8208 · republicano 18874 · guzmancista 7287 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 39884 · 2p 4710 · 3p 95 · 4p 28 | 9167 (20,5 %) | azotea 2212 · teja 40637 · zinc 1868 | 7750 · 6549 | 9167 (20,5 %) (36) |

#### retiro-1936

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3131 | colonial 3131 | 1p 3119 · 2p 12 | 3131 (100,0 %) | teja 3131 | 3131 · 3131 | 3131 (100,0 %) (36) |
| 1843 | 4123 | colonial 4123 | 1p 4111 · 2p 12 | 4123 (100,0 %) | teja 4123 | 4123 · 4123 | 4123 (100,0 %) (36) |
| 1889 | 4723 | colonial 4723 | 1p 4711 · 2p 12 | 4723 (100,0 %) | teja 4723 | 4723 · 4723 | 4723 (100,0 %) (36) |
| 1911 | 5752 | colonial 5752 | 1p 5743 · 2p 9 | 5752 (100,0 %) | teja 5752 | 5752 · 5752 | 5752 (100,0 %) (36) |
| 1936 | 16163 | colonial 16163 | 1p 16154 · 2p 9 | 16163 (100,0 %) | teja 16163 | 15582 · 15582 | 16163 (100,0 %) (36) |
| 1946 | 44717 | colonial 8208 · republicano 18874 · guzmancista 7287 · eclectico 2326 · moderno 231 · quinta 954 · rancho 1795 · orillas 4139 · galpon 73 · publico 830 | 1p 39884 · 2p 4710 · 3p 95 · 4p 28 | 9167 (20,5 %) | azotea 2212 · teja 40637 · zinc 1868 | 7750 · 6549 | 9167 (20,5 %) (36) |

#### retiro-1946

| Época | Registros | Estilos | Pisos | Vuelo 0 | Cubiertas | Patios (ala · levantado) | Con paleta (distintas) |
|---|---:|---|---|---:|---|---|---:|
| 1772 | 3131 | colonial 3131 | 1p 3119 · 2p 12 | 3131 (100,0 %) | teja 3131 | 3131 · 3131 | 3131 (100,0 %) (36) |
| 1843 | 4123 | colonial 4123 | 1p 4111 · 2p 12 | 4123 (100,0 %) | teja 4123 | 4123 · 4123 | 4123 (100,0 %) (36) |
| 1889 | 4723 | colonial 4723 | 1p 4711 · 2p 12 | 4723 (100,0 %) | teja 4723 | 4723 · 4723 | 4723 (100,0 %) (36) |
| 1911 | 5752 | colonial 5752 | 1p 5743 · 2p 9 | 5752 (100,0 %) | teja 5752 | 5752 · 5752 | 5752 (100,0 %) (36) |
| 1936 | 16163 | colonial 16163 | 1p 16154 · 2p 9 | 16163 (100,0 %) | teja 16163 | 15582 · 15582 | 16163 (100,0 %) (36) |
| 1946 | 19851 | colonial 19851 | 1p 19842 · 2p 9 | 19851 (100,0 %) | teja 19851 | 19281 · 19281 | 19851 (100,0 %) (36) |

### Lo que informa cada paso de retiro (resumen.json)

| Paso | casasHeredadas | casasNuevas | casasSustituidas | casasRetiradasPorHito | casasRecortadasPorHito | casasRetiradasPorPlaza | casasRetiradasPorCuadra | casasRetiradasPorCalle | casasRetiradasTrasFrente | casasRecortadasTrasFrente |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| retiro-1772 | — | — | — | — | — | — | — | — | — | — |
| retiro-1843 | 3115 | 1006 | — | 12 | 2 | 2 | — | — | — | — |
| retiro-1889 | 4047 | 659 | — | 59 | 17 | 0 | — | — | — | — |
| retiro-1911 | 4677 | 1064 | 13952 | 13 | 11 | — | 22 | 0 | 0 | 0 |
| retiro-1936 | 5521 | 10532 | 35550 | 29 | 1 | — | 0 | 69 | 23 | 109 |
| retiro-1946 | 15887 | 3951 | 44717 | 263 | 13 | — | 0 | 0 | 0 | 0 |
