# Población y transporte cotidiano

Las figuras son originales. Sus colores y ocupaciones, las cantidades y los pequeños desplazamientos son ambientación. No se identifican personas concretas. Las alturas nominales se expresan en metros. Los peatones de calle comparten las cuatro formas instanciadas de la plaza y la estación. Cada grupo tiene su propio límite para que el mercado no deje vacías las calles cercanas. Los cuerpos se descartan fuera del campo visual. El mínimo y el clásico conservan la vista anterior.

| Cortes | Escena y referencias |
|---|---|
| 1772 y 1843 | [Mercado, grabado de 1852](../fuentes/imagenes/README.md#L102-L114) y [estampa de calle](../fuentes/imagenes/README.md#L85-L98). Puestos, sombreros, figuras de falda larga y animales con carga. El uso para 1772 es una extrapolación. El animal de carga se representa por un perfil de orejas largas. La identificación como mula es ilustrativa |
| 1889 | [Fotografías del centro](../fuentes/imagenes/README.md#L390-L426). Paseantes y coche de caballos detenido ante la estación. Trajes oscuros, sombreros altos y faldas largas |
| 1911, 1936 y 1946 | [Plaza hacia 1910](../fuentes/imagenes/README.md#L190-L210), [calle comercial](../fuentes/imagenes/README.md#L330-L340) y [flota del visor](../src/manejar.js). Trajes, camisas y sombreros claros, automóvil sin marca en espera. La continuidad a 1946 es interpretativa |

[Detalle de las fuentes visuales](referencias-visuales.md). Los paseos de los hitos siguen el eje libre del mercado, las franjas entre el pedestal y la verja del jardín y el corredor sur de la [estación de La Guaira](../src/hitos/datos/estaciones.js). La carreta se detiene entre hileras. Los vehículos junto a la estación esperan al sur de la galería. No se simula su circulación entre calles. Los recorridos de tren y tranvía tienen prioridad por separación espacial. No se agregan obstáculos al control de caminar ni al de manejar.

## Peatones de calle

Al caminar o manejar en color, los peatones recorren las fachadas de las casas existentes en cada época. Se reutilizan las celdas cercanas del detalle arquitectónico. Al salir se retiran los peatones de calle y se conserva la población de los hitos.

| Perfil | Plaza y estación | Peatones de calle adicionales |
|---|---:|---:|
| Completo | 22 a 84 m | 12 a 84 m |
| Liviano | 8 a 42 m | 6 a 54 m |

De los [frentes](../src/graficos/frentes.js) que el alzado identifica como exteriores se excluyen las galerías de patio y los tramos menores de 6 m. Se propone una ruta por cada 15 m aproximadamente, paralela a la pared, a una distancia de 1,15 a 1,65 m de ella. La ropa y el punto de partida se eligen según la posición y la semilla de la casa. El centro de la calle queda libre. La cantidad de figuras es una decisión de ambientación.

La rejilla de Caminar o Manejar comprueba todo el recorrido a intervalos de hasta 75 cm con un radio de 65 cm. Si hay una casa, un obstáculo de un hito o un cauce cerrado, se descarta el tramo. El resultado vale hasta que cambie la rejilla. Los pies siguen la altura del triángulo de suelo que se ve en pantalla, también cuando se simplifica el relieve.

## Movimiento

El paso se calcula con la distancia recorrida. En los extremos hay una pausa y media vuelta. Se animan brazos, piernas y cabeza del animal. Los apoyos siguen la altura del terreno al pie de la figura. Las capturas, la vitrina y el movimiento reducido usan poses fijas. La actividad próxima cesa a los 16 segundos sin desplazamiento de cámara y se suspende con la página oculta. No usa otro bucle de animación.
