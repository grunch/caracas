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

1. **1772, al nacer** (paso `manzanas-1772`, `completar` en `tools/geo/manzanas_completas.py`): las plazuelas del
   registro abren las manzanas recién nacidas, sean de la referencia (`U1772-…`) o envolventes (`V1772-…`). Las
   casas se recortan al nuevo límite al generarse y los árboles se siembran en el límite recortado: en lo abierto no
   nace nada, en ninguna época.
2. **1843, las heredadas** (paso `retiro-1843`, `tools/plazas-manzanas.mjs`): las unidades `plaza` **aprobadas** de
   `tools/geo/referencias/1843-manzanas.json` recortan las manzanas heredadas antes de R13. Las casas y los árboles
   heredados de la apertura mueren en 1843, como en una manzana retirada (`casaEnZonas`; se cuentan aparte, en
   `casasRetiradasPorPlaza`); el contorno recortado se hereda a 1889 y las épocas siguientes.
3. **Lo que no abre** (las mismas tres reglas en los dos caminos):
   - **el roce**: menos de 25 m² (`FRANJA_MINIMA_M2`, el solar mínimo que conserva el retiro), o menos de un décimo
     de la plaza **y** de la manzana (`ROCE` de `hitos_manzanas.py`: «menos de un décimo no se distingue del error
     de calce»). Es el desborde del calce al otro lado de la calle, no la plaza;
   - **el recinto de un hito en pie**: un edificio no es espacio abierto. El calce puede llevar la plaza encima de la
     iglesia que el plano dibuja a su lado; el recinto no se abre y, si la plaza deja entre el recinto y el resto de
     su cuadra una junta de 6 m o menos (`JUNTA_M`, menos que una calle), la junta tampoco: el hito sigue dentro de
     su manzana (R13). Más lejos, el recinto queda como parte suelta y R13 lo mide solo;
   - **la plaza que ya tiene modelo**: la unidad cuya mitad o más (`MODELADA`) cae en el claro de un hito de suelo
     abierto (`transitable` en `src/hitos/plantas.js`: la Plaza Mayor, el Parque Carabobo…). Ese claro nunca es
     manzana y R13 lo mide con su hito; la unidad de la referencia trae además las calles de alrededor.
4. **Identidad**: si la plaza parte una manzana, la parte mayor conserva el id y las demás llevan `-R<k>`
   (`recortadaDe`, `id_libre` de `solar_hitos.py`), cada una con su rectángulo. Un resto menor que 25 m² se va con la
   apertura. Abrir es idempotente.
5. **La apertura no vuelve con el tiempo**: a diferencia de la franja de un hito (mecanismo 1), no depende de la vida
   de ningún hito, y por eso no entra en `recortesPorHito`: queda en `plazuelasAbiertas`
   (`manzanas-1772-informe.json`) y `plazasAbiertas` (`retiro1843/manzanas-1843-informe.json`). Deja de ser plaza
   solo donde **el solar de un hito posterior la toma** (mecanismo 1: la manzana del Teatro Municipal gana en 1889
   los 661 m² de su recinto que caen en la plazuela de San Pablo, sobre la que el teatro se levantó) o donde el
   plano de una época posterior levanta una manzana nueva. Se probó vedar las aperturas al mecanismo 1: el Teatro
   pasaba de «chico, dentro de `U1772-0051`» a «a caballo» en 1889–1946 (el 34 % del recinto sobre plaza vedada);
   se dejó la excepción escrita en R7.

## Lo que abre

- **Las plazuelas de 1772** (registro T33j.8c, trazadas sobre el original):
  - `P1772-001`, el ensanche junto a la iglesia de Altagracia: 1.913 m² de `U1772-0055` y 2.177 m² de `U1772-0067`.
    En el original es un blanco de 25×62 px a los dos lados de la calle, con muescas en las dos cuadras, y la
    iglesia (el recuadro con la cruz) queda pegada a su borde oeste: el trazo del registro es fiel. Llevado a 1936
    por el calce (18,7 m RMS) cubría entero el recinto del hito `altagracia`; con la regla del recinto, la iglesia
    sigue dentro de `U1772-0067` (queda como una península, con 1.292 m² de la plazuela sin abrir: el recinto y la
    junta) y la plazuela se abre alrededor. El roce de 126 m² sobre `U1772-0068` (menos del 2 % de la plaza y del
    1 % de la manzana) no abre.
  - `P1772-002`: 1.824 m² de `U1772-0210`. `P1772-004`: 2.033 m² de `U1772-0104`.
  - `P1772-003`, alrededor de Santa Rosalía: 229 m² de la envolvente `V1772-23212-0-0` (el 57 % de ella); los 60 m²
    que pisa de `V1772-37014-0-0` (el 1 % de las dos) son roce.
  - El suelo de manzana sobre las plazuelas pasa de 9.182 m² a 1.352 (el recinto de Altagracia con su junta y el
    roce de Santa Rosalía) y las casas generadas con la mitad o más dentro de una plazuela, de 17 a 0 (8, 5, 2 y 2
    por plazuela; el diagnóstico contaba 20 con otro criterio).
- **La plazuela de San Pablo en 1843** (`U1843-0249`, el cuadro blanco con pila de Jesurún): abre 726 m² de
  `U1772-0051` (los 737 que pisa, menos lo que es recinto de la iglesia) y 3.716 m² de `U1772-0052`, la cuadra del
  Teatro Municipal (#246). Lo que la caja pisa al otro lado de la calle, 56 m² de `U1772-0065` y 273 m² de
  `U1772-0066` (el 1 % y el 5 % de la plaza, el 0,3 % y el 1,6 % de cada manzana), es roce y no abre.
- **La Plaza Mayor** (`U1843-0143`, también `plaza` aprobada) no abre nada: ya tiene modelo (`plaza-bolivar`). En
  una primera corrida, sin esa regla, rozaba 43 m² de `U1772-0094` y 280 m² de `U1772-0204`.

## Lo que queda delimitado, sin abrir

- **La plazuela de San Francisco en 1843**: el plano de Jesurún dibuja delante del convento dos lotes blancos **con
  letra** (L y N, la N es la de la iglesia en la leyenda), la misma convención de los lotes públicos K-L-K-J al sur
  de la Plaza Mayor, y la referencia los registra como `lote_especial` (`U1843-0237`, `U1843-0238`). No es el cuadro
  blanco sin letra y con pila de `U1843-0249`: con solo el plano no se puede afirmar que sea espacio abierto, así
  que no se reclasifica (R7 abre solo `plaza`). Queda dicho en
  [`docs/convento-san-francisco-integracion.md`](convento-san-francisco-integracion.md).
- **La plazuela de San Pablo en 1772** (#798): trazada como `P1772-005` sobre el original (el blanco entre las
  muescas de dos manzanas, al norte del símbolo de la iglesia, que queda en su esquina sureste). Llevada a 1936 por
  el calce mide unos 5.000 m² y coincide con la plaza de 1843 (`U1843-0249`: IoU 0,62, centros a 13,7 m, menos
  que el error del calce de 1772). Este mecanismo la abre desde 1772: con los datos regenerados en seco, las nueve
  casas que pisaban el polígono en 1772 (1.939 m²) y las dos heredadas que seguían en pie dentro de la plaza de
  1843 hasta 1946 (261 y 282, 429 m²) dejan de estar. Medición en `docs/san-pablo-integracion.md`.

## Medición en seco

Los pasos `manzanas-1772` a `retiro-1946` corridos sobre **copias** de los intermedios de
`/disco/dev/caracas-datos-sur` (que no se tocó), con dos códigos: `main` `5072bca1` (**antes**) y esta rama
(**después**, tras la revisión de #412). Los datos no se publican. Casas y árboles son los de la ciudad final
(`retiro1946/ciudad.json` y `arboles.bin`) en pie en cada época; los cruces son las filas de
`docs/manzanas-hitos.json`.

| Época | Manzanas antes | después | Retiradas (R13) antes | después | Casas en pie antes | después | Árboles en pie antes | después | Cruces de la tabla R13 antes | después | Aperturas (m²) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1772 | 254 | 254 | 1 | 1 | 3.159 | 3.146 | 31.455 | 31.447 | 14 | 14 | 5 manzanas (8.176), al nacer |
| 1843 | 399 | 398 | 1 | 1 | 4.185 | 4.164 | 32.432 | 32.421 | 15 | 15 | 2 manzanas (4.442) |
| 1889 | 485 | 484 | 3 | 3 | 4.845 | 4.825 | 33.098 | 33.087 | 19 | 19 | heredadas |
| 1911 | 876 | 875 | 11 | 11 | 5.946 | 5.926 | 34.411 | 34.400 | 31 | 31 | heredadas |
| 1936 | 7.051 | 7.050 | 31 | 31 | 15.292 | 15.272 | 43.284 | 43.275 | 54 | 54 | heredadas |
| 1946 | 10.661 | 10.660 | 53 | 53 | 19.298 | 19.278 | 50.221 | 50.212 | 80 | 80 | heredadas |

- **R13 no cambia nada**: las mismas manzanas retiradas (`retiradasPorHito` idéntico) y las mismas filas de la tabla,
  con la misma clase, en las seis épocas (en la primera versión de este PR se perdía «Altagracia, chico, dentro de
  `U1772-0067`»: la regla del recinto la devuelve).
- **Casas**: 13 menos en pie en 1772 (las generadas de las plazuelas: las que caían enteras se van y las que
  asomaban se recortan al límite) y 20 o 21 menos de 1843 en adelante: las 13, las 7 heredadas que mueren en la
  plazuela de San Pablo (`casasRetiradasPorPlaza` de 1843; `casasRetiradasPorHito` sigue en 2) y una casa nueva
  menos en 1843 (1.028 → 1.027, por `U1843-0267`). `casasNuevas` es idéntico en 1889–1946 (680, 1.108, 9.364, 4.174).
- **Árboles**: de 8 a 11 menos por época, los de las aperturas.
- **Una manzana menos desde 1843**: `U1843-0267` (nueva en 1843, junto a la plazuela de Santa Rosalía) pasa de tres
  partes a dos: la envolvente `V1772-23212-0-0`, que la partía, cede 229 m² a la plazuela. Es el único lugar donde
  una manzana nueva de un plano posterior ocupa una plazuela de 1772: el plano de 1843 raya esa cuadra y
  `U1843-0267` levanta 2.228 m² sobre `P1772-003` y 175 sobre `P1772-004` (medido en la corrida de después).
- **Mecanismo 1 sobre lo abierto**: en 1889 el Teatro Municipal ya no recorta 198 m² de `U1772-0052` (ese suelo es
  plaza) y su manzana, `U1772-0051`, gana los 661 m² del recinto que quedaban fuera de toda manzana (antes 176); la
  plazuela sigue abierta al norte del teatro. En 1772, `U1772-0067` gana 119 m² del recinto de Altagracia (la banda
  del retiro de 1 m).
- **A pie de las plazuelas de 1772**: miré las vistas de costado de `P1772-001` y `P1772-002` buscando muñones de
  casas recortadas en el borde: no los hay (los trozos de menos de 3 m² no nacen y las casas recortadas conservan su
  fachada); no las recorrí en el modo a pie.
- `pytest tools/geo/tests`: 1.149 passed. `npx vitest run`: 2 failed | 2.606 passed; los dos (`hitos.test.js` «pocos triángulos» e `hitos-palacios.test.js` «malla liviana») fallan igual en `main` con la suite completa en esta máquina, pasan solos y pasan en el CI. No se midió el tiempo por cuadro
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
| Plazuela `P1772-001` (Altagracia), 1772, desde arriba: el ensanche abierto a los dos lados de la calle; la iglesia sigue en su cuadra | ![antes](capturas/plazas-manzanas/plazuela-1772-001-antes-1772-arriba.webp) | ![después](capturas/plazas-manzanas/plazuela-1772-001-despues-1772-arriba.webp) |
| Plazuela `P1772-001`, 1772, de costado | ![antes](capturas/plazas-manzanas/plazuela-1772-001-antes-1772-costado.webp) | ![después](capturas/plazas-manzanas/plazuela-1772-001-despues-1772-costado.webp) |
| Plazuela `P1772-002`, 1772, desde arriba | ![antes](capturas/plazas-manzanas/plazuela-1772-002-antes-1772-arriba.webp) | ![después](capturas/plazas-manzanas/plazuela-1772-002-despues-1772-arriba.webp) |
| Santa Rosalía (`P1772-003` y `P1772-004`), 1772, desde arriba | ![antes](capturas/plazas-manzanas/santa-rosalia-antes-1772-arriba.webp) | ![después](capturas/plazas-manzanas/santa-rosalia-despues-1772-arriba.webp) |
| Regresión: San Pablo, 1772, desde arriba (la plazuela de San Pablo de 1772 no está en el registro: 145 píxeles de 1.296.000 cambian) | ![antes](capturas/plazas-manzanas/san-pablo-antes-1772-arriba.webp) | ![después](capturas/plazas-manzanas/san-pablo-despues-1772-arriba.webp) |

## Lo que no resuelve

- Las calles del plano de 1936 que cruzan manzanas heredadas (el Teatro Municipal en 1936/1946): mecanismo 3.
- El resto de los pendientes de #246 (la iglesia de San Pablo y su entorno) y #254.
