# El eje de 1936 de cada tramo: por qué el sitio ensancha las calles predecesoras (#269)

Primera entrega de #269 después de la revisión de #527, que dejó nueve tramos donde el sitio deja la calle que
precedió a una avenida de 6 a 10 m más ancha que el plano de 1936
([`prioridades/vialidad.md`](prioridades/vialidad.md) § Correcciones y revisiones pendientes). Aquí se mide de
dónde sale ese ancho de más, se mide el mismo efecto en toda la red de 1936 y se deja escrito el arreglo. **No
cambia el generador ni los datos del sitio**: el arreglo mueve la red de calles de todas las épocas y va en su propio
PR, con los datos regenerados.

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

## El arreglo (lo que sigue)

1. **El eje de 1936 por tramo.** En el paso `calles-nuevas`, después de `clasificar` y `completar`,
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
   calzada del eje de 1936. Es la causa de la Urdaneta, la Fuerzas Armadas y la mitad de la Baralt. No está hecha.

**Por qué no va en este PR.** `tramos.json` es la entrada de `vectorizar`, y de ahí salen las cuadras de todas las
épocas, también las de 1772 (`V1772-…`) y la ciudad de 1946. Correr 548 tramos cambia manzanas y casas en las seis
épocas, y la numeración de las cuadras siembra las casas: hay que regenerar todos los pasos desde `calles-nuevas`,
medir cada época antes y después (manzanas, casas, árboles, la tabla de R13 y `techos-bajo-hitos`, como pide
[`specs/13`](../specs/13-reglas-de-construccion.md)) y revisar a ojo lo que cambia. Es el PR siguiente.

## Cómo se corre

```sh
D=fuentes/derivados
.venv/bin/python tools/geo/ejes_1936.py $D/1936/segmentacion/mosaico/clases-costura.png $D/1936/tramos.json \
  docs/mediciones/vialidad/ejes-1936.json \
  --descomponer $D/1936/ciudad-1936.json $D/retiro1936/manzanas-1936-informe.json $D/retiro1946/manzanas-1946-informe.json
```

Lee los derivados y escribe solo el informe. El informe guarda el sha256 de cada entrada; las de esta medición son
los derivados de `/disco/dev/caracas-datos` del 3 y el 4 de diciembre de 2026 (`tramos.json` y `ciudad-1936.json`
del paso `calles-nuevas`/`vectorizar` del 3, los informes de manzanas del 4). Los parámetros (`ALCANCE_M`,
`DESVIO_MINIMO_M`, `DISPERSION_MAXIMA_M`…) están en el informe y en el módulo.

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
