# Árboles de patio, monte y silueta del valle

| Entorno | Períodos y fundamento | Decisión de dibujo |
|---|---|---|
| Patios urbanos | En los seis cortes manda la vida del registro de árboles. La [lectura de los patios](../fuentes/imagenes/README.md#L352-L365) y el [patio fotografiado hacia 1930](../fuentes/imagenes/1930-commons-patio-de-la-casa-natal/ficha.json) orientan la escala, con incertidumbre alta para 1772 y 1843 | Ramas, copas escalonadas, matas ocasionales junto al pie y las macetas de la galería. Sin asignar especies a solares |
| Jardines de la plaza | [Secuencia fotográfica](../fuentes/imagenes/README.md#L410-L426) y [lectura de 1867](../fuentes/imagenes/README.md#L221-L231) | En 1772 y 1843 se respeta el espacio abierto o de mercado. A partir de 1889 siguen los jardines y palmas del hito. Se excluyen las reservas de los hitos de la siembra general |
| Patio del Capitolio | [Etapas documentadas](../src/hitos/capitolio-datos.js) y [vista del valle](../fuentes/imagenes/README.md#L166-L185) | El chaguaramo usa su propio tronco troncocónico y frondas arqueadas, con porte joven en 1889 y alto para 1911, 1936 y 1946. Se añaden cicatrices anulares y textura a los folíolos sobre el modelo existente |
| Valle y riberas | En todas las épocas, [monte y galería](../src/shader/valle.js), [laderas de La Pastora](../fuentes/imagenes/1930-facebook-calle-real-la-pastora/ficha.json) y huella de expansión de cada período | Se acentúa la diferencia entre sabana y humedad al pie del Ávila. Más sotobosque en anclas silvestres. El verde de la galería se mantiene donde lo permite la máscara |

[Autoría, fechas y licencias](referencias-visuales.md). La densidad, edad aparente y tonos por ejemplar son interpretativos. El mapa de elevación y las coordenadas permanecen intactos.

## Árboles comunes

Cada árbol tiene una cima y tres cuerpos laterales a distintas alturas. La copa se estrecha en un eje y se inclina según la semilla del árbol. En lo alto se conserva el punto de apoyo que usa la [guacamaya](../src/guacamayas/perchas.js). El sol lateral ilumina las puntas con amarillos y verdes cálidos. En el interior predominan los verdes fríos. Las manchas de luz pierden contraste a medida que se aleja la cámara.

La malla entera usa 90 triángulos y 60 vértices compartidos. En la vista del valle y en el mapa de sombras queda una sola copa de 20 triángulos y 12 vértices. En tinta se ven los mismos volúmenes con tramas y contornos de pluma.

En la visita en color, los árboles cercanos a la cámara ganan detalle en dos pasos. Los dos viajan en un módulo que se pide al acercarse ([bosque-cerca.js](../src/graficos/bosque-cerca.js)). Si la descarga falla queda la copa anterior.

| Paso | Distancia al pie | Qué se dibuja | Triángulos por ejemplar | Máximo |
|---|---:|---|---:|---:|
| Ramaje, en completo | hasta 96 m | Ramas en dos tramos, penachos y hojas romboidales | 750 | 144 |
| Ramaje, en liviano o por software | hasta 40 m | Lo mismo, desde 26 px de radio en pantalla | 750 | 32 |
| Follaje, solo en completo | brota a 40 m y está entero a 24 m | Tronco con raíces y horqueta, ramas, corteza y 313 ramilletes de hojas recortadas | menos de 1000 | 40 |

El [follaje](../src/graficos/follaje.js) ocupa la misma copa. Las masas redondas se encogen en la misma distancia en que brotan las hojas y quedan como el fondo oscuro de la copa. Si en un monte hay más de 40 árboles dentro del alcance, el alcance se acorta para que ninguno quede encogido y sin hojas. La [lámina de hojas](../src/graficos/hojas.js) se calcula en el navegador, sin fotografías. Tiene dos variedades, una de hoja ancha y otra de hoja compuesta, que se reparten por la semilla del árbol. Las formas son interpretativas y no identifican especies.

El sol atraviesa las hojas al mirar hacia él. La copa no se hace sombra a sí misma y conserva en el suelo la sombra de la copa simple. Para volver a las masas redondas, abrir la visita con `?sinDetalle=follaje`. En mínimo y clásico se omiten los dos pasos. Las palmas y los jardines modelados como parte de los hitos conservan su propio dibujo.

[Antes](capturas/copas/1772-patio-antes.webp) · [Después](capturas/copas/1772-patio-despues.webp). Patio de 1772 en color, cámara orbital sobre x −24, z 111, distancia 40, yaw 0,12 y pitch 0,58.
