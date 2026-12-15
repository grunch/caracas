# El camino de Catia del plano de 1843 en el sitio (#270)

Paso de [#270](https://github.com/grunch/caracas/issues/270). La ficha de evidencias de cada camino, por plano y por
fuente, está en [`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md); los caminos de 1889, en
[`caminos-1889.md`](caminos-1889.md); las salidas de Candelaria y del Valle de 1843, en
[`candelaria-1843.md`](candelaria-1843.md). Aquí va lo que se dibuja, cómo se leyó y qué queda.

## Qué se dibuja

En la época de 1843, y solo en ella, el camino que el plano de Jesurún marca con el signo del «Camino de Catia»:

| Camino | Eje (px del mosaico de 1936) | Largo | Desde | Hasta |
|---|---|---:|---|---|
| «Camino de Catia» (ȝ̃) | (6588,5, 5099,7) → (6883,6, 5480,3) → (7008,1, 5622,9) → (7086,7, 5698) → (7196,4, 5788,1) → (7264,3, 5824,9) → (7380,1, 5861,9) | 560 m | el primer trazo junto al signo | el último trazo antes de que el punteado se junte con la cuadrícula, 11 m antes de la manzana `U1772-0190` del sitio |

Es una franja de tierra de 4 m a ras del suelo (el hito `caminos-1843`,
[`src/hitos/datos/caminos-1843.js`](../src/hitos/datos/caminos-1843.js)), con el mismo mecanismo que los caminos de
1889: una losa de 15 cm que sigue el terreno, sin planta, que no retira manzanas ni casas, y que aparta los árboles
de la franja y de 2 m a cada lado, solo en 1843. Tiene su marca (`obra-vial`, sobre un vértice del eje) y su ficha de
1843 ([`src/caminos-datos.js`](../src/caminos-datos.js), [`src/caminos-fichas.js`](../src/caminos-fichas.js)).

## Cómo se leyó

**El signo.** La leyenda del plano enumera el «Camino de Catia» como «id. de Catia», con un signo que la
transcripción da como de lectura dudosa: una z (o ʒ) con tilde, ȝ̃
([`specs/auditoria-1843/leyenda.json`](../specs/auditoria-1843/leyenda.json)). Sobre el plano calzado
(`fuentes/derivados/1843/calzado.tif`, en los píxeles del mosaico de 1936; RMS dejando uno fuera 12,41 m, p90 18,27 m,
57 puntos de control), ese signo aparece una sola vez, al noroeste de la ciudad, hacia (6545, 5065): una z con un
trazo horizontal encima. Es la misma forma que la leyenda.

**El punteado.** Del signo sale hacia el sureste una línea punteada **sencilla**. Se distingue de la cuadrícula
proyectada del plano, que también es punteada, porque las líneas de la cuadrícula corren todas casi de oeste a este
(a menos de 20°) y esta baja en diagonal (de 45° a 55° junto al signo a unos 25° al final). Lectura: los píxeles con gris
< 120 en la caja (6450, 4950)–(7750, 6050), agrupados en trazos (componentes conexas de 15 a 400 píxeles), de los que se
quedan los alargados (largo > 8 px y más de 2,5 veces el ancho) con rumbo de 25° a 70°. Quedan 28 trazos en fila, de
(6588,5, 5099,7) a (7380,1, 5861,9); la tabla completa está en `tests/unit/caminos-1843.test.js`. El eje es esa fila
simplificada con Douglas-Peucker a 3 px: siete vértices, que pasan a menos de 1,3 m del centro de cada trazo (el test
pide menos de 1,5 m).

**El final.** Hacia x 7380 el punteado se curva y se junta con una línea de la cuadrícula; de x 7420 al este queda una
sola línea punteada que llega al edificio rayado grande de (7570, 5905). Desde ahí no se puede separar el camino de la
cuadrícula, así que la franja termina en el último trazo propio, (7380,1, 5861,9). Hacia el noroeste, más allá del
signo, el plano calzado no dibuja el camino.

## Decisiones

- **Solo lo que el plano dibuja.** El camino entra en 1843 y solo donde el punteado se distingue. No se prolonga
  hacia Catia ni hacia la ciudad.
- **4 m de ancho.** El plano dibuja el camino con una sola línea punteada, que no tiene ancho, y ninguna fuente da el
  ancho de este camino. Se usa el mismo núcleo que los caminos de 1889 y las salidas de 1843 (`ANCHO_CAMINO_M`). Lo
  dicen el hito, la marca y la ficha.
- **No se identifica con otra vía.** El camino de Catia de 1772 (L1772-0076, no aprobado para generar) corre unos
  125 m más al sur a la altura de x 7000; la carretera de La Guaira estaba en obra en 1843 (1837–1845) y ninguna fuente
  dice qué tramo estaba abierto. Si este punteado es el uno, la otra o ninguno queda como duda en la ficha y en el
  catálogo.
- **Nada se corta.** Ninguna agua acreditada en 1843 cruza el eje (`tramosDeVia`, R10): se dibuja entero.
- **Al final de `HITOS`**, como los demás hitos nuevos, para no correr las semillas de los de arriba.

## Medido

Con los datos del release `datos-2026-12-09-5a40727`:

| | Resultado |
|---|---|
| Rejilla de colisión del modo a pie en 1843 (casas del paquete y plantas de hitos, `rejillaComoElVisor`), cada 1 m sobre el eje y a ±2, ±4, ±6 y ±12 m | 0 choques en 568 muestras de cada línea; lo mismo en 1772 y 1889 |
| Distancia de la orilla a las manzanas del sitio en 1843 más cercanas (`fuentes/derivados/epocas/manzanas-1843-informe.json`) | `U1772-0190` 9,2 m, `U1772-0008` 20,6 m, `U1843-0095-A0` 33,2 m, `V1772-39089-0-0` 63,3 m, `U1843-0091-A0` 83 m (medido en los vértices del eje y de cada manzana; el test pide más de 4 m) |
| Triángulos de la franja | 80 |
| R13 | el hito no tiene planta: no entra en la tabla de hitos y manzanas ni cambia ningún paso de datos |

La medición de rendimiento y las capturas van en el PR.

## Lo que no se dibuja, y por qué

| Camino | Época | Por qué no |
|---|---|---|
| Camino de Catia más allá del signo o de la cuadrícula | 1843 | El plano calzado no lo dibuja al noroeste del signo, y al este no se separa de la cuadrícula. |
| Camino de La Guaira (z) y Puerta de La Guaira (v) | 1843 | La v queda fuera del calce con la hoja de 1936 (`issue-267-equipamientos.md`). La z se ve junto a ella, en el borde norte del dibujo, pero nadie leyó su posición: sigue como pista abierta. |
| Camino de La Vega (+) | 1843 | La leyenda lo enumera con una cruz; nadie ubicó el signo en el dibujo, que termina por el oeste en x 6202, cerca del eje de 1772 (x 5923 a 6332). |
| Camino de Sabana Grande (y) | 1843 | La letra no está ubicada. La salida de Candelaria hacia el Anauco, que va en esa dirección, ya se dibuja (#751). |

## La manzana del final

`U1772-0190` es una manzana que el sitio hereda en 1843 del plano de 1772; el plano de 1843 dibuja ahí solo
edificios sueltos. Este cambio no la toca (R7): la franja se detiene antes.
