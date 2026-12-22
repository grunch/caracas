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
| 1772 | sale 8,5 m, en la calzada | sale 2,7 m, fuera de la calzada | la cuadra y la fachada en la misma línea; la puerta da 0,7 m |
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
