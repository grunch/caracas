# San Jacinto: el conjunto dominico y su transformación en mercado (#245)

El lugar del [issue #245](https://github.com/grunch/caracas/issues/245), con el patrón de los templos de
[#259](templos-259-integracion.md). Tarea T82.SJ del plan.

## Qué había y de dónde sale el modelo

En `main` (`fab5b25`) el lugar tenía la marca «Convento de San Jacinto» → «San Jacinto» → «Mercado de San
Jacinto» → «Mercado Principal» ([PR #231](https://github.com/grunch/caracas/pull/231), [nota](issue-96-1772.md)),
sin hito: en las seis épocas, una manzana con casas genéricas en tres de sus lados y el resto en verde. La marca de
la plaza caía al oeste de la calle, sobre casas (D4 de `specs/13`).

**No hay estudio en Miraflores** (ni `src/patrimonio-*.js` ni `docs/prioridades/` nombran San Jacinto). El modelo
se hizo acá con tres hitos en el mismo solar, uno por etapa:

| Hito | Épocas | Qué dibuja | De dónde sale |
|---|---|---|---|
| `san-jacinto` | 1772, 1843 | Iglesia de tres naves bajo un tejado, con la fachada al norte y una puerta; nave de los Terceros al este; torre al oeste; claustro de un piso al este | Dávila Cordido (2013), que cita a Vivas (1997) y a Bueno (2004) |
| `solar-mercado-san-jacinto` | 1889 | El solar con piso de tierra, **sin edificio** | Plano de Mestre («Mercado público»); Pérez Gallego (obras hasta 1895) |
| `mercado-san-jacinto` | 1911, 1936, 1946 | El cuerpo norte del mercado de 1897: tres naves adosadas con techo de zinc detrás de un frente de dos pisos | Pérez Gallego (2017); contorno del plano de 1936 |

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria que cita la primaria, o dos
que coinciden; **baja** = interpretación. «Dávila» es Mariolly Dávila Cordido, «Estudio para la valoración y
recuperación del patrimonio arquitectónico religioso venezolano a través de técnicas digitales: iglesia de San
Jacinto, caso de estudio», SIGraDi 2013, pp. 177–181
([PDF](https://pdf.blucher.com.br/designproceedings/sigradi2013/0032.pdf)). «Pérez Gallego» es Francisco Pérez
Gallego, «Juan Hurtado Manrique: ingeniero de formación, arquitecto de profesión», Trienal de Investigación FAU
UCV 2017, p. 10 ([PDF](https://trienal.fau.ucv.ve/2017/publicacion/articulos/HP/extenso/TIFAU2017_Extenso_HP-10_FPerezG.pdf)).
«Landaeta, *Pilas*» es Manuel Landaeta Rosales, *Estatuas y pilas antiguas de Caracas* (1907)
([Internet Archive](https://archive.org/details/estatuasypilasan00land)).

| Etapa (hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1595–1597 | Los dominicos adquieren el solar; en 1600 no estaban acabadas las edificaciones | Dávila, p. 178, por Vivas (1997). La guía guiaccs.com da 1591 para la fundación | media; **fecha en disputa** | — |
| 1641 | Un sismo destroza la iglesia; se reconstruye con los materiales de la anterior | Dávila, p. 178 | media | — |
| 1698 | Seis pilares separan las naves; capillas del Santísimo Jesús y del Rosario a los lados del altar mayor | Fray Manuel de Santa María, por Bueno (2004, p. 150), en Dávila, pp. 179–180 | media, de tercera mano | — |
| 1772 | La iglesia «era de tres naves separadas por pilares que sujetaban arcos de medio punto con techos de pares y nudillos estilo mudéjar»; tenía «una sola puerta de entrada, además de la nueva nave de la Orden de los Terceros» | Visita del obispo Martí según Vivas (1997, p. 110) y Bueno (2004, p. 151), en Dávila, pp. 178–179 | media: **no se cotejó el texto de Martí** | iglesia de 39 × 18,5 m con una puerta y nave de los Terceros de 6,5 m |
| 1772 | Símbolo de iglesia en el ángulo noroeste de la cuadra edificada; la plaza, en blanco, al oeste y al norte | Exato mapa de 1772, calce de 18,7 m RMS | alta para la presencia | — |
| s. XVII–XVIII | Retablo mayor de 9 × 14,9 varas (7,50 × 12,45 m), hoy en parte en San Mateo | Bueno (2004, p. 155), en Dávila, p. 179 | media | la cumbrera, a 12,5 m |
| 1802 | Reloj de sol en la plaza, a sugerencia de Humboldt | guiaccs.com, **sin fuente citada** | baja | sin geometría |
| 1812 | El terremoto arruina la iglesia y el convento; los frailes hacen una capilla provisional en la plaza | Dávila, pp. 178–179, por fray Felipe Espinosa. guiaccs.com: «solo quedó en pie la torrecilla» | media | — |
| 1821, 1837 | Primera ley de extinción de conventos menores; supresión definitiva del convento | Dávila, p. 178 | media | — |
| 1828 | Parte del terreno pasa al Ayuntamiento y el resto, a cárcel pública | guiaccs.com, sin fuente citada; la figura de Vivas rotula «Cárcel Municipal» y «Cuartel de Milicias» | baja | el claustro sigue dibujado como tal |
| 1837 | Inventario de la entrega del templo: describe una iglesia en pie (la «quinta construcción») | Bueno (2004, p. 154), en Dávila, p. 179 | media | la iglesia, en pie en 1843 |
| 1843 | Letra M «San Jacinto», entre las iglesias y conventos; plaza en blanco con un recuadro suelto en su ángulo sureste | Plano de Jesurún, calce de 12,4 m RMS (`specs/auditoria-1843/leyenda.json`) | alta para la presencia; el plano no dibuja el contorno | el mismo conjunto que en 1772 |
| 1845 | La pila de piedra de la plaza de San Pablo pasa a la de San Jacinto | Landaeta, *Pilas* | alta | sin geometría |
| 1848–1852 | San Jacinto, declarado lugar del mercado (1848); proyecto de A. Lutowsky (1852), **que no se hizo**; su plano, acotado en varas, muestra los límites de la iglesia | Dávila, p. 179 | media | — |
| 1865, 1874 | La iglesia sigue en pie: Dávila la reconstruye «a su estado en 1865» y cita una foto de Lessmann de 1874 | Dávila, pp. 178 y 180 | media | — |
| 1874–1875 | Guzmán Blanco crea una Junta de Fomento para demoler la iglesia (1874); la iglesia se demuele en 1875 para ampliar el mercado | Pérez Gallego, p. 10; Landaeta, *Los cementerios de Caracas* (1906), pp. 7–8 | alta; **un año de diferencia** entre las dos | el conjunto muere antes de 1889 |
| 1879–1883 | Pila de mármol «la India» en el centro de la plaza (1879); se quita para poner la estatua de Antonio Leocadio Guzmán (1883) | Landaeta, *Pilas*. guiaccs.com fecha el nombre «El Venezolano» en 1882 | alta | sin geometría |
| 1889 | «Mercado público» (23): un cuadro de unos 60 × 57 m con una franja libre hacia la plaza B, «del Venezolano» | Plano de Mestre | alta para el uso; **nada sobre el edificio** | el solar, sin volumen |
| 1874–1895 | Las obras del mercado «se extendieron hasta 1895» | Pérez Gallego, p. 10 | media | el solar, sin volumen |
| 1891 | El mercado se amplía sobre un pasaje del lado de la plaza | Landaeta, *Pilas* | alta | — |
| 1895–1897 | Proyecto nuevo de Juan Hurtado Manrique con Alejandro Chataing; estructura metálica encargada en septiembre de 1895 a La Métallurgique, de Bélgica; muerto Hurtado en 1896, sigue Norbert Paquet; inaugurado en septiembre de 1897 | Pérez Gallego, p. 10 (por Silva, 2010, p. 213); Iribarren (2010) reseñada en [fundaayc.com](https://fundaayc.com/2017/03/12/algo-mas-sobre-la-postal-no-53/) | media | — |
| 1897 | «Un conjunto formado por tres cuerpos autónomos adosados, de los cuales el central era de mayor altura y ancho que los laterales, antecedidos por un volumen de dos pisos de mampostería y tratamiento neoclásico», con cubiertas que «al final optaron por bóvedas rebajadas de metal galvanizado» | Pérez Gallego, p. 10; fotos de *El Cojo Ilustrado* del 1-11-1897 (sus figuras 21 y 22) | media | tres naves de 27, 34 y 22 m con techo bajo de zinc y un frente de dos pisos |
| 1896 | El mercado se hace «sobre los mismos cimientos de la iglesia, respetando su planta y sus principios estructurales» | Dávila, p. 179, sobre el plano de Manrique | media | el mercado ocupa el lugar de la iglesia y del claustro |
| 1911 | Mancha roja «43» en L | Plano de Razetti | alta para la presencia | el mercado |
| 1928 | Refacciones «en tiempos de Gómez»; quizá las fachadas | fundaayc.com | baja | no se distinguen |
| 1936 | «Mercado Principal», rayado, en L: cuerpo norte de 83 × 45 m y otro al sur | Plano DCN de 1936 | alta | el cuerpo norte |
| 1946 | «Mercado Principal», el mismo contorno | Plano DCN levantado con fotos de 1946, calce de 2,07 m RMS | alta | el cuerpo norte |
| 1942 o 1947 | «Desaparición en 1942» (fundaayc.com); «dejó de funcionar como mercado en 1947» (guiaccs.com) | las dos, sin fuente primaria | baja; **contradicción** | va en pie en 1946 |

### Contradicciones y dudas

- **Hacia dónde miraba la iglesia.** Dávila dice que la puerta «daba a la plaza» y que el templo estaba «en el
  medio del solar», y redibuja los alzados «norte y oeste». En la figura de Vivas el espacio libre queda al norte,
  entre la iglesia y la calle, y la plaza, al oeste. Va con la **fachada al norte**: el plano de 1772 deja en
  blanco, como plaza, también ese frente. No se cotejó con Vivas ni con la foto de 1874.
- **El estado en 1843.** Arruinada en 1812 y en pie en el inventario de 1837 y en 1874. No se halló cuándo se
  reparó ni con qué cambios (la reconstrucción de Dávila para el siglo XIX tiene tres puertas). Va igual que en
  1772, y la ficha lo dice.
- **El recuadro de la plaza en el plano de 1843.** Un rectángulo de 30 × 25 m en su ángulo sureste, sin letra.
  Podría ser la capilla provisional de 1812; ninguna fuente lo dice. No se modela.
- **1874 o 1875** para la demolición: Pérez Gallego fecha en 1874 la junta que la dispuso; Landaeta, en 1875 la
  demolición. No se contradicen del todo.
- **1889.** El rótulo «Mercado público» no dice qué había construido. Se sabe que la iglesia ya no estaba, que
  las obras seguían y que el edificio de hierro es de 1895–1897. Por eso el solar va **sin edificio**.
- **El final del mercado**: 1942 o 1947, contra un plano de 1946 que todavía lo rotula. Sin resolver.
- **Citas de segunda mano.** Martí, Bueno, Vivas, fray Manuel de Santa María y fray Felipe Espinosa se conocen
  por el artículo de Dávila; Silva (2010), por Pérez Gallego; Iribarren (2010), por la reseña de fundaayc.com.
  Ninguno se cotejó. Los textos de la ficha lo dicen así.

## Lugar, huella y manzana (R13)

Lectura de cada plano y de la figura de Dávila en [`san-jacinto-georreferencia.json`](san-jacinto-georreferencia.json).

**La manzana del mapa no es la del plano de 1936.** El mapa usa en las seis épocas la manzana de la reconstrucción
de 1772 (`V1772-37095-0-0`): 108 × 110 m, 16 m más angosta que la cuadra del plano de 1936, con el lado norte de
11 a 14 m más al sur y girada 3° más. Con las coordenadas del plano de 1936, el frente del mercado y el claustro
quedaban en la calle del mapa y solo el 44 % del recinto caía en la manzana. Los tres hitos se midieron entonces
**desde la esquina noreste de la manzana del mapa**, a lo largo de sus lados. El costo: el mercado queda unos 13 m
al sur y 8 m al oeste de su contorno de 1936, y la plaza, 8 m más angosta.

**El conjunto dominico, en la línea de sus calles (#966).** Medido desde esa manzana, el claustro quedaba 13 m
detrás de las casas de la calle del norte y 3,7 m delante de las de la calle del este, y en el hueco del norte
sobrevivían seis restos de casas (techos 3203 a 3208, de 19 a 52 m²). No era un atrio: los 13 m en blanco de la
figura de Vivas están solo delante de la iglesia; el «Edificio del Convento» llega hasta la calle, y el plano de 1772
dibuja la cuadra en línea con la vecina. El frente del mercado, hecho «sobre los mismos cimientos», está en 1936 a
10,2 m al norte del lado de la manzana. El conjunto se corrió 14,9 m al norte y 4,3 m al oeste, solo en 1772 y 1843;
la iglesia conserva su atrio de 13 m. Entre el mercado de 1936 y la línea de las casas de 1772 quedan 4 m de
diferencia que ninguna fuente resuelve: va en la línea de las casas, que es lo que se ve en esas dos épocas.

| Frente | Antes | Después |
|---|---|---|
| 1772, calle del norte | hundido 13 m, restos de casas delante en 41 m | en línea (0 m) |
| 1772, calle del este | sale 3,7 m | en línea (0,4 m) |
| 1843, calle del norte | hundido 13,6 m, restos de casas delante en 40 m | en línea (0,4 m) |

Las tablas de abajo son anteriores a este cambio. La manzana de los datos publicados todavía es la de antes: al
regenerar, la reserva nueva entra en ella y el hueco que deja el claustro al sur se vuelve a repartir.

| | Medida |
|---|---|
| Iglesia (colisión) | tres naves de 39 × 18,5 m y nave de los Terceros de 39 × 6,5 m; torre de 7 m |
| Claustro (colisión) | 52 × 40,5 m, con patio |
| Reserva del conjunto (1772 y 1843) | iglesia con su atrio de 13 m y claustro: 3.510 m² |
| Reserva del solar (1889) y del mercado (desde 1911) | 83 × 44 m: 3.652 m² |

Medido con `medirHitos` (`tools/hitos-manzanas.mjs`) sobre los informes `retiro-<año>` de los datos completos
(`/disco/dev/caracas-datos-sur`), fuera del repo:

| Épocas | Hito | Manzana | Manzana bajo el recinto | Recinto en la manzana | Clase | Decisión |
|---|---|---|---|---|---|---|
| 1772, 1843 | `san-jacinto` | `V1772-37095-0-0` (8.955 m²) | 32,3 % | 82,3 % | chico | se conserva |
| 1889 | `solar-mercado-san-jacinto` | la misma | 28,0 % | 68,6 % | **a caballo** | se conserva; límite |
| 1911, 1936, 1946 | `mercado-san-jacinto` | la misma | 28,0 % | 68,6 % | **a caballo** | se conserva; límite |

**Límite declarado.** El límite de la manzana del mapa deja afuera, como plaza, el ángulo noroeste que dibuja el
plano de 1772. El tercio oeste del mercado cae ahí: no pisa otra manzana ni la calle, sino el suelo que el mapa
conserva como plaza de 1772 en todas las épocas. No se puede resolver sin regenerar la manzana por época
(1889 en adelante con el contorno del plano de 1936), que es trabajo del generador y no de este PR. El conjunto
dominico entra como chico: la iglesia queda en parte sobre ese mismo ángulo, donde el plano de 1772 pone su símbolo.

Ninguno retira la manzana ni cambia la decisión de otro hito. Las casas genéricas de los lados oeste, sur y este
de la manzana siguen en su lugar.

**Al regenerar.** La tabla se midió antes de regenerar. En la primera regeneración con las reservas adentro
(`c5544d2`) la manzana (ya `V1772-37087-0-0`: el id se corre con cada hito nuevo) salió sin el solar del conjunto:
6.313 m², con solo el 3 % del recinto dominico y el 6 % del mercado adentro, y en 1911 el plano levantaba dos
manzanas nuevas en el hueco (`M4-0271-A0` y `-A1`) que el mercado retiraba. Es el mismo defecto de la Casa Natal
([`casa-natal-integracion.md`](casa-natal-integracion.md) § El solar es una parcela de la manzana) y lo corrige el
mismo arreglo del generador. Medido en seco con `c5544d2` más el arreglo, sobre una copia de los intermedios:

| Épocas | Hito | Manzana | Manzana bajo el recinto | Recinto en la manzana | Clase | Decisión |
|---|---|---|---|---|---|---|
| 1772, 1843 | `san-jacinto` | `V1772-37087-0-0` (9.551 m²) | 37 % | 100 % | chico | se conserva |
| 1889 | `solar-mercado-san-jacinto` | la misma | 33 % | 85 % | chico | se conserva |
| 1911, 1936, 1946 | `mercado-san-jacinto` | la misma | 33 % | 85 % | chico | se conserva |

La manzana vuelve a sus cuatro esquinas (a 1 o 2 px de las de antes) y mide 600 m² más que entonces porque ahora
contiene el recinto entero del conjunto, con el atrio; por eso el mercado deja de quedar a caballo. `M4-0271-A0` y
`-A1` ya no se levantan.

## La plaza

**Desde el PR de la plaza (#245), un hito de suelo** (`plaza-venezolano`, `src/hitos/datos/plaza-venezolano.js`),
como las plazas de [#386–#394](plazas-estatuas-georreferencia.json): una terraza de tierra que se camina, en las
seis épocas, con la marca «Plaza de San Jacinto» → «Plaza El Venezolano» atada a él. Los seis planos la dejan
abierta en el ángulo noroeste de la cuadra: en blanco en 1772 y 1843, en verde con la «B» («del Venezolano») en
1889, con la «S» en 1911 (la leyenda: «S ” El Venezolano — E 2.», y en monumentos «” de A. L. Guzmán»), rotulada
«Plaza El Venezolano» en 1936 y en blanco, sin rótulo, en 1946.

| | Medida |
|---|---|
| Cuadro | 43,5 × 23 m (1.000,5 m²), en el marco de los hitos de San Jacinto |
| De este a oeste | de 84,5 m (1 m al oeste del mercado) a 107,5 m (0,5 m antes del borde oeste de la manzana) |
| De norte a sur | de 1 m a 44,5 m de la línea del norte: el fondo del cuerpo norte del mercado, que en el plano de 1936 es también el de la plaza |
| Plaza del plano de 1936 | unos 40 × 47 m (de x ≈ 9305 a 9385 en la mitad norte y de 9298 a 9373 en la sur, de y ≈ 7028 a 7125); antes se leyó 42 × 47 sobre su caja |

**Por qué 23 m y no 40.** La manzana del mapa es 16 m más angosta que la cuadra del plano de 1936 y el mercado se
queda con su ancho (83 m): queda lo que sobra hasta el borde oeste. Al sur del cuadro, de 44,5 a 57,5 m, queda una
franja libre: la del pasaje del plano de 1936. En 1772 y 1843 el blanco de los planos es más grande (cruza la calle
del norte) y llega hasta la iglesia; se usa el mismo cuadro, sin inventar otro borde.

**R13.** Ninguna manzana: el límite de la manzana del mapa (`V1772-37223-0-0` en el release
`datos-2026-12-04-65d5c8a`) deja libre ese ángulo y el cuadro cae entero ahí. Medido con `medirHitos`
(`tools/hitos-manzanas.mjs`) sobre los informes `retiro-<año>` del release: la plaza no cruza ninguna manzana en
ninguna época, y las filas del conjunto dominico (36,7 %) y del mercado (36,2 %) no cambian.

**El piso es de tierra en las seis épocas.** El verde de 1889 es el color con que Mestre pinta todas las plazas y
no prueba un jardín (la misma lectura que en [`plazas-centro`](../src/hitos/datos/plazas-centro.js)). Los planos no
dibujan árboles en la plaza en ninguna época y ninguna descripción dice si los había: no se ponen, sin afirmar que no
los hubiera (#573).

### Por época (#573)

El [issue #573](https://github.com/grunch/caracas/issues/573) pidió un cuadro por época. Se midió otra vez sobre los
planos calzados (`plaza_por_plano` en [`san-jacinto-georreferencia.json`](san-jacinto-georreferencia.json)):

| Plano | La plaza en el plano | Contra el cuadro del mapa (43,5 × 23 m) |
|---|---|---|
| 1772 (Exato) | blanco sin rótulo, cruza la calle del norte | dentro de la manzana coincide por el este (a unos 5 m) y llega unos 15 m más al sur |
| 1843 (Jesurún) | blanco con un recuadro suelto al sureste, cruza la calle del norte | llega unos 20 m más al este, hasta donde el mapa pone la iglesia, que en 1843 se dibuja como en 1772 |
| 1889 (Mestre) | «B», verde: unos 42 × 47 m, con una franja libre de unos 20 m hasta el mercado | el solar de 1889 tiene el ancho del mercado de 1897 (83 m) y ocupa la franja y parte de la plaza |
| 1911 (Razetti) | blanco con la «S»: unos 42 × 40 m, pegado al mercado (la rosa de los vientos tapa el borde norte) | el mercado conserva su ancho |
| 1936 (DCN) | «Plaza El Venezolano»: unos 40 × 47 m, pegada al mercado, y un cuadrado de unos 3 m en el centro | el mercado conserva su ancho |
| 1946 (DCN) | blanco sin rótulo ni borde propio; el cuadrado no se distingue en la vista leída | — |

**Decisión: el cuadro no cambia.** En el mapa la manzana es la de 1772 en todas las épocas, 16 m más angosta que la
cuadra de 1936, y el solar de 1889 y el mercado conservan su ancho de 83 m. Una plaza de 40 m pisaría el mercado; una
más honda, las casas de la manzana. Ensancharla pide la manzana por época en el generador (abajo, en Pendiente). Lo
que los planos de 1772 y 1843 dejan en blanco más allá del cuadro (la calle del norte, el frente de la iglesia) no
tiene borde propio: no se inventa.

**El pedestal, de 1889 a 1936.** El plano de 1936 dibuja en el centro de la plaza un cuadrado de unos 3 × 2,5 m
(de x = 9337 a 9344 y de y = 7075 a 7080), como el del pedestal de la Plaza Bolívar en el mismo plano, y Landaeta
dice que la estatua de Antonio Leocadio Guzmán se puso en el centro, donde estaba la pila «la India». Va como la
huella del pedestal de La India en [`parques.js`](../src/hitos/datos/parques.js): un cuadrado de piedra de 3 m, a ras
(15 cm sobre la losa), en el centro del cuadro del mapa, que queda a unos 14 m del punto del plano. Ni la altura del
pedestal ni la de la estatua están publicadas: no se levantan. Va desde 1889 aunque la estatua cayó el 25-10-1889
(Wikipedia), porque no se sabe en qué mes se levantó el plano de Mestre y la estatua estuvo en pie casi todo el año;
en 1911 la lista Razetti («de A. L. Guzmán»); en 1936 la dibuja el plano y José Veloso Saad pone a los pajareros «casi
al pie de la estatua». En 1946 no va: el plano no la muestra y ninguna fuente dice que siguiera.

**Lo que no se dibuja.** La pila de piedra (traída de San Pablo en 1845), la de mármol «la India» (en el centro de
la plaza de 1879 a 1883; después, entre la baranda oriental y un pasaje, hasta 1891), la baranda y el reloj de sol:
no se halló su forma ni sus medidas. Del reloj de sol (1802, guiaccs.com, Wikipedia y FAC, sin documento citado) solo
se conoce la réplica que puso Sanabria en 1967, y ninguna fuente dice en qué punto de la plaza estaba antes. FAC dice
que se desmontó con el mercado, y la crónica que sigue a Veloso Saad, que «lo único que se pudo conservar fue el reloj
de Piedra».

**Fechas que no coinciden.** La estatua y el nombre: 1882 (Wikipedia, guiaccs.com, FAC) o 1883 (Landaeta); la ficha
da las dos. El fin del mercado: 1947 (guiaccs.com) o de 1948 a 1953 (FAC, Veloso Saad); en 1946 va en pie.

**Fuentes de #573.** [Wikipedia, «Plaza El Venezolano»](https://es.wikipedia.org/wiki/Plaza_El_Venezolano) (estatua
en 1882, derribada el 25-10-1889, repuesta el 24-7-1893 por Crespo; reloj de sol de 1802; Monumento Histórico
Nacional el 17-10-1977; monumento de 47 m de 2010);
[guiaccs.com](https://guiaccs.com/obras/plaza-el-venezolano-antigua-plaza-de-san-jacinto/) (reloj de 1802, mercado en
1809, cárcel en 1828, nombre en 1882, mercado hasta 1947, reforma de Sanabria en 1967 con una réplica del reloj);
[Fundación Arquitectura y Ciudad](https://fundaayc.com/2024/06/09/sabia-usted-117/) (estatua «instalada inicialmente
en 1882, removida en 1889 y vuelta a colocar en 1893»; mercado eliminado desde 1948 y desmontado en 1953; reloj
desmontado con el mercado); [Un paseo por el mercado de San Jacinto y la plaza El Venezolano de
1900–1950](https://urbanoycotidiano.wordpress.com/2014/05/28/un-paseo-por-el-mercado-de-san-jacinto-y-la-plaza-el-venezolano-de-1900-1950/)
(texto de «Caracas en Retrospectiva» sobre José Veloso Saad, *La Caracas de aquellos tiempos*, y fotos de Carlos
Möller en la Revista Élite de 1933; no se cotejaron con los originales); Landaeta, *Pilas*, cotejado en el texto de Internet Archive.

## Referencias visuales

Ninguna se incorpora al sitio ni al paquete de fotos.

| Imagen | Fecha | Autor y procedencia | Licencia | Para qué se usó |
|---|---|---|---|---|
| Superposición de planos de la cuadra (solar de 1997, Lutowsky 1852, Manrique 1896) | 1997 | Virginia Vivas, en Dávila, fig. 2 | derechos reservados (Blucher Design Proceedings); la del original, no establecida | Lugar y tamaño de la iglesia y del claustro; lado de la torre |
| Plano del mercado | 1896 | Juan Hurtado Manrique, en Dávila, fig. 2 | no establecida para la reproducción | Los tres cuerpos sobre la calle del norte y sus anchos |
| Plantas del templo en 1600–1641, 1772 y 1812 | 2011 | Dávila, fig. 3 (reconstrucción propia) | derechos reservados | Que la nave de los Terceros y la torre van en lados opuestos |
| Fachadas y secciones del templo, siglos XVIII y XIX | 2011 | Dávila, fig. 5 (reconstrucción propia) | derechos reservados | Una puerta en el XVIII; ala de dos pisos en el XIX (no se siguió: sin fecha) |
| Iglesia de San Jacinto | 1874 | Foto de F. Lessmann, en Dávila, fig. 2 (miniatura) | no establecida | No se usó: ilegible al tamaño publicado |
| Óleo de Nuestra Señora de Caracas; grabado de W. Wood, *Vista de la ciudad de Caracas* (1851) | s. XVIII; 1851 | Citados por Dávila, fig. 4 | no establecida | No se usaron |
| Mercado de San Jacinto, exterior e interior | 1-11-1897 | *El Cojo Ilustrado*, en Pérez Gallego, figs. 21 y 22 | la revista es de 1897; la de la reproducción, no establecida | Frente de dos pisos con vanos de arco sobre una calle con rieles; techo bajo detrás |
| Postal n.º 53 del mercado | sin fecha | fundaayc.com, tomada de iamvenezuela.com; sin autor | no establecida | No se usó |

`fuentes/imagenes/` no tiene ninguna imagen del conjunto ni del mercado, y este PR no agrega ninguna: de las de
arriba, ninguna tiene licencia establecida.

## Qué es interpretativo

- **Todas las alturas.** Lo único escrito es el alto del retablo mayor (12,45 m), que fija la cumbrera de la
  iglesia, y que el cuerpo central del mercado era más alto que los laterales.
- **El lugar y el tamaño del conjunto dominico**: leídos de una figura de 748 píxeles y llevados a una manzana del
  mapa corrida respecto de la real. Puede estar a 15 o 20 m de su sitio y errar 5 m en el tamaño.
- La fachada (la «clásica» de la iglesia paramétrica, con una puerta), la torre (dos cuerpos y chapitel) y el
  claustro (crujías de 9 m, un piso, un solo patio).
- Que en 1843 todo esté como en 1772.
- El piso de tierra del solar en 1889.
- Los techos del mercado, a dos aguas y bajos en vez de bóvedas; el frente sin su orden neoclásico; los 36 m de
  largo de las naves.

## Datos generados

Este PR **no regenera ni publica datos**. Con los datos publicados, las reservas actúan al cargar: esconden las
casas y los árboles de `V1772-37095-0-0` que pisan el recinto de la época (seis casas del lado norte y del ángulo
noreste). Al regenerar (`npm run datos`), los pasos de manzanas y de retiro reparten las casas sin pisar las
reservas. `npm run datos:al-dia` avisa por `src/hitos/`.

## Rendimiento

2.583 triángulos más (convento 1.400, solar de 1889 590, mercado 593). Con `main` hasta #320 (Santa Capilla) y #321
(Palacio Municipal): 654.284 antes de 1946 y 1.133.657 en total, dentro de los topes que dejó #320 (660.000 y
1.140.000), que no se tocan. Build: workers +3,3 kB (176,9 contra 173,6 de `main` en `fab5b25`); con todo lo
fusionado, 185,0 kB (tope de 190, sin tocar). La medición de carga y de cuadro, con dos llamadas de dibujo más (una
malla de casas de segundo pase en la baldosa del centro, por las casas a las que la reserva les cambia la vida), en
[`mediciones/san-jacinto-245`](mediciones/san-jacinto-245/README.md).

## Capturas

`docs/capturas/san-jacinto-245/san-jacinto-<antes|despues>-<año>-<arriba|costado>.webp`: `main` (`fab5b25`) y esta
rama, misma cámara, en las seis épocas, con los datos completos
(`TEMPLO=san-jacinto TEMPLO_GPU=1 node tests/e2e/capturas-templos.mjs`).

## La plaza: rendimiento y capturas

Medido con `tests/e2e/medir-rendimiento.mjs --gpu` sobre el sitio construido de `main` (`2e94dec0`) y de esta rama,
con los datos completos del release `datos-2026-12-04-65d5c8a`, servidos con `vite preview --strictPort` en los
puertos 5241 y 5242 (cwd de cada proceso comprobado), en dos rondas en orden inverso. Lo determinista: **+400
triángulos** en cada vista (5.234.469 → 5.234.869 en el centro), +288 vértices, las mismas llamadas de dibujo (155,
275 y 112), +1.056 bytes al abrir. Los tiempos no sirven para comparar: la máquina tenía la carga en 22–31 (otros
agentes compilando) y `main` dio 8,0 y 13,9 ms por cuadro en el centro y la rama 15,3 y 13,3, con `casasMs` de 4.554
y 11.577 en `main` y 5.193 y 9.551 en la rama: la dispersión de cada código es mayor que la diferencia entre los dos.
Build: 400,5 kB de entrada y 251,9 de workers, dentro de los topes (402/253).

`docs/capturas/san-jacinto-245/plaza-<antes|despues>-<año>-<arriba|costado>.webp`: `main` y esta rama, misma cámara,
en las seis épocas (`TEMPLO=san-jacinto TEMPLO_GPU=1 node tests/e2e/capturas-templos.mjs`), con el servidor de
desarrollo de esta rama antes y después del cambio, y los datos del release.

## 1936: la cuadra del plano (#639)

Desde 1936 la plaza, el mercado y las casas de la cuadra van donde los dibuja el plano DCN de 1936, y no en la manzana
heredada de 1772. Lecturas en [`san-jacinto-georreferencia.json`](san-jacinto-georreferencia.json) (`cuadra_1936`).

**El generador.** [`tools/geo/referencias/1936-cuadras.json`](../tools/geo/referencias/1936-cuadras.json) lista las
cuadras que el plano de 1936 parte en unidades propias y el modelo heredaba enteras; por ahora, solo esta. En 1936,
`tools/manzanas-modernas.mjs` quita las heredadas que tienen al menos la mitad del área en la zona de la cuadra
(`V1772-37528-0-0`, la manzana del mapa, y `V1772-39407-0-0`, una franja de 6 casas sobre el frente del mercado): sus
casas y árboles mueren en 1936 y se cuentan como `casasRetiradasPorCuadra`, no como retiradas por un hito, para que
R13 no las devuelva después. `tools/geo/manzanas_modernas.py` pone en su lugar las dos unidades de casas leídas en el
plano, recortadas a 3 m de los ejes como toda referencia de 1936, y en la zona descarta la envolvente de las huellas,
que si no llenaba la cuadra entera. 1946 hereda las unidades. La plaza, el mercado y el pasaje quedan sin manzana.

| | Medida |
|---|---|
| Plaza | unos 32 × 47 m (1.291 m²): el blanco del plano (37,5 × 46,5 m) recortado a 3 m del eje de la calle del oeste del modelo, que va por donde la costura de las dos hojas tapa la del plano, y a 1 m del mercado; tres piezas convexas |
| Pedestal | en el cuadrado del plano (píxel 9340,5; 7077,5), 3 m de lado, a ras |
| Mercado | la L del plano desde la esquina noroeste de su frente (píxel 9385, 7049): cuerpo norte de 83 × 41 m, escalón de 14 × 10 m y cuerpo sur de 45 × 58 m (6.153 m²) |
| Unidades de casas | `san-jacinto-oeste`, al sur de la plaza y al oeste del pasaje (3.176 m², 17 casas), y `san-jacinto-sur`, al sur del mercado y al este del pasaje (1.989 m², 13 casas) |

**R13, medido** con `medirHitos` sobre el informe `retiro-1936` regenerado (fuera del repo): ni la plaza ni el mercado
tocan ninguna manzana en 1936. En `main` el mercado ocupa el 36 % de `V1772-37528-0-0` (chico, se conserva). Con el
recinto de 1936 sobre la manzana heredada, el mercado ocuparía el 46 % y retiraría la franja `V1772-39407-0-0`: por
eso la cuadra se parte en el generador y no se mueve solo el hito.

**Decisiones sin fuente.** El borde oeste de la plaza: el plano pierde su calle en la unión de las hojas; se toma el
eje del modelo con los 3 m de toda cara, y la plaza queda unos 5 m más angosta que en el plano. Las alturas del
escalón (4,5 m, techo plano) y del cuerpo sur (5,5 m y 2,5 de techo de zinc) no están medidas. El frente del mercado
va recto, sin los salientes de unos 5 m del plano. Las unidades de casas se leyeron a ojo sobre el mosaico, con un
error de un par de metros. El pedestal de 1936 va como losa de suelo (30 cm) y no como prisma: el prisma se apoya en
el ancla del hito, que sigue en el cuadro de antes, más abajo en la cuesta, y la tierra de la plaza lo tapaba.

**1946.** Hereda las dos unidades. El plano de 1946 propone una manzana nueva (`M6-4754-A0`, de las huellas de ese
plano) sobre la plaza y el mercado; R13 la retira entera (los dos hitos ocupan el 85 %) y no nace ninguna casa en ella.

**Lo regenerado en seco** (`retiro-1936` y `retiro-1946` con esta rama, en una carpeta aparte): en 1936 mueren 22 casas
heredadas por la cuadra (`casasRetiradasPorCuadra`), nacen 29 más que en `main` (10.457 contra 10.428) y quedan 7.370
manzanas (7.371); en 1946, 7 heredadas más (15.847) y 10.804 manzanas (10.805). Ningún otro solar de hito cambia.

**Rendimiento** (`tests/e2e/medir-rendimiento.mjs`, SwiftShader, sin GPU, con la máquina cargada por otros procesos):
triángulos y llamadas iguales a `main` (666.402 en el centro; 899.076 y 138 en el valle); VRAM de geometría 309,8 MB
contra 309,5; bytes al abrir 12.231.535 contra 12.227.497 (los dos por encima del tope, también en `main`). Los
tiempos (`casasMs`, tarea más larga) no se comparan: sin GPU y con la máquina compartida varían más que la diferencia.
Build: `jsAlAbrirKB` 254,3 igual que `main`; `trabajadoresKB` 291,8 contra 291,2 (tope 292), después de acortar los
textos de `verificar`.

**Capturas** en [`capturas/plaza-venezolano-1936/`](capturas/plaza-venezolano-1936/): `<año>-<cenital|calle>-<color|tinta>-<antes|despues>.webp`,
1936 y 1946, la misma cámara en `main` y en esta rama (`PV_GPU=1 node tests/e2e/capturas-plaza-venezolano.mjs`), con
los datos regenerados de cada una; `plano-1936.webp`, el recorte del mosaico de 1936 (a otra escala).

## Pendiente

- **En 1889 y 1911 el mercado sigue en la manzana heredada**, corrido unos 9 m al sur y 8 m al oeste de su contorno de
  1936 (desde 1936 va en su lugar, #639), y el solar de 1889 usa esa misma huella de 1897 llevada hacia atrás (Mestre pinta un cuadro de unos 60 m
  con una franja libre hacia la plaza). Las dos cosas se arreglan con una manzana por época en el generador; hasta
  entonces son un límite declarado, no un resultado.
- El estudio de Virginia Vivas (Fundapatrimonio, 1997) y los de fray Antonio Bueno (2004, 1998): con ellos se
  cotejan la orientación, las medidas en varas del plano de Lutowsky y la visita de Martí.
- La manzana por época: desde 1889 la cuadra debería ser la del plano de 1936 (plaza al oeste, mercado al este,
  pasaje entre los dos). Mientras sea la de 1772, el mercado queda a caballo.
- **El cuerpo sur del mercado en 1911** (desde 1936 se modela, #639): no se modela por R13. Su contorno de 1936 (de x = 9405 a
  9520 y de y ≈ 7140 a 7250) mide unos 57 × 55 m (3.135 m²); con él, el mercado (3.652 m²) ocuparía el 67 % de la
  manzana del mapa (10.092 m² desde 1889), por encima del 50 % de «ocupa buena parte», y la regla retiraría la manzana
  entera de 1911 a 1946, con sus 28 casas, también las que el plano de 1936 dibuja al sur del mercado y al oeste del
  pasaje. Hace falta antes la manzana por época (abajo).
- Lo construido en 1889: ninguna fuente lo describe.
- La pila, la baranda, el reloj de sol y el alzado de la estatua y su pedestal, con una vista fechada y con licencia y sus medidas.
- La plaza por época (#573): con la manzana por época, la plaza de 1889 a 1946 tendría los 40 a 42 m de los planos.
- El cuadrado del pedestal en el original del plano de 1946, a resolución completa.
- Iribarren, *De Catedral a San Jacinto* (2010), para la forma del mercado antes de 1897 y sus refacciones.
- La fecha en que el mercado dejó de existir (1942 o 1947).
- Fotos con licencia establecida para `fuentes/imagenes/`.
- Regenerar y publicar los datos; la prueba a mano de una persona.
