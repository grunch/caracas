# La Torre a pie de calle · G02.2 y G02.3

La [ficha de la esquina](esquina-la-torre.md) rige la sustitución del solar suroeste. El piloto lee los frentes de la ciudad ya entregada en 1772 y 1936. Respeta la reserva del Hotel Madrid. Los colores y las molduras son interpretaciones tipológicas. Desconocemos los acabados individuales de estas casas en cada corte.

## Acabados

Las [vistas de Caracas de 1839 y 1843](../fuentes/imagenes/README.md) orientan los contrastes de cal y teja y la disposición de la reja volada sobre repisa, la portada y el alero. Las muestras sRGB de [G01.3](../src/graficos/materiales.js) se convierten a lineal para el shader. Las intensidades siguientes son decisiones de dibujo.

- El friso mezcla entre un 38 y un 58 % de cal sobre el color entregado, con parches, salpicaduras al pie y grano que se atenúa con la distancia. El zócalo de 80 cm admite tonos terrosos o verdosos.
- La teja conserva el paso de 24 × 38 cm del faldón. Cuatro terracotas dan el color base. En esta cuadra la mezcla retiene un 84 % del detalle del canal y la cobija, frente al 18 % del estudio original.
- La carpintería toma tres tonos de madera del laboratorio. El hierro parte del verde oscuro de #212, con variantes gris y parda de ensayo entre `#353e32`, `#383532` y `#56453d`.

Se evalúan los cuatro lados de la cuadra en el ancla de cada casa con paleta. La distancia ya consumida por la ola se marca en la copia del vértice para el color. Se reutilizan semilla, metros de fachada y coordenadas de faldón. No se añaden texturas. La variación del volumen depende de la semilla de casa, el tipo de pieza y su posición local. La misma cámara y época permiten alternar materiales sin reconstruir los lotes.

## Volumen y coste

Se conservan la cornisa y los balcones de [#212](../src/detalle-colonial-plan.js). Se completan con alero, canes, jambas, repisas, bastidores y guardapolvos. El dibujo nativo sigue resolviendo las hojas, el interior y los balaustres. Las piezas usan el paño colonial de 3,8 m y la escala vertical del modelo. El vértice elige puerta, ventana o paño ciego con la misma regla de [vanos](../src/shader/vanos.js). Si cambia esa regla, hay que verificar de nuevo la coincidencia de ambos programas GLSL. El seno puede redondearse distinto entre dispositivos.

La distancia al borde gobierna los niveles de #212. Las piezas principales entran a 400 m y salen al superar los 440 m. El detalle fino entra por debajo de 160 m y sale a 200 m. Por pase se dibujan como máximo dos lotes de cajas instanciadas en completo y uno en liviano. Las piezas candidatas que descarta el vértice cuentan en el trabajo enviado a GPU. Los lotes se crean al acercarse y se conservan hasta liberar el piloto. Color y profundidad usan el mismo vértice con el suelo del ancla.

Para la prueba visual hay que mirar el frente desde ambos lados, comprobar los paños ciegos y las esquinas altas, cambiar de época y aislar primero materiales y después volumen. En tinta, mínimo, transición, otras fechas y clásico se conserva la ciudad de partida.
