# Ensayo de descarga por zonas

El ensayo parte el paquete de la ciudad en cuadrados de 1.024 m, alineados con las cuatro baldosas iniciales de la plaza. Cada núcleo conserva sus casas y lleva 64 m de casas vecinas para calcular fachadas y aleros. La selección y el formato comprimido son los del generador del proyecto. Cada entrada del índice declara el núcleo, la cantidad de bytes y la huella SHA-256.

Para reproducirlo con el release descargado, ejecutar `node tools/rendimiento/medir-zonas.mjs public/datos --verificar-mallas`. Los paquetes se crean y leen en memoria. La verificación compara los índices, todos los atributos y los intervalos de vida de los dos pases que llegan al visor. El ensayo se ejecutó con el paquete de SHA-256 `630d6c6d3c72d9b3f64cd11320449a9d4181556d7ba5418c1e1be31d6665aeb4`.

| Medida | Resultado |
| --- | ---: |
| Zonas con edificios | 69 |
| Techos únicos / con duplicación del margen | 20.523 / 26.549 |
| Paquete entero | 3.322.332 B |
| Zona de la plaza | 229.882 B |
| Suma de todas las zonas | 3.714.693 B |
| Índice JSON sin comprimir | 10.293 B |
| Pares baldosa y pase comparados | 245 |
| Pares con diferencias | 0 |

Visitar solo el centro cuesta aproximadamente lo mismo que el paquete del centro ya publicado. El ahorro potencial viene de aplazar las zonas que no se visitan. Cargar todas las zonas y el índice suma 3.724.986 B. El flujo actual que pide el centro y la ciudad completa suma unos 3,55 MB. La suma del ensayo aumenta alrededor del 5 % al recorrer toda la ciudad, antes de cabeceras y caché. Cada zona puede requerir su propia solicitud HTTP.

Una corrida local de lectura, descompresión y decodificación en Node midió 105 ms para el paquete entero y 50 ms acumulados para los 69 paquetes, excluyendo empaquetado, transferencia y extrusión. Estas mediciones dependen de la caché, calentamiento y CPU. La comprobación de equivalencia empleó el generador de mallas de todas las épocas sin zonas adicionales de supresión. Queda por verificar en el navegador la prioridad al volar o buscar un destino, el movimiento a pie al cruzar una frontera y la recuperación ante zonas ausentes. El experimento conserva la configuración de publicación del sitio.
