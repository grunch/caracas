# El Cine Continental frente al Capitolio

T82.CINE · [#660](https://github.com/grunch/caracas/issues/660)

## Tres puertas en la avenida Sur 4

| Frente | Evidencia | Representación |
|---|---|---|
| N.º 20 · Teatro Ayacucho | Meza, p. 151 | Arco, cuatro columnas y escalinata en el punto de #374 |
| N.º 22 · Casa entre las dos salas | Inventario del IPC, pp. 28–29 | Casa baja de dos pisos con balcón, sin pin propio |
| N.º 24 · Cine Continental | Meza, p. 153, nota 288 | Cine con marquesina, ficha y marca desde 1936 |

El [inventario del IPC](https://www.academia.edu/36618563/Libertador_Construido)
fecha la inauguración el 11 de enero de 1936 y sitúa la casa entre los cines.
[Beatriz Meza Suinaga](https://es.scribd.com/document/697491205/Capitolio-Federal-de-Venezuela)
identifica las parcelas, la demolición de la casa de Martín Tovar y Tovar en 1935,
los proyectistas Guillermo Salas y Félix Aguilú y el permiso ADIML 3497-A de ese año.
[José Miguel Acosta, nota 7](https://es.scribd.com/document/462485884/el-comercio-del-cine-en-caracas-y-la-produccion-nacional-1935-a-1945-jose-acosta)
recoge el nombre Metro’s Continental en el anuncio de arrendamiento de enero de 1936.
El alias sirve para buscar el cine. No se le atribuye vigencia hasta 1946 ni se reconstruye su letrero.

## Cómo se estimó la posición

Se usan los extremos del [frente georreferenciado del Ayacucho](teatro-ayacucho-georreferencia.json),
en píxeles del mosaico DCN de 1936, a 0,5 m/px. El eje de Padre Sierra (8581,6 · 6865,4)
a La Bolsa (8518 · 7127) mide 134,6 m. El lado occidental de la manzana del Capitolio
(8590,6 · 6875,2 a 8531,5 · 7118,4) sirve de control enfrente.
La acera oeste se estima a 5,52 m del eje. Ambas etiquetas entran otros 12 m hacia la manzana.

Se mantiene el Ayacucho en (8516 · 6988). El punto del Continental (8500 · 7054)
queda unos 34 m más hacia La Bolsa, siguiendo el eje del tramo. La separación se
eligió para distinguir los carteles. La orientación hacia La Bolsa se toma como
hipótesis de ordenación, no como medición. La precisión es de cuadra. Si se toma el frente entero
como intervalo posible, el extremo más lejano está a unos 101 m del punto elegido.
La posición aproximada no sirve de referencia para dar indicaciones a otros destinos.

## Reconstrucción hipotética

El modelo conserva los dos puntos de las salas. Como distan 33,96 m, se asignaron
11 m a cada medio frente y 11,9 m al frente intermedio. La fachada mira al
Capitolio. El frente de cada parcela queda a 11 m del punto hacia la calle.
Son decisiones de dibujo. **Los planos no permiten medir los linderos.**

- La [Guía de arquitectura y paisaje](https://guiaccs.com/obras/teatro-ayacucho/)
  describe la simetría del Ayacucho, su gran arco entre dos cuerpos salientes,
  cuatro columnas y una escalinata. La luneta, los vanos laterales y las
  proporciones son interpretaciones. Se ensayaron 22 × 37 m y 14,2 m de altura.
- La casa del n.º 22 ocupa 11,9 × 19 m. Se le dio una cubierta de tejas, un
  balcón corrido y una altura de cornisa de 6,6 m para distinguirla de las salas.
  El IPC documenta su posición relativa. Su aspecto aquí es conjetural.
- El Continental ocupa 22 × 37 m. Se ensayó una composición art déco con
  remate de 15,3 m, bandas de ventanas y marquesina verde y dorada. El letrero
  identifica la sala. Ni las letras ni los colores reproducen un anuncio de época.
  La atribución del anteproyecto no prueba cómo se ejecutó la fachada.

Ambas salas tienen un vestíbulo y un volumen trasero con cubierta de zinc.
Las tres plantas sustituyen a las casas genéricas y sirven de obstáculo al
caminar. Los salientes sobre la acera quedan fuera de los rectángulos de colisión.
Se retiraron las excepciones de hito pendiente de R9 para ambos años.
La búsqueda advierte la imprecisión y excluye los tres puntos al dar indicaciones.

## Lo que cambia con el año

- **1911**. No hay rótulo del Continental ni geometría de la sala.
- **1936**. El cine ya funciona. La ficha distingue el edificio del Ayacucho y explica el alias.
- **1946**. Se mantiene el rótulo. Meza cita un permiso de modificación de Carlos Guinand
  Sandoz del 12 de diciembre de 1944. La [Fundación Arquitectura y Ciudad](https://fundaayc.com/2014/05/06/) sitúa una remodelación en 1942 y atribuye a Manuel Mujica Millán un anteproyecto ejecutado solo en parte. El issue contrapone [una reseña que indica 1942](https://banesco-prod-2019.s3.amazonaws.com/wp-content/uploads/Caracas-en-450.pdf#page=196).
  Queda por reconciliar esa fecha con el expediente. No se deduce el aspecto final de la fachada.

El plano de 1936 no subdivide la manzana y el derivado de 1946 tiene 4 m/px.
Las referencias a las aerofotografías de 1936 y 1945 (Meza, figs. 118 y 119)
y a los permisos no sustituyen sus originales a escala. Queda por contrastar
la propuesta con los expedientes y revisar cada fecha por separado. No se
redistribuyen fotografías, facsímiles ni planos de terceros.

## Comparación visual

[Antes de modelar, con las dos marcas](capturas/continental-660/rama-1936-costado.webp).
Las vistas frontales ocultan los paneles de búsqueda y fechas para ver las fachadas.

| Vista | 1936 | 1946 |
|---|---|---|
| Fachadas | ![Fachadas en 1936](capturas/continental-660/despues-1936-frente.webp) | ![Fachadas en 1946](capturas/continental-660/despues-1946-frente.webp) |
| Desde el Capitolio | ![Sur 4 en 1936](capturas/continental-660/despues-1936-costado.webp) | ![Sur 4 en 1946](capturas/continental-660/despues-1946-costado.webp) |
| Planta | ![Frente en 1936](capturas/continental-660/despues-1936-arriba.webp) | ![Frente en 1946](capturas/continental-660/despues-1946-arriba.webp) |

Para repetir las vistas con el visor en marcha y los datos de muestra instalados,
ejecutar `node tests/e2e/capturas-sur-cuatro.mjs http://localhost:5199/ /tmp/sur4`.
El script fija las cámaras y la ventana de 960 × 680. Guarda PNG, aquí convertidos a WebP.
