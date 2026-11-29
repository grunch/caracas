# Las plazas del plano de la época abren las manzanas heredadas (R7, mecanismo 2 de #245)

Segundo mecanismo del diagnóstico común del generador ([#245, comentario](https://github.com/grunch/caracas/issues/245#issuecomment-7247734737)):
las manzanas nacen una vez y se heredan intactas, así que una plaza que el plano de la época deja en blanco sobre una
manzana quedaba con suelo de manzana, casas generadas y árboles encima. El generador ignoraba
`tools/geo/referencias/1772-plazuelas.json` (20 casas generadas sobre las cuatro plazuelas registradas) y las unidades
`plaza` de la referencia de 1843 (la plazuela de San Pablo, `U1843-0249`, caía 737 m² sobre `U1772-0051` y 3.716 m²
sobre `U1772-0052`). El mecanismo 1 es [`docs/solar-hitos-manzanas.md`](solar-hitos-manzanas.md) (PR #404).

## La regla

Es parte de R7 ([`specs/13`](../specs/13-reglas-de-construccion.md)): las plazas no tienen casas, y ahora **abren** el
suelo de manzana. `tools/geo/plazas_manzanas.py` (`abrir_plazas`):

1. **1772, al nacer** (paso `manzanas-1772`, `tools/geo/manzanas_completas.py`): las plazuelas del registro son
   terreno vedado, como el claro de la Plaza Mayor. Las envolventes (`V1772-…`) nacen sin pisarlas, las manzanas de
   la referencia (`U1772-…`) pierden lo que la plazuela les pisa, y un retazo menor que 25 m²
   (`FRANJA_MINIMA_M2`, el solar mínimo que conserva el retiro) junto a una plazuela es ruido de calce y no nace.
   Las casas se recortan al nuevo límite al generarse y los árboles se siembran en el límite recortado: en las
   plazuelas no nace nada, en ninguna época.
2. **1843, las heredadas** (paso `retiro-1843`, `tools/plazas-manzanas.mjs`): las unidades `plaza` **aprobadas** de
   `tools/geo/referencias/1843-manzanas.json` recortan las manzanas heredadas antes de R13. Las casas y los árboles
   heredados de la apertura mueren en 1843, como en una manzana retirada (`casaEnZonas`); el contorno recortado se
   hereda a 1889 y las épocas siguientes, así que la plaza queda abierta de ahí en adelante.
3. **Identidad**: si la plaza parte una manzana, la parte mayor conserva el id y las demás llevan `-R<k>`
   (`recortadaDe`, `id_libre` de `solar_hitos.py`). Una apertura menor que 25 m² es ruido de calce y se deja; un
   resto menor que eso se va con la apertura.
4. **La apertura no vuelve nunca**: a diferencia de la franja de un hito (mecanismo 1), la plaza es del plano, no
   muere. Por eso las aperturas no entran en `recortesPorHito`: quedan en `plazuelasAbiertas`
   (`manzanas-1772-informe.json`) y `plazasAbiertas` (`retiro1843/manzanas-1843-informe.json`).

## Lo que abre

- Las cuatro plazuelas de 1772 (registro T33j.8c, trazadas sobre el original). `P1772-001` (el ensanche junto a la
  iglesia de Altagracia, de identidad no verificada en el registro) abre 1.913 m² de `U1772-0055`, 3.420 m² de
  `U1772-0067` y 126 m² de `U1772-0068`; `P1772-002`, 1.824 m² de `U1772-0210`; `P1772-004`, 2.033 m² de
  `U1772-0104`; y `P1772-003` (alrededor de Santa Rosalía) solo toca envolventes, que nacen sin pisarla
  (`V1772-37014-0-0`, `V1772-23212-0-0`). El suelo de manzana sobre las plazuelas pasa de 9.182 m² a 0 y las casas
  generadas con la mitad o más dentro de una plazuela, de 17 a 0 (8, 5, 2 y 2 por plazuela; el diagnóstico contaba
  20 con otro criterio).
- La plazuela de San Pablo en 1843 (`U1843-0249`, el cuadro blanco con pila de Jesurún): abre 737 m² de
  `U1772-0051` y 3.716 m² de `U1772-0052` (la cuadra del Teatro Municipal, #246), y los roces del mismo cuadro sobre
  `U1772-0065` (56 m²) y `U1772-0066` (273 m²), porque la unidad pasa por encima de la calle este-oeste.
- La Plaza Mayor (`U1843-0143`, también `plaza` aprobada) no abre nada: ya tiene modelo (el hito `plaza-bolivar`,
  cuyo claro nunca es manzana). La unidad de la referencia trae las calles de alrededor y el error del calce (mide
  unos 12 m más por lado que el claro) y en una primera corrida rozaba 43 m² de `U1772-0094` y 280 m² de
  `U1772-0204`; una plaza cuya mitad o más cae en el claro modelado no abre nada (`MODELADA`).

## Lo que queda delimitado, sin abrir

- **La plazuela de San Francisco en 1843**: el plano de Jesurún dibuja delante del convento dos lotes blancos **con
  letra** (L y N, la N es la de la iglesia en la leyenda), la misma convención de los lotes públicos K-L-K-J al sur
  de la Plaza Mayor, y la referencia los registra como `lote_especial` (`U1843-0237`, `U1843-0238`). No es el cuadro
  blanco sin letra y con pila de `U1843-0249`: con solo el plano no se puede afirmar que sea espacio abierto, así
  que no se reclasifica (R7 abre solo `plaza`). Queda dicho en
  [`docs/convento-san-francisco-integracion.md`](convento-san-francisco-integracion.md).
- **La plazuela de San Pablo en 1772**: no está trazada en `1772-plazuelas.json`; si se traza (con el original a la
  vista), este mecanismo la abre solo.

## Medición en seco

Los pasos `manzanas-1772` a `retiro-1946` corridos sobre **copias** de los intermedios de
`/disco/dev/caracas-datos-sur` (que no se tocó), con dos códigos: `main` `5072bca1` (**antes**) y esta rama
(**después**). Los datos no se publican. Casas y árboles son los de la ciudad final (`retiro1946/ciudad.json` y
`arboles.bin`) en pie en cada época; los cruces son las filas de `docs/manzanas-hitos.json`.

| Época | Manzanas antes | después | Retiradas (R13) antes | después | Casas en pie antes | después | Árboles en pie antes | después | Cruces de la tabla R13 antes | después | Aperturas (m²) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1772 | 254 | 254 | 1 | 1 | 3.159 | 3.146 | 31.455 | 31.446 | 14 | 13 | 5 (9.316), al nacer |
| 1843 | 399 | 398 | 1 | 1 | 4.185 | 4.165 | 32.432 | 32.420 | 15 | 14 | 4 (4.782) |
| 1889 | 485 | 484 | 3 | 3 | 4.845 | 4.826 | 33.098 | 33.086 | 19 | 18 | heredadas |
| 1911 | 876 | 875 | 11 | 11 | 5.946 | 5.927 | 34.411 | 34.399 | 31 | 30 | heredadas |
| 1936 | 7.051 | 7.050 | 31 | 31 | 15.292 | 15.273 | 43.284 | 43.274 | 54 | 53 | heredadas |
| 1946 | 10.661 | 10.660 | 53 | 53 | 19.298 | 19.279 | 50.221 | 50.211 | 80 | 79 | heredadas |

- **R13 no cambia**: las mismas manzanas retiradas en las seis épocas (`retiradasPorHito` idéntico) y la tabla de
  cruces que no son «chico, se conserva» sale idéntica. El único cruce que desaparece, en las seis épocas, es
  «Altagracia, chico, dentro de `U1772-0067`»: el ensanche `P1772-001` del registro cubre el recinto de la iglesia
  y la deja en la plazuela, a medio metro de su cuadra, como suelo ocupado sin dueña (mecanismo 1). El registro dice
  «junto a la iglesia» y no verifica la identidad del espacio: queda dicho, no corregido.
- **Casas**: 13 menos en pie en 1772 (las generadas de las plazuelas: las que caían enteras se van y las que
  asomaban se recortan al límite) y 20 menos de 1843 en adelante: las 13, y 7 heredadas que mueren en la plazuela de
  San Pablo (`casasRetiradasPorHito` de 1843 pasa de 2 a 9). `casasNuevas` es idéntico en 1843–1946 (1.028, 680,
  1.108, 9.364, 4.174).
- **Árboles**: de 9 a 12 menos por época, los de las aperturas.
- **Una manzana menos desde 1843**: `U1843-0267` (nueva en 1843, junto a la plazuela de Santa Rosalía) pasa de tres
  partes a dos, con 465 m² más en total: la envolvente `V1772-23212-0-0`, que la partía, cede 179 m² a la plazuela.
- **El Teatro Municipal en 1889** (mecanismo 1 sobre la plaza abierta): antes recortaba 198 m² de `U1772-0052`;
  ahora ese suelo ya es plaza y su manzana, `U1772-0051`, gana los 661 m² del recinto que quedaban fuera de toda
  manzana (antes 176): el teatro de 1881 toma su solar de la plazuela, que sigue abierta al norte.
- `pytest tools/geo/tests`: 1.138 passed. `npx vitest run`: 2 failed | 2.603 passed; los dos (`hitos.test.js` «pocos triángulos» e `hitos-palacios.test.js` «malla liviana») fallan igual en `main` con la suite completa y pasan solos (carga de la máquina, no este cambio). No se midió el tiempo por cuadro
  ni los modos a pie, en avión y manejando; falta la prueba de una persona.

## Capturas

Misma cámara, modo color, render con GPU, con los datos de las dos corridas en seco servidos por `vite`
(`tests/e2e/capturas-templos.mjs`, con dos cámaras nuevas para las plazuelas). Las hice yo con Playwright; no
reemplazan la prueba de una persona.

| Vista | Antes (`main`) | Después |
|---|---|---|
| San Pablo, 1843, desde arriba: la plazuela del plano de Jesurún, al norte de la iglesia, deja de tener casas | ![antes](capturas/plazas-manzanas/san-pablo-antes-1843-arriba.webp) | ![después](capturas/plazas-manzanas/san-pablo-despues-1843-arriba.webp) |
| San Pablo, 1843, de costado | ![antes](capturas/plazas-manzanas/san-pablo-antes-1843-costado.webp) | ![después](capturas/plazas-manzanas/san-pablo-despues-1843-costado.webp) |
| Teatro Municipal (cámara de San Pablo), 1889, desde arriba: la plaza sigue abierta al norte del teatro | ![antes](capturas/plazas-manzanas/san-pablo-antes-1889-arriba.webp) | ![después](capturas/plazas-manzanas/san-pablo-despues-1889-arriba.webp) |
| Plazuela `P1772-001` (Altagracia), 1772, desde arriba | ![antes](capturas/plazas-manzanas/plazuela-1772-001-antes-1772-arriba.webp) | ![después](capturas/plazas-manzanas/plazuela-1772-001-despues-1772-arriba.webp) |
| Plazuela `P1772-002`, 1772, desde arriba | ![antes](capturas/plazas-manzanas/plazuela-1772-002-antes-1772-arriba.webp) | ![después](capturas/plazas-manzanas/plazuela-1772-002-despues-1772-arriba.webp) |
| Santa Rosalía (`P1772-003` y `P1772-004`), 1772, desde arriba | ![antes](capturas/plazas-manzanas/santa-rosalia-antes-1772-arriba.webp) | ![después](capturas/plazas-manzanas/santa-rosalia-despues-1772-arriba.webp) |
| Regresión: San Pablo, 1772, desde arriba (la plazuela de San Pablo de 1772 no está en el registro: 145 píxeles de 1.296.000 cambian) | ![antes](capturas/plazas-manzanas/san-pablo-antes-1772-arriba.webp) | ![después](capturas/plazas-manzanas/san-pablo-despues-1772-arriba.webp) |

## Lo que no resuelve

- Las calles del plano de 1936 que cruzan manzanas heredadas (el Teatro Municipal en 1936/1946): mecanismo 3.
- El resto de los pendientes de #246 (la iglesia de San Pablo y su entorno) y #254.
