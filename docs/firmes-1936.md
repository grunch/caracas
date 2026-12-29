# Material de las calles por esquina en 1936 y 1946

La [recopilación de obras públicas de 1919](https://benemeritojuanvicentegomez.blogspot.com/2015/03/obras-publicas-del-gral-juan-vicente.html) distingue el concreto del empedrado. Es una fuente secundaria favorable al gobierno de la época, pendiente de cotejo con las memorias originales. Se toman los nombres de sus extremos y se cruzan con el [callejero](../tools/geo/esquinas/1936-esquinas.json) del [plano DCN de 1936](https://archive.org/details/WCWdb_18053).

El material anterior se prolonga por hipótesis. Los planos no documentan la duración del pavimento. Cada entrada de `OBRAS_1919` en [pavimentos.js](../src/graficos/pavimentos.js) identifica la fuente, las dos esquinas y la porción de eje utilizada. Las bandas ocupan el centro libre de cuatro metros, sin atribuir ese ancho histórico a la calle entera. Las juntas y el tamaño de la piedra son estimaciones gráficas.

| Esquinas | Ejes del paquete de diciembre | Material inferido | Cortes |
|---|---|---|---|
| El Coliseo a Corazón de Jesús | 1431 y parte del 1513 | Concreto | 1936 y 1946 |
| Corazón de Jesús a Perico | 1513, 1539 y 1597 | Concreto | 1936 y 1946 |
| Perico a San Lázaro | 1609 y 1602 | Concreto | 1936 y 1946 |
| San Roque a El Rosario | 1489 | Concreto | 1936 y 1946 |
| Maderero a Puente Nuevo | Parte del 886 | Concreto | 1936 y 1946 |
| Aserradero a El Silencio | 913 | Empedrado | 1936 |

Por la [reurbanización de El Silencio](../src/hitos/datos/el-silencio.js) el fragmento de Aserradero se limita a 1936. En los tramos cortos se termina en el último núcleo reconocible. Se omite un pequeño retroceso en el cruce del 1513. Quedan sin trasladar las menciones de El Sordo y Quebrada Gorda, sin identificación suficiente, y las conexiones con San Martín, cuya esquina falta verificar. Tampoco se deduce asfalto por el aspecto liso de las fotos.

## El resto de la ciudad

Fuera de esos tramos ninguna fuente da el material calle por calle. Se mantiene el de [1911](firmes-1911.md) por continuidad: cemento en el casco entre quebradas y guijarro en lo que ya era calle en 1911. Dejarlo de tierra habría hecho retroceder a la ciudad, porque Dalton ya describe cemento en el centro en 1912 y la recopilación de 1919 suma obras de concreto. Es una inferencia. Las calles abiertas después de 1911 fuera del casco conservan el tono neutro del visor, sin atribuirles un firme.

## El aspecto del concreto

¿Concreto o asfalto en el centro de 1946? Ninguna fuente hallada lo dice calle por calle. Se mantiene el concreto, con certeza media, por tres indicios:

- [Cilento, p. 97](https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf#page=99) sitúa en 1926 el asfalto de El Paraíso, fuera del centro.
- Una [cita de Pacanins](https://marcojesusrf.blogspot.com/2020/09/historia-de-las-avenidas-de-caracas.html), fuente secundaria, sitúa el asfaltado de la mayoría de las calles entre 1951 y 1957.
- Las fotos `1948-commons-hotel-majestic` y `1950-commons-gradillas-a-sociedad` (`fuentes/imagenes/`) muestran una calzada gris clara; la segunda, con una junta recta a lo largo. Son posteriores a 1946 y en blanco y negro: orientan el aspecto, no prueban el material. Pudo haber tramos asfaltados.

[concreto.js](../src/graficos/concreto.js) dibuja un gris medio con losas, juntas y manchas. El lado de 3 m, el tono exacto y el desgaste son estimaciones. En 1946 este acabado no se veía: la hoja del plano de ese año lo apagaba también en modo color.

## Dos avenidas

**El Paraíso.** [Alfredo Cilento, p. 97](https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf#page=99) sitúa aplicaciones de asfalto en las avenidas de la urbanización en 1926. La fuente no identifica las cuadras. Interpreto un fragmento recto de la avenida del Paraíso frente al Ministerio de Agricultura y Cría, al este de la cuña de la [plaza 19 de Abril](plaza-19-de-abril-integracion.md). El rótulo se lee siguiendo la vía hacia el puente Dolores. En el [plano de 1936](https://archive.org/details/WCWdb_18053) tomé tres centros en píxeles del mosaico, (7230, 10203), (7420, 10182) y (7720, 10150). El [levantamiento de 1946](https://archive.org/details/WCWdb_18051) conserva la franja. Solo se pinta un núcleo de 4 m. El acabado oscuro y sin juntas es ilustrativo. La ubicación del material y su persistencia en los dos cortes son inferencias.

**San Martín.** La recopilación de 1919 citada arriba nombra la avenida entre las vías macadamizadas. Se representa grava compactada en los intervalos medidos de [Alcabala](san-martin-alcabala-275.md), [el Instituto Razetti](san-martin-plazoleta-275.md) y [la curva al suroeste](san-martin-suroeste-275.md), sobre las superficies ya presentes. Mantengo las secciones, las reservas y la plazoleta. Se infiere la extensión y la conservación del firme en ambos cortes. La mención de la carretera a Catia no permite atribuir el material a cada tramo posterior de la avenida Sucre.
