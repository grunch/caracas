# El suelo de 1772: calles, aceras, patios y árboles

Cubre #970 (ancho pintado), #971 (aceras), #972 (calles de pasto y halos), #973 (patios y plazuelas) y #978 (árboles en la calle). Vale solo para 1772: las demás épocas conservan su suelo (R12).

## Aceras: no se dibujan

**Decisión de Claude por delegación del responsable:** en 1772 la calle llega lisa hasta la pared, sin acera elevada ni brocal. Es una decisión por falta de fuente. **No está probado que no las hubiera.**

| Fuente | Qué dice | Qué no dice |
|---|---|---|
| J. de Oviedo y Baños, 1723 (ed. 1885, p. 37; [texto](https://archive.org/download/historiadelacon00bagoog/historiadelacon00bagoog_djvu.txt)) | Las calles, «como están pendientes y empedradas, ni mantienen polvo ni consienten lodos» | No menciona aceras |
| J. L. de Cisneros, 1764, pp. 57-58 ([texto](https://archive.org/download/benezuelaprov00cisnrich/benezuelaprov00cisnrich_djvu.txt)) | Calles derechas, de diez varas | No menciona aceras |
| F. Depons, 1806, t. 3, p. 68 | Calles empedradas («pavées») | No menciona aceras |

El empedrado sí tiene fuente. El sitio todavía pinta la calle de tierra, por la vista de 1812 ([pavimentos](pavimentos.md)): cambiar el material queda fuera de estos issues.

## Qué se decidió

- **Solo hay calle donde el plano traza una.** El suelo pintaba una banda de 12 m de tierra alrededor de cada manzana, y pasto más allá. Por eso las casas sueltas tenían un halo y las calles anchas se cortaban con pasto. Ahora se pinta alrededor de los 467 tramos de `1772-calles-1936.json`: 4,2 m a cada lado del eje, y todo lo que quede entre el eje y una pared retirada hasta 26 m.
- **La calzada se dibuja de pared a pared**, con las diez varas (8,4 m). Antes, solo en los 4 m centrales: era la causa principal de que las calles se vieran como pasillos.
- **Más allá de lo edificado**, las calles que el plano traza entre las manzanas de cultivo son caminos de tierra.
- **Las cinco plazuelas del registro son suelo de plaza**, aunque ninguna calle las cruce. Crecen 4 m para cerrar la rendija que deja el calce.
- **El patio es de tierra y el solar, verde.** La separación es inferida. El solar no lleva losa propia: su sombra dibujaba la línea de cada lote.
- **Ni casas ni árboles en la calle**, también los árboles silvestres y los del plano de 1936. El que atraviesa la época pierde solo el tramo de 1772. Tampoco en el agua (#977).

## Resultado

| Medida | Antes | Después |
|---|---|---|
| Casas con paredes dentro del ancho de la calle | 94 | 0 |
| Casas con techo en el núcleo de 4 m | 0 | 0 |
| Árboles con el pie en una calle | 153 | 0 |
| Casas con techo en el agua | 25 | 0 |

Puertas: `tools/techos-en-calzada-1772.mjs`, `tools/arboles-en-calzada-1772.mjs` y `tools/techos-en-agua-1772.mjs`. El «antes» de las paredes es el generador de #985; el de los árboles y el agua, los datos publicados.

## Límites

- 29 tramos tienen un error de calce demasiado grande para dibujar su calzada. Su suelo sí es de tierra.
- El calce del plano se aparta unos 19 m (rms): una calle de la orilla puede estar corrida.
- El callejón que mide menos de diez varas en la realidad se dibuja igual que los demás: no hay medidas.
