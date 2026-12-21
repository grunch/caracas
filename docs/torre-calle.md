# La calle y los patios de La Torre

El polígono U1772-0095 y su retiro interior determinan los cuatro frentes. El plano carece del despiece de la acera y del detalle de la vegetación de cada patio. Los perfiles y el follaje se pueden aislar con **Suelo** y **Entorno**. El clásico, la tinta, los cortes intermedios y las transiciones conservan la escena previa.

## Criterio histórico

- **1772.** El borde de tierra apisonada varía con el desgaste y sobresale entre 2,6 y 4 cm para separarse del terreno. La [calle de 1843 y la plaza de mercado de 1852](../fuentes/imagenes/README.md#L80-L115) son comparaciones posteriores. La primera admite tierra o piedra y muestra una acera de losa. Ninguna permite fechar el empedrado de esta cuadra en 1772. Se omiten el brocal moderno y las juntas regulares.
- **1936.** La [calle comercial hacia 1930](../fuentes/imagenes/README.md#L327-L345) muestra una calzada lisa y una acera con brocal. La ubicación es incierta. [Gradillas](../fuentes/imagenes/README.md#L231-L252) es posterior. La acera de dos hileras a tresbolillo, el canto biselado de 13 cm y el color del borde son hipótesis gráficas. El tono no identifica el firme como asfalto o macadam. En el suroeste la acera se interrumpe ante la [reserva del Hotel Madrid](esquina-la-torre.md). El cálculo proyecta su planta sobre los dos frentes y deja margen para bajar el brocal y mantener el acceso libre.
- **Ambos cortes.** Se respetan las posiciones, radios y vidas de los árboles urbanos que [carga la escena](../src/arboles.js) después de excluir hitos. El archivo publicado contiene 17 registros por corte dentro del polígono antes del filtro local. Son datos del modelo, sin garantía de continuidad de un ejemplar histórico. El detalle añade ramas y pequeños volúmenes de hojas dentro del radio de cada copa. El tono, la ramificación y el tamaño de los grupos de hojas son interpretativos. Se descartan el monte y las copas que alcancen el retiro o una reserva activa.

Los toldos, postes y rieles de las fotos carecen de posición y altura verificables en esta manzana. La esquina comercial ya tiene modelo propio. La plaza vecina cuenta con sus propios elementos de mercado o jardín. Se evita duplicarlos o trasladarlos a los recorridos de la calle.

## Continuidad y coste

Los cuatro lados comparten uniones a inglete. El primer metro ocupa el retiro. Una franja de transición de 90 cm se funde con la calle, sin extender el brocal sobre la calzada. El shader toma la cota de la malla que realmente se dibuja en cada vértice, con pasos longitudinales de hasta 80 cm sobre la línea de fachada. La calle recibe la sombra de la ciudad. Sólo el follaje añade una malla al pase de sombras. Sin árboles cargados, el suelo sigue disponible.

Cada capa usa una malla en la vista principal. El suelo de 1772 tiene 6.320 triángulos y el de 1936 tiene 10.112. Para 17 árboles, la capa de follaje añade 12.240 triángulos en el modo completo y 1.360 en liviano. Las mallas se ocultan a distancia y se conservan para la vuelta, con entrada a 260 m (170 m en liviano) y 30 m de margen de salida. Las pruebas de [suelo](../tests/unit/torre-suelo.test.js) y [patios](../tests/unit/torre-ambiente.test.js) comprueban los perfiles, las uniones, el filtrado de copas, la carga tardía, la conmutación y la liberación de recursos.
