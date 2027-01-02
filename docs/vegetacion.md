# Árboles de patio, monte y silueta del valle

| Entorno | Períodos y fundamento | Decisión de dibujo |
|---|---|---|
| Patios urbanos | En los seis cortes manda la vida del registro de árboles. La [lectura de los patios](../fuentes/imagenes/README.md#L352-L365) y la [panorámica de 1903](../fuentes/imagenes/1903-commons-panoramica-de-caracas/ficha.json), con copas que asoman entre los techos, orientan la escala, con incertidumbre alta para 1772 y 1843 | Ramas, copas escalonadas, pocas matas junto al pie y las macetas de la galería. Las fotos muestran tierra desnuda al pie: las matas son interpretativas. Sin asignar especies a solares |
| Jardines de la plaza | [Secuencia fotográfica](../fuentes/imagenes/README.md#L410-L426) y [lectura de 1867](../fuentes/imagenes/README.md#L221-L231) | En 1772 y 1843 se respeta el espacio abierto o de mercado. A partir de 1889 siguen los jardines y palmas del hito. Se excluyen las reservas de los hitos de la siembra general |
| Patio del Capitolio | [Etapas documentadas](../src/hitos/capitolio-datos.js) y [vista del valle](../fuentes/imagenes/README.md#L166-L185) | El chaguaramo usa su propio tronco troncocónico y frondas arqueadas, con porte joven en 1889 y alto para 1911, 1936 y 1946. Se añaden cicatrices anulares y textura a los folíolos sobre el modelo existente |
| Valle y riberas | En todas las épocas, [monte y galería](../src/shader/valle.js), [laderas de La Pastora](../fuentes/imagenes/1930-facebook-calle-real-la-pastora/ficha.json) y huella de expansión de cada período | Se acentúa la diferencia entre sabana y humedad al pie del Ávila. Más sotobosque en anclas silvestres. El verde de la galería se mantiene donde lo permite la máscara |

[Autoría, fechas y licencias](referencias-visuales.md). La densidad, edad aparente y tonos por ejemplar son interpretativos. El mapa de elevación y las coordenadas permanecen intactos.

## Árboles comunes

Cada árbol tiene una cima y tres cuerpos laterales a distintas alturas. La copa se estrecha en un eje y se inclina según la semilla del árbol. En lo alto se conserva el punto de apoyo que usa la [guacamaya](../src/guacamayas/perchas.js). El sol lateral ilumina las puntas con amarillos y verdes cálidos. En el interior predominan los verdes fríos. Las manchas de luz pierden contraste a medida que se aleja la cámara.

La malla entera usa 90 triángulos y 60 vértices compartidos. En la vista del valle queda una sola copa de 20 triángulos y 12 vértices. En el mapa de sombras los árboles cercanos usan esa copa y una lámina de frente al sol como tronco, 22 triángulos. La sombra de cerca lleva huecos por donde pasan manchas de sol; se cierran a medida que cada texel del mapa pasa de 16 a 34 cm. Al caminar, el tamaño del texel depende de la altura que tenía el mapa: desde menos de 60 m mide de 10 a 18 cm, y desde la vista inicial, a 1500 m, más de un metro. En ese caso la sombra sale entera y el tronco casi no la tiene. En tinta se ven los mismos volúmenes con tramas y contornos de pluma.

### Medidas tomadas de las fotos

El tronco tenía 0,8 m de ancho al pie y 0,7 a 1,3 m de alto, en un árbol de 3,7 m de radio. Ahora tiene 0,55 y 0,5: sigue estas medidas, en todas las épocas y a cualquier distancia. La escala sale de las puertas y las personas de cada foto, con una duda de 10 a 15 %.

| Foto | Tronco a 1,3 m | Tronco al pie | Horqueta | Radio de la copa | Lo demás |
|---|---:|---:|---:|---:|---|
| [Postal de la Casa Amarilla, hacia 1904](../fuentes/imagenes/1904-commons-casa-amarilla-postal/ficha.json) | 0,36–0,40 m | 0,45 m | 3,2 m | 3,7 m | Unos 12,4 m de alto |
| [Calle comercial, hacia 1930](../fuentes/imagenes/1930-pinterest-calle-comercial-con-tranvia/ficha.json) (lugar sin confirmar) | 0,50 m | 0,56–0,60 m | 2 m | 3,8 m | Corteza clara con surcos, ramas oscuras a la vista dentro de la copa |
| [Plaza Bolívar, 1874](../fuentes/imagenes/1874-monedas-plaza-bolivar/ficha.json) (fecha a verificar) | | | | | Varias ramas suben de la misma horqueta. Surcos verticales y hojas de 5 a 8 cm en ramillas que cuelgan |
| [Miraflores, hacia 1911](../fuentes/imagenes/1911-commons-palacio-de-miraflores-baralt/ficha.json) | | | | | Hojas de 14 a 19 cm |

En esas copas se ve entre 9 y 41 % de cielo. La del modelo, medida igual, deja ver entre 15 y 25 %. Hay árboles más ralos que otros: a los que más, les falta el 30 % de los ramilletes. El orden en que se pierden se calcula al armar la copa, para que la que queda sea una sola pieza. En la [plaza hacia 1900](../fuentes/imagenes/1900-monedas-plaza-bolivar/ficha.json) y en la [panorámica de 1903](../fuentes/imagenes/1903-commons-panoramica-de-caracas/ficha.json) hay troncos claros junto a otros oscuros: la corteza va de oscura a clara según la semilla del árbol. Ninguna ficha identifica la especie.

### Al acercarse

En la visita en color, los árboles cercanos a la cámara ganan detalle en dos pasos: una copa de hojas a media distancia y otra, con todos sus gajos, al lado. Viajan en un módulo que se pide al acercarse ([bosque-cerca.js](../src/graficos/bosque-cerca.js)). Si la descarga falla queda la copa anterior y se vuelve a pedir a los 15 segundos.

| Paso | Distancia | Qué se dibuja | Triángulos por ejemplar | Máximo |
|---|---:|---|---:|---:|
| Copa entera, solo en completo | brota a 40 m y está entera a 24 m | Tronco con raíces y horqueta, ramas, corteza y 248 gajos de hojas recortadas | 986 | 40 |
| Copa media, solo en completo | brota a 130 m, está entera a 96 m y deja su lugar entre 40 y 24 m | El mismo tronco y los mismos ramilletes, con la mitad de los gajos, un 30 % más grandes. Sin ramitas ni matas al pie | 478 | 120 |
| Ramaje, en liviano o por software | hasta 40 m, desde 26 px de radio en pantalla | Ramas en dos tramos, penachos y hojas romboidales | 750 | 32 |
| Ramaje, en completo | hasta 96 m, desde 14 px | Lo mismo, con «Bajo», con `?sinDetalle=follaje`, mientras llegan las hojas o en los árboles a los que no les alcanzan | 750 | 144 |

El [follaje](../src/graficos/follaje.js) ocupa el lugar de las masas redondas. Primero brotan las hojas y después las masas se recogen hasta un punto, en el medio de la copa. Las dos copas salen de los mismos nudos y pierden los mismos ramilletes. Dibujadas por CPU a 50, 80 y 120 m, con tres semillas, la media cubre entre el 100,7 y el 101,1 % de lo que cubre la entera. Entre 40 y 24 m sus gajos se achican hasta la medida de los de la entera mientras brotan los que faltan. Si hay más árboles que los que caben en una malla, su alcance se acorta para que ninguno quede encogido y sin hojas. La [lámina de hojas](../src/graficos/hojas.js) se calcula en el navegador, sin fotografías. Mide 512 × 256 con sus reducciones (0,7 MB) y se arma una sola vez, cuando hace falta. De lejos se lee hasta un nivel más gruesa, porque una hoja de un píxel titila al caminar. Tiene dos gajos, uno de hoja ancha y otro de hoja compuesta, que se reparten por la semilla del árbol; los árboles grandes llevan siempre la hoja chica. Cada cuatro gajos nacen de la punta de una ramita, salen hacia afuera y cuelgan. Por debajo la copa queda abierta y se ven las ramas. Las formas son interpretativas y no identifican especies.

El sol atraviesa las hojas al mirar hacia él. Las masas de los árboles más lejanos, y las de los equipos livianos, se aclaran igual, más por la orilla, donde la copa es fina: así no se ve dónde terminan las hojas. La copa se oscurece según cuánto follaje atraviesa la luz hasta cada hoja, y recibe además la sombra de las casas y de los otros árboles. Para volver a las masas redondas, abrir la visita con `?sinDetalle=follaje` o `?detalleZona=0`. Con «Bajo» elegido a mano quedan las ramas, sin hojas recortadas. Sin ellas, el ramaje llega hasta el pie del árbol. En mínimo y clásico se omiten los dos pasos. Las palmas y los jardines modelados como parte de los hitos conservan su propio dibujo.

Los árboles que se tienen al lado: [antes](capturas/arbolado/1911-arboles-antes.webp) · [después](capturas/arbolado/1911-arboles-despues.webp). 1911 en color, a pie en x −139,6, z −559 y yaw 0,93.

El ramaje, que ahora queda para los equipos livianos y para «Bajo»: [antes](capturas/copas/1772-patio-antes.webp) · [después](capturas/copas/1772-patio-despues.webp), del #1074 y con los datos anteriores al release del 30 de diciembre de 2026. Patio de 1772 en color, cámara orbital sobre x −24, z 111, distancia 40, yaw 0,12 y pitch 0,58.
