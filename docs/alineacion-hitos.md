# La alineación de los hitos con su calle (#961)

`node tools/alineacion-hitos.mjs` compara cada hito con las casas de su mismo frente, en cada época en que está en pie.

| Falla | Qué quiere decir |
| --- | --- |
| `sale` | la planta pasa más de 0,5 m de la línea de fachada, hacia la calle |
| `hundido` | el punto más cercano a la calle queda más de 0,5 m detrás de la línea |
| `calzada` | la planta entra en los 4 m de calzada que dibuja el sitio |
| `casa delante` | hay casas genéricas entre el hito y el eje de la calle |

## Cómo se mide

Cada metro del eje se traza una perpendicular y se anota a qué distancia empiezan el hito y las casas de su lado. La
línea de fachada es la mediana de las casas vecinas. Si en el tramo no hay al menos 4 m de casas, se toma la del tramo que sigue
derecho. Los ejes son los de la referencia de 1772 para 1772 y los del plano de 1936 para las épocas siguientes. El eje
es solo una regla: su error de calce no cambia `sale` ni `hundido`, pero sí `calzada`.

## Frentes que fallaban al crearla

Datos `datos-2026-12-21-c00660c`. Un frente puede tener más de una falla.

| Época | Frentes | Salen | Hundidos | En la calzada | Con casas delante |
| --- | --- | --- | --- | --- | --- |
| 1772 | 29 | 8 | 15 | 4 | 2 |
| 1843 | 59 | 14 | 29 | 17 | 16 |
| 1889 | 106 | 22 | 41 | 28 | 14 |
| 1911 | 120 | 25 | 54 | 33 | 18 |
| 1936 | 137 | 26 | 64 | 34 | 13 |
| 1946 | 181 | 30 | 80 | 38 | 20 |

## Qué no dice

- **Un hundido puede ser correcto**: un atrio, una plazuela o un jardín. La puerta no lo sabe; hace falta una fuente.
- **Un hito que ocupa varias cuadras** (el Capitolio, el Hospital Vargas) cruza el eje de 1936 por decenas de metros. Queda registrado como `calzada`, pero puede ser un eje que en realidad termina en su recinto.
- **Las plazas** (`transitable`) no se miden: no tienen fachada.
- **1578** no se mide: no hay ejes de calle de esa época.
- De 1843 en adelante, donde la calle de la época no coincide con la de 1936, `calzada` puede ser falsa.
- Solo mira el punto de la planta más cercano a la calle: una fachada quebrada puede tener partes más hundidas.
- No corre en el CI, igual que las demás puertas que necesitan los datos completos.
