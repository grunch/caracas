# Comparar La Torre a cámara fija

Abrir [el piloto en color](https://caracas.city/?torre=1&graficos=experimental) o añadir `?torre=1` al visor local para empezar en **Clásico**. En 1772 se ve la casa baja frente a la Catedral. Elegir 1936 en la línea de tiempo para ver el Hotel Madrid. El edificio de la esquina tiene modelo propio y debe conservarse al alternar.

1. Pulsar **Clásico** y **Piloto**. La posición, la orientación, el campo de visión, la luz y el año quedan fijos.
2. Abrir **Capas y encuadre**. Al cambiar una casilla se vuelve al piloto y se conserva la selección anterior. Desmarcar tres para aislar la cuarta. Los botones responden a Intro y las casillas a Espacio.
3. **Balcones** encuadra la esquina noroeste, con dos pisos. **La esquina** devuelve la vista a la Catedral. Estos dos botones mueven la cámara y restablecen el color. Para probar el recorrido a pie, entrar desde el menú Recorrer y usar los mismos selectores. Los botones de encuadre vuelven al salir del recorrido.
4. Al volver a tinta, a la vista de hoy o a otro corte se ocultan las capas. Durante una transición se espera a que el relieve y el año se estabilicen.

La visita normal activa las cuatro capas sin abrir el panel ni mover la cámara. El modo clásico explícito y el perfil mínimo omiten el módulo en la visita normal. El laboratorio se abre por separado. Con `?torre=1&detallecasas=1` se suprime el detalle anterior de esta manzana solo mientras lo sustituye el volumen del piloto. Las otras dos manzanas de #212 conservan su detalle. Los cambios de modo viven en la página abierta.

## Qué se compara

- [Trazado](torre-trazado.md) de U1772-0095. La evidencia permite ubicar la manzana y las sustituciones de la esquina. Los vanos y los patios se deducen del modelo.
- [Materiales y volumen](torre-fachadas.md). **Materiales** varía el acabado del friso, la cubierta, la madera y el hierro. **Volumen** da profundidad a aleros, jambas, balcones, rejas y repisas. El detalle fino se reserva para el perfil completo.
- [Suelo y entorno](torre-calle.md). **Suelo** activa tierra o acera según el corte. **Entorno** enriquece las copas de los patios, sin incorporar objetos de calle de ubicación desconocida.

## Reproducir las capturas

Con el paquete de datos instalado, compilar con `npm run build`, servir con `node tools/rendimiento/servir.mjs dist --puerto 5494` y ejecutar

```sh
node tests/e2e/torre-capturas.mjs http://localhost:5494/ .cache/torre
```

El guion deja PNG y un manifiesto. Usa Chromium local con GPU, 1440 × 900 y semilla 819. Cada pareja exige que coincidan los [estados de cámara](capturas/torre-g02/camaras.json) y que la carga termine sin recursos fallidos. Las copias de revisión son WebP de calidad 90. Para las ocho vistas se compararon los PNG de Clásico con el visor de partida, en el mismo equipo y con las mismas cámaras. Coincidieron byte por byte.

| Toma | Clásico | Piloto |
| --- | --- | --- |
| 1772 · Vista aérea | ![1772 · Vista aérea · clasico](capturas/torre-g02/1772-aerea-clasico.webp) | ![1772 · Vista aérea · experimental](capturas/torre-g02/1772-aerea-experimental.webp) |
| 1772 · Esquina frente a la Catedral | ![1772 · Esquina frente a la Catedral · clasico](capturas/torre-g02/1772-sur-clasico.webp) | ![1772 · Esquina frente a la Catedral · experimental](capturas/torre-g02/1772-sur-experimental.webp) |
| 1772 · Calle hacia la torre | ![1772 · Calle hacia la torre · clasico](capturas/torre-g02/1772-oeste-clasico.webp) | ![1772 · Calle hacia la torre · experimental](capturas/torre-g02/1772-oeste-experimental.webp) |
| 1772 · Altos al noroeste | ![1772 · Altos al noroeste · clasico](capturas/torre-g02/1772-balcones-clasico.webp) | ![1772 · Altos al noroeste · experimental](capturas/torre-g02/1772-balcones-experimental.webp) |
| 1936 · Vista aérea | ![1936 · Vista aérea · clasico](capturas/torre-g02/1936-aerea-clasico.webp) | ![1936 · Vista aérea · experimental](capturas/torre-g02/1936-aerea-experimental.webp) |
| 1936 · Esquina frente a la Catedral | ![1936 · Esquina frente a la Catedral · clasico](capturas/torre-g02/1936-sur-clasico.webp) | ![1936 · Esquina frente a la Catedral · experimental](capturas/torre-g02/1936-sur-experimental.webp) |
| 1936 · Calle hacia la torre | ![1936 · Calle hacia la torre · clasico](capturas/torre-g02/1936-oeste-clasico.webp) | ![1936 · Calle hacia la torre · experimental](capturas/torre-g02/1936-oeste-experimental.webp) |
| 1936 · Altos al noroeste | ![1936 · Altos al noroeste · clasico](capturas/torre-g02/1936-balcones-clasico.webp) | ![1936 · Altos al noroeste · experimental](capturas/torre-g02/1936-balcones-experimental.webp) |
