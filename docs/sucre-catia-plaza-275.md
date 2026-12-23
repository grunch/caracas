# Avenida Sucre: de la Plaza La Libertad a la franja medida (#275)

> **Actualización.** El tramo de x 2600 a x 4200 ya tiene perfiles y mide más ([`calles-del-plano-275.md`](calles-del-plano-275.md)): la
> franja de 9,5 m termina ahora en (2838, 4530,5). Lo que sigue cuenta el paso anterior.

En la [hoja DCN de 1936](https://archive.org/details/WCWdb_18053) el rótulo «AVENIDA SUCRE» empieza en la Plaza
La Libertad, hacia (2180, 4450) del mosaico, y sigue al este por Catia
([`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md)). Hasta este cambio la franja del visor
([`corredores.md`](corredores.md), `src/corredores.js`) empezaba en x 2600. Quedaba sin dibujar el tramo entre la
plaza y ese punto, que no tenía sección medida.

## Lo medido

Lectura sobre el mosaico de 1936 (0,5 m por píxel, `fuentes/derivados/1936/mosaico-costura.tif`), cada 25 px de x
entre x 2275 y x 2575. En cada vertical se buscan las corridas de tinta (luminancia menor que 195, media de las
columnas x − 1, x y x + 1) a los dos lados de la calle. El borde norte es la línea que el plano dibuja al pie de las
casas del norte. El borde sur es el frente de las manzanas del sur. Cuando la línea se junta con el contorno de una
casa, se toma su lado hacia la calle. La anchura normal es la separación vertical por el coseno de la pendiente del
eje. La recta de mínimos cuadrados de los doce puntos medios da una pendiente de 0,214 (12,1°, coseno 0,978).

| x del mosaico | Borde norte (y) | Borde sur (y) | Punto medio (y) | Separación vertical | Anchura normal |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 2275 | 4401,5 | 4419,5 | 4410,5 | 18,0 px | 8,80 m |
| 2300 | 4407,5 | 4425,5 | 4416,5 | 18,0 px | 8,80 m |
| 2325 | 4412,5 | 4430,5 | 4421,5 | 18,0 px | 8,80 m |
| 2350 | 4417,5 | 4436,0 | 4426,8 | 18,5 px | 9,05 m |
| 2375 | 4424,0 | 4441,0 | 4432,5 | 17,0 px | 8,31 m |
| 2400 | 4428,5 | 4446,5 | 4437,5 | 18,0 px | 8,80 m |
| 2425 | 4434,0 | 4452,0 | 4443,0 | 18,0 px | 8,80 m |
| 2450 | 4438,5 | 4457,5 | 4448,0 | 19,0 px | 9,29 m |
| 2475 | 4443,5 | 4463,5 | 4453,5 | 20,0 px | 9,78 m |
| 2500 | 4449,0 | 4468,5 | 4458,8 | 19,5 px | 9,53 m |
| 2525 | 4454,0 | 4474,5 | 4464,2 | 20,5 px | 10,02 m |
| 2575 | 4464,5 | 4485,5 | 4475,0 | 21,0 px | 10,27 m |

Los doce perfiles van de 8,31 a 10,27 m, con mediana de 8,92 m. La calle se ensancha hacia el este: los seis
primeros perfiles, hasta x 2400, van de 8,31 a 9,05 m, y los seis siguientes, de 8,80 a 10,27 m. Todos caben en
los 9,5 m ± 2 m (de 7,5 a 11,5 m) que el registro ya usa para la Sucre
([`corredores.md`](corredores.md) § Alcance de las estimaciones). El que más se aparta es el de x 2375 (8,31 m), a
1,19 m de 9,5 m; el de x 2575 (10,27 m) queda a 0,77 m. La lectura de cada borde tiene un error de un píxel (0,5 m), más el del calce del mosaico.

Dos verticales no entran en la tabla:

- En **x 2550** no hay borde sur: cae en la boca de una calle transversal y la manzana del sur empieza, a ojo, en x 2562.
- En **x 2600** la corrida del borde sur se junta con la «A» de «AVENIDA», así que la lectura automática no sirve.
  A ojo, sobre el mismo recorte ampliado cinco veces, los bordes quedan hacia 4469,6 y 4490,4, unos 10,2 m.

Fuera del tramo nuevo, en **x 2625** la misma lectura da 4475,0 y 4496,5: 21,5 px, unos 10,5 m. La ficha de
evidencias anotó 8,8 m en x 2620, «leídos a ojo a tres aumentos». No coinciden. Esta lectura no cambia el tramo ya
dibujado, así que esa diferencia queda anotada y no se resuelve aquí.

## Lo decidido

- **Anchura.** Se conserva la de 9,5 m de la franja de la Sucre. Es la misma avenida y la misma entrada de
  `src/corredores.js`, y todas las secciones caben en su intervalo. Con una sola anchura la franja es hasta 1,2 m más
  ancha que el plano (x 2375) y hasta 0,8 m más angosta (x 2575).
- **Vértices.** El eje nuevo tiene dos vértices: (2275, 4411) y (2400, 4438). Ambos están a 0,5 px o menos del punto
  medio medido. De ahí la franja va en recta hasta el vértice ya existente de (2600, 4484), que no se movió.
- **Sin vértice en x 2500.** Un primer eje pasaba por el punto medio medido allí, (2500, 4459). Su borde norte tocó
  una casa del paquete en tres muestras, entre (2487, 4446) y (2494, 4448), en 1936 y en 1946. El peatón de
  `tools/medir-corredores.mjs` tiene 0,4 m de radio, y el frente de esa casa en el paquete queda hacia un píxel al sur
  de la línea norte del plano. Lo dicen las pruebas: con el mismo eje, una franja de 8,5 m todavía la toca y una de
  8 m ya no. Con el vértice en (2500, 4460) seguía tocándola. En (2500, 4461), sobre la recta hasta (2600, 4484),
  ya no la toca. Se quitó el vértice: la recta deja el eje al sur del punto medio medido, por 0,75 px en x 2425 y
  hasta 3,25 px (1,6 m) en x 2575. En x 2500 la diferencia es de 2,25 px, unos 1,1 m. En ese tramo el borde sur de
  la franja pasa la línea sur del plano por 1,5 a 2,5 px (0,75 a 1,25 m), sobre el frente de la manzana del sur,
  donde la comprobación no encuentra casas. Entre x 2275 y x 2400 el eje sigue los puntos medios, pero la franja es
  más ancha que la calle: su borde sur pasa la línea sur por 0,6 a 1,3 px y su borde norte, la línea norte, por hasta
  1,1 px. La causa es que el vértice de x 2600 ya estaba unos 4 px al sur del punto medio que da
  esta lectura (hacia 4480). Corregirlo también cambiaría el tramo ya medido, y eso queda fuera de este cambio.
- **Hasta dónde llega.** Al oeste, el eje termina en x 2275, el primer perfil con los dos bordes. Más allá hay
  una calle transversal (a ojo, de x 2252 a x 2264 en el borde sur) y después la plaza, que no es avenida.
- **Épocas.** La franja nueva sale en 1936 y se conserva en 1946 como continuidad estimada, igual que el resto de la
  Sucre. El plano de 1946 está reducido y no deja medir el ancho. El ensanche de 1952, a 26 m, queda fuera de las dos
  épocas. En 1911 no hay nada que dibujar.

## Comprobación contra las casas

`node tools/medir-corredores.mjs public/datos` con el paquete completo del release `datos-2026-12-09-5a40727`
(sha256 de `ciudad.pak` comprobado contra `manifiesto.json`) da para la Sucre 512 secciones por época, contra 426
antes del cambio. Hay cero choques en el eje y en los dos bordes, en 1936 y en 1946. Las demás franjas no
cambian. La franja nueva suma 72 triángulos a la malla de los corredores (de 1968 a 2040).

## Lo que queda de la Sucre en Catia

- De x 4200 a Agua Salud sigue sin sección medida. Allí el plano la dibuja más ancha que en el tramo ya dibujado, y
  no se midió con perfiles.
- La parte occidental de Las Tinajitas espera el ajuste de fachadas, con regeneración
  ([`las-tinajitas-275.md`](las-tinajitas-275.md)).
- El vértice de x 2600 y la lectura de x 2620 se revisaron a continuación.

## Revisión de la unión en x 2600

Releí el [mosaico DCN de 1936](https://archive.org/details/WCWdb_18053) con el umbral de 195 y las tres columnas de la tabla. Los bordes son el centro de cada corrida de tinta, medidos entre los cambios de píxel. En x 2600 usé la interpolación de los perfiles vecinos porque la pata de la A se une al borde sur.

| x | Norte | Sur | Medio |
|---:|---:|---:|---:|
| 2575 | 4464,5 | 4485,5 | 4475 |
| 2580 | 4465,5 | 4486,5 | 4476 |
| 2610 | 4471,5 | 4493,5 | 4482,5 |
| 2615 | 4472,5 | 4494,5 | 4483,5 |
| 2620 | 4474 | 4495,5 | 4484,75 |
| 2625 | 4475 | 4496,5 | 4485,75 |
| 2630 | 4476,5 | 4497,5 | 4487 |

En x 2620, con el mismo coseno de 0,978, la separación entre centros da 10,51 m y entre caras interiores de la tinta da 9,78 m. La estimación anterior de 8,8 m queda por debajo de ambas. Se conserva el ancho común de 9,5 m y su incertidumbre. El punto interpolado de x 2600 da y 4480,33. Se redondea a 4480, dos metros al norte del vértice anterior.

La recta desde x 2400 dejaría de respetar la casa descrita arriba. Se fija el paso por (2500, 4461) que ya daba la franja anterior. El otro extremo sigue en (2800, 4522). Con el paquete del 22 de diciembre de 2026, `node tools/medir-corredores.mjs public/datos` dio 514 secciones por corte y cero choques tanto en el eje como en los dos bordes de Sucre en 1936 y 1946. En 1946 la continuidad es inferida.
