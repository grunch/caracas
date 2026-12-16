# Avenida Sucre: al oeste de la franja de Las Tinajitas (#275)

En la [hoja DCN de 1936](https://archive.org/details/WCWdb_18053) la avenida Sucre sigue al oeste de la franja de
Las Tinajitas ([`las-tinajitas-275.md`](las-tinajitas-275.md)), entre las manzanas `M5-2066-A0` (norte) y
`M5-2085-A0` (sur). Esa franja, de 12,5 m, empieza en (6960, 5640) del mosaico. El ensayo que la llevaba a x 6827
con la misma anchura tocó las casas del paquete en 30 muestras de borde, así que ese tramo quedó sin dibujar. La
ventana x 6827–6960 ya se había estudiado: la distancia mínima entre las plantas 8446 y 8468 es de 12,44 m, y una
franja de 12,5 m necesita 13,30 m de luz.

## Lo medido

Es la misma lectura de [`sucre-catia-plaza-275.md`](sucre-catia-plaza-275.md) y
[`sucre-agua-salud-275.md`](sucre-agua-salud-275.md). Se hace sobre el mosaico de 1936 (0,5 m por píxel,
`fuentes/derivados/1936/mosaico-costura.tif`). En cada vertical se buscan las corridas de tinta: luminancia menor
que 195, con la media de las columnas x − 1, x y x + 1. Aquí hay una diferencia: por el medio de la calle pasa un
lindero de parroquia, una línea de puntos rojos. Sus píxeles no cuentan como tinta cuando el rojo supera al verde en
35 o más.

- **Borde norte**: el frente de las casas del norte.
- **Borde sur**: el frente de las casas del sur.
- **Lectura de cada borde**: para una línea suelta (hasta 4 px), el centro de su corrida. Si la línea es más gruesa,
  porque se junta con el contorno de una casa, se toma el píxel de tinta del lado de la calle, corrido un píxel hacia
  dentro.
- **Anchura normal**: la separación vertical por el coseno de la pendiente del eje en ese punto (unos 16°).

| x del mosaico | Borde norte (y) | Borde sur (y) | Punto medio (y) | Separación vertical | Anchura normal |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 6825 | 5587,5 | 5613 | 5600,25 | 25,5 px | 12,21 m |
| 6850 | 5595,5 | 5621 | 5608,25 | 25,5 px | 12,21 m |
| 6875 | 5603 | 5628,5 | 5615,75 | 25,5 px | 12,24 m |
| 6900 | 5611 | 5636,5 | 5623,75 | 25,5 px | 12,24 m |
| 6925 | 5617,5 | 5643,5 | 5630,5 | 26 px | 12,48 m |
| 6950 | 5624,5 | 5650,5 | 5637,5 | 26 px | 12,52 m |

Los seis perfiles van de 12,21 a 12,52 m. La lectura de cada borde tiene un error de un píxel (0,5 m), más el del
calce del mosaico.

La misma lectura, cada 5 px de x 6820 a x 6975, da 32 verticales (aquí con una sola pendiente, la de 16,4°). Treinta miden de 11,75 a 13,19 m. El de
13,19 m, en x 6835, es el único que pasa de 13 m al oeste de x 6955. Las otras dos, x 6880 y x 6885, caen en el
entrante del frente norte que ya anotaba [`las-tinajitas-275.md`](las-tinajitas-275.md): ahí el borde norte se va
unos 10 px al norte y miden 18,2 y 19,9 m. De x 6955 a x 6975, ya en la franja de 12,5 m, miden de 12,71 a 12,95 m.

## Lo decidido

- **Una franja propia, de 11 m.** Es una entrada nueva de `src/corredores.js`, `sucre-tinajitas-oeste`, como las de
  El Nacimiento y Alcabala. La franja de 12,5 m de Las Tinajitas no cambia.
- **11 m y no 12,5 m.** Las casas del paquete dejan al peatón de `tools/medir-corredores.mjs` (0,4 m de radio) un
  paso de 24,75 px en la vertical donde más se acercan (x 6895, x 6905 y x 6915), unos 11,9 m de anchura normal. Una franja de 11 m necesita 23 px
  en la vertical. Con los mismos vértices, una de 11,25 m ya toca una casa en el borde norte, en (6902, 5614), y una
  de 11,5 m toca otras tres en el borde sur, entre x 6873 y x 6892. Los seis perfiles caben en 11 ± 2 m
  ([`corredores.md`](corredores.md) § Alcance de las estimaciones): el que más se aparta es el de x 6950
  (12,52 m), a 1,52 m. En la lectura cada 5 px, el de x 6835 (13,19 m) queda a 2,19 m, fuera de ese margen.
- **El eje se corre al sur.** El paso que dejan las casas del paquete está de 0,6 a 1,4 m al sur del punto medio del
  plano: las casas del norte entran en la calle que dibuja el plano. El eje sigue ese paso. Queda entre 0,49 y
  1,13 m al sur del punto medio medido. El test lo acota: nunca al norte del punto medio, ni a más de 1,5 m al sur.

  | x | 6825 | 6850 | 6875 | 6900 | 6925 | 6950 |
  | --- | ---: | ---: | ---: | ---: | ---: | ---: |
  | Eje − punto medio (m) | 1,13 | 0,88 | 0,85 | 0,49 | 0,75 | 0,75 |
- **Vértices**: (6825, 5602,5), (6870, 5616), (6925, 5632), (6950, 5639) y (6960, 5640). El último es el primero de
  la franja de Las Tinajitas, así que las dos empalman sin salto en el eje.
- **Al oeste empieza en x 6825.** Es el primer perfil limpio. Entre x 6795 y x 6815 una calle transversal abre el
  frente norte y en x 6800 la línea sur se junta con la esquina de una casa. Más al oeste la calle cambia de
  dirección y de anchura: allí empieza el tramo de (6400, 5420), donde el frente de `M5-1898-A0` no coincide con el
  plano ([`las-tinajitas-275.md`](las-tinajitas-275.md)).
- **Épocas.** La franja sale en 1936 y se conserva en 1946 como continuidad estimada, igual que el resto de la Sucre.
  El plano de 1946 está reducido y no deja medir el ancho. El ensanche de 1952 queda fuera de las dos épocas.

## Comprobación contra las casas

`node tools/medir-corredores.mjs public/datos` con el paquete completo del release `datos-2026-12-09-5a40727`
(sha256 de `ciudad.pak` comprobado contra `manifiesto.json`) da cero choques en el eje y en los dos bordes, en 1936
y en 1946: `sucre-tinajitas-oeste` tiene 41 secciones por época. Las demás franjas no cambian. La nueva suma 46
triángulos a la malla de los corredores (de 2168 a 2214).

## Lo que queda de la Sucre en Las Tinajitas

- **El tramo de (6400, 5420)**, más al oeste: el frente de `M5-1898-A0` acaba de 5 a 6 m al norte de lo que dibuja
  el plano. Corregirlo pide trazar el perímetro edificado y regenerar ([`las-tinajitas-275.md`](las-tinajitas-275.md)).
- **Entre x 6825 y ese tramo** no hay perfiles medidos.
- **La anchura de la franja**: es 1,2 a 1,5 m más angosta que lo que dibuja el plano, porque las casas del paquete
  pisan la calle. Llevarla a 12,5 m pide correr esas casas, y eso también pide regenerar.
