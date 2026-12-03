# Los complejos industriales: matadero de San Martín, matadero de El Empedrado y Cervecería Nacional

Issues [#361](https://github.com/grunch/caracas/issues/361), [#362](https://github.com/grunch/caracas/issues/362) y
[#363](https://github.com/grunch/caracas/issues/363). Hitos en `src/hitos/datos/industria.js` (modelo en
`src/hitos/industria-modelo.js`); marcas y fichas en `src/industria-datos.js`; pruebas en `tests/unit/industria.test.js`.

## Cómo se leyeron las huellas

Los planos de 1889 (Mestre, BnF, 1:5.000) y de 1911 (Razetti, Princeton, 1:10.000) ya están calzados al mosaico de 1936
en `fuentes/derivados/<año>/calzado.tif`, con su recorte en `calzado.json`: una huella se lee directo en píxeles del
mosaico (0,5 m por píxel). Error del calce, dejando un punto fuera: RMS 7,64 m en 1889 y 6,71 m en 1911 (p90 12,04 m).
Las manchas rojas de Razetti se midieron con una máscara de color sobre el calce (rectángulo mínimo de cada mancha); el
anillo de Mestre, superponiendo el polígono al plano. Todas las coordenadas van en píxeles del mosaico.

## Matadero viejo de San Martín (#361) · 1889 y 1911

| Etapa | Fuente | Qué dibuja |
|---|---|---|
| 1889 | Mestre, n.º 34 «Matadero» | Crujías alrededor de un patio, abiertas por el norte con un cuerpo suelto; saliente al patio en el lado sur. Al norte, el n.º 33 «Mercado de ganados». |
| 1911 | Razetti, n.º 45 «Antiguo Matadero.—E. 8, esquina San Martín» | Anillo rojo cerrado alrededor del patio; centro de la mancha en (10.319 · 8.243), rectángulo mínimo de 122,5 × 129,1 m. |
| 1936 | DCN | El Nuevo Circo en el mismo solar (hito `nuevo-circo`, desde 1936). |

- Recinto: 126 × 124 m con el eje del damero, centrado en (10.355 · 8.246), leído en Mestre. Se usa el mismo en 1911:
  Razetti lo dibuja unos 18 m al oeste, a la mitad de escala.
- Crujías de 13–14 m (Mestre). En 1889 el lado norte es un cuerpo de 46 m; en 1911, una crujía entre las laterales.
- Fuentes escritas: Fundación Arquitectura y Ciudad, «1916• Demolición del Matadero de San Martín»
  (<https://fundaayc.com/2016/04/11/1916-demolicion-del-matadero-de-san-martin/>): ocupaba «el terreno ubicado entre las
  esquinas San Martín, San Roque, San Mateo y Urdaneta de Santa Rosalía»; refaccionado por el «Decreto del Ejecutivo
  Venezolano del 25 de junio de 1893»; demolición en 1916. La misma fundación, en «1902• Nuevo Matadero de Caracas»
  (<https://fundaayc.com/2016/02/29/1902-nuevo-matadero-de-caracas/>), dice que el de El Empedrado funcionó «en
  paralelo durante poco tiempo con el Matadero San Martín (demolido para la construcción del Nuevo Circo de Caracas)».
- Contradicción: la crónica de la Cámara de Caracas sobre el Nuevo Circo
  (<https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/el-nuevo-circo-de-caracas/>)
  lo pone «al norte del antiguo Matadero». Los dos planos y la fundación lo ponen en el mismo solar: se siguió a ellos.
- Sin fuente: fecha de construcción, alturas, cubiertas, vanos. Ningún plano dibuja chimeneas.

## Matadero Público de El Empedrado (#362) · 1911

- Razetti, n.º 42 «Matadero Público.—Empedrado.—S. 8»: un recinto de puntos de 370 × 180 m a lo largo del ferrocarril,
  con centro en (3.755 · 8.875,5) y eje (0,852 · −0,524), y seis manchas rojas adentro. En el marco del recinto
  ([a, b] del centro, largo × ancho, en metros): nave larga [−29, −12] 110 × 33; cuerpo en L, pata [−132,5, 23]
  51 × 96 y pie [−88,5, 59,5] 37 × 23; dos cuerpos chicos al este, [109, −4,5] 16 × 23 y [115,5, 56] 21 × 20; una
  caseta [−45, 30,5] 9 × 9. Manchas medidas: 3.258 m² (nave larga), 6.233 m² (L), 331, 381 y 67 m².
- Fundación Arquitectura y Ciudad (<https://fundaayc.com/2016/02/29/1902-nuevo-matadero-de-caracas/>): «a mediados del
  año 1902 estaba en funcionamiento»; en «El Empedrado», junto al río Catia y con frente al Ferrocarril de Venezuela,
  «a pocos metros de la Estación Palo Grande»; proyecto del «ingeniero berlinés M. Castner», constructor «Carlos
  Johae»; siete edificios (mataderos para ganado mayor y para cerdos, talleres y oficinas de administración, depósito
  clarificador, oficinas y habitaciones, sanitarios, plataformas y corrales); «vida útil […] de aproximadamente 25
  años»; después, sede de la Administración de las Aguas de Caracas.
- 1936: el plano DCN rotula «ANTIGUO MATADERO» un conjunto de naves rayadas (px 3.350–3.820 · 8.900–9.220) unos 30 a
  40 m al suroeste de lo que da el calce de 1911, más que su RMS (en el borde oeste del plano hay pocos puntos de
  apoyo). En 1911 manda el plano de 1911. **Desde 1936 no hay hito**: el mapa de 1936 sale de ese plano, que ya dibuja
  las naves; cambiar de uso (Aguas de Caracas) no tiene fecha.
- Sin fuente: qué edificio de la lista es cada mancha, alturas, cubiertas, fachadas, fecha de cierre y de demolición.

## Cervecería Nacional (#363) · 1911

- Razetti, n.º 53 «Cervecería Nacional.—Av. E.—Puente Anauco á Paradero»: una mancha roja angosta al sur de la avenida
  Este, con el número escrito adentro; rectángulo mínimo de 24 × 49 m, centro (12.104 · 7.328,5), frente sobre la
  avenida (eje 0,938 · 0,347). Se modela de 24 × 48 m.
- El mismo plano pinta de rojo, sin número, un cuerpo al norte de la avenida, en la esquina de la calle de San
  Bernardino; la leyenda no lo asigna y no se modela.
- Fundación Empresas Polar, cronología
  (<https://bibliofep.fundacionempresaspolar.org/_custom/static/cronologia_hv/zoom/s19/1893-2.html>): en 1893 «la reunión
  inicial de los accionistas de la primera compañía cervecera del país, la Cervecería Nacional»; «en abril de 1925 se
  convirtió en Cervecería Caracas».
- María F. Sigillo, «Esquina Cervecería» (<http://mariafsigillo.blogspot.com/2011/10/>): la esquina, «en la Avenida
  Este, al comienzo del paseo Rubén Dario», toma el nombre de la fábrica; «la expansión de la industria la hizo ocupar
  después toda la manzana, y aún más». La «Cervecería» que rotula el plano de 1936 es esa esquina, no el edificio.
- Wikipedia, AmBev Venezuela (<https://es.wikipedia.org/wiki/AmBev_Venezuela>): «En 1965 la planta ubicada en el sector
  La Candelaria en Caracas es mudada a Boleíta».
- **1936 y 1946, límite**: la fábrica seguía en pie, pero ningún plano del catálogo la rotula ni fija qué edificios eran
  suyos (el DCN de 1936 solo nombra la esquina; la vista de Sosa es pictórica y de fecha dudosa). No hay hito ni marca
  en esas épocas: una marca de edificio sin hito caería sobre casas genéricas o sobre la calle (R9). Cierre: un plano
  catastral o de seguros de la manzana, o una vista aérea fechada.
- La referencia del blog a un «plano de 1890» con la cervecería choca con la fundación de 1893: no se usa.

## R13: ningún hito sobre una manzana

`node tools/hitos-manzanas-tabla.mjs` sobre los informes de `retiro<año>` del release `datos-2026-12-01-1bc80d4`
(datos generados **sin** estos hitos: lo que cambia se aplica al regenerar):

| Época | Hito | Manzana | Área manzana | Recinto | Manzana bajo el recinto | Recinto en la manzana | Clase | Decisión |
|---|---|---|---|---|---|---|---|---|
| 1911 | matadero-san-martin | M4-0376-A0 | 9.101 m² | 15.624 m² | 88 % | 51 % | grande | retirar |
| 1911 | cerveceria-nacional | U1843-0203-A0 | 7.455 m² | 1.152 m² | 9 % | 58 % | a caballo | conservar |
| 1911 | cerveceria-nacional | U1843-0204-A0 | 1.014 m² | 1.152 m² | 16 % | 14 % | a caballo | conservar |

- En 1889 el matadero de San Martín no cruza ninguna manzana: el solar está libre en los datos de esa época.
- El matadero de El Empedrado no cruza ninguna manzana de 1911.
- San Martín en 1911 es «grande»: el paso `retiro-1911` retira `M4-0376-A0` entera al regenerar.
- La cervecería queda entre la manzana del frente de la avenida (`U1843-0203-A0`, de 36 m de fondo) y una tira de 7 m al
  sur (`U1843-0204-A0`), heredadas del plano de 1843; el 27 % restante cae en la junta de 6 m entre las dos, que Razetti
  dibuja edificada. Por R13 el solar es de la manzana que tiene más de la mitad (`U1843-0203-A0`), que gana la junta, y
  la tira pierde lo que el recinto le pisa (`tools/solar-hitos.mjs`, al regenerar).
- Las casas genéricas bajo los recintos se apagan en el visor desde ya (`suprime`); con `solarCompleto` en San Martín,
  cualquier casa que comparta área con el recinto.

## Las casas que sobreviven a los hitos

Los tres hitos mueren (San Martín en 1916, los otros dos dejan de modelarse en 1936), y las casas genéricas que
tapan pueden seguir en pie después. Sin la vida con hueco del #486, una casa de 1911 tapada por la cervecería
desaparecía también en 1936 y 1946 (medido en las capturas: un frente entero de la manzana de la avenida Este se
vaciaba en 1936). Por eso esta rama va **apilada sobre el #486**: la casa se tapa solo en las épocas del hito y
vuelve después (`tests/unit/industria.test.js`, «las casas que sobreviven a la industria vuelven después»).
