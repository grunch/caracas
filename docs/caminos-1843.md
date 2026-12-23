# Los caminos de Catia y de Sabana Grande del plano de 1843 en el sitio (#270)

> **Actualización.** También se dibuja el camino de La Vega (+), solo dentro del recorte calzado, de x 6202 a x 6725: 292 m, con el eje en
> el medio de la banda blanca del plano. Las dos manzanas heredadas que lo pisaban se abren
> ([`claros-viales.md`](claros-viales.md)). El tramo que sigue hasta la + queda fuera del calce y no se dibuja.

Paso de [#270](https://github.com/grunch/caracas/issues/270). La ficha de evidencias de cada camino, por plano y por
fuente, está en [`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md); los caminos de 1889, en
[`caminos-1889.md`](caminos-1889.md); las salidas de Candelaria y del Valle de 1843, en
[`candelaria-1843.md`](candelaria-1843.md). Aquí va lo que se dibuja, cómo se leyó y qué queda.

Dos caminos: el de Catia (#757), en las secciones que siguen, y el de Sabana Grande, en
[su propia sección](#el-camino-de-sabana-grande-y). Lo que no se dibuja de ninguno, y los signos de La Guaira y La Vega,
al final.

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

## El camino de Sabana Grande (y)

### Qué se dibuja

En la época de 1843, y solo en ella, el camino junto al que el plano pone la letra **y** de la leyenda, «Camino de
Sabana Grande»:

| Camino | Eje (px del mosaico de 1936) | Largo | Desde | Hasta |
|---|---|---:|---|---|
| «Camino de Sabana Grande» (y) | (11612, 7251,2) → (11956, 7315,8) → (12058,2, 7338,5) → (12192,6, 7377) → (12472,1, 7434,3) → (12605,5, 7475,9) → (12657,4, 7499,4) → (12732,8, 7546,3) | 583 m | el primer perfil al este del puente de Anauco (f) | el último perfil que el plano de 1889 confirma, unos 50 m antes del marco del dibujo |

Es la misma franja de tierra de 4 m del hito `caminos-1843`, con su marca (`obra-vial`, en el vértice
(12058,2, 7338,5)) y su ficha de 1843.

### Cómo se leyó

**La letra.** La y está en el borde este del dibujo, hacia (4935, 2685) del facsímil, al sur de un camino de dos líneas
que corre de oeste a este hasta el marco. Siguiendo ese camino hacia el oeste se llega al puente de Anauco (f) y, del
otro lado del río, a la x de la Alcabala de Candelaria: es la continuación de la salida que dibuja #751
([`candelaria-1843.md`](candelaria-1843.md)). Entre el puente y el marco pasa entre huertas (las unidades `U1843-0203`,
`U1843-0204` y `U1843-0205` de la referencia de 1843) y, al final, por campo abierto, curvándose al sureste.

**Fuera del calce.** El plano calzado (`fuentes/derivados/1843/calzado.tif`) termina en x 11596 del mosaico, justo en
el Anauco, y el punto de control más oriental del calce está en x 10994. El camino de la y queda entero al este. Por
eso no se lee sobre el plano calzado sino en el facsímil (`fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler/original.tiff`),
y cada punto se lleva al mosaico con el calce del plano (`Calce.a_1936` de `tools/geo/calce.py`, ajustado con los 57
puntos de `tools/geo/gcp/calce-1843-nypl-jesurun-facsimil-muller-stapler.json`): es la misma proyección con que
`tools/geo/referencia_1843.py` lleva al mosaico las manzanas de 1843, así que el camino y sus huertas quedan en el
mismo marco. Al este de los puntos de control esa proyección es una extrapolación; el plano de 1889 la pone a prueba
(abajo).

**El perfil.** Un perfil por columna del facsímil (cada 15 px hasta la columna 4715 y cada 6 px desde la 4805): en la
media de tres columnas, desde una guía puesta a ojo dentro del camino, se sube y se baja hasta el primer píxel con gris
< 120. Esos son los bordes de la banda blanca entre las dos líneas, y el medio de la banda es el punto del eje. Se
descartan las columnas donde la banda mide menos de 6 px: una mancha o el rayado de una huerta dentro del camino
(columnas 4430, sobre el puente, 4535, 4550, 4565, 4580, 4610 y 4685). Entre las columnas 4715 y 4805 el camino pasa
entre las dos huertas sin línea por el norte: no hay perfil. Quedan 37 perfiles de la columna 4445 a la 4943 (la tabla
completa, ya en px del mosaico, está en `tests/unit/caminos-1843.test.js`); el eje es esa fila simplificada con
Douglas-Peucker a 3 px, ocho vértices que pasan a menos de 1,4 m de cada perfil (el test pide menos de 1,5 m). Las dos
líneas van a unos 10 px del facsímil, unos 11 m.

**La prueba de 1889.** El plano de Mestre de 1889 está calzado aparte (`fuentes/derivados/1889/calzado.tif`, p90
13,11 m) y su recorte sí llega hasta x 15838. Dibuja el mismo camino: sale de la esquina «Alcabala», cruza el Anauco y
sigue al este con doble trazo (y, en 1889, con el tranvía por el medio). Su eje, el medio de las dos líneas exteriores
en un perfil por columna cada 25 px del mosaico (gris < 150, las dos líneas a 18–28 px), está también en el test. Cada
perfil de 1843 cae a menos de 15,5 m de ese eje, por debajo de 18,27 m, el p90 del calce de 1843. En los siete perfiles
siguientes, de la columna 4949 al marco, el dibujo de 1843 se curva al sureste y el de 1889 sigue recto: la distancia
pasa de 19,1 a 38,9 m. Ahí termina la franja.

| Columna del facsímil | Borde norte (fila) | Borde sur (fila) | Medio, en el mosaico | Al eje de 1889 (m) |
|---:|---:|---:|---|---:|
| 4445 | 2631,5 | 2638,5 | (11612,0, 7251,2) | 13,4 |
| 4490 | 2629,5 | 2636,5 | (11715,9, 7268,6) | 8,1 |
| 4595 | 2628,5 | 2634,5 | (11956,0, 7315,8) | 5,3 |
| 4655 | 2629,5 | 2637,5 | (12091,7, 7348,9) | 8,9 |
| 4715 | 2633,5 | 2639,5 | (12226,7, 7384,2) | 1,9 |
| 4805 | 2631,5 | 2640,5 | (12431,2, 7425,8) | 15,5 |
| 4841 | 2632,5 | 2641,5 | (12512,5, 7445,0) | 12,9 |
| 4877 | 2637,5 | 2644,5 | (12592,3, 7470,9) | 7,6 |
| 4913 | 2645,5 | 2654,5 | (12669,8, 7507,8) | 3,4 |
| 4943 | 2656,5 | 2665,5 | (12732,8, 7546,3) | 14,9 |
| 4949 (no se dibuja) | 2660,5 | 2668,5 | (12744,8, 7556,9) | 19,1 |
| 4983 (junto al marco) | 2676,5 | 2684,5 | (12814,5, 7608,3) | 38,9 |

### Decisiones

- **Solo lo que dos planos sostienen.** Fuera del calce, la posición de 1843 es una extrapolación. Se dibuja solo donde
  el plano de 1889, calzado por su cuenta, pone el mismo camino a menos del error del calce de 1843. No es una prueba
  de que el camino no se moviera entre 1843 y 1889: es la prueba de que la extrapolación no se aparta del lugar que
  otro plano da para la misma vía más de lo que el calce de 1843 se aparta dentro de la ciudad.
- **No se cruza el Anauco.** La franja empieza en el primer perfil al este del puente (f), unos 43 m después de donde
  termina la salida de la Alcabala de Candelaria. El puente no se modela: ningún plano da su forma.
- **4 m de ancho**, como los demás caminos: las dos líneas a unos 11 m son el signo del plano, no una medida.
- **La proyección de la referencia de 1843.** Se usa `Calce.a_1936`, no el plano calzado (que es la inversa, ajustada
  aparte): dentro del recorte las dos difieren en hasta unos 4 m (en su borde este), pero fuera de él la referencia de manzanas usa la
  primera, y el camino tiene que quedar en el mismo marco que las huertas que lo bordean.
- **Nada se corta.** Ninguna agua acreditada en 1843 cruza el eje (`tramosDeVia`, R10).

### Medido

Con los datos del release `datos-2026-12-09-5a40727`:

| | Resultado |
|---|---|
| Rejilla de colisión del modo a pie en 1843 (`rejillaComoElVisor`), cada 1 m sobre el eje y a ±2, ±4, ±6 y ±12 m | 0 choques en 587 muestras sobre el eje y a ±2 m; a ±4 m, 10 de un lado y 0 del otro; a ±6 y ±12 m, las casas de las huertas que bordean el camino. En 1772, 0 en todas |
| Distancia del eje al borde (`limite`) de las manzanas del sitio en 1843 (`fuentes/derivados/epocas/manzanas-1843-informe.json`) | `U1843-0204-A0` 2,6 m, `U1843-0205-A0` 3,8 m, `U1843-0203-A0` 4,0 m (el test pide que la orilla quede a más de 0,5 m) |
| Triángulos de la franja | 82 (el hito pasa de 80 a 162) |
| R13 | el hito no tiene planta: no cambia ningún paso de datos |

El rectángulo simplificado (`poligono`) de `U1843-0205-A0` en el informe cubre la franja en unos 42 m: su borde sur
corta la esquina que la referencia dibuja junto al camino. El borde de la manzana es su `limite` (como en
`tools/geo/hitos_manzanas.py`), y ninguna casa de la rejilla cae en la franja.

## Lo que no se dibuja, y por qué

| Camino | Época | Por qué no |
|---|---|---|
| Camino de Catia más allá del signo o de la cuadrícula | 1843 | El plano calzado no lo dibuja al noroeste del signo, y al este no se separa de la cuadrícula. |
| Camino de Sabana Grande en los últimos 50 m antes del marco | 1843 | El dibujo de 1843 se curva al sureste y se aparta del de 1889 más que el p90 del calce: con la extrapolación, no se puede saber dónde estaba. |
| Puente de Anauco (f) | 1843 | Ningún plano da su forma; las dos franjas se detienen a cada lado. |
| Camino de La Guaira (z) y Puerta de La Guaira (v) | 1843 | Ubicadas en el facsímil: la z hacia (2458, 1192), en el borde norte, sobre un camino de línea punteada que baja al sur-sureste hasta la punta norte de La Pastora, y la v hacia (2472, 1253), junto a dos edificios a sus lados. Todo queda al norte del recorte calzado (que empieza en y 4136 del mosaico) y de los puntos de control (ninguno al norte de la fila 1700 del facsímil). Extrapolado con el calce, el camino cae, a ojo, unos 50 a 80 m al este del «Camino viejo de la Guaira» de 1889: no hay un segundo plano que confirme el lugar, y no se dibuja. |
| Camino de La Vega (+) | 1843 | La + está en el facsímil hacia (1782, 3665), en el marco oeste, sobre el camino de dos líneas que sale de San Juan (al oeste de la cuadra de Capuchinos, S) hacia el oeste-suroeste. El signo queda unos 540 m al oeste del recorte calzado. Desde #270 (esta rama), las manzanas de 1843 ya no tapan el camino ([abajo](#el-camino-de-la-vega-en-la-referencia-de-manzanas)). Al este todavía lo cruzan dos manzanas heredadas de 1772, y la franja no se dibuja. |

## El camino de La Vega en la referencia de manzanas

Antes de dibujar el camino de La Vega (la +) hay que despejarlo, y este paso hace solo eso: corrige las manzanas de
1843. No agrega franja, marca ni ficha.

**Por qué no se amplió el calce.** Los 57 puntos de control del calce de 1843 son esquinas con nombre que sobrevive en
1936. Ninguno está al norte de la fila 1785 del facsímil (Dos Pilitas) ni al oeste de la columna 2500 (El Aguacate).
La + está unos 720 px más al oeste y la z de La Guaira unos 600 px más al norte; a casi un metro por píxel, son de
0,6 a 1,3 km. Las esquinas del censo más cercanas no tienen pareja única en el diccionario de esquinas de 1936
(`omitidas` de `specs/auditoria-1843/controles-calce-correlacion.json`): 1 «de tío Pedrito», 2 «de la Alameda»,
5 «del padre Gusmán», 101 «de Jesús, María y José», 111 «del León», 113 y 125 «de la Quebrada de Lazarinos»,
114 «del Guarataro», 124 «de Palo grande» y 127 «de Amaro». Agrandar el recorte con los mismos puntos solo extrapola.
El plano de 1936 tampoco confirma la extrapolación: la + cae hacia (5129, 8387), unos 385 m al noroeste del extremo
de la «Sur Ocho», que la ficha da por el camino de La Vega, y la esquina 124 cae unos 95 m al norte de esa calle.
Falta una fuente que no está en el repo: un punto de control con nombre o forma que sobreviva, al oeste de San Juan o
al norte de La Pastora.

**Qué estaba mal.** El censo (`specs/auditoria-1843/censo.json`) dibujó las manzanas de los dos lados del camino con
un mismo borde, puesto sobre la banda blanca: `U1843-0306` (f de S1843-51) al norte, y `U1843-0310` (h), `U1843-0308`
(k) y `U1843-0318` (b de S1843-52, la 113) al sur. En la referencia el camino no tenía ancho.

**La lectura.** Sobre ese borde del censo, de (1950, 3700) a (2450, 3512) del facsímil, un perfil cada 3 px,
perpendicular, de ±14 px, con el gris suavizado (gaussiano de 3 px). En cada perfil, la corrida clara más larga
(gris ≥ 150) es la banda, y el primer píxel oscuro a cada lado es su línea. Se descartan los perfiles con una banda de
menos de 3,5 px o de más de 10 (una mancha, la boca de una calle) y los que se apartan más de 2 px de la mediana de
sus ocho vecinos: quedan 151 de 188. La banda mide de 3,5 a 9,5 px, con mediana de 6,5 px (unos 6 m). La línea norte,
simplificada a 0,75 px, es el nuevo borde de `U1843-0306`; la línea sur, el de las otras tres. Cada borde termina
donde su línea corta el lado contiguo del censo, así que los demás lados de cada manzana quedan donde los puso el
censo: en los lados verticales, en la x del lado; en las esquinas noreste de `U1843-0306` y de `U1843-0318`, en la
intersección del último tramo medido con el lado diagonal o el este-oeste (CodeRabbit en #784: el último perfil
quedaba a 1,06 y 3,42 px de esos lados). La revisión está en
`specs/auditoria-1843/revision-dudosas/camino-la-vega-1843.json`; uno de cada dos medios de la banda, en
`tools/geo/tests/test_camino_la_vega_1843.py`.

**Medido** con `npm run datos` en la rama (sin publicar), contra los datos con que se generó el release
`datos-2026-12-09-5a40727`. Los 76 medios de la banda del test, llevados al mosaico con el calce (de x 5505 a 6725):

| | Antes | Después |
|---|---|---|
| Medios de la banda dentro de una manzana del sitio en 1843 (una por manzana que lo tapa) | 72: `U1843-0306-A0` 26, `U1843-0308-A0` 28, `V1772-36283-0-0` 12, `U1843-0306-A1` 3, `V1772-36247-0-0` 2, `U1843-0318-A0` 1 | 14: `V1772-06557-08312-0-0` 12 y `V1772-06449-08089-0-0` 2 (las mismas dos heredadas de 1772, con los ids estables que `main` ya genera) |
| `U1843-0306-A0` / `-A1` | 46.771 m², 18 casas / 3.523 m², 6 | 45.095 m², 18 / 3.262 m², 5 |
| `U1843-0308-A0` | 32.853 m², 17 casas | 31.335 m², 17 |
| `U1843-0310-A0` | 12.847 m², 11 casas | 13.984 m², 11 |
| `U1843-0318-A0` | 9.007 m², 8 casas | 9.014 m², 8 |

`U1843-0310-A0` crece porque en el tramo oeste, donde la banda baja en V, el censo la cortaba por encima de la línea
sur. Las dos manzanas que quedan sobre el camino, al este, entre la boca de la cuadrícula y la 113, son envolventes de
parcelas del plano de 1772 («lindero inferido»). Recortarlas por el camino es el paso que sigue; después, la franja.

## La manzana del final

`U1772-0190` es una manzana que el sitio hereda en 1843 del plano de 1772; el plano de 1843 dibuja ahí solo
edificios sueltos. Este cambio no la toca (R7): la franja se detiene antes.
