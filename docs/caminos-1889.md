# Los caminos de salida del plano de 1889 en el sitio (#270)

> **Actualización.** El camino de La Guaira llega ahora a (7868,7, 4300), 614 m, donde termina su doble trazo: la manzana
> `U1843-0011-A0`, que lo tapaba, sale de 1889 ([`claros-viales.md`](claros-viales.md)). La orilla queda a 3,85 m de `U1843-0008-A0`.

Primer paso de [#270](https://github.com/grunch/caracas/issues/270) que llega al sitio. La ficha de evidencias de
cada camino y alcabala, por plano y por fuente, está en [`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md);
aquí va lo que se dibuja, cómo se leyó y qué queda.

## Qué se dibuja

En la época de 1889, y solo en ella, los dos caminos que el plano de Mestre dibuja **fuera de la ciudad**:

| Camino | Eje (px del mosaico de 1936) | Largo | Desde | Hasta |
|---|---|---:|---|---|
| «Camino viejo de la Guaira» | (7585, 3105) → (7650, 3400) → (7720, 3700) → (7791, 4000) → (7817, 4100) | 511 m | el borde norte de la hoja | 13 m antes de la manzana `U1843-0011-A0` del sitio |
| «Camino de Petare» | (14202, 8011,5) → (14306, 8027,3) → (14354, 8034,6) → (14410, 8043,3) → (14473, 8053) | 137 m | el este de la última manzana del plano (`M1889-0174-A0`) | donde el plano deja de dibujar el doble trazo |

Cada uno es una franja de tierra de 4 m a ras del suelo (el hito `caminos-1889`,
[`src/hitos/datos/caminos-1889.js`](../src/hitos/datos/caminos-1889.js)), con el mismo mecanismo que las vías de
tren y de tranvía: una losa de 15 cm que sigue el terreno, sin planta, que no retira manzanas ni casas. Cada camino
tiene su marca (`obra-vial`, sobre un vértice de su eje) y su ficha de 1889
([`src/caminos-datos.js`](../src/caminos-datos.js), [`src/caminos-fichas.js`](../src/caminos-fichas.js)).

## Cómo se leyó

Sobre el plano de 1889 calzado (`fuentes/derivados/1889/calzado.tif`, en los píxeles del mosaico de 1936; RMS dejando
uno fuera 7,81 m, p90 13,11 m), un perfil por fila (La Guaira, cada 40 px) o por columna (Petare, cada 50 px): los
píxeles oscuros (gris < 130) en una ventana de ±30 px alrededor del eje, agrupados en líneas. Las dos líneas del
doble trazo y su medio:

| Camino | Perfil | Línea 1 | Línea 2 | Medio |
|---|---|---:|---:|---:|
| La Guaira | y 3120 | x 7577,0 | x 7593,5 | x 7585,3 |
| La Guaira | y 3400 | x 7642,0 | x 7658,5 | x 7650,3 |
| La Guaira | y 3680 | x 7706,5 | x 7722,5 | x 7714,5 |
| La Guaira | y 3960 | x 7774,5 | x 7789,0 | x 7781,8 |
| La Guaira | y 4080 | x 7803,0 | x 7817,5 | x 7810,3 |
| Petare | x 14250 | y 8009,0 | y 8029,0 | y 8019,0 |
| Petare | x 14350 | y 8024,0 | y 8044,5 | y 8034,3 |
| Petare | x 14450 | y 8040,0 | y 8060,0 | y 8050,0 |

Las doce secciones de La Guaira y las cinco de Petare están en `tests/unit/caminos-1889.test.js`, que comprueba que
el eje pasa a menos de 1,5 m del medio de cada una. En Petare se mide contra el eje entero, que es también la franja
dibujada (§ Decisiones). El doble trazo de La Guaira mide unos 8 m de línea a línea y el
de Petare unos 10 m. El de Petare termina en x 14473 (el último perfil con las dos líneas es x 14470; en x 14480 ya
no hay ninguna).

La línea sola que sigue de x 14473 al borde del dibujo, hacia (14950, 8198), y que la lectura de #525 daba como la
vía, cierra por el sur la casa que el plano dibuja junto al doble trazo: es un lindero. No se dibuja, y la ficha de
evidencias se corrigió.

## Decisiones

- **Solo lo que el plano dibuja fuera de la ciudad.** Dentro de la ciudad el camino es una calle, y las calles del
  sitio ya son el espacio entre manzanas. Un camino entra en una época solo si el plano de esa época lo dibuja, y solo
  donde lo dibuja: ni la franja de La Guaira sube más allá del borde de la hoja, ni la de Petare sigue al rótulo.
- **4 m de ancho.** El plano dibuja las dos líneas a 8 y 10 m, pero ese es su signo, no una medida, y ninguna fuente
  da el ancho de estos caminos. Se usa el núcleo de calzada con que el sitio ya dibuja las calles de 1772
  (`NUCLEO_M` de `src/shader/calles.js`), que tampoco es una medida. Lo dicen el hito, la marca y la ficha.
- **Se corta antes de las manzanas del sitio.** La franja de La Guaira se detiene en y 4100: más al sur el eje entra
  en `U1843-0011-A0`, una manzana que el sitio hereda del plano de 1843 y que el plano de 1889 no dibuja (ahí solo
  tiene el camino y «la Represa»). Corregir esa manzana es otro trabajo (R7); este no la toca.
- **El agua de otra época no corta el camino (#595).** La franja de Petare cruza un cauce que el sitio pinta entre
  x 14314 y x 14345 (el canal rojo de `public/plano/suelo.webp`): es la «Qda. Canoa» del plano de 1936, que el sitio
  pinta en todas las épocas como fondo común. El plano de 1889 dibuja el doble trazo continuo y no dibuja ahí ni agua ni
  puente, así que en 1889 esa agua es solo referencia y no corta la franja. Solo cortaría el agua acreditada en 1889
  (R10), que ahí no hay; el cruce queda sin documentar, sin puente ni vado. El cotejo de los planos y la regla, en
  [`hidrografia-epocas.md`](hidrografia-epocas.md). (Hasta #595 la franja se cortaba 2 m antes de cada orilla.)
- **Sin árboles encima.** El hito reserva la franja y 2 m a cada lado (`sinArboles`), solo en 1889: los árboles del
  campo que caían sobre el camino faltan en esa época y vuelven en 1911.
- **Marcas `obra-vial`.** Como los puentes, la marca nombra la vía y su punto va sobre ella; R9 no le pide un
  edificio.

## Medido

En todas las épocas, rama contra `main` (09973d13), con los datos del release `datos-2026-12-05-5d5bf49`:

| | `main` | Rama |
|---|---|---|
| `node tools/techos-bajo-hitos.mjs` | 125 plantas, 331 pares hito-época, 0 con casas debajo | Igual, filas idénticas (el hito no tiene planta) |
| Casas del sitio en 1889 con techo a menos de 2 m de la orilla de la franja | — | 0 (la más cercana: 7 m del eje en La Guaira, 16,7 m en Petare) |
| Franja sobre el agua del sitio (canal rojo de `suelo.webp` > 10) | — | 0 m de agua acreditada en 1889; Petare cruza la quebrada Canoa de 1936, solo referencia en 1889 (#595, [`hidrografia-epocas.md`](hidrografia-epocas.md)) |
| Distancia de la orilla a las manzanas del sitio en 1889 más cercanas a cada camino (`U1843-0008-A0`, `U1843-0011-A0`, `M1889-0174-A0`) | — | 4,9 m a `U1843-0008-A0`, la menor; más de 4 m en las tres (test, medido en los vértices del eje y de cada manzana) |
| Distancia a las vías de tren y tranvía de 1889 | — | 142 m (Central) la menor |
| `node tests/e2e/medir-rendimiento.mjs --gpu`, dos corridas (sitio construido) | casas 4870/4918 ms · heap 242/257 MB · triángulos centro 5.372.234 · 8,4/8,6 ms por cuadro | casas 4915/4872 ms · heap 257/242 MB · triángulos centro 5.372.634 (+400) · 8,4/8,5 ms por cuadro |
| Build (`tools/rendimiento/presupuesto-build.mjs`), kB gzip | entrada 261,6 · workers 296,1 | entrada 261,7 · workers 297,1 (topes 262 y 299) |

R13: el hito no tiene planta, así que no entra en la tabla de hitos y manzanas ni cambia ningún paso de datos
(`hitosConPlanta()` da 125 hitos en las dos). Las capturas de las seis épocas, en color, con «Nombres» y la misma cámara, en
[`capturas/caminos-1889/`](capturas/caminos-1889/) (`<camino>-antes-<año>` de `main`, `<camino>-despues-<año>` de la
rama). Para repetirlas: el sitio construido de cada uno servido con `npx vite preview`, y
`CAMINOS_GPU=1 node tests/e2e/capturas-caminos-1889.mjs <url de main> <carpeta> antes` y lo mismo con la url de la
rama y `despues` (sin `CAMINOS_GPU` usa SwiftShader); el script saca PNG, que aquí se pasaron a WebP (calidad 78).
Comparadas píxel a píxel, solo 1889 cambia (9.832 píxeles
distintos en La Guaira y 17.437 en Petare; 0 en las otras cinco épocas de cada una).

| | 1889 antes | 1889 después |
|---|---|---|
| La Guaira | ![1889 en main: campo verde con árboles al norte de La Pastora, sin camino](capturas/caminos-1889/la-guaira-antes-1889.webp) | ![1889 en la rama: la franja de tierra del Camino viejo de La Guaira baja recta hasta las casas de La Pastora, con su cartel](capturas/caminos-1889/la-guaira-despues-1889.webp) |
| Petare | ![1889 en main: campo con árboles y una quebrada al este de la ciudad, sin camino](capturas/caminos-1889/petare-antes-1889.webp) | ![1889 en la rama de #593: la franja de tierra del Camino de Petare, cortada a los dos lados de la quebrada, sin árboles encima y con su cartel (desde #595 va entera: hidrografia-epocas.md)](capturas/caminos-1889/petare-despues-1889.webp) |

## Lo que no se dibuja, y por qué

| Camino o alcabala | Época | Por qué no |
|---|---|---|
| Camino de La Guaira | 1772 | El eje L1772-0077 está «inspeccionado y no aprobado para generación», en un sector de calce débil, y corre unos 125 m al este del de 1889. |
| Camino de La Guaira, La Vega | 1843 | Sus signos (la z y la +) ya están ubicados en el dibujo, pero caen fuera del calce del plano con la hoja de 1936 ([`caminos-1843.md`](caminos-1843.md)). Los de Catia y Sabana Grande sí se dibujan en 1843 (mismo documento); la salida de Candelaria hacia el Anauco y el acceso a la Alcabala del Valle, desde #751 ([`candelaria-1843.md`](candelaria-1843.md)). |
| Camino de La Guaira | 1911 | El plano dibuja ahí una calle edificada (San Rafael, Medina, Puerta de Caracas), de 25 a 50 m al oeste del eje de 1889 (lectura a ojo); al norte, la hoja se acaba. |
| Carretera de La Guaira («Camino de la Guayra») | 1889 | El plano solo dibuja la vía dentro del caserío de Las Tinajitas; el rótulo va sobre papel en blanco. |
| Camino del Valle | 1889 | El doble trazo se separa del cerco de la estación (unos 10 m de línea a línea, con el rótulo adentro), pero su lugar es una extrapolación del calce: el punto de control más cercano está a unos 430 m, al norte del Guaire, y los planos de 1911 y 1936 ponen la salida en otro lugar ([`camino-valle-270.md`](camino-valle-270.md)). |
| Camino de Petare más allá de x 14473 | 1889 | El plano solo pone el nombre. |
| Caminos de 1936 y 1946 | 1936, 1946 | Son calles del plano, y el sitio ya las tiene. |
| Alcabalas | todas | Ningún plano dibuja un edificio de alcabala; en 1889–1946 son nombres de esquina. |

## Lo que queda

Estado al 15-12-2026 (los puntos de la primera versión que ya entraron, con su PR):

- Las alcabalas como marcas: la de Candelaria de 1843 (la x) y las esquinas «Alcabala» de 1889 a 1946, como nombres
  de lugar (clase `sector`), en `src/caminos-datos.js` (#743); la del Valle (la w) la trajo #575.
- La carretera de La Guaira en 1911 (la vía ocre de Las Tinajitas por Agua Salud hacia Catia): `salida-agua-salud`,
  en [`corredores.md`](corredores.md) (#717).
- Sigue pendiente el camino del Valle: la vía ya se separa del cerco (#270, [`camino-valle-270.md`](camino-valle-270.md)), pero falta un punto de control al sur del Guaire en el calce de 1889, lo que obliga a regenerar los datos.
- Sigue pendiente la manzana `U1843-0011-A0`, que el sitio pone en 1889 donde el plano de 1889 solo dibuja el camino:
  corregirla pide regenerar los datos (R7).
