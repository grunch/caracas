# Avenida Sucre: de x 4200 hacia Agua Salud (#275)

> **Actualización.** La casa que entraba en la calle entre x 4200 y x 4221 se recorta ([`claros-viales.md`](claros-viales.md)) y la franja
> empieza en (4200, 4906), sin hueco ([`calles-del-plano-275.md`](calles-del-plano-275.md)). Lo que sigue cuenta el paso anterior.

En la [hoja DCN de 1936](https://archive.org/details/WCWdb_18053) el rótulo «AVENIDA SUCRE» sigue al este de la franja
medida hacia Agua Salud, con las letras «S U C R E» entre x 4100 y x 4670 del mosaico
([`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md)). Hasta este cambio la franja del visor
([`corredores.md`](corredores.md), `src/corredores.js`) terminaba en x 4200. Ese tramo no tenía sección medida:
[`sucre-catia-plaza-275.md`](sucre-catia-plaza-275.md) anotaba que el plano lo dibuja más ancho.

## Lo medido

Es la misma lectura de [`sucre-catia-plaza-275.md`](sucre-catia-plaza-275.md). Se hace sobre el mosaico de 1936
(0,5 m por píxel, `fuentes/derivados/1936/mosaico-costura.tif`), cada 25 px de x entre x 4225 y x 4675. En cada
vertical se buscan las corridas de tinta: luminancia menor que 195, con la media de las columnas x − 1, x y x + 1.

- **Borde norte**: la línea al pie de las manzanas del norte, que el plano rotula «El Nacimiento» y «Alcabala».
- **Borde sur**: la línea del frente de las manzanas del sur.
- **Lectura de cada borde**: para una línea suelta, el centro de su corrida. Si la línea se junta con el contorno de
  una casa, se toma el píxel de tinta del lado de la calle, corrido un píxel hacia dentro.
- **Anchura normal**: la separación vertical por el coseno de la pendiente del eje en ese punto.

| x del mosaico | Borde norte (y) | Borde sur (y) | Punto medio (y) | Separación vertical | Anchura normal |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 4225 | 4898 | 4921 | 4909,5 | 23,0 px | 11,43 m |
| 4275 | 4904 | 4927,5 | 4915,75 | 23,5 px | 11,68 m |
| 4325 | 4909 | 4935 | 4922 | 26,0 px | 12,91 m |
| 4350 | 4911 | 4937 | 4924 | 26,0 px | 12,91 m |
| 4375 | 4913 | 4939 | 4926 | 26,0 px | 12,95 m |
| 4400 | 4915 | 4941 | 4928 | 26,0 px | 12,96 m |
| 4425 | 4916,5 | 4943 | 4929,75 | 26,5 px | 13,21 m |
| 4450 | 4919 | 4945 | 4932 | 26,0 px | 12,96 m |
| 4475 | 4921 | 4947 | 4934 | 26,0 px | 12,96 m |
| 4500 | 4923,5 | 4948 | 4935,75 | 24,5 px | 12,24 m |
| 4550 | 4927,5 | 4953 | 4940,25 | 25,5 px | 12,74 m |
| 4600 | 4924,5 | 4957,5 | 4941 | 33,0 px | 16,37 m |
| 4625 | 4928,5 | 4960,5 | 4944,5 | 32,0 px | 15,87 m |
| 4650 | 4932,5 | 4963,5 | 4948 | 31,0 px | 15,37 m |
| 4675 | 4936,5 | 4968 | 4952,25 | 31,5 px | ≈ 15,6 m |

Cuatro verticales no entran en la tabla:

- **x 4250**: la corrida del borde sur se junta con la «U» de «SUCRE».
- **x 4525**: la del borde sur se junta con la «R».
- **x 4300**: cae en la boca de una calle transversal. La manzana del norte termina hacia x 4298 y la siguiente empieza
  hacia x 4318.
- **x 4575**: cae en la boca de otra calle transversal, al oeste de la manzana de «Alcabala».

Hay dos regímenes:

- **De x 4225 a x 4550**, frente a «El Nacimiento», once perfiles van de 11,43 a 13,21 m, con mediana de 12,91 m. Los
  dos primeros, al oeste de la calle de x 4300, son más angostos (11,4 y 11,7 m).
- **De x 4600 a x 4675**, frente a «Alcabala», cuatro perfiles van de 15,37 a 16,37 m, con mediana de 15,7 m. El
  ensanche viene sobre todo del norte: la manzana de «Alcabala» queda hasta 7 px (3,5 m) al norte de la prolongación
  de la línea norte, más cerca de su esquina oeste.

La lectura de cada borde tiene un error de un píxel (0,5 m), más el del calce del mosaico.

## Lo decidido

- **Dos tramos, cada uno con su anchura.** Una sola anchura no cabe en ±2 m de los dos regímenes
  ([`corredores.md`](corredores.md) § Alcance de las estimaciones). Por eso son dos entradas nuevas de
  `src/corredores.js`, como la de Las Tinajitas:
  - `sucre-nacimiento`, de 12 m, de x 4225 a x 4580;
  - `sucre-alcabala`, de 16 m, de x 4580 a x 4650.

  Los nombres entre paréntesis son los rótulos de barrio que el plano pone sobre las manzanas del norte. La franja de
  9,5 m (`sucre`) no cambia.
- **12 m y no 13 m en El Nacimiento.** Las casas del paquete pisan la línea norte del plano, como se explica abajo, y
  el eje tiene que correrse al sur. Cuanto más ancha la franja, más pasa su borde sur la línea sur del plano. Con
  12 m la pasa entre 0,29 y 2,5 m: el máximo es en x 4225, y de x 4325 a x 4550 no llega a 1,7 m. Su borde norte
  queda entre 1 y 2,9 m dentro de la línea norte. Con 13 m, el borde sur pasaría 0,5 m más. Los once perfiles caben en 12 ± 2 m: el que más se aparta es el de x 4425 (13,21 m), a
  1,21 m. Con los mismos vértices, una franja de 12,5 m ya toca casas en siete muestras del borde norte, entre x 4344
  y x 4476, y una de 13 m, en 28, entre x 4230 y x 4476.
- **16 m en Alcabala.** Es la mediana redondeada. Los tres perfiles del tramo caben en 16 ± 2 m: el que más se
  aparta es el de x 4650 (15,37 m), a 0,63 m.
- **El eje se corre al sur.** Con el peatón de `tools/medir-corredores.mjs` (0,4 m de radio), las casas del paquete
  llegan de 2 a 5,5 px (de 1 a 2,75 m) al sur de la línea norte del plano entre x 4225 y x 4475. Para no tocarlas, el
  eje de El Nacimiento queda entre 0,66 y 2,25 m al sur del punto medio medido, y el de Alcabala, entre 0,5 y
  0,79 m. El test lo acota: el eje nunca queda al norte del punto medio, ni a más de 2,5 m al sur.

  | x | 4225 | 4275 | 4325 | 4350 | 4375 | 4400 | 4425 | 4450 | 4475 | 4500 | 4550 | 4600 | 4625 | 4650 |
  | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
  | Eje − punto medio (m) | 2,25 | 1,82 | 1,54 | 2,00 | 2,11 | 2,19 | 2,25 | 2,06 | 2,00 | 1,72 | 0,66 | 0,79 | 0,64 | 0,50 |
- **Vértices.**
  - El Nacimiento: (4225, 4914), (4290, 4921), (4350, 4928), (4395, 4932), (4475, 4938) y (4580, 4943).
  - Alcabala: (4580, 4940) y (4650, 4949).

  Los dos tramos se juntan en la calle transversal de x 4580, con un salto de 3 px (1,5 m) en el eje.
- **Al oeste empieza en x 4225 y no en x 4200.** Entre x 4200 y x 4221 el paquete tiene un trozo de casa que, con el
  radio del peatón, baja hasta y 4902: unos 3,5 m al sur de la línea norte del plano (hacia 4895). Una franja de 12 m
  que empezara en el vértice ya existente, (4200, 4913), lo toca en cinco muestras del borde norte. Quedan 12,5 m sin franja nueva entre el final de la de 9,5 m y el
  principio de esta. Arreglarlo es corregir esa casa, y eso pide regenerar.
- **Al este termina en x 4650.** Entre x 4660 y x 4670 el paso que dejan las casas del paquete al peatón es de 15 a
  15,5 m. Una franja de 15 m que llega a x 4675 toca el borde sur en cuatro muestras, entre x 4657 y x 4669. Más al
  este, desde x 4700, la avenida se abre en el cruce de Agua Salud, con calles al norte y al sur, y sigue al sureste
  ([`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md), lectura de 1946). No se midió.
- **Épocas.** Las dos franjas salen en 1936 y se conservan en 1946 como continuidad estimada, igual que el resto de la
  Sucre. El plano de 1946 está reducido y no deja medir el ancho. El ensanche de 1952, a 26 m, queda fuera de las dos
  épocas. En 1911 no hay nada que dibujar aquí: la carretera ocre de Razetti es otra franja (`agua-salud`).

## Comprobación contra las casas

`node tools/medir-corredores.mjs public/datos` con el paquete completo del release `datos-2026-12-09-5a40727`
(sha256 de `ciudad.pak` comprobado contra `manifiesto.json`) da cero choques en el eje y en los dos bordes, en 1936
y en 1946:

- `sucre-nacimiento`: 98 secciones por época;
- `sucre-alcabala`: 19 secciones por época.

Las demás franjas no cambian. Las dos nuevas suman 128 triángulos a la malla de los corredores (de 2040 a 2168).

## Lo que queda de la Sucre en Catia

- **Entre x 4200 y x 4225**: hay que corregir la casa del paquete que entra en la calle. Pide regenerar.
- Al este de x 4840 falta resolver la bifurcación. La curva anterior se mide abajo.
- **La parte occidental de Las Tinajitas** espera el ajuste de fachadas, con regeneración
  ([`las-tinajitas-275.md`](las-tinajitas-275.md)).
- **El vértice de x 2600 y la lectura de 8,8 m en x 2620** quedan por revisar juntos
  ([`sucre-catia-plaza-275.md`](sucre-catia-plaza-275.md)).
- **El vértice de x 4200**, (4200, 4913), queda unos 7 px al sur del punto medio que da esta lectura en esa vertical
  (bordes en 4894 y 4917,5). Es por la misma casa del paquete. No se movió.

## La curva entre Alcabala y Agua Salud

La lectura de la [hoja DCN de 1936](https://archive.org/details/WCWdb_18053) continúa unos 98 m al este. Se usó el mismo mosaico, con la misma escala y criterio de tinta. La [ficha de la hoja](../fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1/ficha.json) identifica al Ministerio de Obras Públicas y al archivo de la Universidad de Alberta. La licencia queda sin confirmar. Solo se incluyen medidas y capturas del visor.

La distancia entre bordes se proyecta sobre la normal al eje local. En un vértice interior se usa el segmento de llegada. Por eso, en x 4650 y x 4675 la lectura vertical coincide con la tabla anterior y la distancia normal cambia con la pendiente. Un desplazamiento positivo del eje indica sur. Se redondea a dos decimales para reproducir el cálculo, con el mismo margen de un píxel por borde y el error del calce.

| x | Norte | Sur | Ancho normal (m) | Eje menos medio (m) |
|---:|---:|---:|---:|---:|
| 4650 | 4932,5 | 4963,5 | 15,37 | 0,50 |
| 4670 | 4936 | 4966,5 | 14,61 | 0,00 |
| 4675 | 4936,5 | 4968 | 15,09 | 0,25 |
| 4725 | 4945 | 4982 | 18,00 | 1,00 |
| 4735 | 4949,5 | 4982,5 | 16,19 | 0,72 |
| 4765 | 4956,5 | 4991 | 16,93 | −0,22 |
| 4775 | 4959 | 4990,5 | 15,46 | 0,25 |
| 4790 | 4962,5 | 4998,5 | 17,16 | −0,25 |
| 4810 | 4970,5 | 5003,5 | 15,45 | 0,25 |
| 4820 | 4974,5 | 5005,5 | 14,85 | 0,25 |
| 4840 | 4978,5 | 5012 | 16,15 | 0,38 |

Entre x 4650 y x 4685, una sección de 16 m invade las casas. En x 4665 quedan unos 15,1 m libres en vertical contando el radio del peatón. Se dibujan 14 m, dentro de la tolerancia de 2 m en los tres perfiles. El frente sur termina bajo la última letra del rótulo y vuelve en la esquina de x 4725. Se interpola el borde entre ambas esquinas siguiendo el frente norte. La junta de x 4685 es una decisión del modelo. El plano no fija el lugar exacto donde cambia el ancho.

Desde esa junta se representan 16 m hasta x 4840. En x 4725 el perfil de esquina llega al límite de tolerancia. Se deja fuera la bifurcación y el giro de la vía del sur. La continuidad en 1946 es una estimación. No se atribuyen estos anchos a 1911 ni a los ensanches posteriores.

Con el paquete completo de 22 de diciembre, el control de eje y bordes de `tools/medir-corredores.mjs` da 16 y 49 secciones libres por época. El barrido adicional de cada segmento a intervalos de hasta 1/16 m y con 81 posiciones transversales dio cero choques en 128 466 consultas por época. Las dos nuevas franjas añaden 34 y 82 triángulos. Los cambios de ancho comparten dirección para evitar aberturas.
