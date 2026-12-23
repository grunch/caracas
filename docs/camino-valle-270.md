# El camino de El Valle en 1772, 1889, 1911 y 1936 (#270)

Lectura comparada de la salida al sur, hacia El Valle, en los planos del catálogo. Responde lo que dejaban pendiente
[`caminos-avenidas-evidencia.md`](caminos-avenidas-evidencia.md) («Comparar el eje del “Camino del Valle” de 1889 con
la calle del tranvía de 1911 y con el eje de 1772») y [`caminos-1889.md`](caminos-1889.md) («el doble trazo se
confunde con el cerco de la estación»). **No cambia el sitio**: ningún plano permite dibujar el camino sin elegir un
lugar que los otros contradicen (§ Por qué no se dibuja).

Coordenadas en píxeles del mosaico de 1936 (0,5 m por píxel). Las cifras las recalcula
[`tests/unit/camino-valle-270.test.js`](../tests/unit/camino-valle-270.test.js) desde las secciones de abajo; la ficha
del elemento `camino:el-valle` está en [`evidencias/caminos-avenidas.json`](evidencias/caminos-avenidas.json).

## Fuentes

| Plano | Enlace | Calce |
|---|---|---|
| 1772, trazo L1772-0084 del registro | [PARES](https://pares.cultura.gob.es/ParesBusquedas20/catalogo/description/26112) | `tools/geo/referencias/1772-calles-1936.json`, banda 12,68 m; inspeccionado y no aprobado para generar |
| 1889, Vicente S. Mestre | [Wikimedia Commons (BnF)](https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg) | `fuentes/derivados/1889/calzado.json`: p90 13,11 m dejando uno fuera |
| 1911, Razetti | [Princeton](https://maps.princeton.edu/catalog/princeton-05741v14j) | `fuentes/derivados/1911/calzado.json`: p90 12,19 m dejando uno fuera |
| 1936, DCN | [archive.org](https://archive.org/details/WCWdb_18053) | es el mosaico base |

## 1889: el doble trazo es la vía

El rótulo «Camino del Valle» va **entre** las dos líneas de un doble trazo. Ese trazo sale en curva de la calle del
puente n.º 14 (hacia (9294, 10000)), baja al sureste por el lado suroeste del cerco de la «Estación del Ferrocarril
del Valle» y, en la esquina sur del cerco (9521, 10159), se junta con la calle del puente n.º 15. Juntas siguen al
sur-sureste hasta el marco de la hoja, que pasa unos 8 m más al sur.

Perfiles perpendiculares al tramo recto, cada 20 px, sobre el plano calzado (píxeles con gris < 130; se toman las dos
líneas a unos ±10 px del eje y se dejan fuera las letras, que quedan entre ellas):

| Línea del noreste (cerco) | Línea del suroeste | Ancho |
|---|---|---:|
| (9351,7; 10052,4) | (9341,4; 10070,4) | 10,4 m |
| (9369,0; 10062,4) | (9358,8; 10080,1) | 10,2 m |
| (9386,6; 10071,9) | (9376,8; 10089,0) | 9,9 m |
| (9404,1; 10081,6) | (9394,1; 10099,0) | 10,0 m |
| (9421,4; 10091,6) | (9411,5; 10108,9) | 10,0 m |
| (9438,9; 10101,4) | (9428,9; 10118,7) | 10,0 m |
| (9456,5; 10110,9) | (9446,4; 10128,5) | 10,1 m |
| (9491,0; 10131,1) | (9481,3; 10148,0) | 9,7 m |
| (9508,6; 10140,6) | (9499,0; 10157,3) | 9,6 m |
| (9526,1; 10150,3) | (9516,5; 10167,0) | 9,6 m |

Dos líneas paralelas a 9,6–10,4 m, con el rótulo dentro, son el signo de camino del plano (el «Camino viejo de la
Guaira» se dibuja igual, a unos 8 m). Que la línea del noreste sea también el cerco de la estación no impide separar
la vía: es su orilla. Corrige lo que decía [`caminos-1889.md`](caminos-1889.md).

## 1911: la calle de El Portachuelo

El plano de Razetti no rotula el camino. Del puente de Hierro sale al sur la calle con la línea roja del tranvía, que
pasa entre las casas de Roca y Tarpella y sigue por El Portachuelo. Al sur de las casas el plano dibuja solo la orilla
oeste, en negro, y la línea roja donde iría la orilla este; no hay otra línea. Por filas cada 20 px (negro: R, G y B
< 110; rojo: R > 140, G < 110):

| y | Orilla negra | Línea roja | Medio |
|---:|---:|---:|---:|
| 10160 | 9632,0 | 9647,5 | 9639,8 |
| 10200 | 9614,0 | 9630,0 | 9622,0 |
| 10240 | 9597,0 | 9615,0 | 9606,0 |
| 10280 | 9584,0 | 9603,5 | 9593,8 |
| 10320 | 9573,5 | 9594,5 | 9584,0 |
| 10360 | 9572,0 | 9589,0 | 9580,5 |
| 10400 | 9566,5 | 9585,5 | 9576,0 |
| 10440 | 9565,5 | 9585,0 | 9575,3 |
| 10480 | 9568,5 | 9585,0 | 9576,8 |
| 10520 | 9572,5 | 9588,5 | 9580,5 |
| 10540 | 9574,0 | 9591,0 | 9582,5 |

(El test trae las veinte filas; aquí, una de cada dos.) De 8 a 10 m entre las dos líneas. La línea roja es el eje del
tranvía de 1911 que el sitio ya dibuja (`src/hitos/datos/tranvias-vias.js`, el que termina en (9590, 10558)): el medio
queda a 3,5–5,2 m de él. Al sur de y 10555 el plano deja de dibujar.

## 1936: la calle junto al rótulo «El Portachuelo»

En el mosaico, la calle que baja de Roca Tarpeya hacia El Peaje es una banda clara entre dos orillas finas. Por
filas, con la media de cinco filas de gris (banda ≥ 245 de al menos 10 px y el mínimo de cada lado a menos de 6 px):

| y | Orilla oeste | Orilla este | Medio | Ancho |
|---:|---:|---:|---:|---:|
| 10360 | 9664 | 9684 | 9674,0 | 10,0 m |
| 10420 | 9653 | 9671 | 9662,0 | 9,0 m |
| 10440 | 9652 | 9669 | 9660,5 | 8,5 m |
| 10460 | 9651 | 9667 | 9659,0 | 8,0 m |
| 10480 | 9652 | 9667 | 9659,5 | 7,5 m |
| 10500 | 9653 | 9668 | 9660,5 | 7,5 m |
| 10520 | 9654 | 9671 | 9662,5 | 8,5 m |

En y 10380 y y 10400 la banda clara no llega a 10 px (cruza el borde de una casa) y no se usaron. Que sea el camino de
El Valle es una inferencia por el rumbo: el plano no lo rotula así.

## Comparación

| Qué | Cifra | Cómo |
|---|---|---|
| Calle de 1911 contra la de 1936, de y 10360 a y 10520 (nueve filas de 1911) | de 41 a 46 m, siempre al oeste | distancia de cada medio de 1911 a la poligonal de los medios de 1936 |
| Calle de 1911 contra el eje de 1772 (L1772-0084), de y 10160 a y 10378, donde termina el de 1772 | de 1,3 a 13,2 m | distancia de cada medio de 1911 al eje |
| Calle de 1936 contra el eje de 1772, en y 10360 | 34 m | ídem |
| Punto de control más cercano del calce de 1889, para los medios de 1889 | de 427 a 467 m; ninguno al sur de y 9232 en ±800 px | `tools/geo/gcp/calce-1889-bnf-mestre.json` |
| Punto de control más cercano del calce de 1911, para los medios de 1911 | de 221 a 379 m | `tools/geo/gcp/calce-1911-princeton-plano-de-caracas-razetti.json` |

El camino de 1889 y la calle de 1911 no se pueden comparar tramo a tramo: el de 1889 termina en el marco de su hoja
(hacia y 10180), y lo que sí se ve en los dos, el cruce de las calles de los dos puentes, queda en (9521, 10159) en el
plano de 1889 y hacia (9650, 9980) en el de 1911, unos 110 m aparte. Los dos lugares salen de un calce que extrapola
centenares de metros más allá de su último punto de control.

## Por qué no se dibuja

- **En 1889** el doble trazo se lee bien, pero su lugar es una extrapolación del calce (el punto de control más
  cercano está a unos 430 m, al otro lado del Guaire) y no hay un segundo plano que lo confirme, que fue la condición
  para dibujar el camino de Sabana Grande de 1843 fuera de su calce ([`caminos-1843.md`](caminos-1843.md)).
- **En 1911** la calle queda de 41 a 46 m al oeste de la de 1936. El de 1936 es el mosaico base, y el de 1911 tiene su punto de control más cercano a más de
  220 m. El eje de 1772 cae con el de 1911 (a 13 m o menos), pero ese trazo tampoco está aprobado y su banda es de
  12,68 m: dos calces que extrapolan pueden errar hacia el mismo lado. Ninguna fuente dice cuál acierta.
- **En 1936** es una calle del plano entre manzanas, y el sitio ya la deja libre.

**Afecta también al tranvía de 1911** (#274): su línea de El Portachuelo sale del mismo calce, así que en el sitio
corre unos 40 m al oeste de la calle de 1936 (a 36,5–42 m de los medios de 1936). No se corrige aquí.

## Qué haría falta

Un punto de control al sur del Guaire en los calces de 1889 y de 1911: un cruce de calles o un puente que los dos
planos y el de 1936 dibujen (por ejemplo, el cruce de las calles de los puentes de Hierro y de Sucre al sur del río).
Cambiar un calce cambia un paso de `tools/datos-pasos.mjs` y obliga a regenerar y publicar los datos de todas las
épocas: lo tiene que coordinar quien regenera los datos. Con ese calce, el camino de 1889 y la calle de 1911 se
pueden volver a medir con las mismas secciones de este documento.

## Prueba local de los cruces al sur del Guaire

El catálogo de evidencias conserva ahora las polilíneas de los medios de los 10 perfiles de 1889, los 20 de 1911 y los 7 de 1936. Los tramos siguen como no medibles para la red. Son lecturas del signo del plano en las coordenadas del calce de cada corte. La distancia entre las dos líneas de tinta no acredita el ancho real de la calle.

Repetir con `.venv/bin/python -m tools.geo.calce_valle`. Tomé los siguientes centros aproximados en los recortes de las [tres fuentes](#fuentes). Las correspondencias son hipótesis, especialmente el encuentro occidental junto a Buenos Aires. La calzada y la línea del tranvía tienen anchos y centros distintos.

| Hoja | Cruce candidato sobre el calce | Posible homólogo en 1936 | Error dejando el cruce fuera |
|---|---|---|---:|
| Mestre, 1889 | (9558, 10170), extremo oriental junto al marco | (9638, 10124) | 49,17 m |
| Razetti, 1911 | (9601, 9929), calle del este | (9638, 10124) | 43,50 m |
| Razetti, 1911 | (9676, 10060), curva de Tarpella | (9700, 10210) | 25,66 m |
| Razetti, 1911 | (9394, 9820), giro junto a Buenos Aires | (9372, 9970) | 57,00 m |

Se invierte el calce actual para volver del TIFF calzado al original. Se ensaya una nueva transformación de placa delgada con los controles actuales y los candidatos de cada año. Se mantiene el suavizado y no se descartan controles existentes. Se calcula para cada punto la distancia a su predicción al excluirlo. El ensayo conserva la salida en memoria.

| Año | Controles iniciales | RMS antes → ensayo | p90 antes → ensayo | Máximo antes → ensayo |
|---|---:|---:|---:|---:|
| 1889 | 481 | 7,81 → 8,13 m | 13,11 → 13,18 m | 19,14 → 49,17 m |
| 1911 | 752 | 6,89 → 7,85 m | 12,19 → 12,52 m | 19,58 → 58,24 m |

Los cuatro candidatos superan individualmente los 20 m que las fichas de calce usan para depurar puntos automáticos. Aceptarlos como anclas manuales empeora también los dos RMS. Se descarta este ajuste y se conserva la contradicción. Hace falta una referencia independiente al sur de la curva para ubicar el camino y la vía de El Portachuelo. No se alteran el paquete ni las vías dibujadas.
