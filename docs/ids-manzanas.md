# Ids de manzana estables (#269)

El id de una manzana siembra sus casas y sus árboles: `semilla(m['id'])` en `tools/geo/manzanas_completas.py`,
`${m.id}-${i}` y `cantidadPorDistancia(…, m.id)` en `tools/manzanas-1772-lib.mjs`. Si el id cambia, la manzana sale con
otras casas y otros árboles, aunque conserve la misma forma.

## El problema: ids por posición

Hasta este cambio, dos familias de ids salían del orden de una lista:

- **`V1772-<n>-<k>-<l>`**, las envolventes de 1772 (`completar`): `<n>` era el menor índice de las casas de la cuadra
  en la lista de la ciudad (`ciudad-estilos.json`). Si `vectorizar` suma 22 casas en la Candelaria, todas las casas que
  siguen en la lista se corren 22 lugares, y con ellas los ids de las cuadras de toda la ciudad.
- **`M<época>-<n>`**, las envolventes de 1911, 1936 y 1946 (`manzanas_modernas.referencias`): `<n>` era el lugar de la
  envolvente en el orden de norte a sur. Una envolvente de más o de menos corre los ids de todas las que siguen.

Con #758, la calle del norte de la plaza de la Candelaria, el cambio fue local, pero re-sembró manzanas con la misma
forma en las seis épocas: 157 en 1772, 156 en 1843, 155 en 1889, 400 en 1911, 4.042 en 1936 y 6.438 en 1946. Así, cada
PR de la red trae un diff de datos de toda la ciudad, la comparación antes/después se llena de ruido y los docs que
citan ids (`V1772-36534-0-0`, `M5-2553-A2`…) quedan viejos.

## El arreglo: el id es el ancla de la geometría

`tools/geo/ids_manzanas.py` da a cada geometría el id `<prefijo>-<x>-<y>`. `(x, y)` es la esquina suroeste de su caja
(x e y mínimos), redondeada al píxel del escaneo base, con 5 cifras. Una coordenada negativa lleva una `m` delante.

- **1772**: `V1772-<x>-<y>-<k>-<l>`, con el ancla de la unión de las parcelas de la cuadra y sus solares de hitos.
  `<k>` y `<l>` siguen numerando las partes, como antes.
- **1911, 1936 y 1946**: `M<época>-<x>-<y>`, con el ancla de la envolvente sin quitar nada (`todos` en
  `referencias`). Las piezas que deja la tinta quitada llevan ese id; la segunda, una letra (`…b`), como antes.
- Lo que se agrega después no cambia: `-A<k>` (`ampliacion_manzanas.py`), `-F<k>` (`frentes_1936.py`), `-c<i>`.
- Si dos manzanas comparten ancla, se desempatan por su geometría (caja, área y WKB), nunca por la posición:
  la primera conserva el id y las demás llevan `-n2`, `-n3`…

El id cambia solo si cambia la propia manzana en su esquina suroeste. Un cambio en otro punto de la ciudad no lo toca.

No cambian los ids que ya eran estables: `U1772-…` y `U1843-…` (registros a mano), `C<época>-…` (cuadras de
`1936-cuadras.json`). `M1889-<n>` sigue siendo un índice, pero solo de la extracción del plano de Mestre, que la red de 1936 no
toca. Lo mismo `indicesOriginales`: son referencias a casas, no siembran nada.

## Cómo se prueba

- `tools/geo/tests/test_ids_manzanas.py` (fallan en `main`):
  - insertar casas al principio de la lista no cambia los ids de 1772 de las cuadras de siempre;
  - sumar una casa a una cuadra no cambia los ids de las otras;
  - una envolvente nueva al norte no corre los ids de 1936;
  - partir una cara con una calle nueva solo cambia las envolventes de esa cara.
- Sobre datos reales, en `docs/mediciones/vialidad/ids-manzanas.json` (`demo`). Se quitan las 38 casas de la cara de
  Candilito en las envolventes de 1936 (`referencias`, época 5, desde `retiro1911/ciudad.json`):
  - con los ids viejos cambian de id **4.035** de las 7.124 envolventes que conservan la forma;
  - con los nuevos, **0**.

## El costo, una sola vez

Este cambio cambia los ids, y con ellos las casas y los árboles de todas las manzanas `V1772-…` y `M<época>-…`, una
sola vez. La medición de las seis épocas contra `main` regenerado está en `docs/mediciones/vialidad/ids-manzanas.json`
y en el PR. Hay que regenerar (`npm run datos`) y publicar (`npm run datos:publicar`). Lo hace quien mantiene el repo.

Los docs que citan ids viejos (`docs/*-integracion.md`, `docs/manzanas-hitos.md`, comentarios en `src/hitos/datos/`)
cuentan lo que medían con los datos de su fecha. No se reescriben: el id nuevo de una manzana se busca por su forma en
`fuentes/derivados/retiro<año>/manzanas-<año>-informe.json`. `docs/manzanas-hitos.json` ya no coincidía con los datos de
`main` regenerados (955 líneas de diferencia) y se regenera con `node tools/hitos-manzanas-tabla.mjs` después de
publicar.

## Lo que la re-siembra destapó: puntas en el recorte de las heredadas

Con la semilla nueva, la puerta de techos bajo hitos (`node tools/techos-bajo-hitos.mjs`, #466/#491) contó un caso
nuevo: Cine Hollywood en 1946, con 8,56 m² de techo de una casa dentro de la planta. Esa casa es el trozo que
`tools/geo/heredadas_hitos.py` deja de una heredada al recortarla contra el cine. La planta del cine son tres polígonos,
y entre dos de ellos queda una rendija. El recorte dejaba en la huella una aguja de área nula metida en esa rendija.
La huella no tocaba la planta, pero el techo que levanta `src/ciudad.js` unía la aguja con el resto y cruzaba el cine.

El arreglo está en `recortar`. Al resto se le aplica una apertura de 0,5 m con inglete (`PUNTA_M`): se encoge, se vuelve
a estirar y se corta con el resto. La apertura se usa solo si mueve el borde 5 cm o más (`QUITA_M`, distancia de
Hausdorff, porque la aguja no tiene área). Si no quita nada, el anillo sale como antes: la apertura reescribe los
vértices y el punto de partida, y con eso cambia el techo de una huella cóncava. Una primera versión sin esa condición
movió un techo 0,13 m² dentro del Teatro Ávila. Una casa entera más angosta que 1 m se recorta como antes. Con el
arreglo, la puerta vuelve a los 4 pares de `main` (Gran Hotel Caracas, un hito que muere). La comparación de las seis
épocas y R13 no cambian.
