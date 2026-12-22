# Fachadas a pie de calle

En [Caracas](https://caracas.city/), elige color y mira la calle de La Torre hacia la Catedral. Al pasar de 1772 a 1936 cambian la altura de los frentes, los remates, las puertas y las rejas. En la vista oblicua se distinguen los corredores de los patios. En tinta se mantiene el piloto colonial. La alternativa `?graficos=clasico` conserva el dibujo anterior.

## Evidencias y límites

- [Calle atribuida a 1843](../fuentes/imagenes/1843-banesco-calle-de-caracas/ficha.json) y [La Pastora atribuida a 1892](../fuentes/imagenes/1892-pinterest-la-pastora/ficha.json). Las rejas altas, repisas, cornisas, postigos y canes son referencias tipológicas. Autor, fecha y licencia sin confirmar. No se distribuyen esas imágenes.
- [Patio de la Casa Natal](../fuentes/imagenes/1930-commons-patio-de-la-casa-natal/ficha.json), fotógrafo sin identificar, revista de 1930, dominio público según la ficha de Commons. Se toman como referencia los soportes de madera y las zapatas. El ancho del corredor, la maceta y las posiciones de los adornos son interpretaciones gráficas.
- [Catálogo de fuentes](referencias-visuales.md) y [diversidad](diversidad.md). El número de pisos y la sucesión de estilos provienen de la historia ya publicada. Los herrajes y los tonos por casa son ilustrativos.

## Construcción

El alzado entrega el uso de cada cara en la tercera coordenada de cubierta, disponible en los muros. La calle transmite el vuelo autorizado y efectivamente construido. En el patio aparece una salida sencilla y las medianeras quedan ciegas en color. La [tabla de vanos](../src/medidas.js) alimenta el dibujo y las instancias. Se conserva el dibujo bajo las piezas mientras se prepara la celda. Los canes bajan con la caída del faldón. El sorteo de cada vano se evalúa en GPU en ambos pases. Los paneles solo aparecen sobre puertas cerradas. El grosor de la carpintería se modela hacia afuera y el interior sigue siendo una superficie sombreada.

El trabajador agrupa los arranques por celdas de 32 m y transfiere los bloques a la página antes de liberar los atributos. Sin trabajador la página usa la misma función. El detalle completo usa 160 m de alcance y 40 m para la carpintería fina, más el radio hasta los extremos de cada frente y un margen de salida para evitar el parpadeo. En liviano se conservan los volúmenes a 64 m. De lejos el shader filtra por tamaño proyectado. El modo mínimo omite las instancias. La cola se ordena por cercanía y se sustituye al mover la cámara. Las celdas que salen sueltan sus geometrías. Los datos de arranque de las paredes se conservan para el regreso.

La envolvente baja queda en los 20 cm de holgura de [manejar](../src/manejar.js) y dentro de los 40 cm de [caminar](../src/a-pie.js). Los balcones se reservan a los altos. Los portones siguen la colisión de la vivienda. Las fachadas de los hitos conservan sus modelos propios.

[Antes](capturas/g05/base-torre-1772.webp) · [Después](capturas/g05/actual-torre-1772.webp)
