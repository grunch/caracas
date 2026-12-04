# Vías y letras que salían como manzanas (#534)

## El problema

El plano DCN de 1936 dibuja en tinta oscura los edificios públicos (rayados), el haz de vías de los patios de
ferrocarril y algunos rótulos. La segmentación los mete a todos en la misma clase, `EDIFICIO_PUBLICO`. El
vectorizador hace con eso una huella de estilo 9.

En 1911, 1936 y 1946, las manzanas modernas son la envolvente de las huellas vivas de cada cara
(`tools/geo/manzanas_modernas.py`, `referencias`). Así, una tira de vías de 160 m o una letra de 138 m² armaban
manzana, y el generador le ponía casas genéricas.

Casos medidos (#531, #528):

- **Caño Amarillo.** El galpón de la estación se estiraba sobre las vías: `M5-2553-A2`, de 5.216 m². Las vías
  armaban además `M5-3103-A0`, `M5-2946-A0` y la tira sur de `M5-2553-A0`.
- **Palo Grande.** `M5-5369-A0`, `M5-5339-A0`, `M5-5361-A0` y `M5-5421-A0` estaban enteras sobre las vías.
- **Ferrocarril Central.**
  - `M5-4372-A0` y `M5-4224-A0` estaban sobre las vías.
  - `M5-4379-A0` se estiraba sobre ellas.
  - `M5-4311-A0`, `M5-4311-A1` y `M5-4305-A0` las cruzaban, y `M5-4195-A0` las pisaba.
- **Los Caobos.** `M5-5064-A0` era la «a» del rótulo, con una casa en medio del camino.

## Lo que no es

En 1911 las manzanas de Palo Grande (`M4-0420`, `M4-0422`, `M4-0426`) no salen de las letras «G.F.V.» ni
«PALO GRANDE» de Razetti. Son los galpones de la estación en el plano de 1936.
`tools/geo/estilos.py` (`ESTACIONES`, `'desde': 4`) los hace nacer en 1911. Ahí debajo, el plano de 1911
tiene las letras porque su calce pone la vía unos 35 m más allá (#531). Esa regla no se toca aquí. Con este
cambio, 1911 sale idéntico byte a byte.

## Por qué una lista y no un filtro general

Se probaron dos filtros generales sobre las 830 huellas de estilo 9 vivas en 1936:

- **Por rótulo.** Fracción de la huella marcada en `rotulos.png` ≥ 0,5: 82 huellas. Entre ellas hay un edificio
  rayado de verdad (3628, 2975), que el filtro retiraba. La tinta de los rótulos cae sobre los rayados.
- **Por forma.** Esbelta (largo ≥ 8 veces el ancho, ancho medio < 5 m, ≥ 50 m²): 22 huellas, sin revisar una
  por una.

Por eso va una lista explícita: `tools/geo/referencias/1936-sin-manzana.json`. Son cinco zonas en píxeles del
mosaico, cada una con su motivo y su evidencia, revisadas a ojo sobre el plano.

En una zona no cuenta como referencia la huella de **estilo 9** que cae al menos a la mitad dentro. Las casas
comunes y los galpones de la misma zona siguen contando, así que la zona puede ser holgada sin comerse un
edificio. Quedan fuera 27 huellas: 10 en Caño Amarillo, 4 en Palo Grande, 12 en el Central y la «a».

## Sin mover lo demás

El id de cada manzana moderna es su posición en el orden de las envolventes (`M5-0123`), y siembra sus casas.
Quitar una referencia corría la numeración de todas las que siguen. Además, `unary_union`, con otras
entradas, cambia vértices y hasta juntas lejos de las zonas. La primera versión reacomodaba 2.376 casas
de 1936 en toda la ciudad.

Ahora solo cambia la envolvente que toca una huella quitada. Las demás salen tal cual, con su id y su anillo.
Cada pieza nueva lleva el id de la envolvente de la que sale, y la segunda pieza de una misma envolvente lleva
una letra (`M5-2553b`).

## Medición

Para medir se regeneraron retiro-1911, retiro-1936, retiro-1946 y el empaque en dos worktrees: `main`
(`b0d57729`) y la rama. Los dos usan los mismos derivados, enlazados en solo lectura desde
`/disco/dev/caracas-datos`. Las cifras completas están en `docs/manzanas-rotulos.json`.

| Época | Manzanas | Casas en pie | Fuera de las zonas |
|---|---|---|---|
| 1772, 1843, 1889 | sin cambio (no usan `manzanas_modernas.py`) | sin cambio | — |
| 1911 | 883 → 883 | 5.845 → 5.845 | idéntico byte a byte |
| 1936 | 7.275 → 7.266 (salen 19, entran 10) | 15.368 → 15.350 (salen 49, entran 31) | 0 casas cambian |
| 1946 | 10.714 → 10.705 (salen 19, entran 10) | 19.113 → 19.095 (salen 49, entran 31) | 0 casas cambian |

Las 10 que entran son lo que queda de las manzanas reales sin la tinta:

- **Caño Amarillo.** El galpón queda en `M5-2553-A0` (3.211 m²). Con él quedan las hileras de casas del oeste
  (`M5-2553b-A0`, 903 m²) y del sur (`M5-2553d-A0` y `M5-2553e-A0`), y `M5-2555-A0` (476 → 465 m²).
- **Central.** `M5-4379-A0` queda en 1.468 m² y `M5-4311-A0`, en 309 m². `M5-4305-A0` (451 → 427 m²) y
  `M5-4195-A0` (660 → 617 m²) pierden la tira de vía.

La puerta de `node tools/techos-bajo-hitos.mjs` da 0 pares antes y después.

## Capturas

Las capturas están en [`capturas/manzanas-rotulos/`](capturas/manzanas-rotulos). Cada una pone `main` a la
izquierda y la rama a la derecha, con la misma cámara, en 1936 y 1946. Salen de
`tests/e2e/capturas-epocas.mjs` con SwiftShader.

## Límites

- **El edificio bajo «DE LA GUAIRA».** En Caño Amarillo, el cuerpo que el plano de 1936 dibuja bajo el rótulo
  «DE LA GUAIRA» no tiene ninguna huella en la segmentación. Antes lo cubría en parte la tira falsa de
  `M5-2553-A2`; ahora queda vacío. Hay que arreglarlo en la segmentación, no en las manzanas.
- **Vías fuera de los patios.** La vía de Catia, la del Central hacia Sabana Grande y la curva que sale del
  Central al noroeste (huella de 720 m² en (13201–13337, 7443–7500)) no se revisaron. Si arman manzana, se
  agrega una zona con su captura.
- **Datos publicados.** Este PR no publica datos. Se ven al regenerar retiro-1911 → 1946 y el empaque, porque
  `datos-pasos.mjs` lista la zona como entrada de esos pasos.
