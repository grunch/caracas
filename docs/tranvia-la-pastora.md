# El tranvía de La Pastora: recorrido, esquinas y certeza

Parte de [#274](https://github.com/grunch/caracas/issues/274). Es la primera línea de tranvía con nombre del sitio. Su
recorrido sale del texto de Cilento y se ata, esquina por esquina, al callejero del plano DCN de 1936. El sitio la
dibuja en **1936 y 1946**, con el mismo signo que las redes de 1889 y 1911: una franja oscura de 1,5 m al ras del
suelo. En 1889 y 1911 no hace falta, porque esa subida ya la dibuja cada plano (`src/hitos/datos/tranvias-1889.js` y
`tranvias.js`).

- Datos: `src/hitos/datos/tranvia-la-pastora.js` (esquinas, tramos de ida, regreso y el hito).
- Medición: `docs/tranvia-la-pastora.json`, cuya clave `generado` escribe `node tools/tranvia-la-pastora.mjs`.
- Comprobación: `tests/unit/tranvia-la-pastora.test.js`.

## Fuentes

| Clave | Fuente | Qué aporta | Fecha del documento / del hecho |
| --- | --- | --- | --- |
| `cilento` | Alfredo Cilento Sarli, [«Caminos de hierro en Venezuela siglos XIX-XX. Ferrocarriles y tranvías»](https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5), *Tribuna del Investigador* 22 (1-2), sección «Tranvías hacia el Norte» | El recorrido por esquinas y los desvíos del regreso. Según su nota 43, las rutas se verificaron en el mapa de Morrison, con la nomenclatura de los planos de la época | 2021 / sin fecha (el texto que rodea habla de la red eléctrica: el Nuevo Circo, el Parque Carabobo) |
| `plano1911` | [Plano de Razetti, 1911](https://maps.princeton.edu/catalog/princeton-05741v14j), su línea roja de «Tranvías Eléctricos», ya digitalizada (`src/hitos/datos/tranvias-vias.js`, #533) | La calle por donde va la vía en cada tramo | 1911 / 1911 |
| `plano1889` | [Plano de Mestre, 1889](https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg), su línea negra de trazo y punto (#544) | Apoyo de los tramos del centro (inferido: el plano no la nombra) | 1889 / 1889 |
| `plano1936` | [Plano DCN de 1936](https://archive.org/details/WCWdb_18053) y su callejero, `tools/geo/esquinas/1936-esquinas.json` | Las esquinas. No dibuja tranvías | 1936 / 1936 |
| `plano1946` | [Plano DCN de 1946](https://archive.org/details/WCWdb_18051), leído sobre el original | Rotula «Urapal» junto al cruce del este de la Plaza La Pastora. En los recortes leídos de La Pastora no hay signo de tranvía | hacia 1950 / fotos de 1946 |
| `guia1933` | [«Plano esquemático de Caracas», *Guía Comercial y Administrativa de Caracas*, 1933](https://fundaayc.com/wp-content/uploads/2023/09/1933-copia.jpg). Otra reproducción, en la [Biblioteca Nacional Mariano Moreno, p. 49 del PDF](https://www.bn.gov.ar/micrositios/admin_assets/issues/files/89fb1779c59655b848af6a66e3a9b2af.pdf#page=49) | La línea Plaza Bolívar–La Pastora en 1933 | 1933 / 1933 |
| `morrison` | Allen Morrison, [«Los tranvías de Caracas»](https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html) (copia de 2025) | Los cierres: Catia pasa a trolebús en 1938, El Paraíso cierra el 2-9-1941 y el sistema el 13-8-1947. Los rieles quedan en las calles | 2007 en adelante / 1882–1947 |

Las fuentes se bajaron a un directorio aparte y se leyeron como texto (Cilento, Morrison) o como imagen (la guía de
1933, recortes ampliados). No se incorpora ninguna imagen al repo. Las dos reproducciones de la guía no dicen su
licencia.

## El recorrido de Cilento

> «El tranvía de La Pastora hacía su recorrido desde la esquina de Las Gradillas hasta la de Veroes y Jesuitas, donde
> iniciaba una especie de zig-zag al cruzar por dos cuadras al oeste, hasta Altagracia; luego, otras dos cuadras hacia
> el norte, hasta Caja de Agua, donde volvía a cruzar al oeste a la esquina de Truco y nuevamente al norte, llegando a
> la esquina de El Guanábano, para volver al oeste a Los Amadores y Urapal de La Pastora, y de allí al norte para cruzar
> al sur de la Plaza del Templo, continuando por dos cuadras a Torrero en el norte, donde finalmente cruzaba otras dos
> cuadras al oeste para terminar en la esquina de Negro Primero, en su ruta hasta la esquina de La Natividad. […] En su
> viaje de regreso, los tranvías de La Pastora tenían un desvío de Urapal a Los Amadores, otro, de Truco a Caja de
> Agua y el último entre Altagracia y Jesuitas.»

## Las esquinas en el callejero de 1936

Cada esquina que nombra Cilento se buscó por nombre en el callejero, y se usa su punto tal cual (píxeles del mosaico de
1936). La distancia es a la línea de tranvía del plano de 1911.

| Cilento | Callejero de 1936 | Punto | A la línea de 1911 | Observación |
| --- | --- | --- | --- | --- |
| Las Gradillas | Las Gradillas | (9043, 6951) | 3,2 m | |
| (no la nombra) | La Torre | (9088, 6754) | 0,7 m | Esquina de paso, al este de la Plaza Bolívar |
| Veroes | Veroes | (9133,1, 6490) | 2,3 m | |
| Jesuitas | Jesuitas | (9189,5, 6229) | 0,8 m | El rótulo está cortado por la costura de las hojas («Jes»): `verificado: false` en el callejero |
| Altagracia | Altagracia | (8731,8, 6140) | 5,4 m | |
| Caja de Agua | Caja de Agua | (8838,1, 5583,3) | 4,7 m | |
| Truco | El Truco | (8560,4, 5528,4) | 5,0 m | |
| El Guanábano | Guanábano | (8590, 5267) | 1,8 m | En el callejero, el punto está puesto a mano |
| Los Amadores | Amadores | (8309,9, 5212,4) | 2,2 m | |
| Urapal de La Pastora | **no**: el callejero pone «Urapal» en (8044,4, 5164,2) | (8140, 5180), leído a ojo | — | Ver abajo |
| Torrero | Torrero | (7968, 4604) | 1,8 m | |
| Negro Primero | Negro Primero | (7791,1, 4573,4) | 0,3 m | |
| La Natividad | La Natividad | (7538,9, 4528,2) | 1,8 m | |

**Urapal.** La «Urapal» del callejero de 1936 queda una cuadra al oeste del cruce donde dobla la línea de 1911, a
47 m de ella. El plano de 1946, leído sobre el original, rotula «Urapal» junto al cruce del este de la Plaza La
Pastora, donde dobla la línea, y «Pte. Miraflores» junto al del callejero. En el de 1936, el rótulo «Urapal» está entre
los dos cruces, más cerca del oeste. Desde el cruce del este, la vía sube y «cruza al sur de la Plaza del Templo»,
como dice Cilento. Desde el del oeste, en cambio, subiría por el costado oeste de la plaza, sin cruzarla. Se toma el
del este y el tramo queda provisional. Que la «Urapal» del callejero sea un error de lectura del plano de 1936 no se
decidió aquí: hay que revisarlo en el callejero.

## Tramos y certeza

**Confirmado:** Cilento nombra las dos esquinas, las dos están en el callejero y la línea de 1911 pasa a menos de 15 m
de todo el tramo. Esa línea tiene huecos donde pasa bajo un rótulo: unos 30 m frente a «Salas», entre Altagracia y
Caja de Agua. La calle paralela más cercana está a una cuadra. **Provisional:** falta alguna de las tres cosas.

| Tramo | Estado | Fuentes | Nota |
| --- | --- | --- | --- |
| Gradillas → Veroes (por La Torre) | confirmado | cilento, plano1911, plano1889 | Por el costado este de la Plaza Bolívar |
| Veroes → Jesuitas | confirmado | cilento, plano1911, plano1889 | |
| Jesuitas → Altagracia | confirmado | cilento, plano1911, plano1889 | «dos cuadras al oeste» |
| Altagracia → Caja de Agua | confirmado | cilento, plano1911, plano1889 | «otras dos cuadras hacia el norte» |
| Caja de Agua → Truco | confirmado | cilento, plano1911 | En 1889 la línea no pasa por Truco: sube en diagonal a El Guanábano |
| Truco → El Guanábano | confirmado | cilento, plano1911 | |
| El Guanábano → Los Amadores | confirmado | cilento, plano1911, plano1889 | |
| Los Amadores → Urapal | **provisional** | cilento, plano1911, plano1946 | La Urapal de Cilento no es la del callejero |
| Urapal → Torrero (por la Plaza La Pastora) | **provisional** | cilento, plano1911, plano1936 | Las vueltas de la plaza salen de la línea de 1911. Del templo a Torrero esa línea tiene un hueco, y el tramo sigue la calle de 1936 |
| Torrero → Negro Primero | confirmado | cilento, plano1911 | Cilento dice «dos cuadras al oeste»; en 1936 hay una |
| Negro Primero → La Natividad | **provisional** | cilento, plano1911 | Cilento termina «en Negro Primero, en su ruta hasta» La Natividad; la línea de 1911 sigue hasta allí |

El eje mide 1.941,8 m y tiene 21 vértices.

## El regreso: mismas calles, con apartaderos

El issue pedía guardar por separado los sentidos de ida y de regreso si difieren. **No difieren.** Los tres «desvíos»
del regreso (Urapal–Los Amadores, Truco–Caja de Agua, Altagracia–Jesuitas) son cuadras de la propia ida. Cilento
llama «desvío» a los apartaderos de la vía única también en las otras líneas. Por ejemplo, las de El Paraíso y Palo
Grande «tenían su primer desvío de Reducto a Miranda y otro de Angelitos a Jesús», y Angelitos–Jesús es parte de su
recorrido («hasta Angelitos, de allí al sur a la esquina de Jesús»). Leídos así, son tramos con doble vía donde se
cruzaban los carros, no otras calles.

Por eso `REGRESO_LA_PASTORA` guarda los tramos de la ida invertidos, con `mismasCalles: true`, y los tres apartaderos
con su cita. Los apartaderos no se dibujan: ninguna fuente da su largo ni de qué lado de la calle iban. Si una fuente
mostrara que el regreso iba por otras calles, habría que agregar esos tramos con su estado.

## Qué prueba cada época

- **1936, probable.** La guía de 1933 trae en su tabla «Tranvías urbanos» una fila «Plaza Bolívar – La Pastora».
  Es una lectura dudosa, porque las letras miden 2 o 3 px. El plano dibuja una línea gruesa que sale del centro hacia
  el norte y sube en zigzag hasta La Pastora. Su leyenda distingue «Ferrocarriles», «Linderos de parroquia», «Líneas
  de autobuses y camionetas» y «Líneas de tranvías». Las dos reproducciones miden unos 700 px de ancho, y a esa
  resolución los dos signos son líneas gruesas negras: no se puede decir cuál es cuál. La guía prueba la línea
  dibujada en 1933, no que siguiera en servicio en 1936. El primer reemplazo que fecha Morrison es de 1938 (Catia; también la línea de
  San José, que Morrison deduce de una postal). El plano de 1936 no dibuja tranvías: sus líneas de puntos
  rojos son linderos de parroquia (#533), y no se usaron.
- **1946, provisional.** Ninguna fuente consultada fecha el fin del servicio a La Pastora. Morrison dice que, hacia la
  década de 1940, los tranvías «fueron reemplazados, uno a uno, por autobuses», que El Paraíso cerró el 2-9-1941 y que
  el sistema cerró el 13-8-1947, y que «los rieles fueron dejados en las calles». Lo que se dibuja en 1946 son los
  rieles, no el servicio. El *Anuario Estadístico* de 1937 a 1946 trae datos de los tranvías, según Morrison; no se
  consultó.

## Lo que pisa de las manzanas

El eje pasa 187,8 m dentro de manzanas del modelo de 1936, y lo mismo en 1946 (`docs/tranvia-la-pastora.json`). Son
cuatro manzanas que cubren la calle que dibuja el plano:

| Manzana | Eje dentro | Dónde |
| --- | --- | --- |
| `U1843-0024-A0-R1` | 75,3 m | La calle del templo de La Pastora a Torrero |
| `M5-0722-A1` | 68,3 m | La calle de Negro Primero a La Natividad |
| `M4-0032-A0` | 27,4 m | La misma calle, junto a Negro Primero |
| `V1772-36949-0-0` | 16,8 m | La calle de El Guanábano a Los Amadores |

La línea no se corrió fuera de ellas, porque va por la calle del plano y lo que está corrido es la manzana. Es suelo
sin planta: no retira manzanas, casas ni árboles (R13 no aplica). Que esas manzanas tapen la calle es un problema de
R2 del modelo de 1936, que este cambio no crea.

## Lo que queda de #274

- El tranvía de la avenida Norte al Hospital Vargas («un desvío de Jesuitas a Tienda Honda»): Tienda Honda no está en el
  callejero de 1936.
- Las demás líneas que describe Cilento hacia el sur (Parque Carabobo, Nuevo Circo, Puente de Hierro, El Valle,
  avenida Sur, El Paraíso, Palo Grande), por el mismo método. La de El Paraíso no va en 1946: cerró en 1941.
- Una reproducción de la guía de 1933 con resolución suficiente para separar el signo de tranvía del de autobús, o la
  edición de la guía que cita Morrison. Con ella, la red de 1936 se podría leer de su leyenda.
- El *Anuario Estadístico* (1937–1946), para saber qué líneas corrían en 1946.
- Los apartaderos, las cocheras (la de la avenida Este con la avenida Vollmer), los postes y la catenaria.
