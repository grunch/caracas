# La calle junto a los hitos

La máscara del suelo (`tools/suelo-manzanas*.mjs`) guarda, por época, la distancia a la manzana más cercana. El visor
pinta calle hasta 12 m del borde de una manzana; más lejos, terreno desocupado, que es verde.

## Qué fallaba

El generador retira la cuadra que ocupa entera un hito, porque no lleva casas (`retiradasPorHito`,
[manzanas-hitos](manzanas-hitos.md)). Sin esa cuadra, su calle quedaba lejos de toda manzana y salía de césped: la que
va entre el Capitolio y la Universidad se veía verde en 1911, 1936 y 1946. Además, el verde de la manzana asomaba en una
franja angosta al pie de muchas fachadas.

## Qué hace ahora

1. **`conCalleDeHitos`**: es calle también lo que rodea al recinto (planta y zona reservada) de los hitos con cuadra
   propia, hasta unos 14 m. Adentro del recinto no cambia nada: claustros, jardines y plazas quedan como estaban.
2. **`sinFranjaAlPie`**: el borde de cada manzana entra 1,5 m bajo las casas y, delante de un hito, es calle la franja de
   hasta 5 m que sobra entre el borde de la manzana y su recinto.

Las plazas se despejan antes, porque su claro se busca lejos de toda manzana. En 1772 no se aplica: sus calles salen de
los ejes del plano (`soloCalles`).

## Medición

Superficie que cambia, con los mismos derivados antes y después (verde: distancia mayor que 0 o menor que −12 m):

| Época | De verde a calle (m²) | De calle a verde (m²) |
| --- | ---: | ---: |
| 1772 | 0 | 0 |
| 1843 | 180.916 | 0 |
| 1889 | 231.732 | 0 |
| 1911 | 366.452 | 0 |
| 1936 | 991.180 | 0 |
| 1946 | 1.285.160 | 0 |

Entre el 75 % y el 94 % de esa superficie, según la época, es el borde de las manzanas (los 2 m de adentro). El resto
era campo lejano: la calle de los hitos con cuadra propia.

## Quien mida manzanas con la máscara

El borde publicado está 1,5 m más adentro que el del generador, y `borde_adentro_m` lo dice por época en
`datos/suelo-manzanas*.json` (0 en 1772). La guardia de continuidad (`campoSinCorrer`, `tests/e2e/continuidad-r13.js`) lo
descuenta. Sin eso daba 21 muertes sin explicar en los datos regenerados (1 en 1889, 1 en 1911, 3 en 1936 y 16 en 1946),
casi todas de casas angostas pegadas a la calle; con las máscaras anteriores, esas mismas casas daban 0.
`tools/red-vial-corredor.mjs`, un diagnóstico manual, no lo descuenta y mide unos 3 m más por calle.

## Lo que no resuelve

- En 1843 queda una tira verde en la calle entre el convento de las Concepciones y la cuadra de la Universidad.
- Las aceras con brocal no existen en el modelo.
- El material de la calle (concreto, piedra, asfalto) se decide aparte: [pavimentos](pavimentos.md).
