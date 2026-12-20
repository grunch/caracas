# Avenida San Martín: de la esquina de Alcabala a la franja medida (#275)

En la [hoja DCN de 1936](https://archive.org/details/WCWdb_18053) el rótulo «AVENIDA SAN MARTIN» empieza en la
esquina de Alcabala (cota «885.778», hacia (5502, 8982) del mosaico) y baja al suroeste frente a la Casa de
Maternidad ([`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md)). Hasta este cambio la franja del
visor ([`corredores.md`](corredores.md), `src/corredores.js`) cubría solo de x 5200 a x 4630, donde se habían
medido las dos secciones de unos 16 m. Quedaban sin dibujar los 150 m entre x 5200 y la esquina.

## Perfiles nuevos

Lectura sobre el mosaico de 1936 (0,5 m por píxel) ampliado cuatro veces con una rejilla de 10 px. En cada vertical
se toman las dos líneas que el plano dibuja a los lados de la calle. En este tramo son el frente de los solares del
norte (con sus linderos punteados) y el de los del sur. La vertical cruza la calle en diagonal: la anchura normal es
la separación vertical por el coseno de la pendiente del eje (unos 19°, coseno 0,94).

| x del mosaico | Borde norte (y) | Borde sur (y) | Eje (y) | Separación vertical | Anchura normal |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 5300 | 9046 | 9079 | 9062 | 33 px | ≈ 15,5 m |
| 5400 | 9011 | 9042 | 9027 | 31 px | ≈ 14,6 m |
| 5500 | ≈ 8977 | ≈ 9006 | 8991 | ≈ 29 px | ≈ 13,7 m |

La lectura de cada borde tiene un error de un píxel, más el del calce del mosaico. En x 5500 los dos bordes se
leen junto a la esquina, donde la línea sur se corta con el solar de la esquina: es el perfil menos seguro. Los
perfiles de x 5300 y x 5400 caben en los 16 m ± 2 m (de 14 a 18 m) que el registro ya usa para la San Martín
([`corredores.md`](corredores.md) § Alcance de las estimaciones). El de x 5500 (≈ 13,7 m) queda 0,3 m por debajo de
ese intervalo; con un píxel de error en cada borde (≈ 0,9 m en total) podría estar dentro o fuera, así que no lo
confirma ni lo descarta. La franja conserva una sola anchura de 16 m por decisión: no hay lectura segura que pida
estrecharla en la esquina, y dejarla en 16 m no toca ninguna casa (`tools/medir-corredores.mjs`). Si una lectura
mejor de la esquina confirma el estrechamiento, ese último tramo tendría que llevar su propia anchura. No se cambió ninguno de los tres
vértices anteriores. En x 5200 la misma rejilla lee los bordes en 9081 y 9111, unos 3 m al sur del vértice
(5200, 9090). No se corrige porque moverlo hace que el borde sur toque una casa del paquete en (5213, 9109).

## Hasta dónde llega

- **Al noreste**, el eje termina en x 5500, en el borde oeste de la calle transversal de Alcabala. Un tramo de
  prueba que seguía hasta x 5560 tocó casas del paquete en los dos bordes (13 y 10 muestras por época): es la
  manzana de la esquina, que no es avenida. Más allá la vía sigue como «Sur Ocho» y su franja todavía no se dibuja
  (`vega` en `src/corredores.js`).
- **Al suroeste** la franja sigue terminando en x 4630. Más allá la vía se curva hacia el sur y el plano la dibuja
  más angosta: en x 4500 las dos líneas quedan a unos 19 px en la vertical, unos 8 a 9 m. La rotulación también es
  más chica allí. Un eje de prueba de 16 m hasta x 4300 toca casas del paquete en el borde sur entre x 4383 y x 4354.
  Con 8 m también las toca. Hace falta medir esa parte con perfiles propios antes de dibujarla, y quizás revisar las
  manzanas del sur. **Actualización:** medida en [`san-martin-suroeste-275.md`](san-martin-suroeste-275.md). Al oeste
  de la plazoleta de x 4790 la calle es angosta, de unos 10 a 12,9 m, y tiene su propia franja de 11 m. Esta franja de
  16 m termina ahora en (4790, 9288), sobre la misma recta.

**Actualización:** al suroeste de x 5200 la franja de 16 m ya no sigue: frente al Instituto Luis Razetti la calle
mide 12 m entre sus dos líneas y la plazoleta tiene su contorno
([`san-martin-plazoleta-275.md`](san-martin-plazoleta-275.md)). Esa lectura también pone en duda los perfiles de esta
tabla: en x 5330 y x 5400, de la línea norte de dentro a la línea sur hay unos 13,4 m.

## Comprobación contra las casas

`node tools/medir-corredores.mjs public/datos` con el paquete completo del release `datos-2026-12-09-5a40727`
muestra la San Martín con 245 secciones por época, contra 162 antes del cambio. Hay cero choques en el eje y en los
dos bordes, en 1936 y en 1946. La franja suma 132 triángulos a la malla de los corredores.

## Lo que no cambia

La fecha y la anchura siguen siendo las del tramo ya medido: la franja aparece en 1936 y se conserva en 1946 como
continuidad estimada, porque el plano de 1946 está reducido y no deja medir el ancho. El ensanche de 1954, a 30 m,
queda fuera de las dos épocas. En 1911 la calle ya lleva el tranvía, sin rótulo (Razetti). No hay una lectura de su
ancho, así que no se dibuja esa época.
