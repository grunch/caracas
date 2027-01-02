# Los tranvías de 1889 y de 1911

Los coches que circulan (`src/tranvias-mov/`) se modelan en Blender con `tools/tranvia/`. El eléctrico de 1911 lleva 16
pasajeros, un motorista y un cobrador, y quien camina por la ciudad puede subirse. El de caballos de 1889 lleva ocho
pasajeros, un cochero y un cobrador, y todavía no se puede subir.

## El eléctrico de 1911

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

## El de caballos de 1889

Un coche abierto de cuatro bancos, igual por los dos extremos, con dos caballos a la par. Morrison dice que tanto el Tranvía
Caracas (1882) como el Tranvía Bolívar (1885) compraron coches a John Stephenson, de Nueva York, y muestra
[cuatro fotos de la época](https://tramz.com/ve/cs/cs.html). También tienen derechos reservados: se consultaron y se enlazan.

| Qué | De dónde sale | Certeza |
| --- | --- | --- |
| Coche abierto, cuatro postes claros por costado, salpicadero claro con un panel, tablero del rótulo, cortinas recogidas, estribo corrido, techo con visera, farol encima, ruedas pequeñas | Foto de un coche del Tranvía Bolívar frente a la estación del Ferrocarril Central | Se ve en la foto |
| Dos animales a la par, uno claro y uno oscuro, con collera, anteojeras y lanza con cadena; cochero de oscuro con gorra | Foto de un coche del Tranvía Bolívar en la Plaza Bolívar, de 1893 o después; el coche es otro, belga | Se ve en la foto; la fecha es posterior al plano |
| Cobrador de pie en el estribo derecho | Foto de un coche del Tranvía Caracas en el bulevar | Se ve un hombre ahí; que sea el cobrador es supuesto |
| Trocha de 750 mm | Morrison | Documentada |
| Largo de 4,7 m, techo de 1,76 m de ancho a 2,5 m del riel | Estimado de la primera foto, con la trocha y la gente como escala | Estimado, de 15 a 20 cm de duda |
| «TRANVIA BOLIVAR» y «TRANVIA CARACAS» | El nombre de la empresa de cada línea, según los recorridos de Morrison. El rótulo de la foto no se alcanza a leer | Supuesto. La línea de La Pastora va sin rótulo: no dice de quién era |
| Crema, panel amarillo, filetes rojos, pelaje tordo y zaino | Las fotos son en blanco y negro | Ilustrativo |
| Bancos, freno, bastidor, enganche, hebillas | Equipo corriente de la época | Supuesto |
| Sombreros de hongo y de paja, mantilla, trajes oscuros y de dril | Fotos de calle de la época en Morrison | La ropa se ve; las personas son inventadas |

Las otras fotos muestran mulas en lugar de caballos. Se usaron caballos porque son los de la foto donde mejor se ve el tiro.

**El paso.** Los caballos van al paso, a 6 km/h. Cada uno tiene 21 huesos que giran en el plano del costado. `paso.py` calcula
32 cuadros de una zancada de 1,36 m: pone cada casco donde toca y resuelve la pata hacia arriba, así que el casco apoyado no
patina. El visor lee el cuadro según los metros andados, no según el reloj, y al frenar las patas vuelven al reposo.

**La punta de la línea.** El coche se queda donde llegó y los caballos pasan al otro extremo, como se hacía. El cambio no se
ve: se desvanecen de un lado y aparecen del otro. En las curvas el tiro gira sobre el enganche.

## Cómo se genera

```sh
blender -b --factory-startup --python tools/tranvia/hornear.py -- --fuente /ruta/LiberationSerif-Bold.ttf        # 1911
blender -b --factory-startup --python tools/tranvia/hornear_1889.py -- --fuente /ruta/LiberationSerif-Bold.ttf   # 1889
```

Con Blender 5.2 cada uno tarda menos de un minuto. Con el Flatpak, la tipografía del sistema está en `/run/host/fonts/`. `--blend
copia.blend` guarda además la escena para mirarla.

- `medidas.py` las medidas y quién va en cada puesto. `taller.py` las formas (tubos, tornos, chapas). `coche.py` el coche.
  `gente.py` las figuras.
- `hornear.py` reduce las figuras, calcula cuánto cielo ve cada vértice y escribe en `src/tranvias-mov/modelo/`:

- Lo de 1889: `medidas_1889.py`, `coche_1889.py` y `gente_1889.py` hacen lo mismo para ese coche. `caballo.py` esculpe el
  cuerpo y pinta el pelaje punto por punto, `arnes.py` hace el arnés, la lanza y las riendas, y `paso.py` el esqueleto.

| Archivo | Cuándo se ve | Triángulos | Peso |
| --- | --- | --- | --- |
| `cerca.pak` | a menos de 34 m (11 m en calidad liviana) | 127 000 | 695 KiB |
| `media.pak` | hasta 190 m (80 m) | 26 000 | 196 KiB |
| `caballos-cerca.pak` | como `cerca.pak` | 128 000 | 748 KiB |
| `caballos-media.pak` | como `media.pak` | 22 000 | 175 KiB |
| `modelos.js` (por código) | más lejos, o si falla la descarga | menos de 2500 | — |
| `datos.js`, `datos-1889.js` | las medidas y los puestos libres que lee el visor | | |

El coche va en dos mallas. «Coche» es igual por los dos extremos. «Frente» (la pértiga, los respaldos reversibles y la gente)
da media vuelta al final de la línea, así que el coche no tiene que desaparecer para cambiar de sentido.

Como se mueve, no entra en el mapa de sombras de la ciudad, que se guarda. `material-detalle.js` calcula la sombra de su
techo sobre la gente y la del coche sobre la calle; las sombras de las casas sí las recibe.

En 1889 hay una tercera malla, «Tiro»: los caballos, su arnés, la lanza y las riendas. El tiro y «Frente» se desvanecen en las
puntas; el coche no.

## Subirse

Solo a pie y en 1911. El aviso ofrece lo que se puede hacer desde donde estás:

- **Lejos de la vía:** dice a cuánto pasa y hacia dónde.
- **A menos de 9 m de la vía:** «Parar el tranvía aquí». Si el coche está a más de 160 m, o ya pasó, aparece a 70 m; si no,
  sigue desde donde está. Frena, espera 20 segundos y continúa.
- **A menos de 3 m del coche:** «Subir al tranvía», parado o en marcha, cuando ya bajó el modelo con asientos.
- **A bordo:** se mira arrastrando, `A` y `D` cambian entre los seis puestos libres y se baja en cualquier momento.

`E` hace la acción del aviso; en el teléfono se tocan los botones. No para en los últimos 50 m de la línea, donde el plano
la corta y el coche se desvanece. Con «reducir movimiento» y en calidad mínima no hay tranvías.
