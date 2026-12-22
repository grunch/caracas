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

## Paquete entero y zonas en Chromium

Ensayo local de la fase 4 de [#663](https://github.com/grunch/caracas/issues/663). Con el paquete completo de [datos del 22 de diciembre](https://github.com/grunch/caracas/releases/tag/datos-2026-12-22-54310c0), ejecutar `node tests/e2e/medir-zonas.mjs 5 5492`. El segundo argumento es el puerto. El script emite una línea JSON por visita.

Se sirven desde memoria el paquete publicado y las 69 zonas preparadas antes del ensayo. El índice de la prueba contiene solo identificadores y rutas. Cada visita abre un trabajador del visor y conserva ese trabajador para las solicitudes sucesivas. El orden alterna entre variantes. Cada par empieza en un contexto nuevo y repite con la caché HTTP de ese contexto. Se bloquean los service workers.

Antes del cronómetro comparativo se verifica que cada pareja de baldosa y pase llegue exactamente una vez, con la misma huella de tramos, índices y atributos que en la descarga entera. La comparación pasó para las 245 parejas. No se incluye ese cálculo en las cinco repeticiones de cada variante.

### Resultados del 22 de diciembre de 2026

Chromium 159.0.8154.6 en escritorio, red local sin limitación, máquina compartida con otras pruebas. Tiempo acumulado desde la petición hasta recibir las mallas en el hilo principal. Los bytes son la suma de transferSize de las respuestas de datos, incluido el índice de rutas al pedir zonas.

| Variante y alcance | Parejas | Bytes en frío | Frío, mediana y rango en ms | Caché, mediana y rango en ms |
|---|---:|---:|---:|---:|
| Centro | 8 | 186283 | 1552 (1034–1706) | 1172 (1063–1530) |
| Centro y ocho vecinas | 62 | 1586832 | 6629 (5203–7277) | 5964 (5511–7043) |
| Valle por zonas | 245 | 3700638 | 14892 (13266–16483) | 14504 (12764–14893) |
| Valle entero | 245 | 3302698 | 12763 (9566–13269) | 11756 (11081–12852) |

En caliente se transfirieron cero bytes de esos recursos. Recorrer el valle por zonas añadió 397940 bytes en frío. Se duplican casas del margen y se atiende una petición tras otra. La estrategia puede interesar para una visita corta. Los tiempos desaconsejan descargar de inmediato todas las zonas en serie.

El visor actual puede adelantar el centro. Esta prueba aísla la preparación de la geometría y no mide su ventaja sobre el arranque actual, el primer gesto, la subida a GPU ni el dibujo. Faltan red móvil, dispositivos físicos y una política de precarga dirigida por la cámara. No se publica otro formato ni se cambia la carga predeterminada.
