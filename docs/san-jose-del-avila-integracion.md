# El Santuario de San José del Ávila (#343)

El issue [#343](https://github.com/grunch/caracas/issues/343) lo encontró en la leyenda del plano de Sosa («Santuario
San José del Avila», 9-A, y «Colegio San José del Avila»). Acá entra al mapa con los dos planos DCN calzados, que lo
dibujan: **el de 1936**, con la casa del claustro rotulada «San José del Ávila» y, al norte, una iglesia en blanco
con el símbolo de iglesia; y **el de 1946**, con una cruz latina distinta, rotulada «SN. JOSE DEL AVILA». No se usa
el plano de Sosa, por la cautela que el propio issue le pone.

El issue pedía dos formas, porque la huella de 1936 es anterior a la obra de los años 40, y los planos lo confirman:
**la iglesia de 1936 y el templo de 1946 no tienen la misma planta**.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria sin cita, o dos que coinciden;
**baja** = una sola fuente sin respaldo, o interpretación.

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1889 | Ficha titulada «1889»: «There is information that President Juan Pablo Rojas Paúl ordered its construction, but its architects are unknown.» | [guía CCS](https://guiaccs.com/en/obras/san-jose-del-avila-church/) | baja: contradice al blog y puede referirse a la parroquial de San José (#259) | **no se usa**; el plano de Mestre de 1889 no lo dibuja |
| 1910–1915 | «La Historia del Santuario San José del Ávila se remonta a la década de 1910»; el padre Machado «adquiere los terrenos y funda una pequeña escuela parroquial», del Niño Jesús, «en 1915», y un orfanato | [Caracas Arquitectura e Historia, 10-4-2017](https://caracasarquitecturaehistoria.wordpress.com/2017/04/10/santuario-san-jose-del-avila/) | media: blog sin citas | la ficha; **nada en 1911**: el plano de Razetti solo dibuja cerca, unos 35 m al sur, un edificio chico rotulado «Asilo de Ciegos», que ninguna fuente relaciona con el santuario |
| 1918 | «En 1918 comienza la construcción del nuevo templo colocando la primera piedra del mismo», pero «la obra fue paralizada al poco tiempo» | el mismo blog | media | la ficha; **duda**: no se sabe si la iglesia de 1936 es esa obra |
| 1923 | los benedictinos de Baviera «llegaron a Venezuela el 2 de abril del año de 1923» | el mismo blog | media | la ficha |
| 1926 | el santuario, a cargo de benedictinos alemanes, «levántase espacioso y sencillo» | [María F. Sigillo, con la revista Élite de 1926](https://mariafsigillo.blogspot.com/2016/05/san-jose-del-avila-en-1926.html) | media | la ficha |
| 1936 | Casa del claustro con cuatro patios, rotulada «San José del Ávila»; al norte, una iglesia en blanco con el símbolo de iglesia: nave de 12 m con su ábside contra el cerro, dos pares de brazos y un pórtico hacia la casa | Plano DCN de 1936 (lectura propia sobre el mosaico) | alta para la planta y la presencia | **la etapa de 1936** |
| años 40 | «a principios de los años 40 [...] comienzan las obras para la construcción de la actual estructura»; «Las obras culminan en 1945 siendo inaugurado el templo solemne de San José del Ávila en diciembre del mismo año»; «se desconoce quien estuvo detrás del diseño» | el blog | media | **la etapa de 1946** |
| 1946 | Cruz latina de un solo crucero (unos 28 × 15 m), con una nave más ancha (unos 14,5 m) que llega a la casa del claustro | Plano DCN de 1946 (lectura propia, a 1,1 m por píxel, con el rótulo encima) | media para la planta, alta para la presencia | **la planta de 1946** |
| 1965 | pasa «de ser un Priorato Conventual a una Abadía» | el blog | media | fuera de las épocas |
| hoy | «la Estructura de la antigua Abadía Funciona como Santuario a San Benito y sede del Colegio San José del Ávila» | el blog | media | `hoy` de la ficha |

### Contradicciones y dudas que siguen abiertas

- **Qué era la iglesia de 1936.** El plano DCN la dibuja como a las demás iglesias, en blanco y con su símbolo, y
  en 1926 Élite ya hablaba del santuario. Pero el blog cuenta que el templo de 1918 se paralizó: lo que dibuja el
  plano puede ser esa obra, una capilla anterior o las dos cosas. El mapa dibuja lo que dibuja el plano y lo dice.
- **1889 y Rojas Paúl** (guía CCS) contra los años 1910 (blog). Se queda el blog, que coincide con la ausencia en
  los planos de 1889 y 1911.
- **La planta de 1946** sale de un plano de menos detalle (1,1 m por píxel) y con el rótulo encima. Su calce corre
  la cruz unos 5 m al este del lugar de la iglesia de 1936 y de la de hoy en OpenStreetMap, dentro del error del
  calce (máximo 5,06 m): se pone sobre el eje de 1936, con el ábside en el mismo extremo.
- **Ninguna altura publicada**, ninguna descripción ni vista fechada de las fachadas. Van **lisas**, sin torres ni
  cúpula. No se sabe por dónde se entraba en 1936: el plano dibuja un pórtico entre la nave y la casa, que no se
  modela.
- **La casa del claustro** (el colegio de hoy) no es hito: el mapa ya la levanta del plano como tejido, y no lleva
  marca propia para no poner un nombre de edificio sobre casas genéricas (R9, `specs/13`). La marca del santuario va
  sobre la iglesia, y la ficha cuenta la casa.

## Huella, lugar y reserva

Lecturas en [`san-jose-del-avila-georreferencia.json`](san-jose-del-avila-georreferencia.json), en píxeles del
mosaico de 1936 (0,5 m por píxel).

| Qué | Lectura (px del mosaico) |
|---|---|
| Clave del ábside de 1936 | 8827 · 3866 |
| Muro sur de la nave de 1936 | de 8808 · 3937 a 8834 · 3939 |
| Brazos de 1936 | de y ≈ 3896 a 3910 y de y ≈ 3912 a 3927, de x ≈ 8792–8795 a x ≈ 8852–8854 |
| Pórtico (no se modela) | x ≈ 8806–8834, y ≈ 3942–3958 |
| Cruz tendida de 1936 | de 8826 · 3885 a 8822 · 3932 |
| Muro norte de la casa del claustro | y ≈ 3958 frente al pórtico |

El origen del hito es el **pie del muro sur de la nave de 1936**, en el medio: **(8821 · 3937,9)**, con el eje
`[0,1045 · −0,9945]` (unos 6° al este del norte) entrando en la nave hacia el ábside. En el marco del hito:

- **1936**: nave de 30 × 12 m, ábside de 6 m de radio, y dos pares de brazos de unos 30 m de punta a punta (5 y
  4,6 m de fondo), a 17 y 9,2 m del muro sur. Los brazos son más bajos que la nave.
- **1946**: nave de 40,5 × 14,5 m desde la casa del claustro (a = −10 m), ábside de 7,25 m de radio y un crucero
  de 28 × 15 m centrado a 13,5 m. Dos puntos de la iglesia de hoy en OpenStreetMap (way 1008863447, © colaboradores
  de OpenStreetMap, ODbL 1.0, solo para confirmar) caen dentro.

La **reserva** (`suprime`, `sinArboles`) sigue cada pieza con 0,5 m de holgura y se detiene antes del muro norte de
la casa del claustro: el test lo comprueba.

### R13: ningún edificio sobre una manzana

Medido con `node tools/hitos-manzanas-tabla.mjs` sobre los informes de retiro del release
`datos-2026-12-01-1bc80d4`, en `main` y en la rama: **ni la planta ni la reserva del hito cruzan ninguna manzana en
ninguna de las seis épocas**. La tabla no gana ni pierde ninguna fila y ninguna manzana se retira. El plano de 1936
dibuja la iglesia en blanco, fuera del tinte de lo edificado, y la casa del claustro queda fuera de la reserva.

## Qué no se dibuja

Las fachadas que no se conocen (van lisas), torres, cúpula o campanario si los había, el pórtico de 1936, la casa
del claustro como modelo propio y el nombre de «colegio», que en 1936 y 1946 no consta en los planos usados.
