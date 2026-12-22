# Extensión de los acabados a las seis épocas

La [revisión de La Torre](torre-revision.md) y el [trazado del piloto](torre-trazado.md) sirven de control. Las viviendas de toda la ciudad usan los mismos [frentes del generador](arquitectura-cercana.md). Las tres manzanas de referencia son U1772-0080, U1772-0095 y U1772-0205, según los [polígonos y vistas](../tools/capturas-referencia-lib.mjs). Las piezas nacen de paños ya recortados y reservados. Los modelos individuales conservan sus mallas, puertas, vida, retranqueos y anclajes. En color se modula la cal de superficies claras y verticales con un desgaste cerca del pie. El efecto es artístico, sin atribuir material ni deterioro a un edificio concreto.

## Contraste por época

Se ejecutó la [auditoría](auditoria-viviendas.md) en el paquete completo datos-2026-12-21-c00660c, antes de la supresión de hitos. El archivo de centro coincide con el recorte. Los registros corresponden a cubiertas del modelo, sin equivalencia directa con un censo ni garantía de atribución histórica individual. La [colección de pinturas y fotografías](../fuentes/imagenes/README.md) y las fichas de los planos sustentan las referencias. Se mantienen los límites de confianza de cada ficha.

| Año | Registros | Control e interpretación |
|---|---:|---|
| 1772 | 3131 | 3119 de un piso, 12 de dos, todos con teja. Comprobar patios y mercado abierto, [retiros](retiro-manzanas-1772.md) y [calzadas](calzadas-1772-799.md) |
| 1843 | 4123 | 3242 coloniales, 312 republicanos y 569 de orillas. Contrastar la continuidad de los patios con [La Candelaria](candelaria-1843.md) y los [caminos](caminos-1843.md) |
| 1889 | 4723 | 578 guzmancistas y dos galpones. Revisar molduras, jardín, [vías de tranvía](tranvias-1889-georreferencia.json) y [caminos](caminos-1889.md) |
| 1911 | 5752 | 240 eclécticos y 162 quintas. Alternar el frente de los [comercios](comercios.md), [teatros](teatros-1911-georreferencia.json) y la estación |
| 1936 | 16163 | 1673 de dos pisos, 21 de tres y 9 de cuatro. 73 galpones. Comparar La Torre frente a la Catedral con el [estudio de la esquina](esquina-la-torre.md), La Pastora y [las calles del plano base](calles-1936-manzanas.md) |
| 1946 | 19851 | 3688 registros adicionales netos, 136 modernos frente a 119. Comprobar [expansión oriental](issue-279-expansion-oriental.md), vías y [límites de la cronología](vialidad-posterior-1946.md) |

## Transición y reservas

Se utiliza la distancia al centro de cada celda, su radio efectivo y un margen de ocho metros para sincronizar con la ola del visor. Se descartan los lotes caducados antes de reconstruir detalles. Mientras pasa el frente queda la fachada del generador. El mobiliario y los habitantes usan el entorno próximo de cámara. El regreso a tinta y Hoy vacía las celdas de color. Las sombras se invalidan al retirar o crear mallas.

En la prueba de navegador se avanza de 1772 a 1946 y se vuelve a 1772. Se compara la cuenta de instancias al estabilizarse cada corte desde la misma cámara frente a La Torre. Después se elige en rápida sucesión 1936, 1843, 1946, 1889 y 1911. Debe quedar la cuenta de 1911. La prueba acelera la parte final de la ola en el recorrido secuencial. La ráfaga usa la duración normal.

### La Torre a pie

Los vanos existentes de las sedes de estilo balcón conservan la triangulación y el límite del arco. Se distingue el rectángulo de cada hoja, el arco y la banda opaca del antepecho mediante coordenadas UV. El acabado de los altos lleva reflejo de vidrio, particiones y hierro. El bajo lleva una zona de madera, un dintel y un abanico radial en el arco. El color, los herrajes y la subdivisión son interpretación artística. La fuente de la forma y los cortes es el [estudio de la esquina](esquina-la-torre.md). Las barandas son un dibujo sobre la pieza opaca del modelo, sin huecos físicos.

[Antes en 1936](capturas/g12/base-la-torre-1936.webp) · [Después en 1936](capturas/g12/actual-la-torre-1936.webp)
