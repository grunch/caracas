# El suelo de 1772: calles, aceras, patios y árboles

Cubre #970 (ancho pintado), #971 (aceras), #972 (calles de pasto y halos), #973 (patios y plazuelas) y #978 (árboles en la calle). Vale solo para 1772: las demás épocas conservan su suelo (R12).

## Aceras: no se dibujan

**Decisión de Claude por delegación del responsable:** en 1772 la calle llega lisa hasta la pared, sin acera elevada ni brocal. Es una decisión por falta de fuente. **No está probado que no las hubiera.**

| Fuente | Qué dice | Qué no dice |
|---|---|---|
| J. de Oviedo y Baños, 1723 (ed. 1885, p. 37; [texto](https://archive.org/download/historiadelacon00bagoog/historiadelacon00bagoog_djvu.txt)) | Las calles, «como están pendientes y empedradas, ni mantienen polvo ni consienten lodos» | No menciona aceras |
| J. L. de Cisneros, 1764, pp. 57-58 ([texto](https://archive.org/download/benezuelaprov00cisnrich/benezuelaprov00cisnrich_djvu.txt)) | Calles derechas, de diez varas | No menciona aceras |
| F. Depons, 1806, t. 3, p. 68 | Calles empedradas («pavées») | No menciona aceras |

| [Épale CCS](https://epaleccs.info/publicacion/416-0), artículo moderno, sobre 1775 | «Altas aceras, empedradas y con lajas» | No cita su fuente |
| R. Bache, 1827, sobre 1822-1823, cap. V ([texto](https://archive.org/download/notesoncolombiat00bach/notesoncolombiat00bach_djvu.txt)) | «There are no elevated side walks»; losas a ras en una parte de la calle Real | Es de cincuenta años después |

Las dos últimas se contradicen y no cambian la decisión.

## El empedrado (#1003)

**En la ciudad las calles son de piedra; en los barrios de la otra orilla, de tierra.**

| Qué | Con qué se sostiene | Confianza |
|---|---|---|
| Calles empedradas | Oviedo y Baños (1723) y Depons (1806), en la tabla de arriba; «well paved» en Semple, 1812, p. 48 ([texto](https://archive.org/download/sketchofpresents00semp/sketchofpresents00semp_djvu.txt)) | Alta |
| Guijarro sin labrar | «Well paved with pebbles», Bache, 1827, cap. V | Media: es posterior |
| Barrios de tierra | Épale CCS, sobre 1775 | Baja: no cita su fuente |
| El cambio, en las quebradas | A fines del siglo XVIII las quebradas hacían de «murallas divisorias» entre los barrios y los arrabales ([Argos, 2008](https://ve.scielo.org/scielo.php?script=sci_arttext&pid=S0254-16372008000200005)) | Inferido: el estudio habla del límite de la ciudad, no del piso |
| Cuneta al centro | Foto de La Pastora atribuida a 1892, por analogía | Baja |

El límite sigue Padrones y Caroata al oeste, Catuche al este y el Guaire al sur, con los cauces de [`1772-cauces.json`](../tools/geo/referencias/1772-cauces.json) simplificados en [`src/firmes.js`](../src/firmes.js). La piedra cambia a tierra en el agua. Llega hasta el borde de la manzana aunque la calle sea más ancha que las diez varas, como en 1843 y 1889; las plazuelas menores entran en esa regla y también se ven empedradas, por continuidad y sin fuente propia. La Plaza Mayor y la de San Jacinto conservan su piso de tierra. Tamaño, color y desgaste de la piedra son interpretación.

La vista de 1812 del repo se había leído como calles de tierra. Un grabado a esa distancia no distingue el material, y tres textos lo nombran.

## Qué se decidió

- **Solo hay calle donde el plano traza una.** El suelo pintaba una banda de 12 m de tierra alrededor de cada manzana, y pasto más allá. Por eso las casas sueltas tenían un halo y las calles anchas se cortaban con pasto. Ahora se pinta alrededor de los 467 tramos de `1772-calles-1936.json`: 4,2 m a cada lado del eje, y todo lo que quede entre el eje y una pared retirada hasta 30 m.
- **Donde el plano calzado no trae el eje**, el hueco de hasta 26 m entre dos manzanas enfrentadas también es calle, salvo que por ahí pase el agua. Cada manzana tiene además un paso de tierra de 4 m al pie. Los dos se pintan solo si conectan con la red. Son inferidos.
- **La calzada se dibuja de pared a pared**, con las diez varas (8,4 m). Antes, solo en los 4 m centrales: era la causa principal de que las calles se vieran como pasillos.
- **Más allá de lo edificado**, las calles que el plano traza entre las manzanas de cultivo son caminos de tierra.
- **Las cinco plazuelas del registro son suelo de plaza**, aunque ninguna calle las cruce. Crecen 4 m para cerrar la rendija que deja el calce.
- **Los claustros y patios de los hitos son de tierra**, igual que el paso entre la calle y una fachada retirada. Inferido: no hay fuente del piso de cada uno. El huerto de San Francisco conserva su modelo.
- **El patio es de tierra y el solar, verde.** La separación es inferida. El solar no lleva losa propia: su sombra dibujaba la línea de cada lote.
- **Ni casas ni árboles en la calle**, también los árboles silvestres y los del plano de 1936. El que atraviesa la época pierde solo el tramo de 1772. Tampoco en el agua (#977).

## Resultado

| Medida | Antes | Después |
|---|---|---|
| Casas con paredes dentro del ancho de la calle | 94 | 0 |
| Casas con techo en el núcleo de 4 m | 0 | 0 |
| Árboles con el pie en una calle | 153 | 0 |
| Casas con techo en el agua | 25 | 0 |
| Manchas de tierra que no tocan ninguna calle del plano | 16 (24.076 m²) | 0 |
| Casas a más de 5 m del suelo de calle (de 2.481) | 37 | 28 |

Puertas: `tools/techos-en-calzada-1772.mjs`, `tools/arboles-en-calzada-1772.mjs` y `tools/techos-en-agua-1772.mjs`. El «antes» de las paredes es el generador de #985; el de los árboles y el agua, los datos publicados.

## Límites

- 28 casas sueltas del campo quedan lejos de toda calle. El plano no traza el camino que llevaba a ellas, y no se inventa.
- 29 tramos tienen un error de calce demasiado grande para dibujar su calzada. Su suelo sí es de tierra.
- El calce del plano se aparta unos 19 m (rms): una calle de la orilla puede estar corrida.
- **La Plaza Mayor sigue de tierra.** Depons (1806) y Bache (1822-1823) la describen empedrada, pero son posteriores y la imagen de 1852 del repo se leyó como piso de tierra. Queda por resolver.
- El callejón que mide menos de diez varas en la realidad se dibuja igual que los demás: no hay medidas.
