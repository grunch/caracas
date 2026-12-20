# Avenida San Martín: frente al Instituto Luis Razetti y la plazoleta de x 4790–4950 (#275)

En la [hoja DCN de 1936](https://archive.org/details/WCWdb_18053), entre la Casa de Maternidad y la calle angosta
del suroeste, la avenida San Martín pasa frente al «INSTITUTO LUIS RAZETTI» y se abre en una plazoleta. Hasta este
cambio el visor dibujaba ahí la franja de 16 m (`san-martin` en `src/corredores.js`), en línea recta de (5200, 9090)
a (4790, 9288). [`san-martin-suroeste-275.md`](san-martin-suroeste-275.md) la dejó anotada como «no se revisó»: cruza
la plazoleta en diagonal y su borde sur entra en el solar de la esquina, en x 4790.

El 16 m de ese tramo no venía de un perfil. La tabla de [`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md)
da «16 m en x 5200», leído a ojo a dos aumentos, y la lectura de [`san-martin-alcabala-275.md`](san-martin-alcabala-275.md)
en x 5200 (9081 y 9111, 30 px) toma los bordes de fuera de las dos líneas.

## Cómo es la calle en el plano

- **De x 5200 a x 4950** la calle va recta entre dos líneas finas. Al sur, la línea corre unos 5 m delante del
  edificio rayado del Instituto. Al norte, desde x 5190, el plano dibuja **dos** líneas a unos 2 m: la de fuera es el
  frente de los jardines con árboles; la de dentro sigue la línea de la calle que viene de Alcabala (en x 5210 hay
  una sola línea, en y 9079,5, y su prolongación cae en la de dentro). Entre x 5160 y x 5195 la «M» de «MARTIN»
  tapa las dos líneas.
- **De x 4950 a x 4790** la calle se abre en una plazoleta. Al norte, la línea de la calle hace una «V» en x 4930 y
  sigue en arco hacia el noroeste hasta y 9187,5 (x 4890), y baja hasta el cuello del oeste, en (4790, 9261). Al sur,
  la línea sube en curva desde el cuello del oeste, (4790, 9284), hasta el del este, (4950, 9215,5). En medio hay un
  cuadrado sin rótulo de unos 9 m de lado. [`san-martin-suroeste-275.md`](san-martin-suroeste-275.md) lo llama
  quiosco; el plano no dice qué es.
- **Al oeste de x 4790** sigue la calle angosta de 11 m (`san-martin-suroeste`).

## Lo medido

Mismo método que [`san-martin-suroeste-275.md`](san-martin-suroeste-275.md), sobre el mosaico de 1936 (0,5 m por
píxel, `fuentes/derivados/1936/mosaico-costura.tif`; la costura solo toca las columnas 9150 a 9310). En cada vertical
se buscan las corridas de tinta: luminancia menor que 195, con la media de las columnas x − 1, x y x + 1. Cada línea es
el medio de su corrida.

### La calle, de x 5150 a x 4950

| x del mosaico | Línea norte (y) | Línea sur (y) | Punto medio (y) | Separación vertical |
| ---: | ---: | ---: | ---: | ---: |
| 5150 | 9104,5 | 9129,5 | 9117 | 25 px |
| 5140 | 9108,5 | 9133,5 | 9121 | 25 px |
| 5130 | 9112,5 | 9138,5 | 9125,5 | 26 px |
| 5120 | 9116,5 | 9142,5 | 9129,5 | 26 px |
| 5110 | 9121 | 9146,5 | 9133,75 | 25,5 px |
| 5100 | 9125,5 | 9150,5 | 9138 | 25 px |
| 5090 | 9129,5 | 9155 | 9142,25 | 25,5 px |
| 5080 | 9133,5 | 9159,5 | 9146,5 | 26 px |
| 5070 | 9138 | 9163,5 | 9150,75 | 25,5 px |
| 5060 | 9142 | 9168 | 9155 | 26 px |
| 5050 | 9146,5 | 9172,5 | 9159,5 | 26 px |
| 5040 | 9150,5 | 9176,5 | 9163,5 | 26 px |
| 5030 | 9154,5 | 9180,5 | 9167,5 | 26 px |
| 5020 | 9159 | 9185 | 9172 | 26 px |
| 5010 | 9163,5 | 9189,5 | 9176,5 | 26 px |
| 5000 | 9167,5 | 9193,5 | 9180,5 | 26 px |
| 4990 | 9171,5 | 9197,5 | 9184,5 | 26 px |
| 4980 | 9175,5 | 9202 | 9188,75 | 26,5 px |
| 4970 | 9179,5 | 9206 | 9192,75 | 26,5 px |
| 4960 | 9184 | 9211,5 | 9197,75 | 27,5 px |
| 4950 | 9188,5 | 9215,5 | 9202 | 27 px |

La pendiente del eje es de 0,415 a 0,43 (coseno 0,92 a 0,924): la anchura normal va de 11,55 m (25 px) a 12,63 m
(27,5 px), con 11,7 a 12,2 m en dieciséis de los veintiún perfiles. En x 5200 las dos líneas quedan en 9083,5 y 9109,5 (26 px). La
lectura de cada línea tiene un error de un píxel (0,5 m), más el del calce del mosaico.

### La plazoleta

El contorno es la lista de puntos de `plazoletas` en `src/corredores.js`: la línea norte y la línea sur, cada 10 px
de x, por el medio de la corrida. Faltan dos lecturas, que se dejan fuera del contorno: en x 4850 la «A» de «SAN»
tapa la línea sur, y en x 4930 la línea sur se lee junto a la «N», en la corrida de 9235 a 9239. El cuadrado se leyó
por sus cuatro esquinas, ampliado seis veces: (4871,3, 9224,2), (4880,3, 9239,7), (4865,3, 9247,5) y
(4856,2, 9232); las corridas de x 4860, 4870 y 4880 caen sobre sus lados.

Calculado desde esos puntos (fórmula del área de Gauss, 0,25 m² por píxel): la plazoleta mide 2.632 m² y el
cuadrado, 76 m². De norte a sur, en x 4890, la plazoleta mide 85 px en la vertical, unos 42 m.

## Lo decidido

- **Una franja nueva de 12 m, `san-martin-razetti`,** de x 5200 al cuello este de la plazoleta. Los veintiún perfiles
  caben en 12 ± 2 m ([`corredores.md`](corredores.md) § Alcance de las estimaciones); el que más se aparta es el de
  x 4960 (12,63 m). El eje va por el punto medio: vértices (5200, 9096,5), (5100, 9138), (5000, 9180,5) y
  (4950, 9202). En los demás perfiles el eje queda a menos de 0,4 m del punto medio; el test lo acota en 0,75 m. El
  nombre entre paréntesis no es un rótulo del plano: dice dónde queda el tramo.
- **La franja de 16 m termina en x 5200,** en su vértice de siempre, (5200, 9090). Desde la esquina de Alcabala hasta
  ahí no cambia. **Actualización:** la relectura de ese tramo la dejó en 13,5 m y con su final en (5200, 9096,5), el
  primer vértice de la de 12 m ([`san-martin-alcabala-275.md`](san-martin-alcabala-275.md)).
- **La plazoleta se dibuja por su contorno,** con el mismo suelo y la misma vida que las franjas: sale en 1936 y se
  conserva en 1946 como continuidad estimada. El cuadrado del medio queda fuera del suelo y no se modela: el plano no
  da su altura ni dice qué es. La plazoleta se camina y no lleva árboles encima.
- **Las juntas.** La franja de 12 m llega al cuello este por el medio (y 9202, entre 9188,5 y 9215,5), y la de 11 m sale
  del cuello oeste por el medio (y 9272,5, entre 9261 y 9284): el contorno de la plazoleta cierra cada cuello con la
  vertical de las dos líneas. En x 5200 la franja de 12 m empieza 6,5 px al sur del final de la de 16 m; las dos se
  solapan y se ve un escalón, como en x 4790 entre la de 16 m y la de 11 m hasta ahora. **Actualización:** el
  escalón de x 5200 ya no está: las dos franjas comparten el vértice (5200, 9096,5).
- **Épocas.** Las mismas que el resto de la San Martín: 1936 y 1946. El ensanche de 1954, a 30 m, queda fuera.

## Comprobación contra las casas

`node tools/medir-corredores.mjs public/datos` con el paquete completo del release `datos-2026-12-19-f4bbff7`
(bajado con `npm run datos:bajar`, que lo verifica contra `manifiesto.json`) da cero choques, en 1936 y en 1946:

- `san-martin-razetti`: 73 secciones por época, en el eje y en los dos bordes;
- `san-martin`: 83 secciones por época (eran 200, hasta x 4790);
- la plazoleta: 635 puntos de una rejilla de 4 px dentro del contorno y fuera del cuadrado. Esta comprobación es
  nueva en `tools/medir-corredores.mjs`.

Las demás franjas no cambian. La malla de los corredores sube 107 triángulos (tope de `tests/unit/corredores.test.js`).

## Lo que queda de la San Martín

- ~~De x 5200 a la esquina de Alcabala.~~ Releído con veinticinco perfiles: la calle mide de 12,69 a 13,83 m y la
  franja pasa a 13,5 m ([`san-martin-alcabala-275.md`](san-martin-alcabala-275.md)). La diferencia no venía de la
  línea norte de fuera, que solo existe de x 5295 a x 5357, sino de la lectura a ojo de las dos líneas.
- **El cruce de x 4350** y lo que sigue al sur y al suroeste.
- **El cuadrado de la plazoleta:** qué es y si tenía volumen.
- **La faja entre la línea norte de dentro y la de fuera,** de x 5190 a x 4950: el plano no dice si es acera o jardín.
