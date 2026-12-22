# Árboles de patio, monte y silueta del valle

| Entorno | Períodos y fundamento | Decisión de dibujo |
|---|---|---|
| Patios urbanos | En los seis cortes manda la vida del registro de árboles. La [lectura de los patios](../fuentes/imagenes/README.md#L352-L365) y el [patio fotografiado hacia 1930](../fuentes/imagenes/1930-commons-patio-de-la-casa-natal/ficha.json) orientan la escala, con incertidumbre alta para 1772 y 1843 | Ramas, penachos, matas ocasionales junto al pie y las macetas de la galería. Sin asignar especies a solares |
| Jardines de la plaza | [Secuencia fotográfica](../fuentes/imagenes/README.md#L410-L426) y [lectura de 1867](../fuentes/imagenes/README.md#L221-L231) | En 1772 y 1843 se respeta el espacio abierto o de mercado. A partir de 1889 siguen los jardines y palmas del hito. Se excluyen las reservas de los hitos de la siembra general |
| Patio del Capitolio | [Etapas documentadas](../src/hitos/capitolio-datos.js) y [vista del valle](../fuentes/imagenes/README.md#L166-L185) | El chaguaramo usa su propio tronco troncocónico y frondas arqueadas, con porte joven en 1889 y alto para 1911, 1936 y 1946. Se añaden cicatrices anulares y textura a los folíolos sobre el modelo existente |
| Valle y riberas | En todas las épocas, [monte y galería](../src/shader/valle.js), [laderas de La Pastora](../fuentes/imagenes/1930-facebook-calle-real-la-pastora/ficha.json) y huella de expansión de cada período | Se acentúa la diferencia entre sabana y humedad al pie del Ávila. Más sotobosque en anclas silvestres. El verde de la galería se mantiene donde lo permite la máscara |

[Autoría, fechas y licencias](referencias-visuales.md). La densidad, edad aparente y tonos por ejemplar son interpretativos. El mapa de elevación y las coordenadas permanecen intactos.

El filtro reutiliza las baldosas visibles, los atributos de vida actuales y el giro de cada árbol. Un lote de instancias por conjunto de datos dibuja, como máximo, 144 ramajes en 96 m en completo o 40 en 45 m en liviano. Se exige un radio proyectado de 14 o 26 píxeles respectivamente. La textura de las hojas es una máscara analítica sin mezcla de transparencia y sin imagen descargable. Sigue proyectando sombra la copa económica. En tinta, mínimo, clásico y a distancia se mantienen las copas originales.

[Antes](capturas/g07/5340-patio-1772.webp) · [Después](capturas/g07/5342-patio-1772.webp). En 1772, cámara orbital sobre x −24, z 117, distancia 19, yaw 0,12 y pitch 0,58.
