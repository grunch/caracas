# Luz en las seis épocas

La visita en color utiliza para los muros coloniales las mismas luces de hemisferio y direccional que ya reciben las demás fachadas. Se conserva su paleta con un factor de albedo de 1,12. El [sol del mapa](../src/luz.js) y el cielo comparten el mismo vector. La exposición de las casas ya no pasa primero por una segunda curva ACES. La iluminación de los objetos se combina en lineal y el acabado corrige el contraste, el rebote frío y la bruma una vez antes de la salida sRGB. Se conserva el fondo de papel. El modo clásico y el mínimo conservan la rama anterior.

La oclusión de contacto sigue usando los pares simétricos de #796. El radio máximo baja de 3 a 1,8 m y se reduce el peso sobre superficies oscuras. Se atenúan los saltos grandes de profundidad entre aleros o rejas y paredes lejanas. La distancia focal procede del recorrido, cero a pie o en coche, altura de vuelo en avión y distancia al centro de interés en órbita. La bruma se acentúa detrás del foco. Los colores son decisiones artísticas, sin pretensión de reconstruir un día u hora documentados.

## Prueba de suavizado

Se aplicó SMAAPass de la versión local de Three.js sobre los fotogramas ya compuestos a 1120 × 700. En Chromium con GPU local se calentaron cinco ciclos y se midieron otros treinta por imagen, sincronizados con la lectura de un píxel. Son costes adicionales del ensayo fuera del visor. El tiempo incluye la espera de lectura. No equivale a medir una integración con profundidad en la escena completa.

| Vista de 1772 | Mediana ms | p90 ms |
|---|---:|---:|
| La Torre a pie, rejas | 1,5 | 2,6 |
| Árboles del patio | 2,0 | 3,1 |
| Tejas al sur de la plaza | 1,0 | 1,9 |

A escala de pantalla la diferencia en los bordes fue pequeña. Se conserva el filtrado actual, sin descargar las tablas de búsqueda ni reservar otros dos destinos de imagen. Para repetir el encuadre de [antes](capturas/g09/base-torre-1772.webp) y [después](capturas/g09/actual-torre-1772.webp), situarse a pie en x 64, z −87, yaw −2,7.
