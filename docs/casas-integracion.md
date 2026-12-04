# Casas: Villa Santa Inés, Anauco Arriba, Colegio Chaves, Casa del Vínculo, Michelena y Bello (#371, #378, #382–#385)

Seis issues de la búsqueda del 28-11-2026 ([#397](https://github.com/grunch/caracas/issues/397)). Dos casas entran
con **hito, marca y ficha**, con la planta del plano DCN de 1936 que las dibuja; dos entran con **marca y ficha sin
volumen**, porque ningún plano dibuja su huella; y dos quedan como **límite documentado**, sin marca, porque no se
sabe dónde ponerlas. Las lecturas, en píxeles del mosaico de 1936 y en metros del marco de cada hito, están en
[`casas-georreferencia.json`](casas-georreferencia.json). No se usa el plano de Sosa, por la cautela que le ponen
los propios issues.

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria, o dos que coinciden;
**baja** = una sola fuente sin respaldo, o interpretación. Las páginas web se leyeron el 3-12-2026; de los textos
sin licencia declarada solo se citan frases breves, y no se usa ninguna imagen.

## Villa Santa Inés de Caño Amarillo (#371): hito desde 1889

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1884–1885 | «construida por el General Joaquín Crespo en 1884 y habitada al año siguiente»; otra entrada: «construida en 1885» | [FAC, «1943• Villa Santa Inés sede de Cartografía Nacional»](https://fundaayc.com/2014/06/09/1943-villa-santa-ines-sede-de-cartografia-nacional/); [FAC, «1907• Venta de la Villa Santa Inés»](https://fundaayc.com/2018/01/31/1907-venta-de-la-villa-santa-ines/) | media | nada antes de 1889 |
| 1889 | Cuadrado rotulado «Santa Inez» junto a la «Estacion», de unos 44 × 45 m | Plano de Mestre de 1889 (calzado) | alta para la presencia | **hito desde 1889**, con la planta de 1936 |
| 1890, 1896 | «inicia en el año 1890 la remodelación y ampliación»; el arco de Sales y Ferrer, del que «solo se levantaron los dos pilares» | [FAC, «1906• Villa Santa Inés»](https://fundaayc.com/2026/04/28/1906-villa-santa-ines/) | media | ficha; el arco no se dibuja |
| 1898–1907 | Crespo vive allí hasta su muerte en 1898; la familia, hasta 1907; la viuda la vende a la Compañía del Gran Ferrocarril de Venezuela | [Guía de Arquitectura y Paisaje de Caracas](https://guiaccs.com/obras/villa-santa-ines/); FAC 1907 | media | ficha de 1911 |
| 1911 | Bloque rojo «STA. INES», con la muesca del porche | Plano de Razetti de 1911 (calzado) | alta | sigue |
| 1936 | Bloque al sur de la «Plaza Sta. Inez», con el óvalo del patio y el porche semicircular | Plano DCN de 1936 | alta para la planta | **la planta del hito** |
| 1943 | Sede de Cartografía Nacional, «emprendiéndose una remodelación de la edificación» | FAC 1943 | media | ficha de 1946 |
| 1946 | El mismo bloque, con el óvalo | Plano DCN de 1946 | alta | sigue |
| hoy | Sede del Instituto del Patrimonio Cultural; Monumento Histórico Nacional en 1970 | Guía | media | `hoy` de la ficha |

**Forma.** La Guía: «planta rectangular de dos niveles», «patio interno con techo de forma elíptica», «porche
semicircular definido por columnas», arquitecto Juan Hurtado Manrique. El plano de 1936 lo confirma: un cuerpo
principal con un óvalo dentro y, al norte, un frente con un semicírculo en blanco.

**Huella.** Marco girado unos 7,5° (eje `[0,9914, 0,1305]`), origen en el óvalo (7003 · 6700). Tres cuerpos: el
principal de 37,5 × 30 m y dos del frente (7 × 10,5 m y 4,5 × 10,5 m), con los 11 m del porche abiertos entre
ellos. El óvalo (unos 7 × 10 m) queda bajo la envolvente, porque la Guía lo da techado. **Alturas**: 10 m por los
«dos niveles», techo plano; sin columnas, frontones ni ventanas.

**1911 y 1889.** En 1911 el bloque rojo tiene la misma forma y cae 13 m al este, dentro del calce (máximo 19,58
m). En 1889 el cuadrado de Mestre tiene el tamaño del edificio pero cae unos 55 m al oeste-noroeste, más que el
máximo del calce de 1889 (19,14 m); la vía férrea del mismo plano cae unos 35 m al oeste de la de 1936, así que se
toma como error del calce en el borde del plano y se usa la planta de 1936. La ampliación de 1890 es posterior a
ese plano: en 1889 la casa pudo ser más chica, y la ficha lo dice.

## Casona Anauco Arriba de San Bernardino (#385): hito desde 1843

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| «1632» | El título de la entrada dice «181. Casona Anauco Arriba, 1632», sin explicarlo | [Guía de Arquitectura y Paisaje de Caracas](https://guiaccs.com/obras/casona-anauco-arriba/) | baja | no se usa: nada en 1772 |
| 1792 | «perteneció en 1792 a Luis García Espinoza» | Guía | media | **hito desde 1843**, la primera época después |
| forma | «en una sola planta»; «Con un área aproximada de 746 m2»; «con corredores abiertos sobre tres de sus fachadas»; «muros portantes en tapia y adobe»; pares y nudillos «originalmente elaborado a base de caña amarga con teja de barro» | Guía | media | envolvente de un piso con teja |
| ubicación | «Avenida Arístides Rojas con avenida Fernando Peñalver, San Bernardino» | Guía; el cruce, de OpenStreetMap | alta | el ángulo noreste del cruce |
| 1936 | Bloque sin rótulo con patio y tres alas al norte, a unos 46 m del cruce, junto al camino que sube al Ávila | Plano DCN de 1936 | alta para la planta; **media** para que sea la casona | **la planta del hito** |
| 1946 | El mismo bloque, junto a una calle nueva | Plano DCN de 1946 | alta | sigue |

**Identificación.** El plano no rotula el bloque: que sea la casona es lectura nuestra, porque es el único
edificio de ese ángulo del cruce que da la Guía y tiene patio, como la casona que ella describe. No es la Quinta de
Anauco (#262), 1,3 km al sur-sureste.

**Huella.** Marco girado unos 12° (eje `[0,978, 0,208]`), origen en el cuerpo del sur (11130 · 3280). Siete
crujías (unos 860 m², contra los 746 m² aproximados de la Guía): el cuerpo del sur alrededor de un patio de 12 × 8
m y tres alas hacia el norte con dos huecos entre ellas. El conjunto mide unos 37 × 32 m. **Alturas**: un piso de
4,5 m con tejado a dos aguas sobre cada crujía (como la Quinta de Anauco); sin corredores ni terrazas. El
edificio chico del otro lado del camino no se modela. Ningún plano anterior a 1936 llega hasta aquí: la planta se
lleva hacia atrás hasta 1843.

## Colegio Chaves, en la casa de don Juan de Vegas (#378): marca sin volumen, 1843–1946

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| c. 1716 o 1783 | Casa de Vegas «construida alrededor de 1716», la de Llaguno «levantada a fines de 1783»; otra fuente: «construida por don Juan José de Vega y Bertodano en 1783» | [FAC, «Algo más sobre la postal nº 255»](https://fundaayc.com/tag/casa-de-don-felipe-de-llaguno/) (18-4-2021); [Yerena, Venezuela de Antaño](http://venelib-antao.blogspot.com/2010/02/colegio-chaves-emblematica-institucion.html) (24-2-2010) | baja (discrepan) | nada en 1772 |
| 1842–1953 | «desde su inauguración el 5 de julio de 1842 y hasta 1953, entre las esquinas de Carmelitas y Llaguno en el lado norte de la Oeste 1» | Yerena | media (una sola fuente para la casa) | **marca desde 1843** |
| forma | «Era enorme casa de bellísimo patio rodeados de corredores»; «las famosas columnas barrigonas» (Meneses, citado por Yerena) | Yerena | baja | ficha |
| 1911 | Símbolo rojo 33: «Colegio Chaves. — O. 1. — Carmelitas á Llaguno.» | Plano de Razetti de 1911 y su leyenda | alta para la presencia | la marca va en el símbolo |
| 1932, 1942 | La casa del colegio, «una remodelación importante en 1932»; la de Llaguno, restaurada en 1942 «para luego albergar el Museo de Arte Colonial de Caracas» | FAC | media | ficha de 1936 |
| 1953 | «se inicia la demolición de los inmuebles»; «Ambas fueron demolidas para construir la actual Avenida Urdaneta» | FAC; Yerena | media | `hoy` de la ficha |

**Sin huella.** El símbolo de Razetti mide unos 20 × 22 m y no es la planta de una casa que las fuentes llaman
«enorme»; los planos de 1843 (manzana rayada entera), 1889, 1936 y 1946 (manzana en blanco) no la dibujan. La
marca va en el símbolo, metida en la manzana; el rótulo cae sobre casas genéricas y la excepción a R9 queda como
límite «hito pendiente» en `specs/reglas/limites-1843.json` a `limites-1946.json`. **Para modelarla** haría falta el
plano y los cortes de las dos casas que publica Carlos F. Duarte (*Las casas de Don Juan de Vegas y de Don Felipe
de Llaguno*, 2012), con su licencia.

## Casa del Vínculo, ángulo sureste de Las Gradillas (#384): marca sin volumen, 1843–1936

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| s. XVIII | «un edificio de mediados del siglo XVIII» | [Wikipedia, «Casa del Vínculo y del Retorno»](https://es.wikipedia.org/w/index.php?title=Casa_del_V%C3%ADnculo_y_del_Retorno&oldid=170404339) (sin referencias) | baja | nada en 1772 |
| 1788 | «La casa patrimonial de Bolivar (en el ángulo sureste de la esquina de las Gradillas)»; «pasó a ser propiedad del futuro Libertador en 1788» | [Paiva, recopilación sin notas](https://carmelopaiva.com/caracascompleto.htm) | baja | **marca desde 1843** |
| 1802–1803 | Residencia de Bolívar y María Teresa del Toro, que murió allí | Wikipedia | baja | ficha |
| ubicación | Coordenadas de Wikidata Q10861627: el ángulo sureste del cruce | [Wikidata](https://www.wikidata.org/wiki/Q10861627) | media | el punto de la marca, 5 m más adentro |
| fines de los años 40 | «el lugar fue casi demolido en su totalidad para levantar un inmueble de cuatro pisos» | [Prensa Latina](https://www.prensa-latina.cu/?p=1027327) (el 3-12-2026 dio error 500; la frase es la del issue, cotejada el 28-11-2026) | baja para el año | **nada en 1946** |

**Sin huella.** Ningún plano dibuja la casa: el ángulo sale en blanco en 1889, 1936 y 1946, y gris en 1911.
Límite R9 «hito pendiente» de 1843 a 1936. Las fuentes no coinciden en dónde se reunió la Sociedad Patriótica: no
se usa.

## Casa y taller de Arturo Michelena (#382): límite documentado

La Guía («E8 Esquina de Urapal, Parroquia La Pastora»), Da Antonio ([Dialnet](https://dialnet.unirioja.es/descarga/articulo/4232393.pdf):
«adquirió en 1895 un terreno en La Pastora», «la esquina de Urapal en La Pastora») y Wikipedia dan la **esquina**,
no el **ángulo**. Wikidata (Q6033159) no tiene coordenadas, OpenStreetMap no tiene el museo y un portal de viajes
da «Avenida Norte 8 Bis», sin lado. La esquina está en el mosaico (8044 · 5164); en 1911 los cuatro ángulos son
manzanas grises sin rótulo y en 1936 hay casas en tres de ellos, ninguna rotulada. **No se marca**: una marca en
la calle, o en un ángulo elegido sin fuente, desinformaría. Haría falta una dirección con el lado de la calle, una
ficha catastral o una vista fechada que muestre la esquina.

## Solar y casa de Andrés Bello en Las Mercedes (#383): límite documentado

Rafael Caldera, en el discurso de 1973 ([PDF](https://rafaelcaldera.com/wp-content/uploads/2024/01/La-Casa-de-Bello-Rafael-Caldera.pdf)):
«Alfredo Boulton ha establecido que la casa de juan Pedro López, abuelo materno de Bello [...] estaba construida
en el ángulo noreste de esta misma manzana, lo que ofrece vehementes indicios para pensar que en esa casa nació
Bello», y la Casa de Bello de 1973 «no puede ser materialmente la misma que existía para 1812». Que la sede del
Ateneo de 1943–1958 fuera esa casa no está probado (el issue lo marca como lectura por recotejar). El ángulo
noreste de la manzana, junto a Luneta, sale en blanco en 1889 y en 1936 y gris en 1911. **No se marca**: la
identidad es justo lo que falta. Haría falta Boulton, *El solar caraqueño de Andrés Bello* (1978).

## R13: ningún edificio sobre una manzana

Medido con `node tools/hitos-manzanas-tabla.mjs` sobre los informes de retiro del release
`datos-2026-12-03-c49f7c1`, en la rama (la tabla de `docs/manzanas-hitos.json` no se commitea: la regenera quien
regenera los datos). Cruces por época, `main` (f3b69cef, antes de la educación del #512) → rama: 1772 16 → 16, 1843 19 → 19, 1889 32 → 32, 1911 55 → 57, 1936
83 → 87, 1946 121 → 125 (los cuatro cruces nuevos de 1936 y de 1946, y los dos de 1911, son los de la tabla; ningún
cruce de otro hito cambia).

| Hito | Época | Manzana | Área (m²) | Manzana bajo el recinto | Recinto en la manzana | Clase | Decisión |
|---|---|---|---:|---:|---:|---|---|
| villa-santa-ines | 1911, 1936, 1946 | `M4-0246-A0` | 83 | 100 % | 5 % | grande | retirar |
| villa-santa-ines | 1911, 1936, 1946 | `M4-0251-A0` | 175 | 100 % | 12 % | grande | retirar |
| villa-santa-ines | 1936, 1946 | `M5-3375-A0` | 1.878 | 25 % | 31 % | a caballo | conservar |
| anauco-arriba | 1936, 1946 | `M5-0417-A0` | 767 | 100 % | 60 % | grande | retirar |

Las dos `M4-` son retazos que el generador levantó del rojo de Razetti y la `M5-0417-A0`, del tostado de la
casona en 1936: se retiran enteras al regenerar los datos. **`M5-3375-A0` queda a caballo**: es un polígono que la
segmentación de 1936 armó juntando el tostado del oeste de la villa con la tira de edificios que corre al este a
lo largo de la calle, hasta x 7214. El 75 % de esa manzana queda fuera del recinto, sobre la tira del este, que no
es la villa; dentro del recinto la reserva del hito (`suprime`, `solarCompleto`) ya esconde las casas genéricas.
Queda registrado aquí como límite: **no es una manzana partida entre dos hitos, es una manzana de la segmentación
que junta la villa con sus vecinas**. En 1889 y 1843 ninguno de los dos hitos cruza una manzana. Las dos marcas sin
volumen no tocan ninguna manzana.

## Qué no se dibuja

El porche con sus columnas, los frontones, las ventanas y el arco de Santa Inés; los corredores, las terrazas y el
jardín de Anauco Arriba; las casas del Colegio Chaves y del Vínculo enteras; lo que cambió después de 1946.
