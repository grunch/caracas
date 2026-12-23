# Tranvías de la plaza Bolívar en 1936 y 1946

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
  Se omite Catia y se retira Jesús–Puente Paraíso en 1946. El resto se mantiene provisionalmente
  sobre la misma base de 1936. No consta que cada línea siguiera en servicio en 1946.
- Licencias de reproducción sin verificar. Se enlazan las fuentes sin incluir sus imágenes.

## Cómo leer los ejes

Coordenadas del [callejero](../tools/geo/esquinas/1936-esquinas.json) y puntos intermedios leídos en
el plano a 0,5 m/px. Los [datos](../src/hitos/datos/tranvias-dcn.js) añaden 7,88 km en 1936 y 7,27 km
en 1946. Gradillas–Torre–Jesuitas ya pertenece a [La Pastora](tranvia-la-pastora.md).

| Eje | Recorrido interpretado | Límite de la lectura |
|---|---|---|
| vargas | Jesuitas, Tienda Honda, avenida Norte al Hospital Vargas | El cruce sin rótulo se toma del [estudio de La Salle](colegio-la-salle-integracion.md). El eje pasa al oeste del Panteón. |
| este, regreso | Torre, Cují, Salvador de León, Coliseo y retorno desde Salvador de León al oeste por Doctor Paúl | Se incluye la calle del terminal de El Valle entre Cují y Salvador de León. No se deduce el resto de esa línea. |
| parque, circo | Coliseo a Perico y Parque Carabobo, con giro al sur en Perico para Nuevo Circo | Se llega al entorno de los destinos sin dibujar bucles. |
| hierro | De Coliseo hacia Puente de Hierro | Continuación inferida por el eje de calle hacia el puente. |
| sur | Gradillas, Monjas, San Francisco, Palma, Santa Teresa, Las Piedras | El primer tramo también sirve a las líneas del oeste. |
| oeste | Monjas, Padre Sierra, Reducto, Angelitos y Jesús | Los desvíos se representan sobre la calle compartida. |
| paloGrande | Jesús, Capuchinos, plaza Italia | Falta situar la prolongación al nuevo Matadero. |
| paraiso | Jesús hacia Puente Paraíso | Solo en 1936 y hasta el acceso al puente. |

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
Se conserva el suelo y no se retiran solares enteros. Faltan posiciones y medidas para modelar postes,
catenaria y apartaderos. Para las cocheras véase [la ficha de integración](cocheras-tranvia-integracion.md).

## El ramal de Palo Grande entre Jesús y plaza Italia

La [hoja DCN de 1936](https://archive.org/details/WCWdb_18053) de la Dirección de Cartografía Nacional, conservada por la Universidad de Alberta, dibuja la calle junto a la plaza de Capuchinos y, al oeste de ella, la calle Sur 8 hacia plaza Italia. La línea ajedrezada más al norte, por la calle Sucre, corresponde al ferrocarril. La ruta probable de tranvía se apoya en [Alfredo Cilento Sarli, 2021](https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5). La fuente no acredita la posición de cada riel ni fija el recorrido en 1946. Se conserva la hipótesis de continuidad y se deja fuera la prolongación al Matadero. Licencia del plano sin confirmar, según la [ficha](../fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1/ficha.json).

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
