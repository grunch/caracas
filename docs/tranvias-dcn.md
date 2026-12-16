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
