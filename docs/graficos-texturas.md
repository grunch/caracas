# Atlas de detalle cercano

[T82.G01.4](https://github.com/grunch/caracas/issues/835) · [Presupuesto de programas](motor-grafico.md) · [Materiales](graficos-materiales.md)

La ciudad y el suelo ya ocupan las 16 unidades de textura de fragmento garantizadas. Conservan los mismos uniformes en todos los perfiles. El presupuesto del nuevo atlas es de una unidad en un programa de detalle independiente, solo al acercarse. Esa separación puede agregar llamadas de dibujo y se debe medir al incorporar geometría. Los hitos y árboles conservan su unidad de fragmento, los trenes y la profundidad siguen sin muestreo de detalle y el acabado conserva sus dos unidades. El pase de sombra usa la silueta existente. El gestor por sí solo no cambia ni compila programas del visor.

## Distribución de datos

Un PNG RGBA8 lineal de tres columnas y dos filas contiene cinco celdas cuadradas y una libre. La primera fila contiene friso, teja y madera. La segunda contiene pavimento y follaje. Los canales R, G, B y A almacenan respectivamente variación de tono, rugosidad, altura local y máscara de desgaste. Los colores de la paleta permanecen fuera del atlas. Los datos se leen sin premultiplicar el alfa ni convertir el color. La procedencia de cada ensayo sigue en su [ficha](graficos-materiales.md).

`regionAtlas(id, textura.image)` devuelve extremos UV con origen arriba a la izquierda y margen de medio texel. Se interpola dentro de ese rectángulo con las coordenadas locales normalizadas de cada repetición. El filtro es lineal sin mipmaps para evitar mezclar celdas. Por eso este recurso se reserva a piezas proyectadas de cerca y el nivel de detalle debe retirarlo al alejarse. El material base carece de celda.

## Ciclo de vida

1. Crear un único [gestor](../src/graficos/texturas.js) por visor. Elegir una URL diferente por resolución. Hasta que exista un recurso de producción con procedencia, usar la superficie base.
2. Al entrar en detalle llamar a `gestor.adquirir(url, { cerca, perfil })` una vez por consumidor. Varios consumidores comparten una solicitud, una imagen y una textura por URL. Lejos, en mínimo o sin URL, el gestor omite la carga.
3. Esperar `uso.lista`. Si es `null` por ausencia, fallo o cancelación, conservar el material base. La próxima entrada puede reintentar. Confirmar que la pieza y su pedido siguen vigentes antes de instalar una textura.
4. Al salir, desvincular el uniforme y llamar a `uso.liberar()`, incluso si el pedido no ha terminado. El último consumidor corta la solicitud o libera la textura y el bitmap. Si la decodificación acaba después de salir se descarta su resultado. Una reentrada puede iniciar una solicitud nueva de inmediato.

## Recorrido reproducible

Ejecutar `node tools/medir-texturas.mjs` con Chromium de Playwright. El [guion](../tools/medir-texturas.mjs) genera en memoria un PNG sintético distinto por resolución y simula tres vueltas de lejos a cerca y regreso, con dos consumidores en cada entrada. Playwright sirve los archivos sin caché HTTP. Three.js sube la textura a WebGL2 y registra las texturas vivas mediante `renderer.info.memory.textures`. Comprobado en Chromium 159 con SwiftShader.

| Perfil | Atlas de ensayo | Solicitudes en tres vueltas | Bytes PNG servidos en total | Bytes RGBA8 estimados en el pico | Texturas vivas con dos usos, uno y ninguno |
|---|---|---:|---:|---:|---|
| Completo | 768 × 512 | 3 | 1 550 133 | 1 572 864 | 1, 1, 0 |
| Liviano | 384 × 256 | 3 | 766 221 | 393 216 | 1, 1, 0 |
| Mínimo | Sin atlas | 0 | 0 | 0 | 0, 0, 0 |

Cada salida volvió a cero referencias, solicitudes pendientes y texturas. Los bytes servidos excluyen cabeceras y dependen de la compresión del patrón. `gestor.estado().bytesGPU` estima ancho × alto × 4 por textura lista, incluso antes de subirla. No incluye el bitmap de CPU, las reservas del controlador ni la memoria de la ciudad. El ensayo aísla el recurso y deja pendiente medir el recorrido por calles con los futuros atlas de producción.
