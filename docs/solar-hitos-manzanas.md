# El solar de un hito es de una sola manzana (R13, mecanismo 1 de #245)

Primer mecanismo del diagnóstico común del generador ([#245, comentario](https://github.com/grunch/caracas/issues/245#issuecomment-7247734737)):
las manzanas nacen una vez (1772: unidades del censo o envolventes de las casas visibles; 1843 y 1889: la referencia
donde no hay manzana heredada; 1911–1946: envolventes de las casas del plano) y después **se heredan intactas**: ningún
paso las ajustaba al solar de un hito. Por eso un hito podía quedar a caballo de dos manzanas (el mercado de San Jacinto,
el Cuartel San Carlos sobre `U1843-0051-A0`, el Panteón, San Agustín, el Circo Metropolitano), o en una muesca fuera de
toda manzana (la Casa Natal y el conjunto de San Jacinto al regenerar; [PR #398](https://github.com/grunch/caracas/pull/398)
lo arregla para los hitos en pie en 1772). Este PR se apila sobre #398 y extiende la idea a todas las épocas y a los hitos
que nacen después.

## La regla

Es parte de R13 ([`specs/13`](../specs/13-reglas-de-construccion.md)). En cada paso `retiro-<año>`, después de retirar
las manzanas que un hito grande ocupa, `tools/geo/solar_hitos.py` mira cada hito en pie en la época cuyo recinto no es
asunto de R13 (ni ocupa la mitad de una manzana ni es mayor que ella):

1. **Dueña.** La manzana que tiene al menos la mitad del recinto es su dueña: se le suma lo que del recinto queda fuera
   de toda manzana (nunca el núcleo de calzada de las calles de 1936, de 4 m como en `vectorizar.py`, ni el suelo de
   una manzana retirada), y gana la reserva del hito para que no le nazcan casas encima (la reserva viaja en el ajuste
   aunque el contorno no cambie).
2. **Encajado.** Un solar que no pisa ninguna manzana pero cuyo perímetro da en la mitad o más a una, a menos de 1 m
   (la muesca que deja una envolvente), también entra en ella, si no pasa a ser la mitad de la cuadra; la junta de
   menos de 1 m se cierra al sumarlo. Si aun así no queda unido (toca de punta), no es dueña: queda como suelo ocupado.
3. **Recorte.** Las demás manzanas pierden la franja que el recinto les pisa. Una franja de menos de 25 m² (el solar
   mínimo que conserva el retiro) es ruido de calce y se deja; un resto de menos de 25 m² que deje el recorte también
   se va, como recorte. Las casas y los árboles heredados de la franja mueren en esa época, como en una manzana
   retirada (`casaEnZonas`); si la franja parte la manzana, la parte mayor conserva el id y las demás llevan el sufijo
   `-R<k>` (`recortadaDe`), con el primer `k` libre entre todos los ids de la época (una manzana ya partida que se
   vuelve a partir no repite `-R1`).
4. **Sin dueña.** Si ninguna manzana tiene la mitad del recinto (el Cuartel San Carlos, cuya manzana propia ya está
   retirada), todas pierden su franja y el recinto queda registrado como suelo ocupado (`ocupados`). Ese registro **no**
   recorta lo que el plano de la época levanta: las manzanas nuevas llegan enteras a R13 (si un hito grande las ocupa,
   las retira enteras, como hasta ahora) y después pasan por este mismo ajuste (`sueloOcupadoParaAmpliar`).
5. **Cuando el hito ya no está, la franja vuelve.** Como la manzana que R13 devuelve: las franjas recortadas se
   heredan de época en época (`recortesPorHito` del informe) y, en la primera época en que su hito no está en pie,
   vuelven a su manzana, o a una de las partes que el recorte dejó sueltas (`devueltosPorHito`, con `vuelveA`), sin
   casas ni árboles generados; una franja que ya no toca ninguna de ellas sigue en `recortesPorHito` (`sinVolver`), y
   una cuya manzana ya no existe queda registrada sin destino. Hoy el único caso es el Circo
   Metropolitano (1911–1936): en 1946 `M4-0353-A0` y `V1772-36183-0-0` recuperan sus franjas. Lo que la dueña ganó se
   queda con ella (es su manzana, con la reserva del hito mientras viva).

Lo que decide queda en cada informe `retiro<año>/manzanas-<año>-informe.json` (`solaresDeHitos`, `recortesPorHito`,
`devueltosPorHito`); el `resumen.json` de cada paso trae solo `solaresDeHitos` (qué hito ganó qué manzana y qué
recortó), no las franjas ni las devueltas. `aplicarAjustes` (`tools/hitos-manzanas-lib.mjs`) lo aplica a las manzanas
sin tocar sus casas. Los hitos se tratan en orden de id dentro de un paso y cada uno ve las manzanas como las dejó el
anterior, pero **no las partes nuevas** (`-R<k>`) que el anterior creó en ese mismo paso: dos hitos que se reparten una
misma manzana en la misma época la ven entera y recortada, no partida. Hoy no pasa en ninguna época; si pasara, el
segundo hito recortaría la manzana madre y la parte quedaría como estaba.

## Medición en seco

Los pasos `manzanas-1772` a `retiro-1946` corridos sobre **copias** de los intermedios de `main` `c5544d2`
(`/disco/dev/caracas-datos-sur` no se tocó), con dos códigos: la base de esta rama (`f6692e6`, #398: **antes**) y esta
rama (**después**). Los datos no se publican. Casas y árboles son los de la ciudad final (`retiro1946/ciudad.json` y
`arboles.bin`) en pie en cada época; «franjas» son los recortes de la época, con su área.

| Época | Manzanas antes | después | Retiradas (R13) antes | después | Casas en pie antes | después | Árboles en pie antes | después | Cruces de la tabla R13 antes | después | Solares con dueña | Franjas recortadas (m²) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1772 | 254 | 254 | 1 | 1 | 3.157 | 3.157 | 31.453 | 31.453 | 14 | 14 | 12 | 0 |
| 1843 | 399 | 399 | 1 | 1 | 4.185 | 4.183 | 32.433 | 32.429 | 18 | 15 | 13 | 4 (1.819) |
| 1889 | 485 | 486 | 2 | 2 | 4.863 | 4.855 | 33.119 | 33.111 | 27 | 18 | 14 | 6 (2.311) |
| 1911 | 876 | 877 | 10 | 10 | 5.966 | 5.956 | 34.436 | 34.425 | 43 | 30 | 18 | 6 (2.237) |
| 1936 | 7.053 | 7.054 | 28 | 28 | 15.322 | 15.311 | 43.315 | 43.305 | 66 | 51 | 21 | 2 (811) |
| 1946 | 10.665 | 10.666 | 48 | 48 | 19.332 | 19.321 | 50.257 | 50.247 | 88 | 75 | 21 | 0 |

- **R13 no cambia**: las mismas manzanas retiradas en las seis épocas, y `M4-0081-A1` (Cuartel) y `M5-1834-A0`
  (Panteón) siguen retiradas, ahora con más recinto adentro (76 % y 57 %) porque la franja que caía en la manzana
  vecina ya es suya.
- **Nadie gana solar** (`sumadoM2` = 0 en todas las épocas): con #398 debajo, ningún recinto queda en una muesca. La
  Casa Natal, San Jacinto (convento, solar y mercado), San Pablo, el convento de San Francisco y la Universidad son
  **chicos, dentro de su manzana**, como estaban.
- **Franjas**: 1843, La Candelaria en `U1843-0177-A0` (604 m²), el Panteón en `V1772-38320-0-0` (493), Santa Rosalía
  en `V1772-37014-0-0` (720). 1889, Las Mercedes en `U1772-0068`, `U1772-0069` y `V1772-38487-0-0` (32, 362 y 372),
  el Cuartel San Carlos en `U1843-0051-A0` (454) y `U1843-0053-A0` (893; la parte que queda suelta al otro lado es
  `U1843-0053-A0-R1`, 66 m²), el Teatro Municipal en `U1772-0052` (198). 1911, el Cuartel en `U1843-0051-A0` (616: el
  recinto completo), el Circo Metropolitano en `M4-0353-A0` (1.241) y `V1772-36183-0-0` (255), el Hospital Vargas en
  `M4-0065-A0` y `M4-0066-A0` (46 y 79). 1936, San Agustín en `U1772-0134` (765) y `U1772-0133` (46). Las franjas
  se heredan: desde 1911 el Cuartel no toca ninguna manzana.
- **Casas**: 2, 8, 10, 11 y 11 menos en pie de 1843 a 1946, todas heredadas y todas en las franjas
  (`casasRetiradasPorHito` del informe pasa de 0, 2, 5, 17 y 164 a 2, 8, 7, 18 y 164; las que mueren en una época ya
  no se heredan en la siguiente). `casasNuevas` es idéntico en las seis épocas (1.028, 680, 1.108, 9.373, 4.174): las
  manzanas nuevas no cambian.
- **Árboles**: de 4 a 11 menos por época, los de las franjas. En una primera corrida salían 26 árboles **de más** en
  1843: la zona de arbolado de una manzana heredada había pasado a ser su límite retirado 1 m y los árboles de la
  banda del retiro sobrevivían; se corrigió (la zona sigue siendo el contorno de la referencia).
- **Tabla R13** (`docs/manzanas-hitos.json`, regenerada): desaparecen 13 cruces «a caballo» y 11 roces de más de 25 m²
  en las seis épocas; queda un solo «a caballo» (bloque 7 de El Silencio sobre `V1772-36229-0-0`, 1946). Los 14 cruces
  de 1772 son idénticos.
- Una primera versión pasaba los recintos sin dueña como suelo ocupado al ampliar la ciudad: el plano de 1936 levantaba
  las manzanas del Hospital Vargas ya recortadas alrededor de los pabellones y R13 dejaba de retirarlas (28 → 5 en
  1936). Se quitó: las manzanas nuevas se miden enteras con R13, como manda la regla, y después pasan por este ajuste.
**Segunda corrida (tras la revisión de #404 y el rebase sobre `main` `a6bed170`)**, pasos `retiro-1911` a `retiro-1946`
sobre los mismos `retiro1889`, comparada con la corrida de arriba:

- los contornos de las manzanas son idénticos en 1911; solo cambian las `reservas` de diez manzanas, que ahora reciben
  la del hito que tienen dentro aunque el contorno no cambie (Miraflores en `U1772-0027`, la Universidad en `U1772-0202`,
  el mercado en `V1772-37087-0-0`…);
- `recortesPorHito` se hereda (6 → 12 franjas en 1911, 14 en 1936) y en 1946 **vuelven** las tres franjas del Circo
  Metropolitano (`M4-0353-A0`, 1.241 m²; `V1772-36183-0-0`, 255 m²), como `devueltosPorHito`; en 1911 y 1936 no vuelve ninguna;
- lo demás que cambia es de `main`, no de este PR: la Quinta de Anauco (#399) retira `M5-2022-A0` desde 1936 y los
  museos de Los Caobos (#330) `M5-4653-A0`, `M5-4807-A0` y `M5-4817-A0`, por R13 (28 → 30 retiradas en 1936, 48 → 52 en
  1946; 9 casas nuevas y 18 árboles menos en 1946). `casasHeredadas`, `casasNuevas` y `casasRetiradasPorHito` de 1911 son
  idénticos.

- `npx vitest run` (rama rebasada): 3 failed | 2560 passed, los tres fallan igual en `main` con la suite completa y pasan solos (orden de los tests); `pytest tools/geo/tests`: 1.118. No se midió el tiempo por cuadro ni los modos a pie,
  en avión y manejando; falta la prueba de una persona.

## Capturas

Misma cámara, modo color, render con GPU, con los datos de las dos corridas en seco servidos por `vite`
(`tests/e2e/capturas-san-carlos.mjs`, `capturas-templos.mjs`, `capturas-casa-natal.mjs`). Se guardan solo las vistas
donde algo cambia y dos de regresión; las 60 capturas de los cinco hitos en las seis épocas se compararon píxel a píxel:
cambian las del Cuartel San Carlos (1889–1946), Las Mercedes (1889–1946) y San Pablo/Teatro Municipal (1889–1946, la
franja de `U1772-0052`); la Casa Natal y San Jacinto salen idénticas (ya estaban dentro de su manzana con #398).

| Vista | Antes (#398) | Después |
|---|---|---|
| Cuartel San Carlos, 1889, desde arriba: la franja de `U1843-0053-A0` (Quinta Guzmán) bajo el cuadro, con sus casas, deja de ser manzana | ![antes](capturas/solar-hitos/san-carlos-antes-1889-arriba.webp) | ![después](capturas/solar-hitos/san-carlos-despues-1889-arriba.webp) |
| Cuartel San Carlos, 1911, desde arriba: el suelo de manzana de `U1843-0051-A0` bajo la nave este pasa a calle | ![antes](capturas/solar-hitos/san-carlos-antes-1911-arriba.webp) | ![después](capturas/solar-hitos/san-carlos-despues-1911-arriba.webp) |
| Cuartel San Carlos, 1911, de costado | ![antes](capturas/solar-hitos/san-carlos-antes-1911-costado.webp) | ![después](capturas/solar-hitos/san-carlos-despues-1911-costado.webp) |
| Cuartel San Carlos, 1936, de costado | ![antes](capturas/solar-hitos/san-carlos-antes-1936-costado.webp) | ![después](capturas/solar-hitos/san-carlos-despues-1936-costado.webp) |
| Las Mercedes, 1889, desde arriba: las franjas de `U1772-0069` y `V1772-38487-0-0` bajo la iglesia | ![antes](capturas/solar-hitos/las-mercedes-antes-1889-arriba.webp) | ![después](capturas/solar-hitos/las-mercedes-despues-1889-arriba.webp) |
| Las Mercedes, 1889, de costado | ![antes](capturas/solar-hitos/las-mercedes-antes-1889-costado.webp) | ![después](capturas/solar-hitos/las-mercedes-despues-1889-costado.webp) |
| Teatro Municipal (cámara de San Pablo), 1911, desde arriba: la franja de `U1772-0052` | ![antes](capturas/solar-hitos/san-pablo-antes-1911-arriba.webp) | ![después](capturas/solar-hitos/san-pablo-despues-1911-arriba.webp) |
| Regresión: San Jacinto, 1911, desde arriba (idéntica) | ![antes](capturas/solar-hitos/san-jacinto-antes-1911-arriba.webp) | ![después](capturas/solar-hitos/san-jacinto-despues-1911-arriba.webp) |
| Regresión: Casa Natal, 1772, desde arriba (idéntica) | ![antes](capturas/solar-hitos/casa-natal-antes-1772-arriba.webp) | ![después](capturas/solar-hitos/casa-natal-despues-1772-arriba.webp) |

## Lo que no resuelve

- La manzana de 1843 del Cuartel San Carlos (`U1843-0051-A0`, el cuadro «s» de Jesurún corrido por el calce) sigue
  entera en 1843: ese año no hay hito que la recorte.
- Las plazas que el plano de la época deja en blanco sobre manzanas heredadas (San Pablo, San Francisco en 1843) y las
  calles del plano de 1936 que cruzan manzanas heredadas (el Teatro Municipal): mecanismos 2 y 3 del diagnóstico.
- El fondo de la Universidad (56 m contra ~105 en los planos, #254): es del modelo, no del generador.
