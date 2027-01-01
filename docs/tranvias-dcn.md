# Red de tranvías en 1936 y 1946

Parte de [#274](https://github.com/grunch/caracas/issues/274). Cada eje eléctrico lleva dos rieles empotrados. La distancia libre de 1,067 m corresponde a la trocha adoptada durante la electrificación, descrita por Cilento. La cabeza de 7 cm es una aproximación gráfica. Los empalmes usan un solo eje aunque pasen varias líneas.

## Fuentes y certeza por época

- 1772 y 1843 preceden al servicio. En 1889 se conserva la [red de caballos](rieles-evidencia.md).
  Morrison distingue la formación de la compañía en 1881 del probable comienzo del servicio en 1882.
  En 1911 se conserva la red eléctrica de Razetti. La electrificación fue gradual desde 1907.
- [Alfredo Cilento Sarli, 2021](https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5),
  apartados sobre los tranvías hacia el norte y el sur y nota 43, identifica las calles sin fechar
  cada servicio. El [DCN de 1936](https://archive.org/details/WCWdb_18053) sitúa las esquinas y las
  calles, pero no identifica los rieles. Los recorridos en 1936 son probables. Los extremos entre
  esquinas y las curvas son aproximaciones. Las líneas punteadas de parroquias no se usan.
- [Allen Morrison, copia de 2025](https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html)
  fecha el cambio a trolebús de Catia en 1938, el cierre de El Paraíso en 1941 y el de la red en 1947.
  Catia, San José y El Paraíso se retiran en 1946. El resto se mantiene provisionalmente
  sobre la misma base de 1936. No consta que cada línea siguiera en servicio en 1946.
- Licencias de reproducción sin verificar. Se enlazan las fuentes sin incluir sus imágenes.

## Cómo leer los ejes

Coordenadas del [callejero](../tools/geo/esquinas/1936-esquinas.json) y puntos intermedios leídos en
el plano a 0,5 m/px. Los [recorridos de Cilento](../src/hitos/datos/tranvias-dcn.js) suman 7,88 km en 1936 y 7,27 km
en 1946. Los de Sosa van [aparte](#las-líneas-que-dibuja-sosa). Gradillas–Torre–Jesuitas ya pertenece a [La Pastora](tranvia-la-pastora.md).

| Eje | Recorrido interpretado | Límite de la lectura |
|---|---|---|
| vargas | Jesuitas, Tienda Honda, avenida Norte al Hospital Vargas | El cruce sin rótulo se toma del [estudio de La Salle](colegio-la-salle-integracion.md). El eje pasa al oeste del Panteón. |
| este, regreso | Torre, Cují, Salvador de León, Coliseo y retorno desde Salvador de León al oeste por Doctor Paúl | Se incluye la calle del terminal de El Valle entre Cují y Salvador de León. No se deduce el resto de esa línea. |
| parque, circo | Coliseo a Perico y Parque Carabobo, con giro al sur en Perico para Nuevo Circo | Se llega al entorno de los destinos sin dibujar bucles. |
| hierro | De Coliseo hacia Puente de Hierro | Continuación inferida por el eje de calle hacia el puente. |
| sur | Gradillas, Monjas, San Francisco, Palma, Santa Teresa, Las Piedras | El primer tramo también sirve a las líneas del oeste. |
| oeste | Monjas, Padre Sierra, Reducto, Angelitos y Jesús | Los desvíos se representan sobre la calle compartida. |
| paloGrande | Jesús, Capuchinos, plaza Italia | La prolongación al Matadero está en la tabla de Sosa. |
| paraiso | Jesús hacia Puente Paraíso | Solo en 1936. Al sur del puente sigue `avParaiso`. |

## Las líneas que dibuja Sosa

El [«Plano de Caracas monumental» de Ramón Sosa B.](https://collections.lib.uwm.edu/digital/collection/agdm/id/24440) (AGSL, Universidad de Wisconsin-Milwaukee, derechos dudosos, solo consulta) dibuja la red con doble trazo, calle por calle, con esquinas rotuladas, apartaderos y coches. Por lo que nombra es de entre julio de 1936 y octubre de 1937 ([ficha](../fuentes/mapas/1935-uwm-agsl-caracas-monumental-sosa/ficha.json)). Es una vista pictórica: no sirve para medir. De él se toma por qué calles iba cada línea. La posición es el centro de esa calle en el DCN de 1936.

Las fotos del DCN son de marzo de 1936, unos meses antes. Se supone que la red era la misma: Morrison no fecha líneas nuevas después de la de Catia, de 1923. La columna de 1911 dice qué parte del eje queda a 20 m o menos de la línea roja de Razetti.

| Eje | Recorrido | Largo (m) | Coincide con 1911 | Hasta |
|---|---|---:|---:|---|
| avOeste | La Torre, Principal, El Conde, Piñango, Muñoz | 470 | 100 % | sin fecha |
| canoAmarillo | Padre Sierra, Muñoz, Solís, Caño Amarillo, Estación Caracas | 773 | 80 % | sin fecha |
| catia | Solís, Camino Nuevo, Pagüita, avenida Sucre | 2.980 | 1 % | 1938 |
| avEste | El Cují, Ña Romualda, Alcabala, Puente Anauco, Estación del Central | 1.656 | 95 % | sin fecha |
| sanJose | Hospital Vargas, San Lorenzo, San Luis, Crucecita, Plaza López, Socarrás, Salvador de León | 1.883 | 58 % | hacia 1938 |
| reducto | Reducto, Miracielos, Los Cipreses | 245 | 16 % | sin fecha |
| guayabal | Las Piedras, El Venado, Guayabal, calle del Puente de Hierro | 415 | 5 % | sin fecha |
| portachuelo | Puente de Hierro, Las Flores, Roca Tarpeya, El Peaje | 1.062 | 29 % | sin fecha |
| elRincon | El Peaje, El Rincón | 343 | 0 % | sin fecha |
| cementerio | El Peaje, avenida del Cementerio | 981 | 0 % | sin fecha |
| avParaiso | Las Flores, avenida del Paraíso, plaza La República, Puente Paraíso | 2.278 | 30 % | 1941 |
| matadero | Plaza Italia, avenida San Martín, vía del Gran Ferrocarril | 1.232 | 12 % | sin fecha |

- **Matadero.** La avenida San Martín, el giro al noroeste y la llegada a la vía del Gran Ferrocarril están también en el [plano de Razetti de 1919](https://umedia.lib.umn.edu/item/p16022coll205:239), que después cruza la vía y entra en el recinto. El eje se corta en el cruce porque el DCN no dibuja esa entrada.
- **La Palma.** Sosa lleva la línea recta por La Palma hasta Miracielos. Cilento la hace cruzar allí al este, hacia Santa Teresa, y Razetti lo dibuja igual en 1911. Se conserva Santa Teresa. De Sosa se toma Reducto, Miracielos y Los Cipreses.
- **El Rincón.** La línea seguía a El Valle. Se corta donde el DCN deja de dibujar la calle.
- **Cementerio.** Se corta en (8348, 12178), antes de la puerta.
- **Catia.** Se corta antes del cruce con el ferrocarril.
- **San José.** Morrison deduce de una postal que se reemplazó hacia 1938. Es la fecha menos firme de las tres.

No se dibujan los apartaderos, las curvas de la Estación Caracas ni el túnel de Roca Tarpeya (1917). Sosa pone el portal junto a El Peaje, sin una posición que se pueda medir.

### Postes y catenaria

Las postales que reproduce [Morrison](http://www.tramz.com/ve/cs/css.html) muestran el mismo apoyo en cuatro lugares: un
poste a un lado de la vía, una ménsula con tirante sobre ella y dos hilos. El tendido se dibuja en esos cuatro lugares
([`tendido-tranvia.js`](../src/hitos/datos/tendido-tranvia.js)), sobre los rieles que el sitio ya traía en cada época.

| Lugar | Postal | Qué fija el lado de los postes | Épocas |
|---|---|---|---|
| Plaza Bolívar | [cs07](http://www.tramz.com/ve/cs/cs07.jpg), coches nuevos en servicio, hacia 1908 | Van junto al edificio, no junto a los árboles de la plaza. El pie no dice qué esquina: se dibuja de Las Gradillas a Las Monjas, del lado edificado | 1911, 1936 y 1946 |
| Calle de la Estación Caracas | [cs12](http://www.tramz.com/ve/cs/cs12.jpg), sin fecha | Al fondo está la Academia Militar, al oeste de la calle: la postal mira al oeste y los postes van al norte | 1911, 1936 y 1946 |
| Puente de Hierro | [cs09](http://www.tramz.com/ve/cs/cs09.jpg), sin fecha | Morrison dice que mira al norte: van al este | 1911 y 1936. El puente se demolió en 1937 |
| Las Flores | [cs28](http://www.tramz.com/ve/cs/cs28.jpg), publicada en 1937 | Morrison dice que mira al norte desde el portal del túnel: van al oeste de la curva | 1936 y 1946 |

Son estimados la separación (vanos de 11 a 23 m), las alturas (hilo a 5,4 m y poste de 7 m), los grosores y el largo de
cada tramo. Que el tendido siguiera en 1936 y 1946 se infiere de que esas líneas seguían siendo eléctricas. En Las Flores
el tramo empieza pasada la bifurcación de El Paraíso. En el puente el hilo sigue el eje del tablero, y los rieles se
apartan de él hasta 1,05 m en 1911 y 1,55 m en 1936.

Toda la red eléctrica tuvo hilo, pero en el resto no consta de qué colgaba. En la oficina de la avenida Este
([cs14](http://www.tramz.com/ve/cs/cs14.jpg)) un tirante sale de la fachada, sin poste. Por eso no se extiende a las
demás calles. Se mantiene el [tendido esquemático](../src/hitos/datos/corredores.js) del acceso al Hospital Vargas, que
es anterior y no tiene postal. Las imágenes son solo de consulta: Morrison reserva todos los derechos.

### Qué se buscó sin resultado

Búsquedas del 23 de diciembre de 2026. No hay en línea tablas del *Anuario Estadístico* de 1937 a 1946 con las líneas en servicio, ni otra copia de la guía de 1933 mayor que las de 690 y 791 px, ni un escaneo legible del Razetti de 1929 (la de guiaccs.com mide 1600 × 1170 px).

## Validación y límites del modelo

La [prueba](../tests/unit/tranvias-dcn.test.js) controla empalmes, aparición, retirada, segmentos repetidos,
tamaño de los triángulos y cruces del eje con plantas de hitos en pie. Tras ajustar Panteón, San Francisco y
Capuchinos no hay cruces con esas plantas. Los rieles se dibujan por sus caras superiores, sin paredes laterales bajo la calzada.

Las manzanas genéricas requieren una revisión distinta. Muestreo cada píxel del eje, umbral 128 en los
canales verde y azul de suelo-manzanas-modernas.png de datos-2026-12-09-5a40727, redondeado al metro.
Son estimaciones de calle cubierta por la máscara, no mediciones de fachadas.

| Eje | 1936 (m) | 1946 (m) |
|---|---:|---:|
| vargas | 128 | 128 |
| hierro | 10 | 10 |
| sur | 83 | 83 |
| oeste | 191 | 128 |
| paloGrande | 476 | 476 |
| paraiso | 131 | — |

Es una medida anterior a las correcciones. Lo que se hizo va en [Las siete líneas anteriores a Sosa](#las-siete-líneas-anteriores-a-sosa).
En los ejes de Sosa, `tools/medir-paso.mjs` da estos metros de eje ocupados por casas del modelo.

| Eje | 1936 (m) | 1946 (m) |
|---|---:|---:|
| avOeste | 0 | 0 |
| canoAmarillo | 152 | 141 |
| catia | 47 | — |
| avEste | 114 | 114 |
| sanJose | 210 | — |
| reducto | 0 | 0 |
| guayabal | 0 | 0 |
| portachuelo | 3 | 3 |
| elRincon | 0 | 0 |
| cementerio | 0 | 0 |
| avParaiso | 0 | — |
| matadero | 5 | 5 |

La tabla es de los datos publicados el 23-12-2026. Lo que se hizo con esos tramos va en
[la sección siguiente](#las-calles-que-tapaba-el-modelo).

Se conserva el suelo y no se retiran solares enteros. Faltan posiciones y medidas para modelar los apartaderos.
Para las cocheras véase [la ficha de integración](cocheras-tranvia-integracion.md).

## Las calles que tapaba el modelo

Superpuestos el DCN de 1936, los ejes y las casas del modelo, la causa no era la misma en todos los tramos.

**El plano dibuja la calle libre y el modelo ponía casas heredadas de épocas anteriores.** Se reservan en el generador,
en 1936 y 1946, como [claros viales](claros-viales.md). El ancho del claro cabe entre las dos líneas de la calle.

| Claro | Eje | Calle, de línea a línea | Claro |
|---|---|---:|---:|
| `san-lorenzo-san-luis` | sanJose | 9,1 m (35 perfiles) | 8 m |
| `plaza-lopez` | sanJose | unos 10 m | 7 m |
| `socarras` | sanJose | 8 a 8,5 m | 7 m |
| `na-romualda-alcabala` | avEste | 8 y 7,4 m (58 perfiles) | 6,5 m |
| `puente-anauco` | avEste | 8,6 y 8,8 m (64 perfiles) | 7 m |
| `cano-amarillo` | canoAmarillo | 12,3 a 26 m | 10 m |
| `camino-nuevo` | catia | unos 8 m | 6 m |
| `paguita` | catia | 16 m | 6 m |

**El eje pasaba sobre casas que el plano sí dibuja.** Esas casas se quedan y se corrige el eje, al centro de la calle:

- **Socarrás.** Iba en recta de Ña Romualda a Socarrás, hasta 6 m al este de la calle.
- **Esquina del Hospital Vargas.** Rozaba la casa que está frente a la entrada.
- **Camino Nuevo.** Iba sobre el borde norte, a unos 3,5 m del centro.
- **Avenida Sucre, de x 6195 a x 6380.** Iba sobre la línea de fachada del norte. Ahora usa los puntos medidos de
  [`calles-del-plano-275.md`](calles-del-plano-275.md).
- **Caño Amarillo, en x 7400.** Rozaba una casa del norte.

Metros de eje ocupados según `tools/medir-paso.mjs`: antes, la tabla de arriba; después, con los ejes corregidos y los
datos regenerados.

| Eje | 1936 (m) | 1946 (m) |
|---|---:|---:|
| canoAmarillo | 152 → 6 | 141 → 0 |
| catia | 47 → 12 | — |
| avEste | 114 → 17 | 114 → 17 |
| sanJose | 210 → 9 | — |
| portachuelo | 3 → 3 | 3 → 3 |
| matadero | 5 → 5 | 5 → 5 |
| **Total** | **531 → 53** | **263 → 26** |

La medida cuenta la rejilla con que el visor frena a quien camina, algo más ancha que las casas. Contra los techos
mismos quedan 5 m en canoAmarillo, 7 en catia, 7 en sanJose y 0 en avEste: roces en las puntas de los claros.

### Las siete líneas anteriores a Sosa

Vargas, parque, hierro, sur, oeste, paraiso y pastora se revisaron después, con el mismo método: la hoja del DCN de 1936,
el eje y las casas del modelo, tramo por tramo. Los perfiles son perpendiculares a la calle, cada 3 m, sobre el mosaico de
0,5 m/px. El ancho va de línea a línea y es la mediana de los perfiles en que se leen las dos líneas.

**El plano dibuja la calle libre y el modelo ponía casas.** Se reservan en 1936 y 1946:

| Claro | Eje | Calle, de línea a línea | Claro | Qué la tapaba |
|---|---|---:|---:|---|
| `puente-trinidad` | vargas | 8,5 m (9 perfiles) | 7 m | Dos casas de 1911 y una de 1936 nacida del triángulo de una cota |
| `panteon` | vargas | 8,0 m (18 perfiles) | 7 m | Casas de 1843 y 1889 al oeste del Panteón y de su plaza |
| `las-pelaez-regeneracion` | hierro | 7,4 m (13 perfiles) | 6 m | Una casa de 1772 |
| `puerto-escondido-los-angelitos` | oeste | 8,5 m (32 perfiles) | 6,5 m | Cuatro casas de 1772, solo en 1936 |
| `los-angelitos-jesus` | oeste | 7,6 y 8,3 m (68 perfiles) | 6,5 m | Casas de 1772 y 1843 |
| `jesus` | oeste, paraiso | el cruce, por dentro de las cinco cuadras | polígono | Dos casas de 1936 que cerraban la esquina |
| `jesus-la-garita` | paraiso | 6,7 m (39 perfiles) | 5,5 m | Una tira de casas de 1843 a lo largo de toda la cuadra |
| `guanabano-amadores` | pastora | 5,9 m (25 perfiles) | 5 m | Dos casas de 1772 |
| `plaza-la-pastora-sur` | pastora | 5,2 m (un perfil, en x 8100) | 4,5 m | La punta de una casa de 1911 |
| `templo-la-pastora` | pastora | 7,3 a 10,2 m (6 perfiles) | 6,5 m, y 4,4 m en la esquina con la plaza | Una manzana de 1843, sin casas en los datos publicados |
| `la-pastora-torrero` | pastora | 11,4 m (36 perfiles) | 9,5 m | Dos casas de 1843 |
| `negro-primero-la-natividad` | pastora | 8,0 m (34 perfiles) | 6,5 m | Dos casas de 1936 y una de 1911 |

Al sur de la Plaza La Pastora la cota «975.930» va escrita sobre la calle y solo un perfil da las dos líneas limpias. El
claro de 4,5 m queda entre el borde de la plaza y la cuadra en toda la superposición.

**El eje pasaba sobre casas que el plano sí dibuja.** Las casas se quedan y se corrige el eje, al centro de la calle:

- **Puente Trinidad.** La esquina (9318, 5637) del callejero cae sobre el borde de la plaza. El eje pasa por la calzada, a
  su oeste.
- **Al norte del Panteón.** Iba unos 8 m al oeste del centro, sobre una casa de la cuadra.
- **De Monroy a Parque Carabobo.** Iba en recta, hasta 4,4 m al norte del centro, sobre dos casas de 1936.
- **De San Francisco a La Palma.** Iba en recta entre esquinas y la calle se curva: pisaba cinco casas del este.
- **De Los Angelitos a Jesús.** Iba en recta. Ahora sigue la calle por Pilita.
- **De Jesús a Pepe Alemán.** Iba hasta 2,4 m al oeste del centro y rozaba una casa.
- **La Pastora.** Los puntos leídos en la línea de 1911 caían a un lado de la calle de 1936: al sur y al oeste de la plaza,
  y de Negro Primero a La Natividad.

La casa de (7694, 4546) que cita [`claros-viales.md`](claros-viales.md) es de la manzana que dibuja Razetti en 1911 y cruza
la calle del plano de 1936. En 1911 queda entera, con 132 m². En 1936 y 1946 el claro le quita la punta y quedan 78 m².

Metros de eje ocupados según `tools/medir-paso.mjs`. Antes, los datos publicados el 23-12-2026
(`datos-2026-12-23-f69917e`). Después, con los ejes corregidos y los datos regenerados:

| Eje | 1936 (m) | 1946 (m) |
|---|---:|---:|
| vargas | 102 → 0 | 102 → 0 |
| parque | 27 → 0 | 27 → 0 |
| hierro | 12 → 0 | 12 → 0 |
| sur | 106 → 0 | 106 → 0 |
| oeste | 152 → 0 | 79 → 0 |
| paraiso | 133 → 0 | — |
| pastora | 115 → 0 | 115 → 0,7 |
| **Total** | **646 → 0** | **441 → 0,7** |

El total suma antes de redondear. Las doce líneas de Sosa y los demás ejes no cambian.

**Límites.**

- Junto al Panteón el eje va corrido hacia el oeste. La planta del hito entra unos 5 m en la calle del plano y entre ella y
  la cuadra quedan 2,4 m en y 5189. Corregirlo es mover la planta del Panteón, no el tranvía.
- En 1946 quedan 0,7 m de eje en (9142, 6447), junto a Veroes. Es un roce con el margen del peatón, sin techo encima, y no se
  mueve la esquina del callejero por eso.
- El eje queda libre, pero la cara de un riel roza ese mismo margen en cinco sitios: 22 m en la cuadra al sur de Santa Teresa,
  desde (8891, 7783); 13 m en Veroes, solo en 1946; y de 2 a 3 m en el Panteón, en Pepe Alemán y en la Plaza La Pastora.

## Las redes de 1889 y 1911

Medidas con el mismo programa y los mismos datos publicados. No se corrigen.

| Red | Largo | Ocupado | Con suelo libre a menos del RMS del calce | Lo más lejos |
|---|---:|---:|---:|---:|
| 1889, Mestre | 9.328 m | 785 m (8,4 %) | 749 m (95 %) a 7,81 m o menos | 11 m |
| 1911, Razetti | 17.339 m | 773 m (4,5 %) | 708 m (92 %) a 6,89 m o menos | 19,5 m |

La cuarta columna mide, en cada punto ocupado, a qué distancia hay suelo libre para el radio del peatón. Los RMS son los
de cada calce, dejando un punto de control fuera (`calce-1889` y `calce-1911` de `npm run datos`). Su p90 es de 13,11 y
12,19 m.

En la mitad de los metros ocupados (408 y 426) el suelo libre está a 2 m o menos. En casi todos basta un corrimiento
menor que el error con que se leyó la línea. Con esos planos no se puede decir si está corrida la línea o la casa, así
que mover una de las dos daría una exactitud que la fuente no tiene. Por eso se dejan.

En 1911 quedan 8 m ocupados a más de 14 m del suelo libre, y no los explica el error medio. Están en (8857, 6583) y en
(5727, 8697). En 1889 ningún punto pasa del p90. Para corregir estos ejes haría falta un calce local, con esquinas de
control en cada cuadra ocupada, o un plano de la época a mayor escala.

## Lo que falta y qué haría falta

| Falta | Qué se buscó | Qué haría falta |
|---|---|---|
| Postes y catenaria fuera de los cuatro lugares con postal | Las postales de Morrison: [arriba](#postes-y-catenaria) | Una serie de fotos fechadas de una misma calle o el plano de la compañía |
| Apartaderos | Cilento nombra cuadras con «desvío» y Sosa los pinta, sin largo ni lado medibles. En [La Pastora](tranvia-la-pastora.md#el-regreso-mismas-calles-con-apartaderos) están las citas | Un plano de vía o una foto fechada que muestre las agujas de cada cuadra |
| Líneas en servicio en 1946 | El *Anuario Estadístico* de 1937 a 1946 y la guía de 1933: [arriba](#qué-se-buscó-sin-resultado) | Las tablas de tranvías del *Anuario* o un plano de rutas de 1942 a 1947 |
| Cochera n.º 39 de 1889 | Las 73 manchas rosadas de más de 100 m² del plano de Mestre: [cocheras](cocheras-tranvia-integracion.md#lo-que-no-se-encontró-límites) | Una fuente que la ubique o un plano de 1882 a 1906 que cubra Palo Grande |

## El ramal de Palo Grande entre Jesús y plaza Italia

La [hoja DCN de 1936](https://archive.org/details/WCWdb_18053) de la Dirección de Cartografía Nacional, conservada por la Universidad de Alberta, dibuja la calle junto a la plaza de Capuchinos y, al oeste de ella, la calle Sur 8 hacia plaza Italia. La línea ajedrezada más al norte, por la calle Sucre, corresponde al ferrocarril. La ruta probable de tranvía se apoya en [Alfredo Cilento Sarli, 2021](https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5). La fuente no acredita la posición de cada riel ni fija el recorrido en 1946. Se conserva la hipótesis de continuidad y la prolongación al Matadero se trata [arriba](#las-líneas-que-dibuja-sosa). Licencia del plano sin confirmar, según la [ficha](../fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1/ficha.json).

Medí perfiles verticales en el mosaico de 1936 de 0,5 m/px. Para cada x se promedian las tres columnas de luminancia (x−1, x, x+1). Se toma el centro de las corridas por debajo de 195 que corresponden a los frentes visibles, descartando letras, lindes y cotas. A cada línea se le atribuye un píxel de incertidumbre más el error del calce. Se interpola entre perfiles, incluidas las bocas de calle. El eje se separa como máximo un metro del punto medio vertical en las secciones siguientes. El límite de un metro mide el ajuste gráfico.

| x | Frente norte y | Frente sur y |
|---:|---:|---:|
| 7100 | 8078,5 | 8098,5 |
| 7050 | 8112,5 | 8134 |
| 7025 | 8129 | 8148,5 |
| 6975 | 8154 | 8176,5 |
| 6650 | 8326 | 8357 |
| 6625 | 8342,5 | 8373 |
| 6550 | 8395,5 | 8429 |
| 6475 | 8488 | 8526 |
| 6450 | 8522 | 8550 |
| 6400 | 8562 | 8593 |
| 6350 | 8601 | 8630 |
| 6275 | 8659,5 | 8684 |
| 6175 | 8710 | 8737 |
| 6125 | 8729,5 | 8754 |
| 6075 | 8743,5 | 8766,5 |
| 6000 | 8761,5 | 8785,5 |
| 5900 | 8785,5 | 8810,5 |

La reserva de cuatro metros es el núcleo mínimo de `tools/solar-hitos.mjs`. Los dos metros de cada extremo dan continuidad al cruce. El generador aplica el contorno al recorte de las huellas nuevas y heredadas y a la siembra de árboles en 1936 y 1946. No sustituye el solar ni define una estación. Las posiciones de los árboles se comprueban por el centro del tronco. La cuenta de recortes por hito incluye los de las casas heredadas ante esta reserva.

Para contrastar con el campo de suelo de diciembre, ejecutar en la raíz con un paquete completo.

```sh
node tools/medir-paso.mjs public/datos electrico:paloGrande camino-viejo-la-guaira:0 via:la-guaira:1889:0
```

Se muestrea el punto medio de intervalos de hasta 25 cm sobre cada tramo. La prueba usa el radio de 40 cm del peatón y las mismas casas y plantas que el visor. La salida da metros ocupados sobre el eje y, para los tranvías eléctricos del DCN, a 56,85 cm a ambos lados. Es una comprobación en planta. No detecta los aleros altos ni la separación vertical de pasos superiores. Tampoco prueba que un tren estuviera en servicio. El registro puede contener tramos superpuestos, por lo que sus longitudes no se suman.

### Separar el calce del recorte

Para aislar la causa comparé la base 144fe67bf y la rama con los mismos derivados de 1911. Corrí `manzanas-modernas.mjs` para 1936 y luego 1946, diversidad y empaquetado. En las dos épocas se repitieron estos resultados en metros con `medir-paso.mjs`. Las columnas laterales siguen el sentido de Jesús a plaza Italia.

| Eje y casas | Longitud | Bloqueo en el eje | A −56,85 cm | A +56,85 cm |
|---|---:|---:|---:|---:|
| Base, casas regeneradas de la base | 778,81 | 319,85 | 315,86 | 320,60 |
| Eje corregido, mismas casas de la base | 782,22 | 298,49 | 300,46 | 295,28 |
| Eje corregido, casas del paquete público del 22 de diciembre | 782,22 | 292,29 | 295,50 | 289,58 |
| Eje corregido y reserva en el generador | 782,22 | 0 | 0 | 0 |

La base y la rama conservan 7394 manzanas en 1936. El recorte de casas heredadas por hito pasa de dos a doce. Diez huellas se dividen en el tiempo y el paquete contiene diez registros de techo más. Se conserva la vida anterior de los patios. Cuatro troncos por época caían en la reserva de la base, tres de ellos procedentes de patios que se reponían al terminar la siembra. Después del filtro final quedan cero.

En el [barrido de la red](paso-red-vial.md), comparando las dos regeneraciones con las mismas líneas, la salida a La Vega pasa de 196,05 a 27,96 m bloqueados sobre el eje en los dos cortes. La parte compartida mejora. Quedan secciones por revisar antes de poder reservar la anchura completa de esa calle. Ningún eje aumenta sus metros de choque.

La franja de cuatro metros garantiza espacio para los rieles en el generador. No representa el ancho total de la calle. Este cambio conserva las texturas de superficie y no resuelve el aspecto del suelo donde antes había casas.
