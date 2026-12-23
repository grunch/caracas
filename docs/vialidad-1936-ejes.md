# El eje de 1936 de cada tramo: por qué el sitio ensancha las calles predecesoras (#269)

Primera entrega de #269 después de la revisión de #527, que dejó nueve tramos donde el sitio deja la calle que
precedió a una avenida de 6 a 10 m más ancha que el plano de 1936
([`prioridades/vialidad.md`](prioridades/vialidad.md) § Correcciones y revisiones pendientes). Aquí se mide de
dónde sale ese ancho de más, se mide el mismo efecto en toda la red de 1936 y se deja escrito el arreglo. Esa
primera entrega no cambiaba el generador; la segunda hace el paso 1 del arreglo (los ejes de 1936 centrados en
`calles-nuevas`) y lo mide en las seis épocas: § Paso 1, hecho.

## Las causas

Las calles del generador son las de hoy: la red de OpenStreetMap partida en tramos de esquina a esquina
(`tools/geo/caras.py`). Un tramo «estaba en 1936» si el 60 % de su eje cae a menos de 3 m de calle del plano de
1936, y **desde ese eje de hoy** se reserva la calzada de 1936:

- `tools/geo/vectorizar.py` deja libre una banda de 7 m alrededor de cada eje de 1936 (`de_1936`:
  `2 · RETIRO_MINIMO_M` más un píxel por lado, ±3,5 m), aunque el plano dibuje casas ahí. Las casas de 1936 que
  caen en la banda no existen para el generador, y las manzanas nuevas de 1936 (`M5-…`) son la envolvente de esas
  casas (`tools/geo/manzanas_modernas.py`).
- Las cuadras salen de las caras de esa red, metidas 3 m adentro de sus ejes.

Donde el eje de hoy corre sobre la fachada de la calle de 1936, la reserva se come las casas de ese lado. Pasa en
las avenidas ensanchadas después de 1946, porque el ensanche se llevó un lado más que el otro, y pasa en casi toda
la red: el eje de OpenStreetMap llevado al mosaico de 1936 queda corrido unos metros respecto de la calle del plano.

La otra causa no tiene que ver con el eje: **las manzanas heredadas** (`U1772-…`, `V1772-…`, `U1843-…`,
`M1889-…`, `M4-…`) llegan a 1936 con la forma que les dio su plano, y donde el plano de 1936 dibuja la fachada más
adelante el sitio sigue con la vieja ([`calles-1936-manzanas.md`](calles-1936-manzanas.md) § Lo que no resuelve
ya lo anotaba como «cuadras corridas por el calce»).

## Los nueve tramos, medidos

Con `tools/geo/ejes_1936.py` (abajo, cómo correrlo). En cada tramo, perfiles perpendiculares al
eje de 1936 más cercano cada 4 m (±16 m del centro del tramo) y la mediana de cada lado:

- **Plano**: la calle libre del plano, de fachada a fachada (lo que no es casa, patio ni edificio público de la
  segmentación, `clases-costura.png`). No es el ancho entre cordones: el plano dibuja el cordón y muchas casas
  quedan detrás, con la acera o un retiro delante.
- **Casas 1936**: entre las casas del vectorizado de 1936 (`ciudad-1936.json`), ya sin lo que borró la reserva.
- **Manzanas**: entre las manzanas que dibuja el sitio en 1936 (`manzanas-1936-informe.json`, el contorno que usa el
  suelo). En 1946 dan lo mismo en los nueve: ninguna de esas manzanas cambia entre 1936 y 1946.

| Tramo de hoy | Centro (px) | Plano | Casas 1936 | Manzanas 1936 | De más | Por la reserva | Por la manzana | Casas y patios del plano en la reserva (±40 m), eje de hoy → centrado | Causa |
|---|---|---:|---:|---:|---:|---:|---:|---|---|
| [Urdaneta](capturas/vialidad-1936-ejes/urdaneta-1.webp) | (10932, 6809) | 7 m | 8 m | 21,5 m | 14,5 m | 1 m | 13,5 m | 40 → 40 m² | Manzana heredada del sur, 13 m detrás |
| [Urdaneta](capturas/vialidad-1936-ejes/urdaneta-2.webp) | (7805, 6238) | 8 m | 14 m | 20,75 m | 12,75 m | 6 m | 6,75 m | 440 → 38 m² | Las dos: el eje de hoy corre 2 m dentro de las casas del norte |
| [Fuerzas Armadas](capturas/vialidad-1936-ejes/fuerzas-armadas.webp) | (10513, 5134) | 7,25 m | 8,75 m | 27,75 m | 20,5 m | 1,5 m | 19 m | 105 → 64 m² | Manzanas heredadas de 1889 a los dos lados |
| [Baralt](capturas/vialidad-1936-ejes/baralt-1.webp) | (7952, 8626) | 5,75 m | 11,75 m | 18,12 m | 12,38 m | 6 m | 6,38 m | 489 → 148 m² | Las dos: el eje de hoy corre sobre la fachada oeste |
| [Baralt](capturas/vialidad-1936-ejes/baralt-2.webp) | (8015, 8335) | 6 m | 10,5 m | 20 m | 14 m | 4,5 m | 9,5 m | 371 → 144 m² | Las dos |
| [Lecuna](capturas/vialidad-1936-ejes/lecuna-1.webp) | (11740, 8645) | 11,5 m | 18,75 m | 19,25 m | 7,75 m | 7,25 m | 0,5 m | 350 → 32 m² | La reserva: el eje de hoy corre sobre la fachada norte |
| [Lecuna](capturas/vialidad-1936-ejes/lecuna-2.webp) | (11267, 8563) | 19,25 m | 19 m | 19,75 m | 0,5 m | −0,25 m | 0,75 m | 43 → 0 m² | **Ninguna**: entre fachadas el plano deja 19 m (las casas del sur quedan detrás del cordón) |
| [Sucre](capturas/vialidad-1936-ejes/sucre-1.webp) | (6974, 5640) | 12,75 m | 17,5 m | 18,5 m | 5,75 m | 4,75 m | 1 m | 378 → 348 m² | La reserva de la calzada sur de hoy |
| [Sucre](capturas/vialidad-1936-ejes/sucre-2.webp) | (6840, 5622) | 11,75 m | 17,75 m | 19,25 m | 7,5 m | 6 m | 1,5 m | 388 → 333 m² | La reserva de la calzada sur de hoy |

Valen ±1 m (perfiles cada 0,25 m sobre un plano de 0,5 m por píxel, y la mediana de hasta nueve perfiles). Las
cifras salen de [`mediciones/vialidad/ejes-1936.json`](mediciones/vialidad/ejes-1936.json) (`nueve_tramos`), que
guarda además la mediana de cada lado del eje. En las capturas, sobre el plano de 1936: en azul el eje de hoy, en
verde el eje centrado y en rojo el contorno de las manzanas del sitio en 1936.

Lo que dice la tabla:

- **La reserva del eje de hoy** pone de 4,5 a 7,25 m de más en seis de los nueve (las dos de la Baralt, la segunda
  de la Urdaneta, la primera de la Lecuna y las dos de la Sucre).
- **Las manzanas heredadas** ponen de 6,38 a 19 m en cinco (las dos de la Urdaneta, la Fuerzas Armadas y las dos
  de la Baralt), sumado a la reserva en tres de ellos.
- **La segunda de la Lecuna** no es más ancha entre fachadas. La revisión de #527 midió ahí 14 m, que es la calle
  entre cordones; el sitio sigue a las casas.
- En la Sucre, la avenida de hoy tiene dos calzadas sobre una sola calle de 1936. La calzada norte se centra; la
  sur no se deja medir con confianza (dispersión de 4,6 m en un tramo de más de 500 m) y su reserva sigue borrando
  casas del lado sur.

## La red entera de 1936

El mismo perfil, en los 2.486 tramos que el generador da por existentes en 1936 (sin los 13 trazados verificados
de `calles-historicas.json`, que no se tocan):

| | |
|---|---:|
| Tramos de 1936 que se dejan medir (casas a los dos lados, al menos el 60 % de los perfiles) | 696 |
| De esos, con el eje de hoy corrido de 1 a 8 m y la medida estable (`es_fiable`) | 548 tramos, 57,8 km |
| Desvío mediano de esos 548 | 3,25 m |
| Corridos 2 m o más / 3 m o más / 5 m o más | 444 / 322 / 108 tramos |
| Que no se corren porque, centrados (ellos o el nudo que mueven), dejarían un cruce sin nudo (sobre todo dos calzadas de hoy sobre una calle de 1936) | 61 |
| Casas y patios del plano que borra la reserva con la red de hoy (los edificios públicos no: `vectorizar.py` arma antes sus techos enteros) | 280.774 m² |
| Lo mismo con los ejes centrados | 191.619 m² (un 32 % menos) |
| Caras de la red de 1936 (las cuadras), red de hoy y red centrada | 406 y 406 |

Lo que queda con los ejes centrados son sobre todo las calles de menos de 7 m entre fachadas (la banda es más ancha
que la calle) y los tramos que no se dejan medir. Se miraron a ojo, sobre el plano, los nueve tramos y ocho de los
tramos corridos 4 m o más, elegidos al azar (semilla fija, entre los 186 de una corrida anterior que revisaba menos cruces;
hoy son 171; [captura](capturas/vialidad-1936-ejes/muestra-al-azar.webp), azul el eje de hoy y
verde el centrado): en los ocho el eje de hoy corre sobre una fachada o pegado a ella, y el centrado cae dentro de la
calle del plano, cerca del medio. Los demás no se revisaron uno por uno.

## El arreglo

1. **El eje de 1936 por tramo.** Hecho: § Paso 1, hecho. En el paso `calles-nuevas`, después de `clasificar` y `completar`,
   `centrar_sin_cruces` lleva cada tramo de 1936 a la calle del plano y deja anotado `desvio1936_m`. Los nudos
   quedan en el cruce de los ejes corridos de sus tramos, así que la red sigue anudada y conserva sus caras
   (comprobado arriba: 406 y 406); el tramo que, corrido, dejaría un cruce sin nudo (por él o por el nudo que mueve) se queda como estaba, y los nudos de los
   trazados verificados no se mueven. Con eso la reserva
   de `vectorizar.py`, las caras de las cuadras y el núcleo de calzada (`nucleosDeCalzada`) salen del eje de 1936.
2. **Las dos calzadas de hoy.** Donde una avenida de hoy tiene dos calzadas sobre una sola calle de 1936 (la Sucre y
   buena parte de los 61 tramos sin correr), el eje de 1936 es uno: hay que reconocer el par y dejar uno solo en la red de 1936.
   No está hecho.
3. **Las manzanas heredadas en 1936.** Una regla aparte: en 1936 la heredada crece hasta la fachada del plano de
   1936 donde el plano la dibuja más adelante (como R7: lo edificado sigue al plano), sin pasar del núcleo de
   calzada del eje de 1936. Es la causa de la Urdaneta, la Fuerzas Armadas y la mitad de la Baralt. Hecho: § Paso 3, hecho
   (no crece la heredada: lo que falta hasta la fachada es una manzana del plano, con casas).

## Paso 1, hecho: los ejes centrados en `calles-nuevas`

`tools/geo/calles_nuevas.py` llama a `ejes_de_1936` (`tools/geo/ejes_1936.py`): mide cada tramo de 1936 contra el
plano y corre los que tienen medida fiable con `centrar_sin_cruces`. `tramos.json` sale con **487 tramos corridos**
(los 548 fiables menos los 61 que dejarían un cruce sin nudo) y con las mismas 406 caras. Como `tramos.json` es la
entrada de `vectorizar`, de los pasos de las épocas y de los retiros, se regeneraron **todos los pasos desde
`calles-nuevas`** (los 26 que `npm run datos` dio por viejos, de `calles-nuevas` a `creditos`) sobre una copia de los derivados de `/disco/dev/caracas-datos`
del 4 de diciembre de 2026 (las firmas de su código son las de `main` `c37e8570`), y se midió antes y después. Las
cifras están en [`mediciones/vialidad/ejes-1936-centrados.json`](mediciones/vialidad/ejes-1936-centrados.json).

**La reserva.** Las casas y patios del plano que borra la reserva de `vectorizar.py` bajan de 280.774 m² a
191.619 m² (un 32 % menos, lo que se había previsto). `vectorizar` da 7.936 manzanas y 39.907 techos en 1936
(antes, 7.953 y 39.582): dentro del 2 % de `tools/datos-esperados.json`.

**Por época** (manzanas de `retiro<año>/manzanas-<año>-informe.json` emparejadas por su contorno: iguales si
coinciden en más del 99,9 %; casas en pie de `ciudad.pak`, con los hitos puestos; R13, la tabla de
`tools/hitos-manzanas-tabla.mjs`):

| Época | Manzanas | Iguales · cambian · salen · entran | m² de manzanas | Casas en pie | R13: cruces · retiradas |
|---|---:|---|---:|---:|---|
| 1772 | 253 → 251 | 219 · 27 · 7 · 5 | 2.015.833 → 2.019.000 | 3.131 → 3.142 | 16 · 1 → 16 · 1 |
| 1843 | 396 → 393 | 346 · 42 · 8 · 5 | 2.633.358 → 2.640.087 | 4.124 → 4.127 | 21 · 2 → 21 · 2 |
| 1889 | 477 → 475 | 424 · 45 · 8 · 6 | 2.985.344 → 2.991.567 | 4.663 → 4.666 | 34 · 6 → 34 · 6 |
| 1911 | 856 → 853 | 683 · 151 · 22 · 19 | 3.542.123 → 3.561.440 | 5.698 → 5.693 | 58 · 23 → 56 · 22 |
| 1936 | 7.231 → 7.231 | 6.663 · 525 · 43 · 43 | 6.078.606 → 6.112.193 | 15.211 → 15.243 | 89 · 52 → 87 · 52 |
| 1946 | 10.670 → 10.677 | 10.083 · 535 · 52 · 59 | 6.420.200 → 6.453.175 | 18.901 → 18.959 | 132 · 86 → 131 · 87 |

`node tools/techos-bajo-hitos.mjs` da 0 pares antes y después. Los árboles pasan de 112.710 a 113.901.

**Las manzanas sobre la calzada.** Lo que las manzanas de 1911, 1936 y 1946 dejan dentro de ±3 m del eje de 1936
**centrado** baja en 1936 y 1946 y queda igual en 1911: 108.241 → 103.295 m² (1936), 109.913 → 104.848 m² (1946),
113.464 → 113.105 m² (1911). Contra el eje de hoy sube (131.436 → 152.534 m² en 1936), que es lo esperado: las manzanas
llegan ahora a la fachada del plano donde el eje de hoy corría sobre ella.

**Los nueve tramos**, con el mismo perfil (`ejes_1936.py --descomponer` sobre los datos regenerados; en 1946 dan lo
mismo que en 1936):

| Tramo de hoy | Plano | Casas 1936 | Manzanas 1936 | De más | Por la reserva | Por la manzana |
|---|---:|---:|---:|---:|---:|---:|
| Urdaneta (10932, 6809) | 7 m | 8 m | 21,5 m | 14,5 m | 1 m | 13,5 m |
| Urdaneta (7805, 6238) | 8 m | 14 → 8,5 m | 20,75 → 21 m | 12,75 → 13 m | 6 → 0,5 m | 6,75 → 12,5 m |
| Fuerzas Armadas (10513, 5134) | 7,25 → 7,5 m | 8,75 → 8,38 m | 27,75 → 28,5 m | 20,5 → 21 m | 1,5 → 0,88 m | 19 → 20,12 m |
| Baralt (7952, 8626) | 5,75 m | 11,75 → 9,25 m | 18,12 m | 12,38 m | 6 → 3,5 m | 6,38 → 8,88 m |
| Baralt (8015, 8335) | 6 m | 10,5 → 8 m | 20 m | 14 m | 4,5 → 2 m | 9,5 → 12 m |
| **Lecuna (11740, 8645)** | 11,5 m | 18,75 → 12,75 m | **19,25 → 13,12 m** | **7,75 → 1,62 m** | 7,25 → 1,25 m | 0,5 → 0,38 m |
| Lecuna (11267, 8563) | 19,25 → 18,5 m | 19 m | 19,75 → 19,5 m | 0,5 → 1 m | −0,25 → 0,5 m | 0,75 → 0,5 m |
| Sucre (6974, 5640) | 12,75 m | 17,5 → 17,25 m | 18,5 → 19,5 m | 5,75 → 6,75 m | 4,75 → 4,5 m | 1 → 2,25 m |
| Sucre (6840, 5622) | 11,75 m | 17,75 → 17 m | 19,25 → 19,5 m | 7,5 → 7,75 m | 6 → 5,25 m | 1,5 → 2,5 m |

Lo que dice:

- **La Lecuna (11740, 8645) queda arreglada**: el sitio la deja 1,62 m más ancha que el plano (antes, 7,75 m).
- **En la segunda de la Urdaneta y las dos de la Baralt** la reserva borra menos (lo que pone de más baja de 6 a
  0,5 m en la Urdaneta y de 6 y 4,5 a 3,5 y 2 m en la Baralt), pero **el sitio no cambia**: lo que se ve en 1936 es
  la manzana heredada, que no depende de las casas. Ahí el ancho de más del sitio queda en manos del paso 3, y en la
  Baralt la reserva todavía pone de 2 a 3,5 m en las casas de 1936.
- **La Sucre** no mejora: su calzada sur sigue sin correr (paso 2). La Fuerzas Armadas y la segunda de la Lecuna se
  mueven menos que el error de la medida (±1 m).

Capturas del sitio, `main` a la izquierda y la rama a la derecha, desde arriba y en la misma cámara
(`tests/e2e/capturas-ejes-1936.mjs`): los nueve tramos en 1936 y una vista general por época, en
[`capturas/vialidad-1936-ejes/paso-1/`](capturas/vialidad-1936-ejes/paso-1/).

**Lo que cambia fuera de 1936.** Las cuadras de 1772 (`V1772-…`) y las manzanas de 1911 (`M4-…`) también salen de
la red y de la reserva, y los ids de las cuadras son su posición: un cambio de la red los renumera, y el id siembra
las casas. Por eso cambian de forma, salen o entran el 15 % de las manzanas de 1772, el 22 % de las de 1911 y
entre el 6 y el 8 % de las de 1936 y 1946, y se resiembran casas en todas las épocas, aunque los totales se mueven
poco. Se miraron a ojo, sobre el plano de cada época, tres de las que más cambian (capturas de trabajo, fuera del
PR): junto a la quebrada de Catuche (1772, cerca de (8100, 6950)) y en la manzana de Toro (1911, (8370, 5700)) las
piezas que caen sobre la quebrada cambian de recorte sin quedar mejor ni peor; en Candilito (1911, (11180, 6920)) la
manzana del norte de la plaza queda peor (§ Candilito, arreglado). Las demás no se revisaron una por una.

## Candilito, arreglado: una casa en la calle no estira la manzana

En 1911, la manzana del norte de la plaza de la Candelaria (Candilito, (11180, 6920)) quedó después del paso 1 tapando
la calle del norte de la plaza y 388 m² de la plaza, y a 4 m del eje de la calle del oeste (la calle mide 8,75 m de
fachada a fachada en el plano de 1936: la manzana entraba 0,4 m). No era el quiebre del eje, como se anotó al cerrar
el paso 1: el quiebre existe (el nudo de arriba de esa calle se mueve 3,1 m y el tramo 6,25 m, porque el tramo corto
que también llega al nudo no se deja medir y lo frena), pero solo achica la esquina de la cara.

La causa es una casa genérica de las épocas anteriores (la agrega el paso `epocas`, en pie desde 1843 en
`ciudad-epocas.json`) que cae sobre la calle del oeste de 1936, (11036–11056, 6928–6950). Las
manzanas nuevas de 1911, 1936 y 1946 (`M4-…`, `M5-…`, `M6-…`, `tools/geo/manzanas_modernas.py`) son la envolvente
convexa de las casas de cada cara de la red de 1936, recortada 3 m adentro de sus ejes, y cada casa va a la cara donde
cae su punto representativo. Con el eje de hoy, sobre la fachada este, esa casa caía en la cara del oeste; con el eje
centrado cae en la del este, y la envolvente de la cuadra se estiró hasta ella, cruzando la calle del norte de la
plaza y la plaza. Esa manzana pisaba el 13 % del recinto de la plaza, así que en 1936 y 1946 R13 la retiraba entera
y la cuadra se quedaba sin su anillo de casas.

**La regla.** Una huella que cruza un eje de su cara (la línea entre dos caras, o el borde de la red) y tiene menos
de la mitad dentro de la cara menos el retiro de 3 m está en la calle: no cuenta para la envolvente de ninguna cara (`esta_en_la_calle`). La casa sigue donde estaba;
solo deja de decidir hasta dónde llega la manzana. En una muestra al azar de doce de esas huellas (de 1911, sobre el
plano de 1936) las doce están en la calle o a caballo de la fachada.

**Medido en las seis épocas** (main con los datos regenerados contra esta rama; manzanas emparejadas por su contorno
como en el paso 1; casas en pie de `ciudad.pak` con los hitos puestos; R13, la tabla de `tools/hitos-manzanas-tabla.mjs`):

| Época | Manzanas | Iguales · cambian · salen · entran | m² de manzanas | Casas en pie | R13: cruces · retiradas |
|---|---:|---|---:|---:|---|
| 1772 | 251 → 251 | 251 · 0 · 0 · 0 | 2.019.000 → 2.019.000 | 3.142 → 3.142 | 16 · 1 → 16 · 1 |
| 1843 | 393 → 393 | 393 · 0 · 0 · 0 | 2.640.087 → 2.640.087 | 4.127 → 4.127 | 21 · 2 → 21 · 2 |
| 1889 | 475 → 475 | 475 · 0 · 0 · 0 | 2.991.567 → 2.991.567 | 4.666 → 4.666 | 34 · 6 → 34 · 6 |
| 1911 | 853 → 853 | 850 · 3 · 0 · 0 | 3.561.440 → 3.560.573 | 5.693 → 5.692 | 56 · 22 → 55 · 22 |
| 1936 | 7.231 → 7.231 | 7.222 · 8 · 1 · 1 | 6.112.193 → 6.112.193 | 15.243 → 15.245 | 87 · 52 → 86 · 51 |
| 1946 | 10.677 → 10.675 | 10.663 · 10 · 4 · 2 | 6.453.175 → 6.451.699 | 18.959 → 18.957 | 131 · 87 → 130 · 86 |

`node tools/techos-bajo-hitos.mjs` da 0 pares antes y después. 1772, 1843 y 1889 no cambian: sus manzanas no salen de
`manzanas_modernas.py`. Casi todas las envolventes que cambian no llegan al sitio, porque ahí manda la manzana heredada.

**Los ids no se corren.** La numeración de las envolventes (de ella sale el id, que siembra las casas en
`tools/manzanas-modernas.mjs`) sale de las envolventes sin quitar ninguna huella; las huellas que no cuentan (la tinta
sin manzana, las de la calle, las del verde de abajo) pasan por `sin_la_tinta`, que solo rehace las envolventes que
tocan y les deja su id. Antes, una cara que quedaba vacía corría el id de todas las que seguían (Codex en #549). Cada pieza vuelve a la envolvente que más la cubre (una suelta puede pisar la de una cara), y el verde se mide con los píxeles que tienen el centro dentro de la huella, no en su caja (CodeRabbit en #549); la medición no cambia.

**Candilito.** La manzana (`M4-0250-A0`, mismo id) baja de 2.916 a 2.681 m², deja la plaza (388 → 0 m²) y queda
a 4,4 m del eje de la calle del oeste, en la fachada. Ya no cruza el recinto de la plaza: R13 no la retira y en 1911,
1936 y 1946 la cuadra vuelve a tener su anillo de casas (en `main` solo quedaba la manzana heredada de adentro). Queda
una cuña sobre la calle del norte de la plaza, con una casa entre la plaza y la iglesia, como antes del paso 1: esa
calle (y la vuelta de la plaza) no está en la red de 1936 que arma las caras, así que la cara de la cuadra llega hasta
la calle del sur de la plaza. Arreglada después: § Candilito, la calle del norte de la plaza.

**Las demás que cambian**, miradas una por una sobre el plano de 1936 (capturas de trabajo, fuera del PR): en 1936, la
manzana junto a la plaza San Martín ((10437, 8049)) deja de tapar la plaza (3.533 → 1.979 m²) y la cuadra del este
queda con su manzana.

**La plaza San Martín en 1946, y la regla del verde.** Con solo la regla de la calle, en 1946 la plaza quedaba peor:
la heredada ya no la tapaba y una manzana nueva (`M6-5938-A0`, 2.264 m²) la cruzaba con una fila de casas. No era una
casa en la calle: la máscara de edificado del plano de 1946 (`fuentes/derivados/1946/edificado.png`) leyó como casas
la trama verde de la plaza, (10256–10286, 7966–8008), y la envolvente de la cuadra se estiró hasta ellas. El plano de
1936 dibuja ahí la plaza (la segmentación la clasifica `CULTIVO`, como a los jardines de otras plazas). La regla: una
huella que **nace después del plano de 1936**, cae en una cara de su red y tiene al menos la mitad de su caja sobre
el verde de ese plano (`VERDE` o `CULTIVO`) no cuenta (`sobre_el_verde`). Dentro de la red solo hay tres huellas así
en 1946, las de la plaza. Fuera de la red no se aplica: ahí ese verde son cultivos sobre los que la ciudad creció
para 1946 (aplicada en todas partes quitaba 1.384 manzanas de 1946). Ahora ninguna manzana pisa el verde de la plaza,
ni en 1936 ni en 1946 (en `main`, la heredada `M5-4670-A0` le tapa 882 m² en las dos). En 1946 salen dos piezas sobre terreno libre ((8529, 11867) y
(12470, 13169)). Las otras cambian menos de un 10 % o unos metros en una esquina.

Las cifras están en [`mediciones/vialidad/candilito-1911.json`](mediciones/vialidad/candilito-1911.json); las capturas
del sitio, `main` a la izquierda y la rama a la derecha, en
[`capturas/vialidad-1936-ejes/candilito/`](capturas/vialidad-1936-ejes/candilito/) (`tests/e2e/capturas-candilito-1911.mjs`).

## Candilito, la calle del norte de la plaza

Lo que dejó el arreglo anterior: la manzana de Candilito (`M4-0252-A0`, 2.679 m²) seguía bajando por la calle del norte
de la plaza de la Candelaria hasta la iglesia, con una cuña de casas entre la plaza y la iglesia, de 1911 a 1946. La
causa es la red: la plaza, la iglesia y la manzana eran **una sola cara** de la red de 1936, por tres cosas que se ven en
el plano de 1936 (hoja 1):

- el eje de hoy de la calle del norte de la plaza corre de 3 a 5 m dentro de la manzana del plano, así que no da con la
  calle y no entra a la red de 1936 (tools/geo/caras.py exige que el 60 % del eje caiga a 3 m de calle);
- la calle que sube al este de la manzana, del norte de la iglesia a la calle de Candilito, no está en la red de hoy;
- y un sendero de hoy que cruza la plaza por su jardín del oeste sí entraba (los caminos de la plaza son blancos como la
  calle), de 10 a 15 m al este de la calle del oeste.

**El arreglo** no es una regla general: son lecturas a mano sobre el mosaico de 1936, en
[`tools/geo/referencias/1936-calles.json`](../tools/geo/referencias/1936-calles.json), con la medida de cada punto.
`tools/geo/calles_1936.py` las aplica en `calles-nuevas`, después de centrar los ejes: la calle del plano (en el centro,
de fachada a fachada, o de la fachada al borde dibujado de la plaza) entra a la red de 1936 anudada a la calle del oeste
y a la de Candilito (`calle1936`); el sendero de la plaza sale de 1936 (`fuera1936`), y también el cabo de 6,8 m que deja
el tramo que pasa entre la plaza y la iglesia del otro lado de la calle nueva. Las caras de 1772 no ven nada de eso
(`Red.caras72`): en 1772 el plano dibuja la plaza pegada a la manzana. El plano de Mestre de 1889 calzado dibuja las dos
calles, como el de 1936.

**Medido en las seis épocas** (`main` `fff24d059` y la rama, regenerados los dos desde `calles-nuevas`; manzanas
emparejadas por su contorno; casas en pie de `ciudad.pak` con los hitos puestos; R13, cruces · retiradas):

| Época | Manzanas | Iguales · cambian · salen · entran | m² de manzanas | Casas en pie | R13 |
|---|---:|---|---:|---:|---|
| 1772 | 251 → 251 | 251 · 0 · 0 · 0 | 2.017.518 → 2.017.518 | 3.106 → 3.134 | 17 · 1 → 17 · 1 |
| 1843 | 392 → 392 | 392 · 0 · 0 · 0 | 2.633.585 → 2.633.585 | 4.088 → 4.115 | 23 · 3 → 23 · 3 |
| 1889 | 475 → 475 | 475 · 0 · 0 · 0 | 2.986.932 → 2.986.932 | 4.641 → 4.665 | 42 · 6 → 42 · 6 |
| 1911 | 846 → 847 | 845 · 0 · 1 · 2 | 3.556.957 → 3.555.874 | 5.649 → 5.668 | 71 · 28 → 72 · 29 |
| 1936 | 7.363 → 7.365 | 7.362 · 0 · 1 · 3 | 6.217.682 → 6.216.853 | 15.919 → 15.947 | 122 · 71 → 122 · 72 |
| 1946 | 10.772 → 10.774 | 10.771 · 0 · 1 · 3 | 6.548.329 → 6.547.500 | 19.544 → 19.563 | 186 · 118 → 186 · 119 |

- **Lo único que cambia de forma es Candilito.** `M4-0252-A0` pasa de 2.679 a 1.127 m² y termina en la calle; al este de
  la calle que sube queda `M4-0254-A0` (467 m²), y en 1936 y 1946 un frente de 253 m² (`M5-3537-F0`) sobre la fachada sur
  de la manzana. Las manzanas sobre la calle nueva, a 2 m de su eje, pasan de 398 m² a 0 (a 3 m, de 573 a 16 m²).
- **R13** cambia solo en la Candelaria: en `main` una envolvente de 6.222 m² sobre la plaza y la iglesia se retiraba en
  1936 y 1946; ahora las dos caras dan dos piezas chicas, una de 253 m² sobre la iglesia (de 1911 a 1946) y otra de
  910 m² sobre la plaza (1936 y 1946), y R13 las retira. `node tools/techos-bajo-hitos.mjs` da 5 pares en `main` y 4 en
  la rama: los del Gran Hotel Caracas, que ya estaban.
- **Las casas que cambian fuera de la Candelaria son resiembras.** `vectorizar` saca 22 casas de 1936 más, todas en la
  Candelaria; desde ellas la lista de la ciudad es la misma, corrida 22 lugares. El id de las manzanas heredadas de 1772
  (`V1772-<n>-…`, `tools/geo/manzanas_completas.py`) es el menor índice de sus casas en esa lista, y el id siembra las
  casas: 157 manzanas de 1772 (6.438 en 1946) conservan la forma y cambian de id, y sus casas se vuelven a sembrar. De las
  1.216 casas de 1772 de `main` que no siguen fuera de la Candelaria, 1.203 caen dentro de una de esas manzanas (en 1936,
  3.058 de 3.162; casi todas las demás, a menos de 5 m de una). Ninguna manzana cambia de forma fuera de la Candelaria.
  Es la misma fragilidad que anotó el paso 1 (los ids son su posición); arreglarla es otro cambio.

Cifras en [`mediciones/vialidad/candilito-calle-norte.json`](mediciones/vialidad/candilito-calle-norte.json); capturas,
`main` y la rama, en [`capturas/vialidad-1936-ejes/candilito-norte/`](capturas/vialidad-1936-ejes/candilito-norte/).

**Lo que queda.** El quiebre del eje de la calle del oeste en el nudo de Candilito (el nudo de arriba se corre 3,1 m y el
tramo 6,25 m; `ejes_1936.py` lo frena porque el tramo corto que llega al nudo no se deja medir): arreglado después,
§ Candilito, el nudo de arriba. La reserva de `vectorizar.py` (±3,5 m) es más ancha que la calle nueva donde esta
es más angosta (5,5 m de fachada a fachada en la que sube al este de la manzana y junto a la iglesia) y le quita hasta
0,75 m a las casas del plano, como en toda calle de menos de 7 m. La prueba a mano de una persona.

## Candilito, el nudo de arriba: el tramo corto no frena el nudo

Lo que dejó el arreglo anterior: la calle del oeste de la plaza de la Candelaria corre 6,25 m al oeste de su eje de hoy
en el plano de 1936 (medida fiable de `ejes_1936.py`), pero el nudo de arriba, donde la cruza una calle este–oeste
((11069, 6828) en el mosaico de 1936), se corría solo 3,1 m. El primer lado del tramo salía en diagonal desde el nudo
hasta el eje corrido: un quiebre de 3,1 m.

**La causa.** `centrar` pone cada nudo donde se cruzan los ejes corridos de sus tramos, y los tramos que no se corren
votan con desvío cero (por mínimos cuadrados, sobre la normal de cada uno). Al nudo llegan cuatro tramos de 1936: la
calle del oeste, corrida; las dos mitades de la calle este–oeste que la cruza, medidas y sin correr, y un
cabo de 10,2 m que sigue al norte. El cabo no se deja medir: sin las dos esquinas (`PUNTA_M`, 8 m de cada lado) no le
queda lugar para un perfil. Su desvío no es cero, **no se sabe**; pero votaba cero, en la misma dirección que la calle
corrida, y el nudo quedaba a mitad de camino.

**El arreglo** (`tools/geo/ejes_1936.py`). Los tramos de 1936 sin verificar demasiado cortos para medirse
(`es_corto`, `cortos_de_1936`: menos de 18 m) no votan en sus nudos; los siguen, y sus vértices se corren con sus
puntas, repartido según el largo. Los tramos medidos que no se corren siguen votando cero, como antes, y también los
largos que no se dejan medir (una plaza de un lado, una fachada que la segmentación no ve): de esos no se sabe si la
calle es la de hoy, y no son la causa de este quiebre. La guardia de `centrar_sin_cruces` (sin cruces nuevos ni nudos
fundidos) no cambia.

**Medido en la red de 1936** (la entrada de `ejes_de_1936` en `calles-nuevas`, centrada con `main` y con el arreglo;
[`mediciones/vialidad/candilito-nudo.json`](mediciones/vialidad/candilito-nudo.json)):

| | `main` | arreglo |
|---|---:|---:|
| Tramos corridos | 500 | 503 |
| Sin correr porque dejarían un cruce sin nudo | 31 | 28 |
| Caras de la red de 1936 · cruces sin nudo | 366 · 0 | 366 · 0 |
| Casas y patios del plano que borra la reserva de `vectorizar.py` | 170.266 m² | 168.874 m² |
| Puntas de tramos corridos con un quiebre de más de 1 m · de más de 2 m | 410 · 168 | 373 · 158 |
| Quiebre mediano en la punta | 0,76 m | 0,63 m |
| Candilito: el nudo se corre · quiebre | 3,13 m · 3,12 m | 6,26 m · 0,01 m |

- De los 302 tramos cortos sin medida, 82 llegan a un nudo con un tramo corrido. Se mueven 76 nudos (mediana 1,24 m,
  p90 2,75 m, máximo 3,66 m) y cambian 199 tramos de 1936.
- «Quiebre en la punta»: la diferencia entre el desvío del tramo y lo que se movió su punta sobre su normal. No todo
  quiebre es un error (donde llegan dos calles corridas distinto, el nudo no puede seguir a las dos), por eso se cuenta
  y no se exige cero.
- Contra el plano, en los 76 nudos que se mueven: 40 quedan más adentro de la calle libre del plano (más lejos de la
  casa más cercana, por más de 0,25 m), 22 quedan menos y 14 igual; la distancia media a la casa más cercana pasa de 4,33
  a 4,63 m, y los nudos que caen sobre una casa del plano bajan de 4 a 1. Se miraron sobre el plano el de Candilito y los
  cuatro que más se mueven: el de Candilito queda en el cruce de los dos ejes del plano y la calle sale recta; en los otros
  cuatro, el nudo se corre dentro del cruce sin quedar claramente mejor ni peor.
- Tres tramos que antes no se corrían porque el nudo a medias los hacía cruzar a un vecino ahora se corren.

**Medido en las seis épocas** (`main` `7bee717fc` y la rama, regenerados los dos: la base desde `manzanas-1772`, porque
sus datos eran de #767, y la rama desde `calles-nuevas`; manzanas emparejadas por su contorno, iguales si coinciden en
más del 99,9 %; casas en pie de cada `retiro<año>/ciudad.json`; R13, cruces · retiradas de `tools/hitos-manzanas-tabla.mjs`):

| Época | Manzanas | Mismo id · otro id · cambian · salen · entran | m² de manzanas | Casas en pie | R13 |
|---|---:|---|---:|---:|---|
| 1772 | 251 → 251 | 242 · 0 · 8 · 1 · 1 | 2.017.518 → 2.017.325 | 3.134 → 3.136 | 17 · 1 → 17 · 1 |
| 1843 | 392 → 393 | 381 · 0 · 10 · 1 · 2 | 2.618.119 → 2.617.918 | 4.123 → 4.126 | 23 · 3 → 23 · 3 |
| 1889 | 475 → 476 | 462 · 0 · 12 · 1 · 2 | 2.966.263 → 2.966.069 | 4.723 → 4.726 | 42 · 6 → 42 · 6 |
| 1911 | 847 → 848 | 823 · 0 · 23 · 1 · 2 | 3.530.973 → 3.531.361 | 5.751 → 5.755 | 72 · 29 → 72 · 29 |
| 1936 | 7.365 → 7.391 | 7.258 · 26 · 77 · 4 · 30 | 6.191.622 → 6.200.945 | 16.036 → 16.158 | 122 · 72 → 123 · 72 |
| 1946 | 10.774 → 10.801 | 10.658 · 26 · 78 · 12 · 39 | 6.526.694 → 6.536.474 | 19.727 → 19.849 | 186 · 119 → 185 · 119 |

- Los ids estables de #767 se notan: de 1772 a 1911 ninguna manzana con la misma forma cambia de id. En 1936 y 1946
  cambian 26 (la columna «otro id»; eran 14 antes del lote de la esquina, que suma frentes): 23 y 22 son frentes, y
  los demás, 3 y 4 heredadas o modernas. De los frentes, 12 cambian solo el número `-F<k>` porque un frente nuevo de
  la misma referencia entra antes que ellos, y 11 (10 en 1946) porque su manzana de referencia se corre con un nudo
  (`M5-09794-06433` pasa a `M5-09794-06432`). Ya no hay re-siembra de toda la ciudad.
- Lo que cambia de forma son las cuadras junto a los 76 nudos que se mueven y a los tramos que los siguen. En 1772–1889
  son ocho heredadas `V1772-…` (las arma `vectorizar` con las casas de 1936 que deja la reserva): de 1 a 3 m en un borde
  (la que más, `V1772-08720-05410-0-0`, coincide en un 89 %).
- **Candilito.** La manzana de Candilito (`M4-11051-06836-A0`) pasa de 1.127 a 1.170 m² de 1911 a 1946: con el nudo en el
  cruce, su esquina noroeste llega a la esquina del plano.
- **El frente al norte del nudo, y el lote de la esquina.** Con la esquina recta, el frente en L de la cuadra del norte
  (`M5-11070-06555-F0` en `main`, 1.171 m², sobre la calle del oeste y la de arriba) dejaba de salir: su pieza es casi
  la misma (1.608 → 1.632 m²), pero el lote de la calle de arriba que cae a caballo del borde de la pierna llegaba hasta
  el fondo de la pierna (26 m), la franja lo llenaba en un 50 % y `lotes_de` lo descartaba (pide el 60 %); sin él, los
  lotes cubrían el 65,6 % de la pieza y `es_franja` pide el 70 % (`FORMA_MINIMA`). Ahora ese lote se acorta de fondo,
  de medio en medio metro, hasta que la franja lo llene en un 60 % (`LLENO_MINIMO`), y no se descarta: la pieza vuelve a
  73,8 % y el frente sale (`M5-11066-06555-F0`). `FORMA_MINIMA` no cambia.
- **Frentes en toda la ciudad** (centroides emparejados por contorno, iguales si coinciden en más de la mitad):

  | | `main` | rama sin el lote de la esquina | rama |
  |---|---:|---:|---:|
  | Frentes de 1936 | 145 · 105.035 m² | 142 · 101.714 m² | 169 · 113.624 m² |
  | Frentes de 1946 | 140 · 101.816 m² | 139 · 99.658 m² | 165 · 111.001 m² |

  Los 27 frentes de más sobre la rama sin el arreglo salen porque `lotes_de` ya no descarta su lote a caballo (uno de
  ellos, `M5-10606-05989-F1`, de 149 m², porque además prueba el fondo mínimo cuando el lote tiene entre 4 y 4,5 m); no
  los revisé uno por uno (queda para la prueba a mano). De los de `main`,
  en 1936 no salen tres: `M5-07156-07820-F0` (38 m²) queda entero dentro de `M5-07168-07820-F0` (237 m²), el mismo frente
  con otro id; `M5-07586-07513-F2` (103 m²) lo cubre en un 57 % la heredada `V1772-07570-07542-0-0`, que el nudo de al
  lado corre; y `M5-07586-07513-F1` (1.061 m², centro en x 7976, y 7569) se pierde, por el nudo que se mueve junto a su
  manzana de referencia (`M5-07586-07513` pasa a `M5-07586-07515`), no por el lote. En 1946 solo falta el primero, con
  el mismo reemplazo.
- `node tools/techos-bajo-hitos.mjs` da 4 pares en `main` y 4 en la rama, los mismos (el Gran Hotel Caracas y un hito que
  muere).

Capturas desde arriba, `main` y la rama, en 1936 y 1946:
[`capturas/vialidad-1936-ejes/candilito-nudo/`](capturas/vialidad-1936-ejes/candilito-nudo/)
(`tests/e2e/capturas-candilito-nudo.mjs`).

**Lo que queda.** El frente `M5-07586-07513-F1` de 1936, que se pierde con el nudo de al lado (arreglado abajo); la reserva de `vectorizar.py` (±3,5 m), más ancha que las calles de menos de 7 m; los tramos largos que
no se dejan medir siguen votando cero en sus nudos, y ningún documento leído dice si ahí la calle de 1936 es la de hoy.
Publicar los datos regenerados y la prueba a mano de una persona.

## El frente del quiebre del eje: `M5-07586-07513-F1` vuelve

El frente de 1936 `M5-07586-07513-F1` (1.061 m², centro en x 7976, y 7569) no se perdía por el nudo. Su pieza sale casi
igual antes y después de #775 (1.264 y 1.254 m²). Lo que cambia es la cobertura: sus lotes la cubrían en un 70,2 % y
ahora en un 69,6 %, y `es_franja` pide el 70 % (`FORMA_MINIMA`). Estaba en el borde desde antes: la franja corre por un
eje que dobla dos veces, y a `lotes_de` le faltaba el segundo lote del tramo del medio (153 m² sin lote). El nudo de #775
corre ese eje unos décimos de píxel, y eso basta para quedar bajo el 70 %.

El lote faltaba por dos fallas de `lotes_de` que se suman en el quiebre:

- **El lado que comparte con el lote vecino.** El rectángulo de un lote se recorta por el lado en que pisa un lote ya
  puesto, y ese lado sale del promedio de los puntos de lo pisado. El lado que comparte con el lote anterior de su mismo
  tramo salía como un trozo de área nula. Sus puntos, en el otro extremo, tiraban el recorte hacia el lado equivocado y
  el lote quedaba sin largo. Ahora solo cuentan los trozos con área.
- **Una diferencia inválida.** Con un lado casi igual al de un lote vecino, GEOS daba a veces un tramo inválido, con un
  hueco fuera del contorno y área negativa, y el lote no se ponía. En una franja sintética que dobla entre 2° y 15°, pasaba
  con 3°, 7° y 8°. Ahora esa diferencia se repite sobre una rejilla de 1e-6 px (`REJILLA`).

Medido contra `main` regenerado en el mismo worktree (`main` desde `calles-nuevas`, la rama desde `retiro-1911`). Los
frentes se emparejan por contorno y cuentan como iguales si coinciden en más de la mitad:

| | `main` | rama |
|---|---:|---:|
| Frentes de 1936 | 170 · 113.689 m² | 171 · 114.740 m² |
| Frentes de 1946 | 166 · 111.066 m² | 166 · 111.066 m² |
| Manzanas de 1936 | 7.393 · 6.198.928 m² | 7.394 · 6.199.979 m² |
| Manzanas de 1946 | 10.803 · 6.534.456 m² | 10.803 · 6.534.456 m² |

- En 1936 aparece un frente, el que faltaba (1.051 m² tras el retiro, con cuatro lotes), y no desaparece ninguno. Toma
  el número `-F1` de su referencia. El frente que en `main` era `M5-07586-07515-F1` (568 m², centro en x 7842, y 7541)
  pasa a `-F2` con la misma forma. Ninguna otra manzana de 1936 cambia de id ni de forma.
- En 1946 no cambia ninguna manzana: ese frente tampoco estaba en 1946 antes de #775.
- En 1936 se retira una casa vieja más detrás del frente (de 22 a 23), y el frente suma 5 casas nuevas.

Capturas desde arriba de `main` y de la rama en 1936 (en 1946, con la misma cámara, salen idénticas píxel a píxel):
[`capturas/vialidad-1936-ejes/frente-quiebre/`](capturas/vialidad-1936-ejes/frente-quiebre/)
(`tests/e2e/capturas-frente-quiebre.mjs`).

## Paso 3, hecho: los frentes de 1936 delante de las heredadas

**Por qué no crece la heredada.** La regla escrita arriba decía «la heredada crece hasta la fachada». Hacerlo así
habría agrandado el suelo de la manzana sin mover sus casas, que salen de su rectángulo (`casasDeManzana`): el sitio
no habría cambiado (las casas seguirían a 6–20 m de la calle) y R3 (casas alineadas) y R8 (patios sin casa) habrían
empeorado. Lo que el plano de 1936 dibuja ahí son casas (R7: lo edificado sigue al plano, y en 1936 las casas son las
del plano), así que lo que falta hasta la fachada es **una manzana del plano**, con sus casas, pegada a la heredada.
Ni el contorno ni el id de la heredada cambian.

**Rehecho tras #559.** La primera versión (#559, en `main` desde `7ea2af1f`) llenaba todo lo edificado que la
envolvente dejaba fuera: había frentes de hasta 12.833 m² (`M5-5152-F1`, al este de San Agustín) y piezas
irregulares entre heredadas chicas, con casas sueltas o finas, y detrás de cada frente quedaba la fila vieja de casas
de la heredada, pegada a la nueva. El dueño pidió dos cosas: solo franjas de fachada sobre la calle, y retirar la
fila vieja. Las dos van en este paso.

**La regla** (`tools/geo/frentes_1936.py`, llamada desde `manzanas_modernas.preparar` solo en 1936). La envolvente de
las casas del plano de una cuadra (`M5-…`) que cae en más de la mitad sobre lo ya ocupado se da por heredada entera
(`seleccionar_ampliacion`). Lo que esa envolvente deja fuera de toda manzana es un frente `M5-…-F<k>` si:

- está sobre lo que el plano de 1936 dibuja edificado (casa, patio o edificio de `clases-costura.png`), fuera de la
  franja reconstruida al coser las dos hojas (`costura-mascara.png`) y de las zonas sin manzana;
- toca la heredada (a 1 m o menos), tiene una heredada **detrás** (un punto de su borde desde el que se sale a la
  calle cruzando la pieza; lo edificado entre dos heredadas que llegan a la calle no es un frente) y llega a la calle:
  a 3,5 m más 1 m de un eje de 1936, sin entrar en el núcleo de calzada (2 m a cada lado del eje);
- es una **franja de fachada**: va del eje hasta la fachada de la heredada (la mediana de la distancia de su borde al
  eje) y nunca más de 24 m desde la reserva; tiene al menos 4 m de fondo medio y 25 m², es más larga (por la calle)
  que honda, y no pasa de 5.000 m²;
- se reparte en **lotes** a lo largo de cada tramo recto del eje, de unos 12 m de frente (de 6 m como mínimo) y 4 m
  de fondo como mínimo, y los lotes la cubren en un 70 %. Un frente que tras el retiro de 1 m no da lotes no entra.

Los 24 m y los 12 m salen del plano de 1936: de sus 10.851 casas a menos de 5 m de un eje y a menos de 1,5 km de la
plaza, el fondo desde la fachada tiene mediana 24,4 m (p25 14,5 m) y el frente sobre la calle, mediana 12,1 m (p25
11,4 m, p75 13 m). Cada lote es una casa (`casasDeFila`): la crujía sobre la calle de 5,7 a 7,6 m (las de
`planificarManzana`); si el lote da para más, un ala lateral con su patio y el solar al fondo. Los costados son
medianeras. Así no salen casas finas, como las que daba `casasDeManzana` en una franja angosta.

**La fila vieja se recorta.** Una casa de la heredada cuya fachada mira a un frente (el rayo desde la mitad de la
fachada hacia la calle lo cruza a menos de 12 m sin cruzar antes un eje, así que la casa de la otra acera se queda) y
que entra en la franja más una holgura de 0,8 m se acorta hasta ahí: su huella es la vieja menos la franja y la
holgura, conserva su paleta y su casa (`casaDeLote`) arranca con la fachada nueva mirando a la franja. Si le quedan
menos de 4 m de fondo (el mínimo de un lote), se retira. La que no entra en la franja no se toca, y solo cede la casa
que pisa una casa nueva que siguió en pie tras las reservas de los hitos (si la reserva se llevó la casa del lote, la
vieja se queda). Cuenta también la que queda a menos de la holgura de una casa nueva. Así no quedan dos filas pegadas ni cuadras vacías. Es decisión del dueño en #574 (la primera versión de
#574 retiraba la fila vieja entera, y las cuadras de 1889 de la Fuerzas Armadas, de casas de unos 31 m, quedaban vacías).

La holgura es el alero más largo de una casa (`src/alas.js`: 0,5 + 0,3 m): así el alero de la fachada nueva no se
mete en la casa del frente (R2 y R3 de `specs/13`). Las 864 casas heredadas que miran a un frente a menos de 20 m
tienen la fachada a 0–3 m de él o, con el antejardín de su manzana, a 6–11 m: las primeras son las que entran en la
franja; las de 6–11 m quedan detrás, con su antejardín.

Pasa por el retiro de 1 m, R13 y el solar de los hitos como cualquier manzana nueva de 1936 (siete quedan retiradas por
su hito en 1936; en 1946 se suman las de los bloques de El Silencio). En 1946 se heredan como las demás de 1936.

**Medido en las seis épocas** (antes de #559: `main` `0e0a189a` con los datos de #552; `main`: `7ea2af1f`, con #559;
rama: esta, regenerada desde `retiro-1936`; manzanas emparejadas por su contorno, iguales si coinciden en más del
99,9 %; casas en pie de `ciudad.pak` con los hitos puestos; R13 de `tools/hitos-manzanas-tabla.mjs`):

| Época | Manzanas | Contra `main`: iguales · cambian · salen · entran | m² de manzanas | Casas en pie | R13: cruces · retiradas |
|---|---:|---|---:|---:|---|
| 1772 | 251 · 251 · 251 | 251 · 0 · 0 · 0 | 2.019.000 en las tres | 3.142 en las tres | 16 · 1 en las tres |
| 1843 | 393 · 393 · 393 | 393 · 0 · 0 · 0 | 2.624.622 en las tres | 4.127 en las tres | 21 · 2 en las tres |
| 1889 | 475 · 475 · 475 | 475 · 0 · 0 · 0 | 2.970.898 en las tres | 4.666 en las tres | 34 · 6 en las tres |
| 1911 | 853 · 853 · 853 | 853 · 0 · 0 · 0 | 3.535.903 en las tres | 5.692 en las tres | 55 · 22 en las tres |
| 1936 | 7.231 · 7.540 · 7.376 | 7.231 · 133 · 176 · 12 | 6.087.282 · 6.469.759 · 6.190.242 | 15.245 · 16.617 · 15.964 | 86 · 51 → 96 · 59 → 93 · 58 |
| 1946 | 10.675 · 10.975 · 10.815 | 10.675 · 129 · 171 · 11 | 6.431.161 · 6.802.813 · 6.530.332 | 18.957 · 20.262 · 19.653 | 130 · 86 → 152 · 103 → 144 · 98 |

(Las columnas de tres valores van en el orden antes de #559 · `main` · rama.) Contra antes de #559 ninguna manzana
cambia ni sale: solo entran los frentes. Contra `main` solo cambian, salen o entran frentes. `node
tools/techos-bajo-hitos.mjs` da 0 pares en los tres.

**Los frentes** (145 en 1936, 102.960 m², 736 casas en 749 lotes, sin solapes entre lotes; 140 en 1946; en `main` eran 309, 382.477 m² y
1.372 casas): el mayor tiene 3.055 m² (`M5-5022-F0`, en la Baralt), 0 m² sobre el núcleo de calzada y sobre otra
manzana, 0 m² sobre el verde o los cultivos del plano (las plazas y jardines) y 5 m² sobre píxeles de calle (bordes de
píxel). Los lotes tienen de 6 a 17,7 m de frente (mediana 11,9) y de 4 a 26,5 m de fondo (mediana 7,8). En 1936 se
recortan 89 casas de la fila vieja y se retiran 17 (la primera versión de #574 retiraba 512); a las recortadas les quitan de
0,8 a 16,9 m (p10–p90, mediana 2,7) y les quedan de 11,2 a 36,2 m de fondo (mediana 26). En 1946 no hay ninguna. Las
cifras están en
[`mediciones/vialidad/heredadas-fachada-1936.json`](mediciones/vialidad/heredadas-fachada-1936.json).

**Los nueve tramos** (mismo perfil; 1946 da lo mismo que 1936):

| Tramo de hoy | Plano | Manzanas 1936: antes de #559 · `main` · rama | De más: antes de #559 · `main` · rama |
|---|---:|---:|---:|
| Urdaneta (10932, 6809) | 7 m | 21,5 · 10 · 10 m | 14,5 · 3 · 3 m |
| Urdaneta (7805, 6238) | 8 m | 21 · 8,5 · 8,5 m | 13 · 0,5 · 0,5 m |
| Fuerzas Armadas (10513, 5134) | 7,5 m | 28,5 · 9,12 · 9,12 m | 21 · 1,62 · 1,62 m |
| Baralt (7952, 8626) | 5,75 m | 18,12 · 9,25 · 9,25 m | 12,38 · 3,5 · 3,5 m |
| Baralt (8015, 8335) | 6 m | 20 · 7 · 8 m | 14 · 1 · 2 m |
| Lecuna (11740, 8645) | 11,5 m | 13,12 m | 1,62 m |
| Lecuna (11267, 8563) | 18,5 m | 19,5 m | 1 m |
| Sucre (6974, 5640) | 12,75 m | 19,5 m | 6,75 m |
| Sucre (6840, 5622) | 11,75 m | 19,5 m | 7,75 m |

Las cinco con manzana heredada siguen a 3,5 m o menos del plano, como en `main`; solo la segunda de la Baralt pierde
1 m. La Sucre espera el paso 2.

Capturas del sitio desde arriba, en la misma cámara: antes de #559, `main` y la rama, de izquierda a derecha
(`tests/e2e/capturas-ejes-1936.mjs`): los nueve tramos en 1936 y una vista general por época, en
[`capturas/vialidad-1936-ejes/fachada/`](capturas/vialidad-1936-ejes/fachada/), más los frentes mayores de `main` y de
la rama (`1936-san-agustin`, `1936-m5-0957`, `1936-m5-5022`; `1936-m5-5075` y `1936-m5-3192` solo con antes de #559 y
la rama). Los paneles de `main` son los de #559, recortados de sus capturas (las de `main` no se volvieron a sacar).
En la vista general no cambia ninguna plaza.

**Por tramo** (casas de la fila vieja a menos de 100 m del punto, recortadas · retiradas): Fuerzas Armadas 6 · 1,
Urdaneta (7805, 6238) 2 · 0, Baralt (7952, 8626) 5 · 2, Baralt (8015, 8335) 2 · 1; en la otra Urdaneta y en San Agustín
ninguna.

**Lo que queda.** La prueba a mano de una persona. Tampoco se llenan las cuadras que
la heredada no toca ni lo que no llega a la calle.

## Dos ensayos globales, descartados (#269)

Quedaban por probar dos cambios de toda la red. Los techos de 1936 son la materia de las seis épocas, así que cada uno
cambia las seis a la vez. Se compararon con los datos de este cambio, sobre las casas y patios que dibuja el plano.

**Reservar la calzada por el ancho medido** en vez de ±3,5 m fijos. Solo 688 de los 2.388 tramos de 1936 tienen ancho
medido; 298 de ellos tienen menos de 8 m y reciben una reserva más angosta.

| | ±3,5 m fijos | Por ancho |
|---|---:|---:|
| Casas y patios del plano que borra la reserva | 213.571 m² | 187.155 m² |
| Suelo edificado del plano que recibe techo | 5.693.415 m² | 5.679.504 m² |
| Suelo edificado del plano que se queda sin techo | 811.207 m² | 825.118 m² |
| Techo a menos de 3 m del eje de una calle | 52.487 m² | 55.090 m² |
| Techos / manzanas | 40.048 / 7.914 | 39.929 / 7.883 |

La reserva borra menos, pero la ciudad sale peor: con una calzada más angosta hay manzanas que se funden (31 menos), y
el reparto en lotes pierde más techo del que se gana. Además cambian de contorno 17.265 de los 40.048 techos. **No se
adopta.** Donde la reserva se come un frente, la causa medida fue el eje, y se corrige con `centrar`.

**Quitarles el voto a los tramos largos sin medir.** Son 1.388 y hoy cuentan como «desvío cero» en sus nudos. Sin su
voto, las casas y patios bajo la reserva bajan de 211.831 a 208.290 m² (el 1,7 %); el desvío mediano (1,75 m) y el p90
(4,5 m) de los tramos fiables no cambian. A cambio se mueven nudos ya leídos en el plano: dos de las tres correcciones
de `centrar` (`la-torre-gradillas` y `san-francisco-este`) dejan de encajar. **No se adopta**: la mejora es menor que
el error de lectura y rompe calles verificadas junto a la plaza.

## Cómo se corre

```sh
D=fuentes/derivados
.venv/bin/python tools/geo/ejes_1936.py $D/1936/segmentacion/mosaico/clases-costura.png $D/1936/tramos.json \
  /tmp/ejes-1936.json \
  --descomponer $D/1936/ciudad-1936.json $D/retiro1936/manzanas-1936-informe.json $D/retiro1946/manzanas-1946-informe.json
```

Lee los derivados y escribe solo el informe. El informe guarda el sha256 de cada entrada; las de esta medición son
los derivados de `/disco/dev/caracas-datos` del 3 y el 4 de diciembre de 2026 (`tramos.json` y `ciudad-1936.json`
del paso `calles-nuevas`/`vectorizar` del 3, los informes de manzanas del 4). Los parámetros (`ALCANCE_M`,
`DESVIO_MINIMO_M`, `DISPERSION_MAXIMA_M`…) están en el informe y en el módulo.

**No lo escribas sobre `mediciones/vialidad/ejes-1936.json`.** Ese informe es la medición de la red de hoy, con el
sha256 de su `tramos.json` (el de antes del paso 1). Desde el paso 1, `tramos.json` sale de `calles-nuevas` con los
ejes centrados, y el informe sobre él mide esa red (lo que ahí se llama `red_de_hoy` es la red que recibe). Con los
datos regenerados, ese mismo comando da la columna «después» de los nueve tramos y la reserva de 191.619 m² que
guarda `mediciones/vialidad/ejes-1936-centrados.json`.

## Límites

- Es una medición automática sobre la segmentación del plano. Una casa que la segmentación no ve, un rótulo sobre
  la calle o una plaza a un lado cambian el perfil; por eso se exige que el 60 % de los perfiles dé con la calle y
  que la dispersión no pase de 1,5 m.
- «De fachada a fachada» no es el ancho de la calzada: el plano de 1936 dibuja el cordón, y la acera y los retiros
  quedan dentro de esa medida. Ningún documento leído da el ancho de estas calles en 1936.
- El desvío de 1 a 3 m está en el orden del error del calce del mosaico y de OpenStreetMap; corregirlo es correcto
  para el sitio (la calle tiene que caer donde el plano la dibuja), pero no dice nada de la historia de la calle.
- No se midió el plano de 1946: en 1946 se compara contra el de 1936, y en los nueve tramos las manzanas de 1946
  son las de 1936.

## Fuentes

- Plano DCN de 1936, [Internet Archive](https://archive.org/details/WCWdb_18053) (ficha y licencia en
  `fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1`, `…-hoja2`). Las capturas son recortes del mosaico calzado,
  como los de [`calles-1936-manzanas.md`](calles-1936-manzanas.md).
- Red de calles de hoy: © colaboradores de OpenStreetMap, ODbL 1.0 (`fuentes/datos/osm-hoy/ficha.json`).
- Los nueve tramos: la revisión de #527 en [`prioridades/vialidad.md`](prioridades/vialidad.md).
