# Color de las calles a la altura de los ojos

Entra por la portada normal y elige **Recorrer → Caminar**. En la Plaza Mayor de 1772, mira los postigos de la izquierda, el canto de la lona de la derecha y los huecos de luz entre los puestos. La opción de tinta sigue disponible.

| Plaza Mayor antes | Con la nueva paleta |
|---|---|
| ![Vista inicial](capturas/color23/plaza-antes.webp) | ![Vista con lonas y carpintería pintada](capturas/color23/plaza-despues.webp) |

## Qué se sabe y qué se propone

La [vista de John Thomas de 1839](https://commons.wikimedia.org/wiki/File:Vista_de_Caracas_en_1839.jpg) muestra una ciudad de cal clara y tejas terrosas. Se aplica esa observación a 1843 y, por analogía, a 1772. La [ficha del repositorio](../fuentes/imagenes/1839-commons-vista-de-caracas/ficha.json) registra dominio público. Las [fuentes de los materiales](superficies.md#fuentes-y-alcance) y el [catálogo de imágenes](../fuentes/imagenes/README.md) orientan el contraste, las molduras y la disposición de los vanos. Las fotografías en blanco y negro permiten comparar luminosidades. El tono de una puerta concreta sigue siendo desconocido.

Los tonos y sus proporciones son decisiones de dibujo. La misma semilla gobierna todas las carpinterías de cada inmueble. En casas coloniales y de las orillas, el 54 % del intervalo de la semilla se reserva a madera rojiza, el 30 % a verde y el resto a azul gris. En los estilos posteriores las proporciones son 34 %, 37 % y 29 %. Siguen existiendo excepciones por material y por edificio, como los tableros de los ranchos y la madera de La Torre.

El encalado inicial enfría el exceso de ocre. En las épocas siguientes aparecen tonos más variados bajo el desgaste, con menos madera desnuda en los postigos. La fachada al sol recibe una luz apenas cálida y la cara opuesta recibe más azul. El cambio se aplica en el material de vivienda después de iluminar la manzana. Se mantienen separados el modo tinta, las tejas, el terreno y las reservas.

La distribución de verdes y terracotas en las lonas de 1772 y 1843 es una hipótesis visual. Se conserva la posición de los toldos, el contraste de claros y oscuros en el grabado y la continuidad del color entre las dos aguas de cada puesto.

## Comparación de La Torre

Cámaras de referencia de #824, semilla 1, 960 × 600, perfil completo, mismo sol y datos. En 1772 las paredes claras y la franja inferior permiten leer el pie del muro. En 1843 y 1889 se distinguen los balcones y el zócalo de la esquina. Desde 1911 se conserva el edificio de la esquina y cambia el contraste de las casas al fondo. En 1936 y 1946 la cámara muestra menos superficie de vivienda común.

| Año | Antes | Después |
|---|---|---|
| 1772 | ![Antes, 1772](capturas/color23/5431-1772.webp) | ![Después, 1772](capturas/color23/5436-1772.webp) |
| 1843 | ![Antes, 1843](capturas/color23/5431-1843.webp) | ![Después, 1843](capturas/color23/5436-1843.webp) |
| 1889 | ![Antes, 1889](capturas/color23/5431-1889.webp) | ![Después, 1889](capturas/color23/5436-1889.webp) |
| 1911 | ![Antes, 1911](capturas/color23/5431-1911.webp) | ![Después, 1911](capturas/color23/5436-1911.webp) |
| 1936 | ![Antes, 1936](capturas/color23/5431-1936.webp) | ![Después, 1936](capturas/color23/5436-1936.webp) |
| 1946 | ![Antes, 1946](capturas/color23/5431-1946.webp) | ![Después, 1946](capturas/color23/5436-1946.webp) |

### Muestras sin cielo ni suelo

Media por píxel de luminosidad L y croma C en OKLCH, a partir del PNG original en sRGB convertido a luz lineal. Rectángulos de 1889 en píxeles desde la esquina superior izquierda. Los límites finales son exclusivos.

| Muestra | Rectángulo | L / C antes | L / C después |
|---|---|---|---|
| Muro al sol | 345,184 a 395,236 | 0,785 / 0,066 | 0,797 / 0,064 |
| Puerta | 419,179 a 453,288 | 0,426 / 0,053 | 0,426 / 0,053 |
| Pared en sombra | 600,189 a 618,243 | 0,546 / 0,016 | 0,532 / 0,015 |
| Zócalo | 357,256 a 398,290 | 0,599 / 0,052 | 0,600 / 0,057 |
| Marco | 458,177 a 462,289 | 0,747 / 0,066 | 0,747 / 0,066 |

La separación de luz entre ambos paños subió de 0,239 a 0,265. La puerta y el marco de referencia permanecen iguales. En la vista móvil de la Plaza Mayor, a 390 × 844, el postigo entre 14,351 y 37,389 pasó de 0,562 / 0,054 a 0,445 / 0,041. Su cambio más visible es el matiz, de marrón a verde. No todos los materiales ganan croma.

En las dos capturas en tinta de 1772, a pie y oblicua, los PNG decodificados tienen cero píxeles distintos. Las doce capturas equivalentes en color muestran diferencias. El control cubre estas cámaras y ese año en tinta.
