# El tranvía eléctrico de 1911

El coche que circula en 1911 (`src/tranvias-mov/`) se modela en Blender con `tools/tranvia/`. Lleva 16 pasajeros, un
motorista y un cobrador, y quien camina por la ciudad puede subirse.

## Qué coche es

El n.º 35 de Tranvías Eléctricos de Caracas: abierto, de ocho bancos, igual por los dos extremos, sobre un bastidor de
dos ejes. La referencia es la foto de fábrica de *Brill Magazine* (febrero de 1910, p. 53), que reproduce
[Allen Morrison](https://tramz.com/ve/cs/cs.html). Corresponde al pedido de 1909 a J. G. Brill, números 35 a 37. Morrison
dice que esos coches repiten las dimensiones y el diseño de los anteriores, así que el modelo vale para la flota de 1911.

Las fotos de la colección Morrison tienen derechos reservados: se consultaron y se enlazan, pero no están en el repositorio
ni se usaron como textura.

| Qué | De dónde sale | Certeza |
| --- | --- | --- |
| Postes, mamparos, costados de los bancos, linternón de siete ventanas, estribo, salpicadero, farol, freno, bastidor | Foto de fábrica del n.º 35 | Se ve en la foto |
| «TRANVIAS ELECTRICOS de CARACAS.» y el 35 en los costados y el frente | La misma foto | Se lee en la foto; el tipo de letra es parecido, no el mismo |
| Trocha de 1067 mm | Morrison | Documentada |
| Largo de 7,7 m, ancho, alturas | Estimado de la foto, con 31 pulgadas entre bancos como escala; da 6 pies entre ejes | Estimado, unos 10 cm de duda |
| Azul del frente, madera barnizada, techo claro | Una postal coloreada a mano del coche 2 | Ilustrativo |
| Números 15, 27, 31, 12 y 2 en las otras líneas | Otras fotos de coches de este diseño en Morrison | El número existió; la línea en la que se pone es arbitraria |
| Controlador, campana, bombillos, resortes, interior de las plataformas | Equipo corriente de la época | Supuesto |
| Trajes oscuros y de dril, canotier, panamá, gorra de uniforme, vestidos claros, sombreros anchos | Fotos de la inauguración (enero de 1907) y de calle en Morrison | La ropa se ve; las personas son inventadas |

El tranvía de caballos de 1889 sigue siendo el modelo sencillo hecho por código: no hay una foto comparable de esos coches.

## Cómo se genera

```sh
blender -b --factory-startup --python tools/tranvia/hornear.py -- --fuente /ruta/LiberationSerif-Bold.ttf
```

Con Blender 5.2 tarda menos de un minuto. Con el Flatpak, la tipografía del sistema está en `/run/host/fonts/`. `--blend
copia.blend` guarda además la escena para mirarla.

- `medidas.py` las medidas y quién va en cada puesto. `taller.py` las formas (tubos, tornos, chapas). `coche.py` el coche.
  `gente.py` las figuras.
- `hornear.py` reduce las figuras, calcula cuánto cielo ve cada vértice y escribe en `src/tranvias-mov/modelo/`:

| Archivo | Cuándo se ve | Triángulos | Peso |
| --- | --- | --- | --- |
| `cerca.pak` | a menos de 34 m (11 m en calidad liviana) | 127 000 | 695 KiB |
| `media.pak` | hasta 190 m (80 m) | 26 000 | 196 KiB |
| `modelos.js` (por código) | más lejos, o si falla la descarga | menos de 2500 | — |
| `datos.js` | las medidas y los puestos libres que lee el visor | | |

El coche va en dos mallas. «Coche» es igual por los dos extremos. «Frente» (la pértiga, los respaldos reversibles y la gente)
da media vuelta al final de la línea, así que el coche no tiene que desaparecer para cambiar de sentido.

Como se mueve, no entra en el mapa de sombras de la ciudad, que se guarda. `material-detalle.js` calcula la sombra de su
techo sobre la gente y la del coche sobre la calle; las sombras de las casas sí las recibe.

## Subirse

Solo a pie y en 1911. El aviso ofrece lo que se puede hacer desde donde estás:

- **Lejos de la vía:** dice a cuánto pasa y hacia dónde.
- **A menos de 9 m de la vía:** «Parar el tranvía aquí». Si el coche está a más de 160 m, o ya pasó, aparece a 70 m; si no,
  sigue desde donde está. Frena, espera 20 segundos y continúa.
- **A menos de 3 m del coche:** «Subir al tranvía», parado o en marcha, cuando ya bajó el modelo con asientos.
- **A bordo:** se mira arrastrando, `A` y `D` cambian entre los seis puestos libres y se baja en cualquier momento.

`E` hace la acción del aviso; en el teléfono se tocan los botones. No para en los últimos 50 m de la línea, donde el plano
la corta y el coche se desvanece. Con «reducir movimiento» y en calidad mínima no hay tranvías.
