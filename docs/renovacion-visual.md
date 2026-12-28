# Visita a la Plaza Mayor

En la entrada normal, seleccionar **Explorar el mercado** (1772 y 1843) o
**Explorar la Plaza Bolívar** (desde 1889). **Ver crecer la ciudad** devuelve
la vista general con el año elegido. El botón de tinta y color permite
comparar la interpretación material con el grabado.

## Qué cambia

1. La cámara de la plaza usa 24° de campo vertical. A 310 m el centro de
   referencia es (7, −13), el giro −0,72 y la inclinación 0,60 radianes.
   En un teléfono se abre el encuadre según el espacio entre los controles.
   Al girar el teléfono, la visita respeta una búsqueda o un gesto posterior.
2. Se distinguen tierra, lona, madera, piedra y cal por su función en el
   modelo. El polvo, las sendas y la pátina son interpretaciones gráficas.
   Las fechas y el trazado siguen en [el inventario de la plaza](../src/hitos/datos/plaza-bolivar.js).
3. El tamaño proyectado de un vano en píxeles CSS controla el alcance de la
   carpintería, con un máximo de seis celdas adicionales o dos en liviano.
   Los tejados agrupan el color de la arcilla cuando se pierde el detalle fino.
4. En color, el destino intermedio negocia muestras comunes para color y
   profundidad. En automático se evita el coste en software, escala reducida
   y densidades superiores a 1,25. El máximo adicional estimado es de 48 MiB.
   Para comparar se admite `?msaa=0`, `?msaa=2` o `?msaa=4`. Consultar
   `lab.acabado.estado.muestras` después de dibujar. El valor puede ser cero.
5. El grano y las aguas de papel se desvanecen al entrar en color. La curva
   de luz trabaja en lineal y los bordes y el contacto conservan el negro.
6. **Detalles del año** despliega el texto y el plano disponible. Se evitan
   carteles detrás de los controles. **Nombres** permite elegir si mostrarlos.
7. En color, a 110 m o menos se pide una sola textura para hitos y árboles.
   El visor la libera al superar 160 m, al entrar en tinta o al ver la ciudad
   actual. Los datos se generan a partir de funciones periódicas propias.
   No se han reutilizado imágenes ni modelos de Santafé.

## Textura y coste

El atlas RGBA8 contiene cal, teja, madera, pavimento y follaje en cinco de
seis celdas. Cada muestra aporta tono, rugosidad, altura y desgaste. El
relieve se deriva en pantalla y se atenúa con la distancia y la huella del
píxel. La interpolación termina en el centro de los texeles extremos de
cada celda. Sin mipmaps, ocupa 384 KiB en liviano y software, o 1,5 MiB en
completo. Son los bytes de la textura, sin contabilizar el controlador ni
la copia en memoria del proceso.

El programa de las manzanas mantiene su presupuesto de unidades de textura.
Las fachadas de casas usan variación calculada. El atlas se instala solo
en los programas de hitos y árboles de la visita, fuera del perfil mínimo,
el comparador de La Torre, el laboratorio y el modo clásico. Si falla la
descarga del módulo o se sale durante la generación, sigue el material
base. Se puede comprobar el uso con `lab.estadoAtlas()`.

## Cómo comparar

- Usar la misma época, cámara, tamaño, densidad y sombras antes y después.
  En la plaza, revisar las líneas de las galerías, los toldos y el suelo.
  A 93 m, centrar en (27, −28) y mirar el borde de la cubierta y la cal.
- Revisar las seis épocas y alternar tinta y color. Girar el teléfono durante
  la aproximación y después de arrastrar. Repetir en La Torre, San Jacinto y
  una calle común. Comprobar que las ventanas no cambian al variar la escala.
- En hardware, comparar el percentil 90 en movimiento con el mismo equipo y
  los mismos datos. Objetivos de referencia de 16,7 ms en escritorio y
  33 ms en móvil. Las capturas en SwiftShader no acreditan estos objetivos.
- Ejecutar `npm run build` y `node tools/rendimiento/presupuesto-build.mjs`.
  Para el perfil completo usar `node tests/e2e/medir-rendimiento.mjs URL --gpu`
  sobre la compilación local, con datos completos y aceleración real.
