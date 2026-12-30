# La figura y la plaza

[Control del piloto](piloto.md) · [Fichas de los frentes y planos](../evidencias/referencias-visuales.json) · [Cronología de La Torre](../referencias-visuales.md)

Estas láminas guían las siluetas y las relaciones de tamaño. Las distancias en píxeles se leen
en las copias del release `datos-2026-12-30-76f9f5f`, desde la esquina superior izquierda.
Son aproximaciones visuales. Una prenda pintada aporta una forma posible, no la frecuencia de uso
en la población. La perspectiva impide trasladar a metros la comparación de planos distintos.

## Lámina A · Puestos y siluetas

<img src="https://grunch.github.io/caracas/fotos/1853-commons-plaza-mayor-pissarro.webp" width="405" alt="Toldos inclinados, figura sentada y jinete con prenda holgada y sombrero">

[Camille Pissarro, 1852–1854](https://commons.wikimedia.org/wiki/File:Plaza_Mayor,_Caracas_-_Camille_Pissarro.jpg).
[Dominio público según la ficha](../../fuentes/imagenes/1853-commons-plaza-mayor-pissarro/ficha.json).
La copia de 900 × 1110 muestra un ala que sobresale del rostro, mangas amplias, una figura
sentada bajo la lona y mercancía baja. Comparar el contorno exterior en sombra. Evitar copiar
la pose del jinete a un caminante o generalizar el rojo de su ropa.

El [grabado atribuido a 1852](../../fuentes/imagenes/1852-facebook-mercado-plaza-mayor/ficha.json)
carece de autor, URL recuperable y licencia verificados. Usar solo las
[notas del catálogo](../../fuentes/imagenes/README.md#L103-L119) para contrastar tenderetes y galerías.
La posición de cada puesto y la ropa de 1772 siguen abiertas.

## Lámina B · Paseo y proporciones

![Paseantes al pie del monumento, faroles y Catedral](https://grunch.github.io/caracas/fotos/1910-commons-plaza-bolivar.webp)

[Autor desconocido, Archivo Fundación Fotografía Urbana, 1910](https://commons.wikimedia.org/wiki/File:Plaza_Bol%C3%ADvar_de_Caracas,_1910_Autor_desconocido_Archivo_Fotograf%C3%ADa_Urbana.jpg).
[Dominio público según la ficha](../../fuentes/imagenes/1910-commons-plaza-bolivar/ficha.json).
En la copia de 668 × 461, comparar la pareja cercana al centro con las figuras del fondo.
En torno a x = 230, el ala queda cerca de y = 270 y la suela cerca de y = 435.
La altura aparente ronda 165 px, incluida la prenda de cabeza. Ensayar una figura de esa escala
en pantalla. Deben leerse el ala, la separación de las piernas y el borde del saco. Comprobar
también la caída de la falda clara a la derecha y la diferencia de dirección de las miradas.
No fijar color de tela, espesor de suela ni forma de los cierres a partir de esta imagen.

## Lámina C · Faroles, postura sentada y suelo

![Farol ornamentado a la derecha, personas sentadas en las gradas y pavimento en damero](https://grunch.github.io/caracas/fotos/1917-commons-estatua-de-bolivar-bain.webp)

[Bain News Service, ca. 1915–1920](https://commons.wikimedia.org/wiki/File:Caracas_--_Statue_of_Bolivar_LOC_14539793463.jpg).
[Dominio público según la ficha](../../fuentes/imagenes/1917-commons-estatua-de-bolivar-bain/ficha.json).
En la copia de 1024 × 736, el farol del primer plano va aproximadamente de y = 170 a 632.
La persona de su derecha, de y = 505 a 615. El cociente aparente cercano a cuatro ayuda a
encuadrar la toma. La diferencia de profundidad impide usarlo como cota. Buscar brazos curvos,
huecos en los adornos, base opaca, ramas que recortan el cielo y alternancia de piezas del piso.
Las guirnaldas corresponden a esta escena. Las figuras están sentadas en gradas, de modo que
solo sirven para estudiar rodillas, manos y caída de la tela. Falta documentar el banco.

## Decisiones por corte

Los identificadores de plano y fachada remiten a la [matriz de fuentes, derechos y límites](../evidencias/referencias-visuales.json).
Consultar las fuentes restringidas únicamente como referencia.

| Año | Mercado o jardín y personas | La Torre y límite de la reconstrucción |
|---|---|---|
| 1772 | Tierra y uso de mercado en el modelo. La lámina A es posterior. Mantener hipotéticos ropa, calzado y reparto. | `agi` sitúa la manzana. Sin alzado verificado. No reproducir la hoja de PARES. |
| 1843 | Contrastar toldos, sombreros y cestas con A. La fecha del grabado es posterior al corte. | `jesurun` fija contorno. Plano en dominio público según la matriz. El alzado sigue genérico. |
| 1889 | Jardín con copas y faroles. La [foto atribuida a 1880](../../fuentes/imagenes/1880-monedas-plaza-bolivar/ficha.json) podría ser de 1890, sin licencia comprobada. Evitar anticipar el damero o uniformar el vestuario con B. | `mestre` ubica el frente. Plano en dominio público según la matriz. Sin propietario deducible del dibujo. |
| 1911 | B guía el paseo. C apoya el damero como aproximación cercana, sin fechar su instalación. | `razetti` y `escofet`. Chaflán interpretado. Sin licencia comprobada para el grabado. |
| 1936 | Revisar faroles y rejas con C y la [vista atribuida a 1930](../../fuentes/imagenes/1930-eltroudi-esquina-plaza-bolivar/ficha.json). Localización dudosa, derechos sin verificar. Falta una serie de ropa contemporánea. | `dcn36`, `registro` y `hotel`. Curva y comercio según el estudio, con foto de 1939 sin licencia comprobada. |
| 1946 | El modelo prolonga el jardín de 1936. Evitar convertir la continuidad de arbolado, banco o ropa en certeza. | `dcn46` restringido. Hotel por continuidad. La vista `gradillas` de 1950 es posterior y tiene atribución dudosa. |

## Lámina de control del modelo

Medidas nominales en metros del [modelo](../../src/hitos/plaza-bolivar-modelo.js) y los
[apoyabrazos](../../src/graficos/comercios.js). Son decisiones de construcción revisables.

| Elemento | Lectura del modelo | Control en V03–V07 |
|---|---|---|
| Asiento | Cuatro listones de 3 × 0,09 × 0,10. Separación entre ejes 0,13. Cara superior 0,65 + 0,045 = 0,695. | Probar dos tallas de perfil antes de animar. Revisar que los pies apoyan sin estirar las piernas. |
| Respaldo y brazos | Respaldo centrado a 1,10. Brazos a 0,94 sobre soportes separados 2,30. | Comprobar articulación de hombro y codo. El usuario sentado debe mirar hacia el paso libre. |
| Aros y listones | El adorno del fuste y la veta de cada tabla pertenecen a piezas distintas. | Verificar el contorno a contraluz y la orientación local al girar los ocho bancos. Sin patrón de herraje acreditado. |
| Farol | Centro de los globos laterales a 3,80, central a 4,50. | Repetir la lectura de C con cámara equivalente. Conservar el hueco entre brazos al simplificar. |
| Copa | Parámetro de tamaño 3,1 en 1889, 4,3 en 1911 y 4,9 en 1936 según [la etapa](../../src/hitos/plaza-bolivar-datos.js). | Ver cielo y torre entre ramas. El parámetro no mide el diámetro botánico ni identifica la especie. |
| Losa | Retícula nominal de 2 m y planos alternos de 1,98 m desde el corte de 1911. | Contrastar escala y dirección con C. No confundir el tamaño de la pieza de dibujo con una medición histórica. |

Para cada corte guardar la fuente consultada, hipótesis, cámara y revisión del modelo.
Si una nueva fuente contradice una proporción, actualizar primero la ficha y repetir las vistas
de pie, de perfil y sentado. Evitar deducir el tono de la piel, la ocupación o la procedencia
de una persona por su vestimenta.
