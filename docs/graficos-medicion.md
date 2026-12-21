# Medición de pases y materiales

Abrir `?medir` en la ciudad o `?medir&laboratorio=1&graficos=experimental` en el [laboratorio](laboratorio.md). El módulo se importa solo al pedir el diagnóstico. Conserva las cuatro líneas de tiempo, llamadas, resolución y memoria JS. La medición fuerza el dibujo continuo e introduce trabajo adicional. Para medir los presupuestos de la ruta pública se usa el [procedimiento de G00](rendimiento-g00.md) sin el panel.

## Leer un cuadro

En la consola, `window.lab.medicion.leer()` devuelve `pases`, `categorias` y `total`. Los recuentos de llamadas y triángulos son las diferencias reales de `renderer.info.render` en cada envío del renderer. La cámara de sombra de la ciudad y la pasada de sombras de Three.js se distinguen de la cámara principal y la pantalla final. Un mapa reutilizado puede ocupar memoria sin producir llamadas de sombra en ese cuadro.

Las categorías incluyen casas, hitos, árboles, balcones y las muestras de friso, teja, madera, pavimento y follaje. El resto de piezas queda en `resto`. Tras cerrar el laboratorio, las categorías exclusivas de su último cuadro desaparecen al dibujar la ciudad. Cada recurso de varias categorías se suma solo en `compartidos`, con independencia del orden de dibujo.

## Límites de la estimación

Se cuentan las geometrías, los atributos y las texturas referenciados por los envíos del cuadro, más el mapa de sombras activo. Es un inventario por identidad de objeto, no la memoria total del controlador. Incluye índices, colores y matrices de instancias, datos intercalados, uniformes de textura, capas y mipmaps. Se usa la convención de bytes de G00. `supuestos` indica cuántos tamaños requirieron un valor de reserva. Quedan fuera programas, buffers internos del controlador, renderbuffers y geometría que no se dibujó.

## Reproducir

Con los datos instalados, ejecutar `npx playwright test tests/e2e/graficos-medicion.spec.js`. La prueba intercepta las cuatro variantes de dibujo WebGL2 en Chromium, compara las llamadas y los triángulos del laboratorio y de tres distancias en el visor, y comprueba la descarga diferida. Ejecutar `npx vitest run tests/unit/graficos-medicion.test.js` para los recursos compartidos y la reutilización de sombras.
