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

En la visita en color, la malla de detalle añade cinco ramas que se afinan en dos tramos, veinte penachos con hojas romboidales y, en algunos pies, matas. Se dibujan juntos, con 750 triángulos por ejemplar, sin transparencia ni texturas adicionales. El filtro toma los árboles visibles más cercanos por capa y conserva el giro, el terreno y las fechas de cada uno.

| Calidad | Máximo de ejemplares con detalle | Alcance | Radio proyectado mínimo |
|---|---:|---:|---:|
| Completo | 144 | 96 m | 14 px |
| Liviano o por software | 32 | 40 m | 26 px |

En mínimo y clásico se omite el detalle. Las palmas y los jardines modelados como parte de los hitos conservan su propio dibujo.

[Antes](capturas/copas/1772-patio-antes.webp) · [Después](capturas/copas/1772-patio-despues.webp). Patio de 1772 en color, cámara orbital sobre x −24, z 111, distancia 40, yaw 0,12 y pitch 0,58.
