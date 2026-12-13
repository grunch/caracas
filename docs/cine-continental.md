# El Cine Continental frente al Capitolio

T82.CINE · [#660](https://github.com/grunch/caracas/issues/660)

## Tres puertas en la avenida Sur 4

| Frente | Evidencia | Representación |
|---|---|---|
| N.º 20 · Teatro Ayacucho | Meza, p. 151 | Sigue en el punto de #374 |
| N.º 22 · Casa entre las dos salas | Inventario del IPC, pp. 28–29 | Se conserva el espacio entre los rótulos. Sin linderos ni pin propio |
| N.º 24 · Cine Continental | Meza, p. 153, nota 288 | Marca propia y ficha desde 1936 |

El [inventario del IPC](https://www.academia.edu/36618563/Libertador_Construido)
fecha la inauguración el 11 de enero de 1936 y sitúa la casa entre los cines.
[Beatriz Meza Suinaga](https://es.scribd.com/document/697491205/Capitolio-Federal-de-Venezuela)
identifica las parcelas, la demolición de la casa de Martín Tovar y Tovar en 1935,
los proyectistas Guillermo Salas y Félix Aguilú y el permiso ADIML 3497-A de ese año.
[José Miguel Acosta, nota 7](https://es.scribd.com/document/462485884/el-comercio-del-cine-en-caracas-y-la-produccion-nacional-1935-a-1945-jose-acosta)
recoge el nombre Metro’s Continental en el anuncio de arrendamiento de enero de 1936.
El alias sirve para buscar el cine. No se le atribuye vigencia hasta 1946 ni se reconstruye su letrero.

## Cómo leer el punto

Se usan los extremos del [frente georreferenciado del Ayacucho](teatro-ayacucho-georreferencia.json),
en píxeles del mosaico DCN de 1936, a 0,5 m/px. El eje de Padre Sierra (8581,6 · 6865,4)
a La Bolsa (8518 · 7127) mide 134,6 m. El lado occidental de la manzana del Capitolio
(8590,6 · 6875,2 a 8531,5 · 7118,4) sirve de control enfrente.
La acera oeste se estima a 5,52 m del eje. Ambas etiquetas entran otros 12 m hacia la manzana.

Se mantiene el Ayacucho en (8516 · 6988). El punto del Continental (8500 · 7054)
queda unos 34 m más hacia La Bolsa, siguiendo el eje del tramo. La separación se
eligió para distinguir los carteles. La orientación hacia La Bolsa se toma como
hipótesis de ordenación, no como medición. No se interpolaron anchos ni se repartió
la cuadra en lotes iguales. La precisión es de cuadra. Si se toma el frente entero
como intervalo posible, el extremo más lejano está a unos 101 m del punto elegido.
La posición aproximada no sirve de referencia para dar indicaciones a otros destinos.

## Lo que cambia con el año

- **1911**. No hay rótulo del Continental ni geometría de la sala.
- **1936**. El cine ya funciona. La ficha distingue el edificio del Ayacucho y explica el alias.
- **1946**. Se mantiene el rótulo. Meza cita un permiso de modificación de Carlos Guinand
  Sandoz del 12 de diciembre de 1944. La [Fundación Arquitectura y Ciudad](https://fundaayc.com/2014/05/06/) sitúa una remodelación en 1942 y atribuye a Manuel Mujica Millán un anteproyecto ejecutado solo en parte. El issue contrapone [una reseña que indica 1942](https://banesco-prod-2019.s3.amazonaws.com/wp-content/uploads/Caracas-en-450.pdf#page=196).
  Queda por reconciliar esa fecha con el expediente. No se deduce el aspecto final de la fachada.

El plano de 1936 no subdivide la manzana y el derivado de 1946 tiene 4 m/px.
Las referencias a las aerofotografías de 1936 y 1945 (Meza, figs. 118 y 119)
y a los permisos no sustituyen sus originales a escala. Para modelar se necesitan
linderos, fondo y alturas comprobables, sin proyectar una vista posterior sobre ambos años.
Se registran los dos límites R9. Todas las fuentes externas se citan para consulta.
No se redistribuyen fotografías, facsímiles ni planos de terceros.

## Comparación visual

[Antes, desde el Capitolio en 1936](capturas/continental-660/base-1936-costado.webp).
La arquitectura de fondo es genérica en todas las capturas. La ficha identifica
la Casa n.º 22 entre ambas salas sin adjudicarle una de esas construcciones.

| Vista | 1936 | 1946 |
|---|---|---|
| Desde el Capitolio | ![Sur 4 en 1936](capturas/continental-660/rama-1936-costado.webp) | ![Sur 4 en 1946](capturas/continental-660/rama-1946-costado.webp) |
| Planta | ![Frente en 1936](capturas/continental-660/rama-1936-arriba.webp) | ![Frente en 1946](capturas/continental-660/rama-1946-arriba.webp) |

Cámaras de comparación con color y nombres activos, sombras apagadas y ventana
de 960 × 680. Desde el Capitolio se usó `{x:-230,z:91,dist:155,yaw:1.6,pitch:0.6}`.
En planta se usó `{x:-230,z:77,dist:155,yaw:0,pitch:1.38}`. El encuadre deja
las etiquetas fuera del panel de épocas.
