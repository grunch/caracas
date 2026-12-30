# Los hitos de la Plaza Mayor y sus calles (#962 a #965)

La puerta de alineación (#961) encontró a los edificios de la plaza saliéndose a la calle o hundidos en su cuadra. Antes
de mover nada se comparó cada planta con cuatro planos, en el mismo marco: metros a lo largo del damero (este) y a través
(sur) desde el punto del hito.

| Plano | Error del calce | Qué decide |
| --- | --- | --- |
| DCN de 1936 (mosaico, 0,5 m por píxel) | 1,2 m | Dónde está cada edificio que sigue en pie y por dónde va su fachada. |
| OpenStreetMap (© colaboradores de OpenStreetMap, ODbL) | corrido unos 6 m respecto de 1936 | Solo distancias entre edificios: confirma las de 1936. |
| 1772 (*Exato mapa*) | 18,7 m | La esquina de cada edificio. No decide metros. |
| 1843 | 12,4 m | Lo mismo que el de 1772. |

De ahí salen dos errores distintos:

1. **Los hitos estaban mal puestos.** Varios iban centrados en el rótulo del plano y no en el edificio dibujado.
2. **El eje de 1772 también pasaba mal junto a la plaza.** Une los centros de los cruces, y ahí la calle se ensancha: la
   recta corre a 1 o 2 m de fachadas que el plano de 1936 fija. La cuadra se armaba a 4 m de esa recta, detrás de los
   edificios.

El arreglo no toca los cruces (moverlos correría toda la red) ni las constantes del generador. La línea de fachada leída en
1936 va en `tools/geo/referencias/1772-frentes-1936.json`, y de ella salen el lado de la cuadra de 1772
(`tools/frentes-1772-lib.mjs`, en el paso `manzanas-1772`) y los quiebres del eje que dibuja el sitio
(`con_frentes`, en `tools/geo/calles_1772.py`). El eje queda a unos 4 m de la fachada, como en las demás calles de 1772:
**no mide el ancho real de la calle**, que ninguna fuente consultada da para estos tramos.

Que la línea de 1772 fuera la de 1936 es una continuidad supuesta. Se apoya en que son los mismos solares, en las mismas
esquinas, en los planos de 1772 y 1843; no en una medida de la época.

## Ayuntamiento y Casa Amarilla (#962)

El plano de 1936 dibuja un edificio rayado, «Min. del Exterior», en la esquina de Principal: unos 49 m sobre la plaza y de
36 a 42 m de fondo, girado 1,4° respecto del damero.

- **Posición:** el modelo estaba unos 4,5 m al este y 3,5 m al sur de ese edificio. Ahora la fachada a la plaza y los muros
  norte y sur caen sobre los dibujados.
- **Tamaño:** la fachada pasa de 46 m a los 49 m del plano. El fondo pasa de 54 a 51 m, lo que cabe junto a la casa vecina
  del oeste; sigue siendo mayor que el del plano y lo que sobra queda hacia adentro.
- **Planta:** es la de los muros. Antes incluía balcones y plataforma, que vuelan sobre la calle y no la ocupan.
- **Eje:** el de 1772 pasaba a entre 0,8 y 2,2 m de la fachada. Ahora pasa a unos 4 m.

| Frente a la plaza | Antes | Con los datos publicados | Con los datos regenerados |
| --- | --- | --- | --- |
| 1772 | sale 8,5 m, en la calzada | sale 2,5 m, fuera de la calzada | la cuadra y la fachada en la misma línea; la puerta da 0,7 m |
| 1843, 1889 y 1911 | sale 8,5 m, en la calzada | sale 3,3 m, fuera de la calzada | 0,5 m en 1843 y 1889; sale 1 m en 1911 |
| 1936 y 1946 | sale 5,4 m, en la calzada | en línea (hundido 0,3 m) | sale 1,1 m |

La columna de datos regenerados sale de correr la cadena de `manzanas-1772` a `retiro-1772` en una copia desechable, sin
publicar nada: las dos esquinas del lado este de la cuadra U1772-0204 quedan a 0,0 m de la línea del plano. Los 0,7 m se
miden contra el eje, que junto al cruce de Principal va en diagonal y se acerca a la esquina.

La misma cadena, con los mismos derivados del 9 de diciembre, corrida sin este cambio y con él:

| Frente | Sin el cambio | Con el cambio |
| --- | --- | --- |
| Plaza, 1772 | sale 8,5 m, en la calzada | sale 0,7 m |
| Plaza, 1843 y 1889 | sale 7,5 m, en la calzada | 0,5 m, en línea |
| Plaza, 1911 a 1946 | sale de 6,1 a 6,3 m, en la calzada | sale de 1 a 1,1 m |
| Norte, 1772 | hundido 1 m | 0,2 m, en línea |
| Norte, 1843 y 1889 | hundido 2,4 m | hundido 1,1 m |
| Norte, 1911 a 1946 | hundido de 1,4 a 1,5 m | hundido 0,2 m, en línea |

Con los datos publicados las casas de 1772 siguen en la línea vieja: el lado nuevo de la cuadra aparece al regenerar desde
`manzanas-1772`. Lo que queda por encima de 0,5 m es la línea de las casas del generador, y no el
edificio, que está donde lo dibuja el plano de 1936.

## Catedral y Palacio Episcopal (#964)

> **El palacio ya no está en esta manzana.** El 30-12-2026 pasó a la manzana sur de la plaza, donde lo ponen los planos de
> 1843, 1889 y 1911 (`specs/08-palacio-arzobispal-por-epocas.md`). Lo que sigue sobre él queda como registro del #964.
> También se quitó el muro bajo con portada de 1772: cerraba el hueco hasta el palacio y, sin él, escondía las casas de la
> esquina de Gradillas.

El plano de 1936 dibuja la iglesia como un recuadro blanco que llega a la calle del norte, con la torre en la esquina de La
Torre. Al sur de la nave sigue un cuerpo de 49 m de fondo.

- **Posición:** la nave estaba unos 5 m al sur de la dibujada. Se corre al norte y la torre vuelve a hacer la esquina.
- **Tamaño:** el pie sur del cuerpo bajo sí estaba en su sitio, así que ese cuerpo se ensancha de 14,5 a 19 m y se alarga de
  46 a 49 m. El largo de la nave (78 m) coincide con el de OpenStreetMap.
- **Palacio:** la planta es ahora la de los muros, sin balcones, y la fachada va sobre el borde de la manzana.
- **Eje:** el de 1772 cruzaba la línea de la fachada en diagonal. Ahora corre a unos 4 m, y dobla hacia el cruce de La Torre
  en los últimos 15 m.
- **Casas del generador:** la del norte (techo 840) desaparece en todas las épocas, bajo la nave. La que quedaba entre la
  Catedral y el Palacio (techo 845) desaparece en 1772.

En ese hueco de 10,6 m va el muro bajo con portada que muestra el grabado de 1867, a continuación del cuerpo del sur. Es
una continuidad hacia atrás. Qué había detrás no lo dice ninguna fuente y queda como patio. Desde 1843 sigue ahí la casa del
generador.

| Frente | Antes | Con los datos publicados | Con los datos regenerados |
| --- | --- | --- | --- |
| Catedral a la plaza, 1772 | sale 3,7 m, en la calzada | sale 1,5 m, fuera de la calzada | sale 1,7 m, fuera de la calzada |
| Catedral al norte, 1772 | hundida 5,2 m, con el techo 840 delante | 0,2 m, en línea | 0,2 m, en línea |
| Palacio a la plaza, 1772 | sale 2,8 m, en la calzada | en línea | 0,2 m, en línea |
| Palacio al sur, 1772 | sale 1,1 m | en línea | 0,5 m, en línea |
| Catedral a la plaza, 1843 a 1946 | sale 2 m, en la calzada | sale 1 m, en la calzada | en la calzada; sale 3,1 m de 1911 a 1946 |
| Palacio a la plaza, 1843 a 1946 | sale 3,1 m, en la calzada | sale 0,7 m, en la calzada | en la calzada; sale 2,8 m de 1911 a 1946 |

La última columna sale de la misma copia desechable, con las cuatro ramas (#962 a #965) juntas. Sin ellas, en 1936 la
Catedral salía 4 m y el Palacio 5,1 m. En esos años, al norte, la Catedral queda 2,2 m hundida (12,8 m sin las ramas) y con
dos o tres casas del generador delante.

El metro y medio que le queda a la Catedral se mide en la esquina, donde el eje dobla hacia un cruce que el calce de 1772 pone unos 4 m al
este del centro de la calle de 1936. Mover ese cruce correría las cuatro manzanas que lo comparten. Desde 1843 la causa es
otra: el eje de la calle de 1936 (`C1936-1242`) pasa a 1 o 2 m de la fachada, y no por el centro de la calle que dibuja el
plano. Queda por corregir en la red de 1936.

## San Francisco y su convento (#963)

El plano de 1936 dibuja la iglesia y la Universidad a ras, con el mismo frente. OpenStreetMap y el levantamiento del
Palacio de las Academias dicen lo mismo.

- **Posición:** el hito estaba 8 m al norte de la fachada dibujada y 2 m al este de su muro. Ese costado llegaba al eje de
  la calle. Ahora la fachada va a ras del convento y el muro este, sobre el suyo, con su giro de 1,5°.
- **Convento:** no se mueve. Ya estaba en su línea.
- **Cuadra:** aquí la línea equivocada es la de 1772. La recta entre los cruces pasa 17 m delante de las dos fachadas, y el
  generador pone casas donde el plano de 1936 tiene calle, de unos 23 m. El lado norte de la cuadra pasa a la línea de las
  fachadas. El eje no se mueve: ya queda lejos de ellas.
- **Delante de las puertas:** el plano de Jesurún (1843) deja en blanco el espacio frente al convento y la iglesia. No se
  modela ningún atrio, porque ninguna fuente lo describe: es calle.

Los datos publicados todavía tienen las casas en la línea vieja, así que hasta regenerar la puerta ve el frente norte más
hundido que antes. Se registra así: manda dónde está el edificio.

| Frente | Antes | Con los datos publicados | Con los datos regenerados |
| --- | --- | --- | --- |
| Iglesia al este, 1772 | sale 8,8 m, en la calzada | sale 5,1 m, fuera de la calzada | 0,5 m, en línea |
| Iglesia al norte, 1772 | hundida 5,4 m | hundida 13,7 m | sale 1,3 m; a 17,7 m del eje |
| Convento al norte, 1772 | hundido 14,3 m | sin cambio | sale 0,8 m |
| Iglesia al norte, 1843 | hundida 2,8 m | hundida 10,9 m | 0 m, en línea |
| Iglesia al este, 1843 a 1946 | hundida 6,3 m, con casas del generador delante | hundida 9,8 m, igual | hundida de 8,9 a 9,9 m, igual |
| Iglesia al norte, 1911 a 1946 | la puerta no la marca | la puerta no la marca | hundida de 10,6 a 12,2 m, con dos casas del generador delante |

La última columna sale de la misma copia desechable, con las cuatro ramas (#962 a #965) juntas. Los frentes que
quedan mal desde 1843 se miden contra los ejes de la red de 1936 (`C1936-1147` y `C1936-1083`), que no
pasan por el medio de la calle. El edificio está donde lo dibuja el plano.

**No son casas delante de la iglesia.** Los techos que la puerta cuenta en `C1936-1147` son los de la acera de enfrente: empiezan a 17,3 m del
eje de la nave, y el muro está a 9,8 m, con unos 7,5 m de calle libre. Ese eje de 1936 pasa por dentro de la fila de enfrente. Lo que hay que
corregir es el eje, no las casas. En el frente norte (1911 a 1946) no se comprobó.

El rótulo «Convento de San Francisco» caía 18 m al oeste del convento, sobre casas. Ahora va en la crujía del norte, que el
convento comparte con la Universidad de 1889.

## San Mauricio y la Santa Capilla (#965)

El solar en blanco de la «Iglesia Santa Capilla» y el edificio que le sigue comparten el lado norte en el plano de 1936, y
la iglesia ya está sobre él.

- **Posición:** no se mueve. Pasaba 1,1 m de la línea porque la cuadra de 1772 estaba corta y su eje pasaba 2 m al sur del
  medio de la calle dibujada.
- **Cuadra y eje del norte:** las dos aceras pasan a las líneas del plano de 1936, y el eje, al medio de las dos.
- **Delante de las puertas:** hay suelo de tierra, de la fachada a la calle y de la esquina norte hasta pasar la torre. El
  atrio sale de la hipótesis gráfica de Pérez Gallego. Que fuera de tierra es una suposición de este mapa.
- **El frente oeste** sigue contando como hundido: son los 5,8 m del atrio y no se registra como arreglado.
- **La Santa Capilla** no cambia.
- **Rótulo:** caía delante de las puertas. Ahora va sobre la nave norte de la Santa Capilla, que también queda dentro de la
  planta de San Mauricio.

| Frente norte | Antes | Con los datos publicados | Con los datos regenerados |
| --- | --- | --- | --- |
| San Mauricio, 1772 | sale 1,1 m, a 2,9 m del eje | sale 1,1 m, a 4 m del eje | 0 m, en línea |
| San Mauricio, 1843 | en línea, con el techo 718 delante | igual | hundido 2,1 m, sin casas delante |

En la misma copia, sin las ramas, el de 1843 quedaba hundido 1,1 m y con dos casas delante: ahí la línea la ponen las casas
del generador, y la iglesia no se movió.
