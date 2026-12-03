# María Auxiliadora de los salesianos, en Sarría (#338)

El issue [#338](https://github.com/grunch/caracas/issues/338) la encontró en la leyenda del plano de Razetti de
1911 y en la del plano de Sosa. Acá entra al mapa con dos planos calzados que la dibujan: **el de Razetti de 1911**,
que la marca en rojo con el número 17, y **el plano DCN de 1936**, que la dibuja en cruz, con el símbolo de iglesia
y el rótulo «Capilla Salesianos». No se usa el plano de Sosa, por la cautela que el propio issue le pone.

**No confundirla con la otra «María Auxiliadora» de 1911**, la (16) de la calle Sur 7. Y la «Iglesia María
Auxiliadora (1897-1909)» que el issue cita de IAM Venezuela tampoco es esta: el artículo habla de la de las Siervas
del Santísimo Sacramento, antecesora del Santuario Nacional Expiatorio.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria sin cita, o dos que coinciden;
**baja** = una sola fuente sin respaldo, o interpretación.

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1889 | El plano de Mestre dibuja a lo largo de la calle solo bloques sueltos, sin símbolo de templo ni número | Plano de Mestre de 1889 (`public/plano/1889`, lectura propia) | media: el plano es esquemático en ese borde | **nada antes de 1911** |
| 1894 | Terreno donado por el general Sarría, con la obra iniciada enseguida (padre Enrique Riva) | resumen recogido en el issue, de Radio María; la página no responde desde esta máquina | baja: sin cotejar | **no se usa** |
| 1897 | «considerada la "Casa Madre" de la Obra Salesiana en Venezuela, fundada en 1897» | [El Estímulo, 25-7-2026](https://elestimulo.com/terremoto-en-venezuela/2026-07-25/iglesias-de-caracas/) | media: puede referirse a la obra y no al templo | la ficha lo dice así, sin fechar el templo |
| — | el templo «fue construido por los primeros salesianos llegados a Venezuela, encabezados por el Padre Enrique Riva»; sus restos están en el altar mayor | [Salesianos de Venezuela](https://salesianosvenezuela.com/50-aniversario-parroquia-maria-auxiliadora-de-sarria/) | media | la ficha |
| 1911 | Templo «(17) María Auxiliadora (Salecianos)», calle N 17; edificio «34 Colegio Salesiano.— N. 17.—Paradero á María Auxiliadora.»; dos bloques rojos pegados a la calle N. 17, el 17 al norte y el 34 al sur | Plano de Razetti de 1911 (leyenda leída sobre el escaneo de `fuentes/mapas/1911-princeton-plano-de-caracas-razetti`, bloques sobre el calzado) | alta para el lugar y la presencia | **la etapa de 1911**: la envolvente del bloque 17 |
| 1926 | Basílica menor | El Estímulo | media | el nombre de la marca desde 1936 |
| 1936 | Contorno en blanco con la cruz tendida (el símbolo de iglesia) y el rótulo «Capilla Salesianos»; nave corta desde la calle, crucero largo de norte a sur y ábside redondo al este; al sur, el colegio en el tinte de lo edificado | Plano DCN de 1936 (lectura propia sobre el mosaico) | alta para la planta y la presencia | **la etapa de 1936 y 1946** |
| 1946 | La misma cruz en el mismo lugar, rotulada «Salesianos» | Plano DCN de 1946 | alta para la presencia; a 1,1 m por píxel no se ven cambios de planta | sigue la cruz de 1936 |
| 1972 | Parroquia | El Estímulo; Salesianos de Venezuela | media | `hoy` de la ficha |
| hoy | Etiqueta roja por daño estructural tras los sismos de 2026 | El Estímulo | media | `hoy` de la ficha |

### Contradicciones y dudas que siguen abiertas

- **¿Es el mismo templo en 1911 y en 1936?** Razetti dibuja un bloque macizo de unos 43 × 22 m; el plano de 1936
  dibuja una cruz con un crucero de 46 m. No se encontró la fecha de la obra de la iglesia actual ni el nombre de
  quien la diseñó. El mapa usa en cada época la planta de su plano y lo dice en la ficha.
- **Ninguna altura publicada**, ninguna descripción ni vista fechada de la fachada, de torres o de cúpula. La
  fachada es **lisa** (la de «solo se sabe que estaba»), sin torres ni cúpula, en las dos etapas. No se copia la
  basílica de hoy.
- **El colegio** no tiene hito ni marca propia: el mapa ya levanta su bloque del plano como tejido genérico, y una
  marca de edificio sobre casas genéricas abriría un límite R9 (`specs/13`). La ficha del templo lo nombra.

## Huella, lugar y reserva

Lecturas en [`maria-auxiliadora-georreferencia.json`](maria-auxiliadora-georreferencia.json), en píxeles del
mosaico de 1936 (0,5 m por píxel).

| Qué | Lectura (px del mosaico) |
|---|---|
| Muro oeste (fachada, sobre la calle N. 17) | de 12510 · 7196 a 12507 · 7219 |
| Crucero | 12566 · 7171, 12590 · 7174, 12571 · 7265, 12545 · 7261 |
| Ábside, punto más al este | 12595 · 7222 |
| Cruz tendida (el eje) | de 12520 · 7206 a 12577 · 7216 |
| Bloque 17 de Razetti (con el calce anterior a #508) | 12557,5 · 7182,5 · 12645 · 7210 · 12636 · 7257,5 · 12547,5 · 7230 |

El origen del hito es el **pie de la fachada oeste**, en el medio del muro: **(12508,9 · 7205,5)**, con el eje
`[0,9814 · 0,192]` (unos 11°, la inclinación de la cruz tendida y de los bordes del crucero). En el marco del hito:

- **1911**: un bloque de 43 × 22 m pegado a la calle (el rojo del bloque 17 sin su filete negro). El calce de 1911
  corre aquí todo más de 20 m al este, calle N. 17 incluida (unos 22 m con el calce anterior y unos 25 m con el de
  #508, cuyo RMS LOO es de 6,89 m); el bloque se pone donde lo dibuja Razetti respecto de la
  calle, no donde cae el calce.
- **Desde 1936**: nave de 36,8 × 12 m (desde la fachada hasta el muro este del crucero), crucero de 46,4 × 13 m
  centrado a 30,3 m de la fachada, y ábside de 6,6 m de radio. Los dos puntos de OpenStreetMap de la iglesia de hoy
  (ways 1369754014 y 1369754015, © colaboradores de OpenStreetMap, ODbL 1.0, solo para confirmar) caen dentro: la
  iglesia de hoy tiene la misma figura, corrida unos 5 m al norte.

La **reserva** (`suprime`, `sinArboles`) va brazo por brazo con 0,5 m de holgura, y no como un rectángulo que
envolviera la cruz: ese se comería el ala del colegio que el plano dibuja entre la calle y el brazo sur. El test
comprueba que la reserva no toca el colegio, ni la casa suelta que el plano dibuja al este del ábside, ni la calle.

### R13: ningún edificio sobre una manzana

Medido con `node tools/hitos-manzanas-tabla.mjs` sobre los informes de retiro del release
`datos-2026-12-01-1bc80d4`, en `main` y en la rama: **ni la planta ni la reserva del hito cruzan ninguna manzana en
ninguna de las seis épocas**. La tabla no gana ni pierde ninguna fila y ninguna manzana se retira. El plano de 1936
dibuja el solar de la iglesia en blanco, fuera del tinte de lo edificado, y el colegio (la manzana vecina) queda
fuera de la reserva.

## Qué no se dibuja

La fachada que no se conoce (va lisa), torres, cúpula o campanario si los había, el anexo angosto que el plano de
1936 dibuja pegado al brazo norte del crucero, el resalto de la esquina suroeste, el colegio como modelo propio y
todo lo que la iglesia ganó después de 1946.
