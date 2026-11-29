# El Hotel Ávila de San Bernardino (#372)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #372](https://github.com/grunch/caracas/issues/372). En `main` (`5072bca1`) el Hotel Ávila no existía en el
mapa: ni marca, ni ficha, ni hito. El único «hotel» del repositorio era el Majestic (#103), que quedó como marca y
ficha sin hito. La vecina Quinta de Anauco (#399, fusionada) está medio kilómetro al sur y no se toca.

## Qué se hizo y qué no

**No hay estudio en Miraflores** («avila» como hotel no aparece en ese repositorio). Con el criterio de los hitos
por época ya fusionados (#263 Maternidad, #262 Quinta de Anauco), se instaló lo que tiene **planta en un plano** y
**época en una fuente escrita**:

- el **edificio**, solo en 1946: el contorno que el plano DCN de 1946 dibuja bajo el rótulo «HOTEL AVILA», al final
  de la avenida Jorge Washington, levantado como envolvente de techo plano a una altura estimada. La época sale de
  las fuentes escritas: inaugurado el 11 de agosto de 1942, ampliado en 1944.

**Es una envolvente**: ninguna fuente publica pisos, medidas ni planos, y no se halló ninguna vista de época con
licencia identificada. **No se modelan** la teja criolla, las romanillas de los corredores exteriores, las
balaustradas de madera de los balcones, el corredor previo al lobby, los jardines, la vuelta del acceso ni el
cuerpo chico que el plano dibuja al sureste. La relación con la urbanización San Bernardino (#103) queda fuera:
este hito es solo el edificio del hotel.

La lectura del plano, con las coordenadas, está en
[`hotel-avila-georreferencia.json`](hotel-avila-georreferencia.json).

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Guía de Arquitectura de Caracas, ficha 183 «Hotel Ávila, 1942» (Iván González Viso, Federico Vegas, María Isabel Peña): <https://guiaccs.com/obras/hotel-avila/> | «Su proyectista, Wallace K. Harrison (autor del Rockefeller Center en Nueva York, 1930)»; «fue construido por iniciativa de la Corporación Venezolana de Fomento, subsidiada por el Grupo Rockefeller»; «El edificio de 120 habitaciones se implanta como remate de una avenida arbolada», «oculto entre la vegetación»; «romanillas en los corredores exteriores»; «balaustradas de madera torneadas en los balcones»; «un amplio corredor previo al lobby central del hotel, todos cubiertos de teja criolla»; «En 1944 Clifford Wendehack realiza su ampliación, reformulada y construida por la firma Hegeman-Harris»; dirección «E9 Final de la avenida Jorge Washington, urbanización San Bernardino»; «(hasta la construcción del Hotel Tamanaco en 1953)» | **No dice pisos, niveles, medidas ni superficie.** No da día de inauguración. La ficha no está firmada ni fechada; enlaza un PDF «Hotel-Ávila_planta.pdf» que no se abrió. No consta licencia de sus imágenes |
| Nikolajs Sidorkovs, «Los tiempos hoteleros de Caracas», revista *entre rayas* n.º 113, junio de 2016, extracto de su *Historia de San Bernardino*: <https://entrerayas.com/los-tiempos-hoteleros-de-caracas-en-la-memoria-de-nikolajs-sidorkovs/> | «El proyecto piloto de la compañía resultó ser el Hotel Ávila, inaugurado el 11 de agosto de 1942»; Nelson Rockefeller «fundó en 1940 la Compañía de Fomento Venezolana», «reuniendo 3 millones de dólares de capital inicial, del que su familia aportó un tercio»; «encargar su diseño al arquitecto de su familia, Wallace Harrison»; «El Hotel Ávila sobrevivió como un solitario en un parque» | No describe el edificio: ni pisos, ni medidas, ni materiales. La página muestra «19/06/2016 21/06/2016» sin explicar qué es cada fecha. «Las fotos no indicadas, son tomadas de google.com»: sin licencia |
| Plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`, calzado en `fuentes/derivados/1946/`) | Rótulo «HOTEL AVILA» sobre el contorno del edificio, con el acceso desde la avenida Jorge Washington y su vuelta | 0,62 m por píxel en el escaneo; calce de 2,07 m RMS. Dibuja el edificio **ya ampliado** en 1944, no el de 1942 |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `hoja2`) | En el mismo cerro, un edificio grande con patios, sin rótulo y de planta distinta | Prueba que en marzo de 1936 el hotel no estaba (es de 1942), no qué era ese edificio |

Las dos páginas web se leyeron el 29-11-2026 a través de un resumen automático con citas breves; las frases entre
comillas se cotejaron contra ese resumen. **No se halló ninguna imagen del edificio con licencia identificada**: el
criterio del issue sobre referencias visuales queda sin cumplir.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772–1911 | Ningún plano dibuja nada aquí (campo, y en 1911 solo el relieve del cerro) | Planos de 1772, 1843, 1889, 1911 | alta (que no hay hotel) | nada |
| marzo 1936 | Un edificio grande con patios en el mismo cerro, sin rótulo y de otra planta | Plano DCN de 1936 | alta (que ese edificio está); qué era, sin fuente | nada del hotel: es de 1942 |
| 1940 | Nelson Rockefeller funda la compañía de fomento (las dos fuentes la nombran distinto) | entre rayas (2016); guiaccs | media | — |
| 1942 | «inaugurado el 11 de agosto de 1942»; la Guía lo fecha en 1942 | entre rayas (2016); guiaccs | media | **nace en 1946**, la primera época posterior |
| 1944 | «En 1944 Clifford Wendehack realiza su ampliación, reformulada y construida por la firma Hegeman-Harris» | guiaccs | media | la planta del plano de 1946 ya es la ampliada |
| 1946 | Contorno rotulado «HOTEL AVILA» al final de la avenida Jorge Washington | Plano DCN de 1946 | alta | **de aquí sale la planta** |
| 1953 | Deja de ser el hotel de mayor jerarquía «hasta la construcción del Hotel Tamanaco en 1953» | guiaccs | media | posterior a las épocas del mapa |

## Decisiones interpretativas

1. **Solo en 1946.** El hotel se inauguró en agosto de 1942 y el plano base de 1936 es de fotos de marzo de ese
   año: no puede estar en 1936. La tabla del issue pide exactamente eso y se cumple sin cambios.
2. **La planta es la de 1946, ya ampliada.** El plano de 1946 dibuja el edificio después de la ampliación de
   Wendehack (1944). No se intenta separar el cuerpo de 1942: no hay fuente para hacerlo, y se declara.
3. **Envolvente de techo plano de 10,5 m.** Ninguna fuente da pisos. Los 10,5 m son tres niveles de 3,5 m
   estimados, con tolerancia de ±3,5 m (de dos a cuatro niveles): los «balcones» con balaustradas de la Guía
   prueban más de un nivel, y 120 habitaciones sobre 4.043 m² de huella caben en dos o tres niveles con las áreas
   comunes. **Es una estimación nuestra, no un dato.** Por lo mismo no se dibuja la teja criolla: no se sabe dónde
   iban los faldones ni a qué altura, y una cubierta inventada diría más de lo que dicen las fuentes.
4. **Seis piezas convexas.** El contorno es cóncavo (en estrella) y el constructor `prismas` solo admite convexos.
   Se parte en seis piezas que lo cubren entero sin solaparse; los nombres (noroeste, norte, centro, suroeste,
   sureste, este) dicen dónde cae cada una, **no** qué había en ella.
5. **La extracción del contorno no usa la máscara general del pipeline.** `mascara_edificado` de
   `tools/geo/mapa_1946.py` no distingue aquí el relleno del edificio del fondo verde pálido de la hoja: los dos
   pasan sus umbrales (por eso `fuentes/derivados/1946/bloques.json` no trae ningún bloque en este lugar). Se usó
   un umbral propio sobre el canal verde y se comprobó a ojo sobre una ampliación con rejilla.
6. **El edificio de 1936 no se modela ni se nombra.** Que fuese una casa de hacienda es conjetura: ninguna fuente
   consultada dice qué había antes en el solar. El sector aparece rotulado «Gamboa» en la hoja de 1936, en letras
   sueltas repartidas por el cerro.

## R13: ningún edificio sobre una manzana

Corrida en seco de `tools/hitos-manzanas-tabla.mjs` sobre los informes de `retiro-<año>` de
`/disco/dev/caracas-datos-sur` (solo lectura), antes y después de instalar el hito. **De 1772 a 1936 no cambia
nada**: el hito nace en 1946 y no aparece en ninguna fila de esas épocas. En 1946 entran tres cruces nuevos:

| Época | Manzana | Manzana m² | Manzana bajo el recinto | Casas | Árboles | Clase | Decisión |
|---|---|---:|---:|---:|---:|---|---|
| 1946 | `M5-1089-A0` | 2.035 | 41 % | 4 | 4 | grande | **retirar** |
| 1946 | `M5-1130-A0` | 31 | 47 % | 1 | 1 | grande | **retirar** |
| 1946 | `M5-1169-A0` | 57 | 5 % | 1 | 2 | roce | conservar |

Las dos que se retiran salen «grande» no por tapar media manzana, sino porque la huella del hotel (4.043 m²) es
más de 1,25 veces la manzana y la pisa en más del 10 %. **Son las manzanas que el generador había levantado sobre
el edificio que el plano de 1936 dibuja en ese mismo cerro**, el que el hotel reemplazó: retirarlas en 1946 es lo
que corresponde. En 1936 siguen en pie, intactas. Ninguna manzana vuelve y ninguna otra época cambia.

**Al fusionar hay que regenerar los datos** desde el paso `retiro-1946`: en 1946 el mapa pierde 5 casas y 5
árboles generados y gana el hito. Mientras no se regeneren, el release `datos-*` publicado sigue mostrando esas
casas bajo el hotel.

## Lo que queda pendiente

- **Referencias visuales** (criterio del issue): no se identificó ninguna foto, plano ni alzado de época con autor
  y licencia. Sin eso no se dibujan tejados, romanillas, balaustradas ni fachada.
- **Pisos y medidas**: ninguna de las dos páginas los da. La Guía enlaza un PDF «Hotel-Ávila_planta.pdf» que no se
  consultó y podría resolver la planta y quizá los niveles.
- **El promotor**: la Guía dice «Corporación Venezolana de Fomento»; *entre rayas*, «Compañía de Fomento
  Venezolana». No se resolvió cuál es el nombre correcto; la ficha nombra a las dos.
- **Qué había antes en el solar**: el edificio con patios del plano de 1936 queda sin identificar.
- **El entorno** (#103, urbanización San Bernardino): fuera de este PR.
