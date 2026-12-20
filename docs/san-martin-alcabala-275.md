# Avenida San Martín: de la esquina de Alcabala a la franja medida (#275)

En la [hoja DCN de 1936](https://archive.org/details/WCWdb_18053) el rótulo «AVENIDA SAN MARTIN» empieza en la
esquina de Alcabala (cota «885.778», hacia (5502, 8982) del mosaico) y baja al suroeste frente a la Casa de
Maternidad ([`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md)). Hasta este cambio la franja del
visor ([`corredores.md`](corredores.md), `src/corredores.js`) cubría solo de x 5200 a x 4630, donde se habían
medido las dos secciones de unos 16 m. Quedaban sin dibujar los 150 m entre x 5200 y la esquina.

## Perfiles

Mismo método que [`san-martin-plazoleta-275.md`](san-martin-plazoleta-275.md): sobre el mosaico de 1936 (0,5 m por
píxel, `fuentes/derivados/1936/mosaico-costura.tif`; la costura no llega a estas columnas), en cada vertical se buscan
las corridas de tinta (luminancia menor que 195, con la media de las columnas x − 1, x y x + 1) y cada línea es el
medio de su corrida. Se toman las dos líneas de la calle: al norte, la que sigue de x 5210 (una sola línea, en
y 9079,5) hasta la esquina; al sur, la del frente de la Casa de Maternidad. Entre x 5295 y x 5357 el plano dibuja al
norte otra línea corta, unos 4 px más afuera, que cierra el solar de los linderos punteados: no es la de la calle y
no se toma.

| x del mosaico | Línea norte (y) | Línea sur (y) | Punto medio (y) | Separación vertical | Anchura normal |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 5210 | 9079,5 | 9106,5 | 9093 | 27 px | 12,69 m |
| 5220 | 9075,5 | 9103,5 | 9089,5 | 28 px | 13,16 m |
| 5230 | 9072 | 9100,5 | 9086,25 | 28,5 px | 13,40 m |
| 5240 | 9068,5 | 9097 | 9082,75 | 28,5 px | 13,40 m |
| 5250 | 9064,5 | 9093 | 9078,75 | 28,5 px | 13,40 m |
| 5260 | 9060,5 | 9089,5 | 9075 | 29 px | 13,63 m |
| 5270 | 9057,5 | 9085,5 | 9071,5 | 28 px | 13,16 m |
| 5280 | 9053,5 | 9082 | 9067,75 | 28,5 px | 13,40 m |
| 5290 | 9049,5 | 9078,5 | 9064 | 29 px | 13,63 m |
| 5300 | 9046 | 9074,5 | 9060,25 | 28,5 px | 13,35 m |
| 5310 | 9042,5 | 9071 | 9056,75 | 28,5 px | 13,35 m |
| 5320 | 9039 | 9066,5 | 9052,75 | 27,5 px | 12,89 m |
| 5330 | 9035 | 9063,5 | 9049,25 | 28,5 px | 13,35 m |
| 5340 | 9031,5 | 9059,5 | 9045,5 | 28 px | 13,12 m |
| 5350 | 9027,5 | 9055,5 | 9041,5 | 28 px | 13,12 m |
| 5370 | 9020 | 9048,5 | 9034,25 | 28,5 px | 13,35 m |
| 5380 | 9016 | 9044,5 | 9030,25 | 28,5 px | 13,35 m |
| 5390 | 9012,5 | 9041 | 9026,75 | 28,5 px | 13,35 m |
| 5400 | 9008,5 | 9037,5 | 9023 | 29 px | 13,60 m |
| 5410 | 9005 | 9033,5 | 9019,25 | 28,5 px | 13,36 m |
| 5420 | 9001 | 9030,5 | 9015,75 | 29,5 px | 13,83 m |
| 5430 | 8997,5 | 9026,5 | 9012 | 29 px | 13,60 m |
| 5440 | 8994 | 9022,5 | 9008,25 | 28,5 px | 13,36 m |
| 5450 | 8989,5 | 9019 | 9004,25 | 29,5 px | 13,83 m |
| 5460 | 8986,5 | 9015,5 | 9001 | 29 px | 13,60 m |

La anchura normal es la separación vertical por el coseno de la pendiente del eje (de 0,3625 a 0,3725 según el tramo: coseno
0,937 a 0,940). Los veinticinco perfiles dan de 12,69 a 13,83 m, con media 13,37 m. Faltan x 5360, donde la «T» de «MARTIN»
toca la línea norte, y de x 5470 a x 5500, donde la «N» y la esquina la tapan. Los ajustes por mínimos cuadrados de
las dos líneas tienen pendientes de 0,3729 y 0,3690 (son paralelas) y su punto medio cae en 9097,3 en x 5200, 9060,2
en x 5300, 9023,1 en x 5400 y 8986 en x 5500. La lectura de cada línea tiene un error de un píxel (0,5 m), más el
del calce del mosaico.

### La lectura anterior

Antes este documento daba tres perfiles leídos a ojo sobre una rejilla de 10 px ampliada cuatro veces: 33 px en
x 5300 (9046 y 9079), 31 px en x 5400 (9011 y 9042) y unos 29 px en x 5500, de 15,5, 14,6 y 13,7 m. Con eso la
franja quedó en 16 m. El perfil de la tinta no los confirma: en x 5300 la línea norte es la misma (9046), pero la
sur está en 9074,5 y no en 9079; en x 5400 las dos están en 9008,5 y 9037,5. La línea norte de fuera no explica la
diferencia: solo existe de x 5295 a x 5357. La lectura de [`san-martin-plazoleta-275.md`](san-martin-plazoleta-275.md)
ya había dado unos 13,4 m en x 5330 y x 5400; esta la confirma en todo el tramo.

### Lo decidido

- **13,5 m de ancho**, la media redondeada a medio metro. Los veinticinco perfiles quedan a menos de 0,9 m.
- **El eje va por el punto medio:** (5500, 8986), (5400, 9023), (5300, 9060,25) y (5200, 9096,5). Ningún perfil
  queda a más de 0,4 m del eje (el test lo acota en 0,75 m). El vértice de x 5500 sale de los ajustes: ahí no se lee
  la línea norte.
- **En x 5200 la franja termina en el vértice donde empieza la de 12 m** (`san-martin-razetti`), que también va por
  el punto medio. El escalón de 6,5 px que había entre las dos desaparece. La lectura anterior no movía ese vértice
  porque, con 16 m, el borde sur tocaba una casa del paquete en (5213, 9109). Con 13,5 m no toca ninguna.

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

**Actualización:** al suroeste de x 5200 la franja de 13,5 m ya no sigue: frente al Instituto Luis Razetti la calle
mide 12 m entre sus dos líneas y la plazoleta tiene su contorno
([`san-martin-plazoleta-275.md`](san-martin-plazoleta-275.md)).

## Comprobación contra las casas

`node tools/medir-corredores.mjs public/datos` con el paquete completo del release `datos-2026-12-19-f4bbff7`
(bajado con `npm run datos:bajar`, que lo verifica contra `manifiesto.json`) da cero choques en el eje y en los dos
bordes, en 1936 y en 1946: `san-martin`, 84 secciones por época (eran 83, con 16 m); las demás franjas y la
plazoleta, igual que antes. La primera lectura, con el release `datos-2026-12-09-5a40727`, también había dado cero
choques con 16 m. La franja tiene los mismos cuatro vértices, pero la malla baja de 42 a 30 triángulos: `franjaDeEje`
(`src/hitos/datos/tranvias.js`) parte cada tramo hasta que los lados y las diagonales caben en 18 m, y con 13,5 m
hacen falta menos trozos.

## Lo que no cambia

La fecha sigue siendo la del tramo ya medido: la franja aparece en 1936 y se conserva en 1946 como
continuidad estimada, porque el plano de 1946 está reducido y no deja medir el ancho. El ensanche de 1954, a 30 m,
queda fuera de las dos épocas. En 1911 la calle ya lleva el tranvía, sin rótulo (Razetti). No hay una lectura de su
ancho, así que no se dibuja esa época.
