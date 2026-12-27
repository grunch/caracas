# Luz en las seis épocas

La visita en color utiliza para los muros coloniales las mismas luces de hemisferio y direccional que ya reciben las demás fachadas. Se conserva su paleta con un factor de albedo de 1,12. El [sol del mapa](../src/luz.js) y el cielo comparten el mismo vector. La exposición de las casas ya no pasa primero por una segunda curva ACES. La iluminación de los objetos se combina en lineal y el acabado corrige el contraste, el rebote frío y la bruma una vez antes de la salida sRGB. Se conserva el fondo de papel. El modo clásico y el mínimo conservan la rama anterior.

La oclusión de contacto sigue usando los pares simétricos de #796. El radio máximo baja de 3 a 1,8 m y se reduce el peso sobre superficies oscuras. Se atenúan los saltos grandes de profundidad entre aleros o rejas y paredes lejanas. La distancia focal procede del recorrido, cero a pie o en coche, altura de vuelo en avión y distancia al centro de interés en órbita. La bruma se acentúa detrás del foco. Los colores son decisiones artísticas, sin pretensión de reconstruir un día u hora documentados.

## Luz y color a pie de calle

En [La Habana Vieja, calidad alta](https://cubaresearchproject.com/all-databases/1870-list-of-names-of-business-owners-and-addresses-in-old-havana/?city=1&tier=high), la [atmósfera](https://cubaresearchproject.com/assets/atmosphere-Bw3j2cMm.js) combina cielo azul, luz de hemisferio fría por arriba y cálida por abajo, y sol cálido. La [escena](https://cubaresearchproject.com/assets/scene-TECnRB85.js) emplea ACES Filmic con exposición 1,09. La variación de pintura y desgaste por fachada y el contraste de los postigos con el muro dan color incluso a la sombra.

En Caracas, el horizonte crema reforzaba el amarillo de la iluminación y el acabado sumaba un gris azulado incluso al negro. Así se perdía contraste en los vanos y las rejas. En la visita en color de los perfiles completo y liviano se aprovechan los cálculos existentes de Three.js.

- La ciudad recibe más azul de la luz indirecta. El sol directo mantiene su tono cálido. La cúpula se aclara hacia un horizonte celeste y gana calidez alrededor del sol.
- En el empedrado se atenúa la luz indirecta para conservar el contraste entre el guijarro y las juntas de barro. La mezcla sigue el borde de la piedra. Se calibró en las vistas `calle` y `cruce` de 1772 de `tests/e2e/capturas-pavimentos.mjs`, con la luz anterior al #1049 como referencia.
- El rebote se multiplica por el color de la superficie. La curva de exposición propia conserva el negro y el blanco, levanta los tonos medios y reduce la pendiente al acercarse al blanco. Se aplica una vez, antes del grano.
- Los postigos cercanos usan los verdes y azules de la [paleta de Caracas](color-calle.md). El contraste se concentra en los toldos, los zócalos y el grano del friso. La cal de las primeras épocas da paso a pinturas más intensas según las reformas ya previstas por parcela.

Los tonos son interpretativos. Se conservan las fuentes de [superficies](superficies.md#fuentes-y-alcance), la geometría y los firmes de cada época. La referencia cubana orienta el tratamiento de la luz. Todos los materiales se generan en Caracas, sin descargas adicionales ni pasadas nuevas de renderizado.

### La Torre en 1889

Misma cámara a pie, semilla 1, 880 × 580. El encuadre usa la esquina de [las capturas de referencia](capturas-referencia.md) con el suelo de la visita normal. Para ver el empedrado se omite `planos`. La prueba activa `sombras=2048` en Chromium con SwiftShader.

| Antes | Después |
|---|---|
| ![La Torre con la iluminación anterior](capturas/luz-caracas/1889-antes.webp) | ![Rejas, postigos y cal bajo la luz de tarde](capturas/luz-caracas/1889-despues.webp) |

## Prueba de suavizado

Se aplicó SMAAPass de la versión local de Three.js sobre los fotogramas ya compuestos a 1120 × 700. En Chromium con GPU local se calentaron cinco ciclos y se midieron otros treinta por imagen, sincronizados con la lectura de un píxel. Son costes adicionales del ensayo fuera del visor. El tiempo incluye la espera de lectura. No equivale a medir una integración con profundidad en la escena completa.

| Vista de 1772 | Mediana ms | p90 ms |
|---|---:|---:|
| La Torre a pie, rejas | 1,5 | 2,6 |
| Árboles del patio | 2,0 | 3,1 |
| Tejas al sur de la plaza | 1,0 | 1,9 |

A escala de pantalla la diferencia en los bordes fue pequeña. Se conserva el filtrado actual, sin descargar las tablas de búsqueda ni reservar otros dos destinos de imagen. Para repetir el encuadre de [antes](capturas/g09/base-torre-1772.webp) y [después](capturas/g09/actual-torre-1772.webp), situarse a pie en x 64, z −87, yaw −2,7.
