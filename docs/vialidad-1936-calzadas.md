# Las dos calzadas de hoy sobre una calle de 1936: un solo eje (#269, paso 2)

Segundo paso del arreglo de [`vialidad-1936-ejes.md`](vialidad-1936-ejes.md) § El arreglo. El paso 1 centró en la
calle del plano de 1936 cada eje de hoy que se dejaba medir. No pudo con las avenidas que hoy tienen **dos calzadas**
sobre una sola calle del plano (la Sucre en Las Tinajitas, la San Martín, buena parte de la Urdaneta…). Ahí la red
de 1936 tenía dos ejes, y pasaba esto:

- la reserva de calzada de `tools/geo/vectorizar.py` (±3,5 m) se ponía dos veces;
- entre las dos calzadas quedaba una cara angosta, una cuadra de nada;
- el paso 1 no podía correr ninguna de las dos sin dejar un cruce sin nudo: de los 61 tramos que dejaba sin correr,
  muchos son una de esas calzadas.

## Qué hace

`calles-nuevas` corre `una_calzada` (`tools/geo/calzadas_1936.py`) justo antes de `ejes_de_1936`:

1. **El par** (`pares_de_calzadas`). Dos tramos de 1936 forman un par si cumplen todo esto:
   - corren paralelos (20° como mucho) al menos 12 m, cada uno frente al otro;
   - están a entre 2 y 20 m;
   - entre los dos hay calle del plano, y ninguna fila de casas de 2 m o más (cada eje puede caer hasta 3 m dentro
     de las casas de su lado, como en `caras.py`);
   - al menos uno de los dos corre emparejado en el 40 % de su largo. Sin esto, un ramal de enlace que dobla y corre
     un trecho junto a la avenida se tomaba por su calzada. Pasaba en la Urdaneta, en (7600, 6210).

   Los trazados verificados (`calles-historicas.json`) no se tocan. Los pares que se encadenan forman una avenida, y
   cada calzada de la avenida va de un lado.
2. **El lado que queda.** Queda la calzada con más muestras sobre la calle del plano; si empatan, la que corre más
   emparejada y después la más larga.
3. **Un solo eje.** El tramo del lado que queda se lleva **al medio de las dos calzadas**: el corrimiento se suaviza
   y cada nudo va a un solo lugar. Los tramos que salen de la red de 1936 llevan `en1936: false` y `gemela1936: true`
   y siguen en la red de hoy. Salen dos cosas:
   - la parte emparejada de la otra calzada;
   - las uniones entre las dos.

   Lo que la otra calzada corre sola más allá del par (más de 15 m) sigue siendo calle de 1936. Las calles que
   llegaban a la calzada que sale llegan ahora al eje que queda: a su nudo, si lo tiene a menos de 6 m, y si no, a
   un nudo nuevo que parte el eje.
4. **Lo que no se aplica.** Un par queda como estaba si pasa cualquiera de estas cosas:
   - deja un cruce sin nudo;
   - crea una cara que no estaba;
   - pierde o funde una cuadra. Una cuadra es una cara de 18 m de ancho o más (2·área/perímetro); perder la franja
     entre las dos calzadas, más angosta, sí se puede.

   Primero se prueba con el eje al medio y después con el eje donde estaba su calzada. Si la avenida entera no se
   puede, se prueba por partes.

Después, `ejes_de_1936` lleva ese eje al centro de la calle del plano, como a los demás.

## Medido

`main` (los datos de `5d5bf49f`, el release `datos-2026-12-05-5d5bf49`, que ya trae los frentes de 1936 de
#574) contra esta rama con `origin/main` fusionado, con los datos regenerados desde `calles-nuevas`
(`npm run datos`, salida 0). Cifras en [`mediciones/vialidad/calzadas-1936.json`](mediciones/vialidad/calzadas-1936.json).

### La red de 1936

| | main | rama |
|---|---:|---:|
| Tramos de 1936 | 2.486 (209,5 km) | 2.385 (197,7 km) |
| Calzadas y uniones que salen de 1936 (`gemela1936`) | 0 | 216 |
| Corridos por el paso 1 | 487 | 500 |
| Sin correr por cruces | 61 | 31 |
| Caras | 406 | 366 |
| Casas y patios del plano dentro de la reserva | 191.619 m² | 170.266 m² |

- **Pares y avenidas.** Se reconocen 152 pares en 67 avenidas, y 37 de ellas se aplican.
- **Las 40 caras que se pierden** son franjas entre dos calzadas. Ninguna pasa de 14 m de ancho.
- **Los 61 tramos que el paso 1 no corría:**
  - 18 se corren ahora;
  - 9 salen de 1936 (eran la otra calzada o una unión);
  - 34 siguen sin correr.

### Las seis épocas

Las cuadras de 1772 a 1911 también salen de esta red (`Red.caras72`: los tramos de 1936 que no son nuevos desde
1772), así que un par sobre una calle que ya estaba en 1772 cambia también esas épocas. Es lo mismo que pasó con el
paso 1.

| Época | Manzanas (main → rama) | Iguales | Cambian | Salen / entran | m² (main → rama) | Casas en pie (main → rama) | R13 cruces / retiradas (main → rama) |
|---|---|---:|---:|---|---|---|---|
| 1772 | 251 → 251 | 244 | 6 | 1 / 1 | 2.019.000 → 2.017.518 | 3.142 → 3.124 | 16 / 1, igual |
| 1843 | 393 → 393 | 380 | 11 | 2 / 2 | 2.640.087 → 2.638.617 | 4.127 → 4.112 | 21 / 2, igual |
| 1889 | 475 → 475 | 462 | 11 | 2 / 2 | 2.991.567 → 2.990.095 | 4.666 → 4.655 | 34 / 6, igual |
| 1911 | 853 → 850 | 799 | 40 | 14 / 11 | 3.560.573 → 3.560.542 | 5.692 → 5.691 | 55 / 22, igual |
| 1936 | 7.376 → 7.375 | 7.122 | 205 | 49 / 48 | 6.215.242 → 6.226.632 | 15.964 → 16.004 | 93 / 58 → 92 / 57 |
| 1946 | 10.815 → 10.808 | 10.544 | 213 | 58 / 51 | 6.550.907 → 6.563.280 | 19.653 → 19.684 | 144 / 98 → 143 / 97 |

Cómo se midió:

- **Manzanas:** emparejadas por contorno; iguales si se solapan en más del 99,9 %.
- **Casas en pie:** las casas genéricas con techo en cada época, con los hitos puestos (`ciudad.pak`).
- **R13:** los cruces hito × manzana y las manzanas retiradas de `tools/hitos-manzanas.mjs` (lo que escribe
  `tools/hitos-manzanas-tabla.mjs`). En 1936 y 1946 hay un cruce y una retirada menos.
- **`node tools/techos-bajo-hitos.mjs`:** 0 pares hito-época con casas debajo, en main y en la rama.

En 1772 la manzana que más cambia es `V1772-16746`, en (10202, 7276), junto al Puente Yanes: pasa de 863 a 437 m².

### Por tramo

Perfiles perpendiculares al eje de 1936 cada 4 m (±16 m), la mediana, como en el paso 1. «Plano» es la calle libre
del plano, de fachada a fachada; «manzanas», entre las manzanas que dibuja el sitio. En 1946 dan lo mismo que en 1936
en todos.

| Tramo | Centro (px) | Plano | Manzanas 1936, main → rama |
|---|---|---:|---|
| Sucre, Las Tinajitas | (6974, 5640) | 12,75 m | 19,5 → **14,75 m** |
| Sucre, Las Tinajitas | (6840, 5622) | 11,75 m | 19,5 → **14 m** |
| Sucre, Las Tinajitas (oeste, una calzada) | (6400, 5420) | 11,5 m | 17,88 → 17,88 m |
| Sucre, Catia | (3200, 4601) | 13,25 m | 15,5 → 15,5 m |
| San Martín, junto a Alcabala | (5560, 8960) | 11,25 m | 16,5 → **14,25 m** |
| San Martín, Instituto Luis Razetti | (5200, 9096) | 29,5 m | 39,25 → 38 m |
| Palo Negro | (10660, 5709) | 8,75 m | 18,5 → **13,5 m** |
| Los otros siete de los nueve tramos de 2026-12-04 | | | sin cambio |

Lo que dice la tabla:

- **La Sucre en Las Tinajitas** baja de 19,5 m a 14–14,75 m. El plano dibuja de 11,75 a 12,75 m, así que quedan
  1,25 a 2,25 m de más.
- **Al oeste de Las Tinajitas** la Sucre tiene hoy una sola calzada y no cambia: lo que sobra ahí (6,4 m) no sale del
  par.
- **En Catia** tampoco hay par. El plano deja 13,25 m de casa a casa y #275 midió 9,5 m entre las líneas de la
  avenida.
- **La San Martín junto a Alcabala** queda en 14,25 m. #275 midió unos 16 m entre las líneas del plano, y la
  segmentación da 11,25 m de casa a casa. Junto al Instituto Luis Razetti no hay casas a los lados (jardines y
  sembrados), así que la medida es la del campo.
- **En la Urdaneta de Las Ibarras a La Pelota** el par se aplica, pero el perfil no sirve: los dos puntos caen dentro
  de la manzana heredada `U1772-0110`. En la captura la calle se ve igual que en main; solo cambia la esquina de La
  Pelota.

En la Sucre de Catia (3800, 4795) y la San Martín (4900, 9212) el perfil no mide: el eje de 1936 más cercano queda
a más de 10 m del punto, o no hay casas a los lados. No se citan.

## Capturas

La misma cámara antes (main) y después (la rama), en 1936, desde arriba. Las saca
`node tests/e2e/capturas-calzadas-1936.mjs <url> <carpeta> <antes|despues>`, y están en
[`capturas/vialidad-1936-ejes/calzadas/`](capturas/vialidad-1936-ejes/calzadas/):

- la Sucre: `sucre-catia`, `sucre-tinajitas-oeste`, `sucre-tinajitas`;
- la San Martín: `san-martin`;
- otros dos tramos de dos calzadas: `urdaneta-ibarras-pelota` y `palo-negro`;
- una vista general por época.

## Lo que queda

- **#275 no se cumple entero.** La Sucre de Las Tinajitas sigue de 1,25 a 2,25 m más ancha que el plano. Al oeste
  y en Catia no hay par, y lo que sobra viene de las manzanas: es el paso 3.
- **34 de los 61 tramos siguen sin correr.**
- **No hubo revisión a ojo par por par:** las 37 avenidas aplicadas se miraron por muestreo (las de las capturas, la
  Lecuna con Niquitao y El Martillo).
- **La prueba a mano** de una persona está pendiente.
