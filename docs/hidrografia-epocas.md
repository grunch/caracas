# El agua por época: el cruce del camino de Petare en 1889 (#595)

[#595](https://github.com/grunch/caracas/issues/595): el sitio pinta en todas las épocas el agua que segmenta del
plano DCN de 1936 (el canal rojo de `public/plano/suelo.webp`, paso `suelo` de `tools/datos-pasos.mjs`, que el shader
lee como `uSuelo` en `src/material.js`). Con #593 esa agua decidió la geometría de una vía de 1889: la franja del
«Camino de Petare» se cortaba 2 m antes de cada orilla de una quebrada que el plano de 1889 no dibuja.

> En 1772 el agua ya es la del plano de 1772 ([cauces de 1772](cauces-1772.md), #977). Lo que sigue vale para las demás
> épocas.

Este cambio no rehace la hidrografía: es una corrección local y fechada. Registra, pasaje por pasaje, en qué épocas el
agua está **acreditada** por un plano de esa época y en cuáles es solo **referencia** (el fondo común de 1936), y solo
deja que la acreditada corte una vía. El registro y la regla están en
[`src/hidrografia-epocas.js`](../src/hidrografia-epocas.js); los tests, en
[`tests/unit/hidrografia-epocas.test.js`](../tests/unit/hidrografia-epocas.test.js).

## El mismo recorte en los tres planos

Recorte x 13950–14650, y 7750–8300 del mosaico de 1936 (350 × 275 m). En azul, el agua de la máscara del sitio
(canal rojo de `suelo.webp` > 10); en magenta, el eje del camino de Petare de 1889 y la zona del pasaje
(x 14314–14345, y 7990–8075).

| Plano | Recorte | Qué dibuja en el cruce |
|---|---|---|
| Mestre, 1889 ([Commons](https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg), dominio público), calzado `fuentes/derivados/1889/calzado.tif` (RMS 7,81 m, p90 13,11 m) | ![Mestre 1889: el doble trazo del Camino de Petare sigue continuo; ni agua ni puente en el cruce](capturas/hidrografia-1889/plano-1889.webp) | El doble trazo del camino, **continuo**. Ni agua ni puente, ni ninguna quebrada en todo el recorte (el agua azul es la del sitio, no la del plano). |
| Razetti, 1911 ([Princeton](https://maps.princeton.edu/catalog/princeton-05741v14j), «No Known Copyright»), calzado `fuentes/derivados/1911/calzado.tif` (RMS 6,89 m, p90 12,19 m) | ![Razetti 1911: una quebrada de una línea unos 50 m al oeste del pasaje, que cruza el Ferrocarril Central; el camino no se dibuja](capturas/hidrografia-1889/plano-1911.webp) | Una quebrada de una sola línea que baja de Santa Rosa de Lima, cruza el Ferrocarril Central y sigue al sur, en x 14214–14228 entre y 7980 y y 8100: **unos 50 m al oeste** del pasaje de 1936, más que el error del calce. El camino no se dibuja. |
| DCN, 1936 ([archive.org](https://archive.org/details/WCWdb_18053)), el mosaico del sitio (RMS 1,23 m) | ![DCN 1936: la quebrada rotulada Qda. Canoa en azul, que es la que segmenta la máscara del sitio](capturas/hidrografia-1889/plano-1936.webp) | La quebrada en azul, rotulada **«Qda. Canoa»**, que es la que segmenta la máscara. Ya no hay camino ahí: calles y casas nuevas. |

La posición de la quebrada de 1911 sale de un perfil por fila sobre el calzado (píxeles con gris < 110 entre
x 14100 y x 14400, cada 20 px de y 7860 a y 8160): un solo trazo de 6 a 8 px de ancho, con su medio entre x 14214 y
x 14231.

## Lo que se concluye, y lo que no

- **Acreditada en 1936.** El plano DCN dibuja y rotula la quebrada Canoa en el lugar de la máscara.
- **Referencia en 1889.** El plano de Mestre no la dibuja: el agua que el sitio pinta ahí en 1889 es la de 1936, puesta
  como fondo común. **No se borra**: que el plano no la dibuje no prueba que no hubiera agua, y Razetti dibuja una
  quebrada en la zona 22 años después. Tampoco se acredita: no se sabe por dónde corría en 1889.
- **El camino va entero.** La vía de 1889 se dibuja como la dibuja su plano, continua. Solo el agua acreditada en 1889
  la cortaría (R10), y ahí no hay.
- **El cruce queda sin documentar.** No se dibuja puente, vado ni alcantarilla, y la ficha del camino y el hito lo dicen.
  Lo que se ve, la franja de tierra pasando sobre el agua de referencia, no afirma ninguno de los tres.
- **Las demás épocas no cambian.** El camino solo vive en 1889. En 1936 nada tapa la quebrada Canoa (R10 se mantiene);
  ni el agua ni la máscara ni ningún paso de datos cambian.

Otras fuentes buscadas para el cauce en 1889, sin resultado en el repo: el plano de 1843 no llega a este sector
(su calzado termina en x 11596). Si apareciera una fuente de la época que ubique la quebrada o el cruce, va al campo
`cotejo` (o `acreditada`) del pasaje, con su enlace.

## La regla, para los próximos pasajes

`PASAJES_DE_AGUA` lleva por pasaje la zona del agua que el sitio pinta (px del mosaico), las épocas que la acreditan
con su fuente y lo cotejado en las demás. `tramosDeVia(eje, época)` corta un eje 2 m antes de cada orilla solo del
agua acreditada en esa época; `crucesDeVia` dice, cruce por cruce, si es un corte o queda incierto. El agua de la
máscara sigue siendo la misma en todas las épocas: separar el dibujo del agua por época (que una época no pinte el
agua que su plano no acredita) es otro trabajo, que pediría una máscara por época y no tiene hoy fuentes que la
sostengan fuera de este recorte.

## Capturas, `main` contra la rama

El sitio construido de cada uno (`npx vite build` y `npx vite preview`), con los datos del release vigente, en
color y en tinta, con «Nombres» y la misma cámara: `CAMINOS_GPU=1 CAMINOS_LUGAR=petare CAMINOS_EPOCA=1889,1936
node tests/e2e/capturas-caminos-1889.mjs <url> <carpeta> antes|despues`, y lo mismo con `CAMINOS_TINTA=1`. Comparadas
píxel a píxel (diferencia > 8 en gris), en 1889 cambian 6.936 píxeles en color y 2.030 en tinta; en 1936, 0 en los
dos modos.

| | 1889 antes | 1889 después | 1936 (igual antes y después) |
|---|---|---|---|
| Color | ![1889 en main: la franja del camino cortada a los dos lados de la quebrada, con un árbol en el hueco](capturas/hidrografia-1889/petare-antes-1889-color.webp) | ![1889 en la rama: la franja del camino entera, pasando sobre el agua de referencia](capturas/hidrografia-1889/petare-despues-1889-color.webp) | ![1936: la quebrada Canoa entre calles y casas, sin camino](capturas/hidrografia-1889/petare-despues-1936-color.webp) |
| Tinta | ![1889 en main, en tinta: la franja cortada en la quebrada](capturas/hidrografia-1889/petare-antes-1889-tinta.webp) | ![1889 en la rama, en tinta: la franja entera sobre la quebrada de referencia](capturas/hidrografia-1889/petare-despues-1889-tinta.webp) | ![1936 en tinta: la quebrada Canoa, sin camino](capturas/hidrografia-1889/petare-despues-1936-tinta.webp) |
