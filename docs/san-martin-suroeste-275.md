# Avenida San Martín: al suroeste de la plazoleta de x 4790 (#275)

> **Actualización.** La franja llega ahora a (4333,5, 9558,5), el último punto con las dos líneas; el cruce no tiene sección que medir
> ([`calles-del-plano-275.md`](calles-del-plano-275.md)).

En la [hoja DCN de 1936](https://archive.org/details/WCWdb_18053) el rótulo «AVENIDA SAN MARTIN» baja desde la
esquina de Alcabala hacia el suroeste ([`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md)). La franja
de 16 m del visor (`san-martin` en `src/corredores.js`, [`san-martin-alcabala-275.md`](san-martin-alcabala-275.md))
terminaba en (4630, 9368) del mosaico. Más allá, [`san-martin-alcabala-275.md`](san-martin-alcabala-275.md)
anotaba que la vía «se curva hacia el sur y el plano la dibuja más angosta» y que hacía falta medirla con perfiles
propios.

## Cómo es la calle en el plano

- **De x 4950 a x 4790**, junto al Instituto Luis Razetti, la calle se abre en una plazoleta, con un quiosco.
- **Al oeste de x 4790** sigue una calle recta y angosta entre dos líneas:
  - al norte, la línea gruesa del lindero de los sembradíos;
  - al sur, una línea fina. Entre esa línea y el frente de los solares queda una faja de 3 a 4 m, sin linderos. Los
    linderos de los solares arrancan de una segunda línea con arcos, la del frente.
- **Desde x 4550 la calle se curva hacia el sur**, entre las casas, y termina en un cruce hacia x 4350. Ahí se abren
  una calle con árboles al norte y la plaza del cruce al suroeste. Entre x 4410 y x 4440 sale una calle transversal al
  sur, con un quiosco en su boca.

## Lo medido

Es la misma lectura de [`sucre-catia-plaza-275.md`](sucre-catia-plaza-275.md). Se hace sobre el mosaico de 1936
(0,5 m por píxel, `fuentes/derivados/1936/mosaico-costura.tif`), cada 25 px de x entre x 4375 y x 4790. En cada
vertical se buscan las corridas de tinta: luminancia menor que 195, con la media de las columnas x − 1, x y x + 1.

- **Borde norte**: la línea gruesa del lado norte.
- **Borde sur**: la línea fina del lado sur, y no el frente de los solares.
- **Anchura normal**: la separación vertical por el coseno de la pendiente del eje en ese punto.

| x del mosaico | Borde norte (y) | Borde sur (y) | Punto medio (y) | Separación vertical | Anchura normal |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 4790 | 9261 | 9284 | 9272,5 | 23,0 px | 10,32 m |
| 4750 | 9280,5 | 9303 | 9291,75 | 22,5 px | 10,10 m |
| 4725 | 9294 | 9316 | 9305 | 22,0 px | 9,87 m |
| 4700 | 9305,5 | 9328 | 9316,75 | 22,5 px | 10,10 m |
| 4675 | 9317 | 9340 | 9328,5 | 23,0 px | 10,38 m |
| 4650 | 9328,5 | 9351,5 | 9340 | 23,0 px | 10,38 m |
| 4625 | 9341 | 9363,5 | 9352,25 | 22,5 px | 10,16 m |
| 4600 | 9352,5 | 9375,5 | 9364 | 23,0 px | 10,38 m |
| 4575 | 9364 | 9387,5 | 9375,75 | 23,5 px | 10,61 m |
| 4550 | 9376 | 9400,5 | 9388,25 | 24,5 px | 11,06 m |
| 4525 | 9388,5 | 9417 | 9402,75 | 28,5 px | 12,06 m |
| 4500 | 9404,5 | 9435 | 9419,75 | 30,5 px | 12,90 m |
| 4475 | 9423 | 9456 | 9439,5 | 33,0 px | 12,88 m |
| 4450 | 9443,5 | 9476 | 9459,75 | 32,5 px | 12,69 m |
| 4425 | 9467 | 9496,5 | 9481,75 | 29,5 px | 11,16 m |
| 4400 | 9487,5 | 9518,5 | 9503 | 31,0 px | 11,72 m |
| 4375 | 9510 | 9539,5 | 9524,75 | 29,5 px | 11,13 m |

La pendiente es la del segmento del eje (abajo) que cruza la vertical. En la tabla quedan fuera estas verticales:

- **x 4775**: la «S» de «SAN» tapa el borde sur.
- **x 4750**: la línea fina del sur está más clara que el umbral (luminancia 197 en y 9303). Se lee igual, y la
  corrida de y 9309,5 es el arco del frente de un solar.
- **x 4550**: el borde sur se junta con una línea de la cuadrícula del mosaico, en y 9400.
- **x 4525 y x 4475**: la «A» y la «D» de «AVENIDA» quedan dentro de la calle. Se tomaron los bordes por fuera de las
  letras.
- **x 4400**: el borde sur es el lado del quiosco que hay en la boca de la calle transversal, alineado con la línea
  fina.
- **x 4350 y al oeste**: es el cruce. Al norte se abre la calle con árboles, y la vertical de x 4325 cae dentro de
  ella.

Hay dos regímenes:

- **De x 4790 a x 4550, en la recta:** diez perfiles van de 9,87 a 11,06 m.
- **De x 4525 a x 4375, en la curva:** siete perfiles van de 11,13 a 12,90 m. En una curva, la vertical corta la calle
  más en diagonal que el segmento del eje. Por eso se repitió la lectura a lo largo de la normal de la curva en cuatro
  puntos: 12,25 m en x 4500, 12,5 m en x 4475, 12,2 m en x 4450 y 11,4 m en x 4425.

La lectura de cada borde tiene un error de un píxel (0,5 m), más el del calce del mosaico.

## Lo decidido

- **Una franja nueva de 11 m, `san-martin-suroeste`.** Es la mediana redondeada. Los diecisiete perfiles caben en
  11 ± 2 m ([`corredores.md`](corredores.md) § Alcance de las estimaciones). El que más se aparta es el de x 4500
  (12,90 m), a 1,90 m. En la curva el plano da algo más, de 12,2 a 12,5 m, pero con los mismos vértices una franja de
  11,5 m ya toca la esquina de la casa del norte en x 4384 y x 4376. Una de 12 m la toca en cuatro muestras del borde norte,
  y una de 13 m, en ocho, todas entre x 4355 y x 4384. El nombre entre paréntesis no es un rótulo del plano: dice dónde queda el tramo.
- **El eje va por el punto medio medido.** Los vértices son puntos medios de la tabla. En los demás perfiles el eje
  queda a menos de 0,63 m del punto medio: el test lo acota en 0,75 m. A diferencia de la Sucre, aquí las casas del
  paquete no pisan las líneas del plano.
- **Vértices:** (4790, 9272,5), (4700, 9316,75), (4550, 9388,25), (4500, 9419,75), (4450, 9459,75), (4400, 9503),
  (4375, 9524,75) y (4355, 9537).
- **Los extremos.**
  - El este empieza en x 4790, donde la calle angosta sale de la plazoleta.
  - El oeste termina en (4355, 9537), en la boca del cruce, junto a la esquina de la casa del norte. El cruce no se
    midió.
- **La franja de 16 m termina en la plazoleta.** Su último vértice pasa de (4630, 9368) a (4790, 9288), sobre la misma
  recta que venía de (5000, 9182). Al oeste de x 4790 esa franja no seguía la calle. Su borde norte quedaba cerca del
  eje de la calle, de 4 a 5 m al sur del borde norte del plano, y la mitad sur caía sobre la faja y los jardines de los
  solares. No chocaba con ninguna casa porque las casas están retiradas. Los demás vértices no cambian.
- **La lectura anterior de x 4630.** La tabla de [`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md) da
  «15,5 m en x 4630», leído a ojo a dos aumentos. Esa medida coincide con la distancia de la línea norte (y 9338,5) a
  la de los arcos del frente de los solares (y 9372): 33,5 px en la vertical, unos 15 m en la normal. Hasta la línea
  fina de la calle son 22 px, unos 10 m. Las dos líneas están en el plano: esta lectura toma la de la calle, como en
  la Sucre.
- **La junta.** En x 4790 el eje de la franja de 16 m queda 15,5 px (unos 7 m en la normal) al sur del de la nueva.
  Las dos franjas se solapan unos 6,5 m de su anchura, así que se pasa de una a otra a pie sin hueco. Se ve un escalón
  en la boca de la plazoleta.
- **Épocas.** La franja sale en 1936 y se conserva en 1946 como continuidad estimada, igual que el resto de la San
  Martín. El plano de 1946 está reducido y no deja medir el ancho. El ensanche de 1954, a 30 m, queda fuera de las dos
  épocas. En 1911 la calle ya lleva el tranvía, sin rótulo (Razetti), pero no hay una lectura de su ancho. No se
  dibuja esa época.

## Comprobación contra las casas

`node tools/medir-corredores.mjs public/datos` con el paquete completo del release `datos-2026-12-09-5a40727`
(sha256 de `ciudad.pak` comprobado contra `manifiesto.json`) da cero choques en el eje y en los dos bordes, en 1936 y
en 1946:

- `san-martin-suroeste`: 139 secciones por época;
- `san-martin`: 200 secciones por época (eran 245, hasta x 4630).

Las demás franjas no cambian. La malla de la franja se subdivide según su largo: la nueva tiene 136 triángulos y la de
16 m, recortada, pasa de 376 a 310. En total, la malla de los corredores sube 70 triángulos (de 2214 a 2284).

## Lo que queda de la San Martín

- **El cruce de x 4350** y lo que sigue al sur y al suroeste. No se midió.
- **La franja de 16 m entre x 4790 y x 5000.** Cruza la plazoleta y su borde sur entra unos 10 m en el solar de la
  esquina, al sur de la línea fina, en x 4790. No choca con casas. No se revisó. **Actualización:** revisada en
  [`san-martin-plazoleta-275.md`](san-martin-plazoleta-275.md): de x 5200 a x 4950 la calle mide 12 m y tiene su
  franja, y la plazoleta se dibuja por su contorno.
- **La faja del lado sur**, de x 4790 a x 4550, entre la línea fina y el frente de los solares. No se dibuja: el plano
  no dice si es acera o jardín.
