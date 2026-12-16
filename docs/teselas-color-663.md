# Descarga de las teselas en modo color

El material mezcla el dibujo del plano base con el color del suelo. En las cuatro épocas anteriores a 1936 el dibujo se anula, salvo al superponer las hojas opcionales. En 1946 el shader también suprime esa tinta. El controlador omite los pedidos del detalle fino solo mientras el color tiene intensidad completa, la época es estable y la opción de planos está apagada. Al volver a tinta, las texturas se cargan a la distancia habitual. Una transición de época conserva el detalle para ambos extremos.

Se abrió una página nueva por observación en Chromium con GPU y el paquete local, con la cámara a 600 m sobre el centro y la vista de 1000 × 700. Se fijaron los uniforms de la época y se pidió dibujar para aislar la decisión sobre texturas. Se registraron los pedidos a `plano/f/` y sus bytes transferidos con el protocolo de depuración del navegador. La base es 559b928f3. El número incluye cabeceras HTTP.

| Corte | Base, pedidos | Rama, pedidos | Base, bytes | Rama, bytes |
| --- | ---: | ---: | ---: | ---: |
| 1772 | 4 | 0 | 6.381.716 | 0 |
| 1843 | 4 | 0 | 6.381.716 | 0 |
| 1889 | 4 | 0 | 6.381.716 | 0 |
| 1911 | 4 | 0 | 6.381.716 | 0 |
| 1936 | 4 | 4 | 6.381.716 | 6.381.716 |
| 1946 | 4 | 0 | 6.381.716 | 0 |

Las visitas con un teléfono físico y la difusión con datos móviles siguen pendientes. El nivel de calidad liviano ya prescinde de las teselas completas.
