# El Mercado de San Pablo: el bloque 26 del plano de Mestre, solo en 1889 (#364)

Tarea T82.MSP del plan, para el [issue #364](https://github.com/grunch/caracas/issues/364). En `main` (`5072bca1`)
el mercado no existía: las entradas de San Pablo en marcas y fichas son la iglesia colonial, la plazuela y el
Teatro Municipal (#246, #317), y la marca `plaza-miranda` nace en 1936. El solar es el de la actual plaza Miranda,
entre el Puente San Pablo y el Puente Miranda, junto a la quebrada Caroata, a una cuadra al oeste del Teatro
Municipal.

## Qué se hizo y qué no

**No hay estudio en Miraflores** («mercado» en ese repo solo da San Jacinto; «miranda», el puente y la plaza de
1945). Con el criterio de los hitos por época ya fusionados (#322, #399…), se instaló lo que tiene **planta en un
plano** y **presencia encadenada por fuentes**:

- el **mercado**, solo en la época de 1889: el bloque rosado que el plano de Mestre numera 26 («Mercado San
  Pablo»), de 70 × 41 m con el eje largo de norte a sur, levantado como tres crujías con una linterna central
  (la silueta de la única imagen hallada, la de El Cojo Ilustrado del 1-8-1893).

**Es una envolvente**: ninguna medida en alzado está publicada. **No se modelan** el basamento con escalinatas ni
el kiosco vecino que muestra la foto (sin planta ni medidas), ni el primer embaulamiento de la Caroata que la FAC
lee en el plano de 1889, ni el «Edificio San Pablo» con su plaza del plano de 1911 (otro edificio, fuera de este
issue: en 1911 el solar queda con las casas genéricas del mapa, como en `main`).

La lectura de los planos, con las coordenadas, está en
[`mercado-san-pablo-georreferencia.json`](mercado-san-pablo-georreferencia.json).

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Plano de Mestre de 1889 (`fuentes/mapas/1889-bnf-mestre`), calzado (`fuentes/derivados/1889`, RMS 7,64 m) | El bloque 26, relleno de rosado como edificación pública (igual que el 25, el Teatro Municipal): 70 × 41 m, eje norte-sur, entre los dos puentes y junto a la Caroata; la leyenda («Explicaciones») lo nombra «Mercado San Pablo» | El trazo mide 1 a 2 px (0,5 a 1 m) y el calce cierra con RMS de 7,64 m. El plano no da fachada, altura ni material |
| Fundación Arquitectura y Ciudad, «¿Sabía usted… que en 1945 se reinaugura la Plaza Miranda…?» (19-2-2023): <https://fundaayc.com/2023/02/19/sabia-usted-96/> | El «Mercado San Pablo» es una «edificación de la que se ha podido hallar, no sin dificultad, algún registro fotográfico»; reproduce la imagen «aparecida en nº39 de El Cojo Ilustrado del 1 de agosto de 1893» con su pie («en el mercado había una doble actividad, en la mañana servía de suplidor de alimentos a los parroquianos», «en la noche se convertía en una taberna en la que además de servirse licores, se jugaba», y de allí el apodo de «Molino Rojo»); en el plano de Razetti de 1897 «se mantiene en el lugar el mercado (identificado con el nº33 dentro de los edificios públicos)» y en el de 1906 «se registra, con el mismo nº33, el "Colegio Municipal San Pablo"» | **No da fecha de construcción, de demolición ni de cambio de uso**; no describe el edificio (ni materiales, ni pisos, ni arquitecto). Lo que dice de los planos de 1897 y 1906 **ya no se cita por ella**: esos dos planos sí están en el catálogo y se leyeron aquí (filas siguientes) |
| Plano de Razetti de 1897 (`fuentes/mapas/1897-guiaccs-razetti-ciudad-y-parroquias`) | Su leyenda «EDIFICIOS PUBLICOS» trae, bajo el 32 «MERCADO PRINCIPAL — E. 2», el 33 «” DE SAN PABLO — S. 6» (comillas de repetición: «Mercado de San Pablo»). En 1897 el mercado sigue en pie y con ese número, como decía la FAC: **comprobado de primera mano** | La ficha del repo la describe como reproducción de guiaccs.com, foto de teléfono, escala 1:10.000 y `muestra_interior_manzanas: "no"`: a ~2,7 m por píxel y sin edificios dentro de las manzanas, **no sirve para la huella**, solo para el rótulo y la esquina. Sin licencia declarada en guiaccs.com; publicado en 1897 |
| Plano de Razetti de 1906 (`fuentes/mapas/1906-guiaccs-razetti-plano-de-caracas`) | Su leyenda trae el 32 «Mercado Principal—E 3, San Jacinto á Dr. Paúl» y el 33 «Colegio Municipal “San Pablo”—S 6, Puente San Pablo á Puente Miranda»: en 1906 el mismo número y la misma esquina ya son un colegio. **Comprobado de primera mano**; cierra la horquilla del fin del mercado entre 1897 y 1906 | Mismos límites que el de 1897 (reproducción fotográfica, 1:10.000, `muestra_interior_manzanas: "no"`). No dice cuándo ni cómo dejó de ser mercado |
| Imagen de El Cojo Ilustrado, n.º 39, 1-8-1893 (reproducida por la FAC en la página anterior) | La única vista hallada: un volumen bajo y ancho con una crujía central más alta corrida a lo largo, con vanos (linterna de ventilación), aleros, basamento con escalinatas en la esquina y un kiosco vecino | Pequeña (la copia de la FAC mide 333 px) y sin escala: de ella salen la silueta y las alturas **estimadas**, nada medido. Publicada en 1893; no se redistribuye aquí porque la copia usada es la reproducción de la FAC |
| Plano de Razetti de 1911 (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`), calzado (RMS 6,71 m) | En el solar, una plaza alargada con el «Edificio San Pablo» (n.º 44, planta en cruz): el mercado ya no está | Fecha la desaparición solo por horquilla (entre 1897 y 1906, con la FAC) |
| Planos del catálogo: 1772, Jesurún 1843, DCN 1936 y 1946 | 1772: manzanas junto a la Caroata, sin equipamiento legible en el lugar; 1843: terreno abierto junto a la quebrada, sin edificio; 1936: «Plaza Miranda» con sus canteros; 1946: la plaza, dentro de El Silencio | Confirman que el mercado solo se dibuja en 1889 |

La página de la FAC se leyó entera (texto y pies de imagen); las citas entre comillas se cotejaron contra ese
texto. Las leyendas de 1897 y 1906 se leyeron sobre los escaneos del catálogo (`original.jpg`), ampliadas; con
eso **se cumple la cautela del issue** («un plano de 1897 aún lo muestra y en el de 1906 ya hay un colegio»):
está confirmado el rótulo y la esquina, **no la huella**, porque ninguno de esos dos planos dibuja el interior
de las manzanas. **No se halló ninguna otra imagen del mercado con licencia identificada**, ni fecha de
construcción o demolición: el criterio del issue sobre esas fechas queda declarado como pendiente, no inventado.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 | Manzanas junto a la Caroata, sin equipamiento rotulado legible aquí | Plano de 1772 (calce de 18,7 m RMS) | alta (que no dibuja un mercado) | nada: la manzana genérica de `main` |
| 1843 | Terreno abierto junto a la quebrada, sin edificio | Plano de Jesurún de 1843 | alta (que no dibuja nada) | igual |
| ¿…–1889? | Construcción del mercado: **sin fecha hallada** | — | — | — |
| 1889 | Bloque 26, «Mercado San Pablo», de 70 × 41 m entre los dos puentes; «aparentemente se había realizado un primer embaulamiento de la quebrada Caroata» (FAC) | Plano de Mestre de 1889 | alta | **el mercado**, solo en esta época |
| 1-8-1893 | La imagen de El Cojo Ilustrado; mercado de día, taberna de noche; apodo «Molino Rojo» | El Cojo Ilustrado n.º 39, por la FAC | media (el pie es de la FAC) | de aquí la silueta y las alturas estimadas |
| 1897 | La leyenda lista el 33 «” de San Pablo — S. 6» bajo el 32 «Mercado Principal»: sigue siendo mercado | Plano de Razetti de 1897, leído en el catálogo del repo | alta (del rótulo; el plano no dibuja la huella) | — |
| 1906 | La leyenda pone en el 33 el «Colegio Municipal “San Pablo” — S 6, Puente San Pablo á Puente Miranda»; la quebrada «definitivamente embaulada» (FAC) | Plano de Razetti de 1906, leído en el catálogo del repo (el embaulamiento, por la FAC) | alta (del rótulo) | la horquilla del fin del mercado |
| 1911 | Plaza alargada con el «Edificio San Pablo» (44); la leyenda ya no trae el mercado | Plano de Razetti de 1911 | alta | nada del mercado; el Edificio San Pablo **no se modela** |
| 1936 | «Plaza Miranda» con sus canteros | Plano DCN de 1936 | alta | la marca `plaza-miranda` de `main` |
| 1945 | La plaza Miranda se reinaugura, con la reurbanización de El Silencio | FAC | media | — |

## Decisiones interpretativas

1. **Solo 1889** (`nace: 3, muere: 4`). El plano de 1889 lo dibuja y lo nombra; el de 1911 ya no. Las leyendas
   de 1897 y 1906, leídas aquí, acotan el fin entre esos dos años (aún mercado en 1897, ya colegio en 1906),
   pero ni la construcción ni la demolición están fechadas: no se inventa una etapa anterior ni posterior.
2. **Tres crujías con linterna, alturas estimadas.** El plano da solo el bloque de 70 × 41 m; la foto de 1893, la
   silueta (un volumen bajo con una crujía central más alta con vanos corridos). El reparto 14 + 13 + 14 m es del
   modelador; los 5,5 m de los laterales y los 8 m del central son lectura a ojo de una imagen pequeña y sin
   escala, declarada en la ficha y en `verificar`. La hilera de 16 vanos de la linterna es ilustrativa, no contada.
3. **Cubierta gris de metal.** La foto muestra faldones lisos, sin el grano de la teja (lectura a ojo); el
   material no está documentado. Va el mismo tono zinc que el mercado de San Jacinto (#322), cuya estructura
   metálica sí está documentada; la analogía queda declarada, no afirmada.
4. **Corrido 8 m al norte.** Donde el plano de Mestre pone el bloque, su extremo sur pisaba 257 m² (el 9 %) de la
   calle del modelo: la manzana del mapa (`V1772-36534-0-0`, del plano de 1772) discrepa del plano de 1889. Como
   la Casa Natal (#319), el bloque se alinea con el modelo: corrido 8 m por el eje, queda entero dentro de la
   manzana. El corrimiento es del orden del error del calce (RMS 7,64 m), está dicho en el texto visible de la
   ficha. **El mecanismo 1 de #404 no alcanza para quitarlo**, medido el 1-12-2026 sobre el release
   `datos-2026-12-01-1bc80d4` (#438): con `CORRIMIENTO_M = 0`, el mecanismo le sumaría a `V1772-36534-0-0` los
   327,99 m² del recinto que quedan fuera de toda manzana y nada tocaría el núcleo de calzada de 4 m (0 m²,
   igual que hoy), pero el bloque sobresaldría **hasta 6,74 m** del borde que la manzana tiene hoy (256,8 m²
   de los 2.869,8 de su planta: los mismos 257 m² de arriba) y **R13 lo bajaría de «grande» a «chico»**
   (ocupación 0,5234 → 0,4636), con lo que la manzana dejaría de retirarse en 1889 y volvería a llenarse de
   casas genéricas justo donde el plano de Mestre dibuja el bloque 26 solo, en un solar vacío (R7: «0 casas en
   lugares libres»; se comprobó mirando el plano calzado, ventana de píxeles del mosaico x 7876–8236 ·
   y 7516–7876). Lo que lo quitaría es un calce de 1889 mejor en este sector o retirar la manzana por lo que
   dibuja el plano y no por el umbral del 50 % de R13.
5. **No se modelan** el basamento, las escalinatas ni el kiosco de la foto (sin planta ni medidas), ni el
   embaulamiento de la Caroata, ni el Edificio San Pablo de 1911 con su plaza (otro edificio, sin issue propio
   todavía; en 1911 y en las épocas posteriores el solar queda como en `main`).

## Tolerancias

- Bloque: anchos robustos del relleno rosado (percentiles 0,5 a 99,5), 69,9 × 41,1 m; va 70 × 41. Las esquinas del
  modelo caen a menos de 1,5 m de las leídas, más el corrimiento declarado de 8 m (test).
- Lugar: calce de 1889 con RMS de 7,64 m (dejando uno fuera), más el corrimiento de la decisión 4.
- Alturas: sin fuente (decisión 2).

## La reserva no puede dejar hueco después de 1889

La vida de cada techo es **un solo tramo** `[nace, muere)`. Al quitarle a una casa las épocas de un hito,
`vidaSinHito` (`src/hitos/suprimir.js`) le deja el tramo de **antes** del hito, y la casa **no vuelve nunca**.
Para un hito permanente está bien; para uno efímero como este mercado, no: medido sobre los datos completos
(`ciudad.pak`), la reserva mataba **seis techos heredados** —todos con vida 1772–1946, con entre el 15 % y el
100 % de su huella bajo el bloque— y los dejaba muertos también en **1911 y 1936**, donde `main` sí los dibuja.
Era un hueco que se veía: la cuadra entera quedaba en suelo pelado. Los árboles iban por el mismo camino en
`src/hitos/suprimir-arboles.js`. Lo encontró CodeRabbit al revisar el PR.

> **Superado por el [#486](https://github.com/grunch/caracas/pull/486) (#466), 2-12-2026.** La bandera de abajo ya
> no existe. La vida que dejan los hitos lleva un **hueco** (`src/vida.js`), y las seis casas del mercado quedan
> con `nace 1, muere 6, hueco {1889}`: se ven en 1772, 1843, 1911 y 1936, y faltan solo en 1889, que era la
> «tercera opción» que este apartado daba por imposible. El texto de abajo queda como registro de lo que se
> decidió al abrir el PR #411.

El arreglo de entonces era local y **opcional**: el hito declaraba `conservaLoQueLoSobrevive: true` y, con esa bandera, la
reserva **no escondía** lo que seguiría vivo después de que el hito muera. Ningún hito ya fusionado cambia de
comportamiento, porque ninguno la lleva. Medido otra vez: **cero** techos muertos en todas las épocas, y las
capturas de 1911 quedan **idénticas píxel a píxel** a las de `main`.

**Lo que eso cuesta, dicho claro:** las seis casas siguen ahí en 1889, debajo del mercado. Como el mercado es
más alto (5,5 a 8 m) y cerrado, desde fuera no se ven, pero geométricamente se superponen. Es el mal menor
frente al hueco, y no hay una tercera opción con este modelo de datos: para esconderlas solo en 1889 habría
que poder darle a un techo **dos tramos de vida**, y hoy tiene uno.

**Esto no es solo de este hito.** Medido igual sobre `ciudad.pak`, otros tres hitos efímeros ya fusionados
arrastran el mismo defecto: `circo-metropolitano` (2 techos muertos de más desde 1946), `rotunda` (6 desde
1936) y `solar-rotunda` (9 desde 1946). Arreglarlos no es de este PR; queda avisado.

## R13: los hitos y las manzanas

Medido con `medirHitos` (`tools/hitos-manzanas.mjs`) contra los informes de retiro de los datos completos
(`caracas-datos-sur`, solo lectura), en las seis épocas:

| Época | Manzana | Área (m²) | Bajo el recinto | Recinto en la manzana | Clase | Decisión |
|---|---|---:|---:|---:|---|---|
| 1772, 1843 | — | | | | el hito no existe | |
| 1889 (al abrir el PR #411) | `V1772-36534-0-0` | 4.223 (con retiro; 8.890 cruda) | 38 % | 56 % (100 % de la cruda) | a caballo | **conservar** |
| 1889 (hoy, release `datos-2026-12-01-1bc80d4`) | `V1772-36534-0-0` | 5.483,6 | **52,34 %** | 100 % | **grande** | **retirar** |
| 1911 a 1946 | — | | | | el hito no existe | |

- **La fila cambió, y no por este hito.** Al abrir el #411 la manzana medía 8.890 m² crudos y 4.223 con el
  retiro de fachada, y el bloque quedaba «a caballo» con el 38 % bajo el recinto. Con los datos de hoy la
  manzana mide 5.483,6 m², el bloque le ocupa el 52,34 % y R13 la retira entera: lo que cambió es cómo nace la
  manzana (los mecanismos 1 a 3 del generador, #404, #412 y #423, y las regeneraciones posteriores), no el
  mercado. La fila nueva es la que trae `docs/manzanas-hitos.json` de `main`, que es la tabla canónica de R13;
  la vieja se conserva para que se vea qué se movió.
- Ya no vale lo que decía esta nota: hoy **sí** se retira la manzana en 1889, porque se pasa el umbral del
  50 % de ocupación. Las casas genéricas de `V1772-36534-0-0` no están en 1889.
- Lo que la reserva escondía al cargar cuando la manzana se conservaba, solo en 1889: las casas genéricas y los
  árboles de `V1772-36534-0-0` que caen bajo el bloque (la manzana traía 14 casas; quedaban las de fuera del
  recinto). Con los datos de hoy no hace falta: la manzana se retira entera y no hay casas que esconder.
- La zona del Teatro Municipal la tocan además el mecanismo 2 del generador (plazas, #245) y el hito del teatro:
  el bloque queda a 147 m del teatro y no toca su reserva (test), y **este PR no toca el generador**.

**Este PR no regenera los datos publicados.** Hasta que se regeneren, la reserva actúa al cargar (`suprime`,
`sinArboles`, `solarCompleto`).

## Rendimiento

El hito va en la malla única de los hitos: **ninguna llamada de dibujo más** (`medir-rendimiento` da las
mismas llamadas por cuadro en las tres vistas). Suma **118 triángulos** a la malla (tres cuerpos con tejado y la
linterna); medido con el sitio construido y GPU, el cuadro entero dibuja **+236 triángulos** y **+359 vértices**,
el doble de los 118 porque el cuadro suma el pase de sombras y el de color. Con `main` en `1845edf8` (ya con la Universidad #409, el Majestic #410, el Teatro Ayacucho #413, el Hotel
Ávila #372, la Plaza 19 de Abril #416, el Instituto Anatómico #408 y el Colegio La Salle #415): **660.879** triángulos hasta 1946 y
**1.140.467** en total, dentro de los topes de 662.000 y 1.142.000 que puso #103. Build medido
**372,0 / 212,8 kB** contra **369,3 / 211,3** de ese `main`; los topes suben a **373** al abrir y **215** de
workers (lo medido más 2 kB, redondeado hacia arriba, con algo de margen porque cada PR de marcas y fichas
los viene rozando, `tools/rendimiento/presupuesto.json`).
