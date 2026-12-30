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

## La calle de La Bolsa a San Francisco (1924)

La calle Oeste 4, entre el Capitolio y la Universidad (hoy avenida Universidad), sí tiene material y fecha. Sustituyó a la [Plaza 5 de Julio](plazas-estatuas-georreferencia.json), antes Guzmán Blanco.

| Qué | Dato | Fuente | Certeza |
|---|---|---|---|
| Inauguración | 7 de diciembre de 1924, en el centenario de la batalla de Ayacucho | [*El centenario de Ayacucho en Venezuela*](https://archive.org/details/elcentenariodeay00vene) (libro oficial, Caracas, 1925), pp. 3 y 51-52: ese día se recorrió «la nueva calle que une a las esquinas de la Bolsa y San Francisco». Coinciden Meza Suinaga y, para el año, [González Deluca](https://archive.org/details/venezuelalaconstrucciondeunpais) (2019), pp. 94-95 | Alta |
| Material | «Una nueva calle de concreto» | [Beatriz Meza Suinaga](https://es.scribd.com/document/697491205/Capitolio-Federal-de-Venezuela), *El Palacio Federal Legislativo de Caracas en su arquitectura, arte y mobiliario* (2015), pp. 150-151 y figura 116. Su nota 284 remite a la *Memoria* del Ministerio de Obras Públicas de 1925, pp. 166-167 y 255-256 | Media: una sola fuente, secundaria |
| Medidas | 100 m de largo y 25 m de ancho | La misma | Media: no dice entre qué bordes |
| Fin de la plaza | La vía «elimina la plaza», con su equipamiento y sus áreas verdes | La misma, p. 151. González Deluca: la calle se abrió «al eliminarse la plazoleta Guzmán Blanco» | Alta |

**En 1936 y 1946.** Los planos DCN de [1936](https://archive.org/details/WCWdb_18053) y [1946](https://archive.org/details/WCWdb_18051) dibujan la calle, no su firme. La continuidad del concreto hasta esos cortes es una inferencia: no se halló ninguna obra de recubrimiento entre 1925 y 1946, y eso no prueba que la superficie siguiera intacta. Este dato vale para esta cuadra y no se extiende a las demás.

**Las medidas.** Entre las dos esquinas del callejero hay 142,7 m. De fachada a fachada, el plano de 1936 deja unos 23 m, y 19 m frente al pórtico del Capitolio; el de 1946, unos 24 m y 18,5 m. Los 25 m publicados se parecen a esa distancia, aceras incluidas, y no a una calzada entre bordillos. No contradicen los planos, pero no se usan para dibujar.

**En el visor** no lleva geometría ni banda propia. La cuadra cae dentro del casco, donde la calle de 1936 y 1946 ya es de concreto, y [la regla de los hitos](calles-de-hitos.md) la hace calle de fachada a fachada. Lo comprueba [un test](../tests/unit/calle-bolsa-san-francisco.test.js). Con el paquete `datos-2026-12-23-f69917e`, anterior a esa regla, el sitio todavía la pinta de verde.

**El nombre.** «5 de Julio» ya está en el plano de Razetti de 1897 («PASEOS», letra E, calle O 4) y sigue en los de 1906, 1911 y 1919. Meza, p. 79, nota 143, lo cita como plano n.º 40 del catálogo de Irma de Sola. Que ese número sea este plano es probable; el catálogo no se vio. El libro de 1925 llama al lugar «Plaza de la Ley», el nombre que un decreto de 1912 le daba según Meza (p. 149) y que Landaeta Rosales ya usaba en 1907. La leyenda de Razetti de [1929](https://guiaccs.com/en/planos/razettis-last-plan/) todavía lista la plaza, cinco años después de la calle.

**Lo que no se pudo cotejar** (29-12-2026):

- La *Memoria* de 1925. Google Books cataloga el [volumen 2](https://play.google.com/store/books/details/Venezuela_Ministerio_de_Obras_P%C3%BAblicas_Memoria_y_c?id=S3to5AjpiIgC) (632 páginas) sin lectura desde aquí. HathiTrust rechazó la consulta. En archive.org solo hay tres tomos del ministerio, catalogados entre 1894 y 1907. Hacen falta las cuatro páginas del impreso, por ejemplo en la Biblioteca Nacional de Venezuela.
- El catálogo de planos de Irma de Sola, sin copia en línea hallada.
- Obras de 1925 a 1946 en esta cuadra. Se buscó por sus dos esquinas en el texto completo de archive.org y en la web, y se revisaron las pp. 146-161 de Meza. Sus notas citan las *Memorias* de 1926 a 1928, que tampoco se vieron.
- Las figuras 115 (hacia 1910), 116 (hacia 1930) y 119 (1945) de Meza sirven para comparar. No consta su licencia, así que solo se enlazan, y no se deduce el material por la foto.

## El resto de la ciudad

Fuera de esos tramos y de esa cuadra ninguna fuente da el material calle por calle. Se mantiene el de [1911](firmes-1911.md) por continuidad: cemento en el casco entre quebradas y guijarro en lo que ya era calle en 1911. Dejarlo de tierra habría hecho retroceder a la ciudad, porque Dalton ya describe cemento en el centro en 1912 y la recopilación de 1919 suma obras de concreto. Meza (p. 149) añade que el bulevar Este del Capitolio se recubrió con concreto en 1912. Es una inferencia. Las calles abiertas después de 1911 fuera del casco conservan el tono neutro del visor, sin atribuirles un firme.

## El aspecto del concreto

¿Concreto o asfalto en el centro de 1946? Ninguna fuente hallada lo dice calle por calle. Se mantiene el concreto, con certeza media, por tres indicios:

- [Cilento, p. 97](https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf#page=99) sitúa en 1926 el asfalto de El Paraíso, fuera del centro.
- Una [cita de Pacanins](https://marcojesusrf.blogspot.com/2020/09/historia-de-las-avenidas-de-caracas.html), fuente secundaria, sitúa el asfaltado de la mayoría de las calles entre 1951 y 1957.
- Las fotos `1948-commons-hotel-majestic` y `1950-commons-gradillas-a-sociedad` (`fuentes/imagenes/`) muestran una calzada gris clara; la segunda, con una junta recta a lo largo. Son posteriores a 1946 y en blanco y negro: orientan el aspecto, no prueban el material. Pudo haber tramos asfaltados.

[concreto.js](../src/graficos/concreto.js) dibuja un gris medio con losas, juntas y manchas. El lado de 3 m, el tono exacto y el desgaste son estimaciones. En 1946 este acabado no se veía: la hoja del plano de ese año lo apagaba también en modo color.

## Dos avenidas

**El Paraíso.** [Alfredo Cilento, p. 97](https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf#page=99) sitúa aplicaciones de asfalto en las avenidas de la urbanización en 1926. La fuente no identifica las cuadras. Interpreto un fragmento recto de la avenida del Paraíso frente al Ministerio de Agricultura y Cría, al este de la cuña de la [plaza 19 de Abril](plaza-19-de-abril-integracion.md). El rótulo se lee siguiendo la vía hacia el puente Dolores. En el [plano de 1936](https://archive.org/details/WCWdb_18053) tomé tres centros en píxeles del mosaico, (7230, 10203), (7420, 10182) y (7720, 10150). El [levantamiento de 1946](https://archive.org/details/WCWdb_18051) conserva la franja. Solo se pinta un núcleo de 4 m. El acabado oscuro y sin juntas es ilustrativo. La ubicación del material y su persistencia en los dos cortes son inferencias.

**San Martín.** La recopilación de 1919 citada arriba nombra la avenida entre las vías macadamizadas. Se representa grava compactada en los intervalos medidos de [Alcabala](san-martin-alcabala-275.md), [el Instituto Razetti](san-martin-plazoleta-275.md) y [la curva al suroeste](san-martin-suroeste-275.md), sobre las superficies ya presentes. Mantengo las secciones, las reservas y la plazoleta. Se infiere la extensión y la conservación del firme en ambos cortes. La mención de la carretera a Catia no permite atribuir el material a cada tramo posterior de la avenida Sucre.
