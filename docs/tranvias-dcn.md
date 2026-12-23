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

Las postales que reproduce [Morrison](https://tramz.com/ve/cs/cs.html) muestran postes a un lado con ménsula en la plaza Bolívar, el Puente de Hierro, la Estación Caracas y Las Flores. Casi ninguna tiene fecha y ninguna permite medir la separación. Se mantiene solo el [tendido esquemático](../src/hitos/datos/corredores.js) del acceso al Hospital Vargas. Para extenderlo haría falta una serie de fotos fechadas de una misma calle o el plano de la compañía.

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

Conviene revisar primero la salida de Capuchinos a plaza Italia contra las manzanas originales.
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

Se conserva el suelo y no se retiran solares enteros. Faltan posiciones y medidas para modelar postes,
catenaria y apartaderos. Para las cocheras véase [la ficha de integración](cocheras-tranvia-integracion.md).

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

Las líneas anteriores a #1037 (vargas, sur, oeste, paraiso, parque, hierro y pastora) no entraron en esta revisión y
conservan sus metros.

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
