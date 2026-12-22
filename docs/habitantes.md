# Población y transporte cotidiano

Las figuras son originales. Sus colores y ocupaciones, las cantidades y los pequeños desplazamientos son ambientación. No se identifican personas concretas. Las alturas nominales se expresan en metros. Se usan cuatro formas instanciadas, con límites de 22 actores a 84 m en completo y 8 a 42 m en liviano. Los cuerpos se descartan fuera del campo visual. El mínimo y el clásico conservan la vista anterior.

| Cortes | Escena y referencias |
|---|---|
| 1772 y 1843 | [Mercado, grabado de 1852](../fuentes/imagenes/README.md#L102-L114) y [estampa de calle](../fuentes/imagenes/README.md#L85-L98). Puestos, sombreros, figuras de falda larga y animales con carga. El uso para 1772 es una extrapolación. El animal de carga se representa por un perfil de orejas largas. La identificación como mula es ilustrativa |
| 1889 | [Fotografías del centro](../fuentes/imagenes/README.md#L390-L426). Paseantes y coche de caballos detenido ante la estación. Trajes oscuros, sombreros altos y faldas largas |
| 1911, 1936 y 1946 | [Plaza hacia 1910](../fuentes/imagenes/README.md#L190-L210), [calle comercial](../fuentes/imagenes/README.md#L330-L340) y [flota del visor](../src/manejar.js). Trajes, camisas y sombreros claros, automóvil sin marca en espera. La continuidad a 1946 es interpretativa |

[Detalle de las fuentes visuales](referencias-visuales.md). El paseo se restringe al eje libre del mercado, las franjas axiales entre el pedestal y la verja del jardín y el corredor sur de la [estación de La Guaira](../src/hitos/datos/estaciones.js). La carreta se detiene entre hileras. Los vehículos junto a la estación esperan al sur de la galería. No se simula su circulación entre calles. Los recorridos de tren y tranvía tienen prioridad por separación espacial. No se agregan obstáculos al control de caminar ni al de manejar.

El paso se calcula con la distancia recorrida. En los extremos hay una pausa y media vuelta. Se animan brazos, piernas y cabeza del animal. Los apoyos siguen la altura del terreno al pie de la figura. Las capturas, la vitrina y el movimiento reducido usan poses fijas. La actividad próxima cesa a los 16 segundos sin desplazamiento de cámara y se suspende con la página oculta. No usa otro bucle de animación.
