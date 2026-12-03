# Casa Natal del Libertador: etapas, solar e instalación (#247)

La casa de los Bolívar del [issue #247](https://github.com/grunch/caracas/issues/247), entre las esquinas de San
Jacinto y Traposos. Tarea T82.CN del plan.

## Qué había y cómo se hizo

En `main` (`b482621`) la casa era una marca sin hito: un nombre a unos 40 m al norte de su solar, sobre casas
genéricas. El [PR #230](https://github.com/grunch/caracas/pull/230) (#99) había corregido su cronología.

No hay estudio de esta casa en `grunch/miraflores`. Se trabajó con las fuentes:

- el **solar** mide lo que publica el Diccionario de Historia de Venezuela (22,40 × 60,50 m) y está puesto donde
  el plano de 1936 raya la «Casa Natal» ([lectura](casa-natal-georreferencia.json));
- la **fachada** de cada época sale del folleto de Manuel Landaeta Rosales (1912), que la describe y trae una
  lámina;
- la **distribución** (zaguán y dos patios, un solo nivel) es la del catálogo del IPC, que describe la casa
  restaurada;
- lo que ninguna fuente respalda **no se dibuja**: el piso alto anterior a 1812, los corredores, los interiores.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria, o inferido de dos que
coinciden; **baja** = interpretación.

| Etapa | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1578 | La cuadra está dividida en cuatro partes, cada una con la mención «casa» | Fuentes Carvallo, [DHV](https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/casa-natal-del-libertador/) (diccionario de 1988, 2.ª ed. 1997; leído en línea) | media: lo cuenta el DHV, el plano no se cotejó aquí | — (fuera de las seis épocas) |
| Siglo XVII | Tras el terremoto de 1641 se edifica la casa; primer dueño conocido, Francisco Marín de Narváez (m. 1673); pasa a los Bolívar por matrimonio de su hija | DHV. El [IPC](https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf), p. 46 (2004–2007): «inmueble colonial del siglo XVII» | media | — |
| 1759 | El padrón de Catedral anota, de San Jacinto a Traposos, la «Casa de don Vicente Bolívar», donde vive el gobernador Felipe Ramírez | Landaeta Rosales, [«La casa donde nació el Libertador en 1783»](https://archive.org/details/lacasadondenacie00land), 1912, p. 6, que transcribe el padrón (manuscrito de la Biblioteca Nacional) | alta para la propiedad; es transcripción de segunda mano | — |
| 1772 | Manzana edificada, sin rótulo para la casa | Plano de 1772 (`fuentes/mapas/1772-pares-agi-exato-mapa`), calce 18,7 m RMS | alta para la manzana, nula para la casa | casa de un piso con **portón y cuatro ventanas de reja de madera** |
| antes de 1812 | La casa «era de alto interiormente»; Juan Vicente Bolívar y Ponte (m. 1786) le hizo un piso alto | Landaeta, pp. 8–9; DHV | media: nadie dice dónde estaba el alto ni desde cuándo | **el piso alto no se dibuja** |
| 1783 | Nace Simón Bolívar «en la Sala grande hacia el Sur» | Landaeta, pp. 8–9 | media | la sala del sur lleva tres de las cuatro ventanas |
| 1806 | Los Bolívar venden la casa a Juan de la Madriz | Landaeta, pp. 8–9 (9 de junio, con el protocolo del escribano); DHV (19 de junio) | alta para el año | — |
| 1812 | El terremoto arruina el alto: «se le quitó y quedó de un solo piso». A las ventanas se les ponen rejas de hierro «después del terremoto» | Landaeta, pp. 8–9 y 11; DHV («se agrietan sus muros», restaurada sin la parte alta) | media | desde 1843, **sin las rejas de madera** (las de hierro no se dibujan) |
| 1843 | Manzana edificada; la leyenda no trae la casa | Plano de Jesurún (`specs/auditoria-1843/cotejo-leyenda.md`) | alta para la manzana | un piso, portón y cuatro ventanas |
| 1876 | Vicenta Plaza de Madriz la vende a Antonio Guzmán Blanco | Landaeta, p. 10; DHV | alta | — |
| 1883 | Néstor Hernández pinta la casa «con la forma que tenía entonces, es decir, las rejas de las cuatro ventanas de madera con balaustres torneados»; el Papel Periódico Ilustrado de Bogotá (n.º 53, 28-10-1883) publica una lámina con las rejas de hierro | Landaeta, p. 11 | alta para lo que dice Landaeta; el cuadro y la lámina de Bogotá no se consultaron | — |
| 1889 | Número 24, «Casa donde nació Bolívar», un recuadro sobre la calle | Plano de Mestre (`fuentes/mapas/1889-bnf-mestre`) | alta para el lugar | igual que en 1843 |
| después de 1877 | Compañía de Crédito y primer Banco Caracas; «más después se le quitaron las tres ventanas de la sala hacia el Sur y se le pusieron puertas para comercio»: almacenes, molino de maíz, colegio, ferretería | Landaeta, p. 11 | alta para el hecho, **sin fecha** | en 1911, **tres puertas en la sala del sur** |
| 1911 | La manzana, sin distinguir la casa | Plano de Razetti (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`) | alta para la manzana | fachada de comercio |
| 1912 | La Sociedad Patriótica la compra a los sucesores de Guzmán Blanco (14 de octubre) y la entrega a la Nación (28 de octubre). Dirección: «sur 1, N.º 22» | DHV; Landaeta, pp. 21–23 | alta | — |
| 1916–1921 | Decreto de reconstrucción del 16-10-1916; obras de Vicente Lecuna con Alejandro Chataing y Antonio Malaussena; inaugurada el 5-7-1921 | DHV; IPC, p. 46 | alta | — |
| 1930 | Patio cuadrado con corredores de pilares de madera, teja y pila de piedra | Revista Plus Ultra, febrero de 1930 (`fuentes/imagenes/1930-commons-patio-de-la-casa-natal`, dominio público) | alta | los corredores no se dibujan |
| 1936 | Bloque rayado «Casa Natal» con blancos adentro | Plano DCN de 1936 | alta | **forro de piedra clara y marco de piedra en el portón** |
| 1946 | Contorno propio dentro de la manzana, unos 3 m más ancho que el rayado de 1936 | Plano de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`), calce 2,07 m RMS | alta | igual que en 1936 |
| hoy | Un solo nivel, planta rectangular, zaguán y dos patios (el central con las habitaciones, el posterior con el servicio); «su imagen formal actual responde a la apariencia que le fuera dada en la intervención de 1921», con «materiales opulentos como el mármol». Muros forrados de mármol que imita sillares y portada de piedra con el escudo | IPC, p. 46; [Guía CCS](https://guiaccs.com/en/obras/birthplace-of-libertador-simon-bolivar/) (González Viso, Vegas y Peña) | alta para la casa actual | de aquí salen el nivel único, los dos patios y el acabado desde 1936 |

### Contradicciones y dudas que siguen abiertas

- **Quién la construyó y cuándo.** El DHV y el IPC la dan por casa del siglo XVII, de los Marín de Narváez. Landaeta
  (1912) recoge la tradición familiar de que «la fabricó el Coronel Don Juan Vicente de Bolívar» y solo prueba
  que en 1759 era suya. La Guía CCS la fecha en 1643. No se resuelve aquí: en todas las versiones existe en 1772.
- **El piso alto.** Existió antes de 1812 según las dos fuentes, pero ninguna dice sobre qué parte de la casa
  estaba («interiormente», dice Landaeta) ni desde cuándo. La lámina de 1912 muestra un solo piso a la calle. Va
  de un piso en 1772 y la ficha lo dice.
- **El día de la venta de 1806**: 9 de junio (Landaeta, con el protocolo) o 19 de junio (DHV).
- **Cuándo se abrieron las puertas de comercio.** Entre la lámina de 1883 y el folleto de 1912. En 1889 se dibuja
  todavía con ventanas: es la última vista fechada que Landaeta cita, no una prueba.
- **La lámina del folleto** no trae pie de autor. Por el texto (p. 11) parece ser la del cuadro de 1883, que El
  Cojo Ilustrado reprodujo en su n.º 500 (15-10-1912); el folleto es de la misma empresa. Si es así, la fachada de
  1772 se apoya en una reconstrucción pintada cien años después.
- **El ancho del solar** en los planos: 21,9 m en 1936, 25 m en 1946; el DHV publica 22,40 m. Va el del DHV.
- **Los patios antes de 1916.** No se halló descripción de la casa por dentro anterior a la reconstrucción.

## Referencias visuales

| Imagen | Fecha | Autor y procedencia | Licencia | Uso |
|---|---|---|---|---|
| Lámina «La casa donde nació el Libertador», en Landaeta Rosales, lámina sin numerar antes del texto | publicada en 1912 | sin firma; Emp. El Cojo, Caracas; ejemplar de la Universidad de Carolina del Norte en [Internet Archive](https://archive.org/details/lacasadondenacie00land) | publicada en 1912: dominio público por antigüedad; Internet Archive no declara derechos. **No se incorporó al paquete de fotos**: queda enlazada | fachada de 1772 a 1889: un piso, alero de teja, tres ventanas voladas, portón y una ventana |
| [Patio de la Casa Natal de Bolívar, 1930](https://commons.wikimedia.org/wiki/File:Patio_de_la_Casa_Natal_de_Bol%C3%ADvar,_1930.png) | febrero de 1930 | revista Plus Ultra (Buenos Aires), vía Commons | dominio público; ya estaba en `fuentes/imagenes` | patio restaurado (1936) |
| [Caracas Casa Natal 1967](https://commons.wikimedia.org/wiki/File:Caracas_Casa_Natal_1967.jpg) | 1967 | Veronidae, Commons | CC BY-SA 3.0; solo consultada | fachada restaurada, 21 años después de la última época |
| [Fachada de la casa natal de Simón Bolívar](https://commons.wikimedia.org/wiki/File:Fachada_de_la_casa_natal_de_Sim%C3%B3n_Bol%C3%ADvar.jpg) | 24-11-2013 | Fhaidel Domínguez, Commons | CC BY-SA 3.0; solo consultada | forro de mármol, portada y rejas. Es una foto actual: **no prueba** la fachada de 1936 |

No se encontró en Commons ninguna fotografía de la fachada anterior a 1921. Faltan por consultar: el cuadro de
Néstor Hernández (1883), la lámina del Papel Periódico Ilustrado (1883), El Cojo Ilustrado n.º 500 (1912) y el
libro de Lecuna y Planchart, «Historia de la casa de Bolívar y anotaciones sobre su reedificación» (1924), que
debe traer el estado anterior a la obra.

## El solar y la reserva (R13)

- Origen en el medio de la fachada, (9262,6; 7168,2) px; el eje entra al solar hacia el oeste.
- **Reserva** (`suprime`, `sinArboles`): el rectángulo del solar, 22,4 × 60,5 m = 1.355 m². Va **sin** `solarCompleto`:
  la casa está entre medianeras y, con él, se escondía toda casa vecina que tocara el solar y la Casa Natal quedaba
  sola en un claro. Así solo se esconde la casa que pisa el solar de verdad (25 % de la más chica de las dos huellas).
- **Colisión** (`planta`): siete crujías; los dos patios quedan transitables.
- No pisa la calle (ver abajo) ni la plaza de San Jacinto (El Venezolano), que está del otro lado de la calle.

Medido con `tools/hitos-manzanas.mjs` (`medirHitos`) sobre los informes de retiro de los datos completos
(`27abd10`), en las seis épocas, con el mismo resultado en todas:

| Manzana | Área | Recinto | Recinto dentro de la manzana | Manzana bajo el recinto | Clase | Decisión |
|---|---:|---:|---:|---:|---|---|
| `V1772-36902-0-0` | 11.572 m² | 1.355 m² | 100 % | 11,7 % | **chico** | se conserva |

No retira ninguna manzana y no toca ninguna otra.

El id de la manzana no es estable: sale del índice de la primera de sus casas y se corre con cada hito nuevo
(`V1772-36902-0-0` con `27abd10`, `V1772-36895-0-0` con `c5544d2`).

### El solar es una parcela de la manzana (al regenerar)

La tabla de arriba se midió antes de regenerar, cuando la manzana todavía tenía casas genéricas en el solar. En la
primera regeneración con la reserva adentro (`c5544d2`) la manzana salió **con una muesca del tamaño del solar**: es
una manzana «envolvente de parcelas visibles» (`tools/geo/manzanas_completas.py`), la ciudad ya no trae las casas
que el hito suprime y la envolvente dejaba afuera justo el solar. La casa quedaba entera sobre suelo de calle en
las seis épocas (0 % del recinto en la manzana, y el frente a 1,8 m o más del borde en el campo de manzanas), contra
la regla R13: el hito chico va **dentro** de la manzana, que se conserva entera.

Se corrigió en el generador, no en el hito:

- `completar` cuenta el solar de cada hito chico en pie en 1772 como **una parcela más** de la cuadra que toca
  (`solaresDeHitos` en el informe). No lo hace con el hito suelto (sin casas a menos de 1 m), con el que mide la
  mitad o más de la manzana que formaría (R13 la retira), con el que cae en una manzana de la referencia de 1772
  (`U1772-…`, que ya lo contiene) ni con la Plaza Mayor.
- el retiro de 1 m (`tools/geo/retiro_manzanas.py`) no recorta ese solar: las casas se recortan contra el límite
  retirado y el hito no, así que **el frente de la casa es el borde de la manzana**.

Medido en seco con `c5544d2` más el arreglo, sobre una copia de los intermedios, igual en las seis épocas:

| | Antes de la reserva (`27abd10`) | Regenerado sin el arreglo (`c5544d2`) | Regenerado con el arreglo |
|---|---:|---:|---:|
| Manzana (con retiro) | 11.572 m² | 10.013 m² | 11.564 m² |
| Recinto dentro de la manzana | 100 % | 0 % | 100 % |
| Frente respecto del borde (+ adentro) | 0,1 a 0,7 m | −2,0 a −12,2 m | 0,0 a 0,2 m |
| Fachada de los planos (sin corrimiento) | 9,0 a 9,7 m afuera | — | 9,7 m afuera |

Lo mismo le pasaba al conjunto de San Jacinto, en la manzana de enfrente (`docs/san-jacinto-integracion.md`).

### La casa está corrida 9,7 m al oeste, a propósito

Los planos de 1889, 1911 y 1946 coinciden en poner la línea de fachada entre x ≈ 9263 y 9270, y el fondo del solar
del DHV (60,5 m) cae donde termina el rayado de 1936 solo si la fachada está ahí. Pero el tejido del sitio sale
del mosaico de 1936, y ahí la costura entre las dos hojas tapa una franja de unos 23 m (de x ≈ 9243 a 9290), con
la calle y el frente de esta cuadra adentro: la manzana del modelo termina donde empieza la costura. Con su retiro
de 1 m, el borde de la manzana queda de 9,0 a 9,7 m al oeste de la fachada de los planos (medido contra el `limite`
de la manzana en los informes de retiro, igual en las seis épocas).

La primera versión de este PR dejaba la casa donde dicen los planos, y quedaba metida en la calle del modelo. Eso
no se publica así: el mapa base es el tejido del modelo. **Se corre el solar entero 9,7 m hacia el fondo**
(`CORRIMIENTO_M` en `src/hitos/datos/casa-natal.js`; el origen pasa de (9262,6, 7168,2) a (9243,6, 7164,2)), lo
justo para que ningún punto del frente pise la calle; quedaba entre 0 y 0,7 m adentro del borde de entonces y,
con los datos regenerados, sobre el borde mismo (de 0,0 a 0,2 m adentro). Se movió el origen
en vez de recortar el fondo para conservar los 22,40 × 60,50 m del DHV.

Lo que cuesta, y queda declarado en `verificar`, en las dudas de la ficha y aquí:

- la casa está 9,7 m al oeste de su lugar documentado; el fondo entra 9,7 m más en la manzana que el rayado;
- los patios quedan 9,7 m al oeste de los blancos del plano de 1936;
- la calle del modelo sigue midiendo en este tramo unos 25 m en vez de los 12 o 13 de los planos.

Lo que haría falta para quitarlo (`CORRIMIENTO_M = 0`) es que el generador de manzanas devuelva el borde que la
costura se comió. **El mecanismo 1 de #404 no alcanza**, medido el 1-12-2026 sobre el release
`datos-2026-12-01-1bc80d4` (#438):

| con `CORRIMIENTO_M = 9,7` | con `CORRIMIENTO_M = 0` |
|---|---|
| planta fuera de su manzana: 0 m² | **189,6 m²** de 1.192,1 (15,9 %) |
| recinto que el mecanismo 1 le suma a `V1772-36895-0-0`: 0 m² | **216,55 m²**, en las seis épocas, sin recortar ninguna otra manzana |
| planta y recinto sobre el núcleo de calzada (4 m): 0 m² | **0 m²** |
| cuánto sobresale del borde de su manzana: 0 m | **hasta 8,71 m** (media del trozo, 6,14 m) |
| R13 en las seis épocas: chico, se conserva, 1 manzana; `recintoEnManzana` 1; ocupación 0,1172 | **idéntico**: chico, se conserva, 1 manzana; `recintoEnManzana` 0,8402; ocupación 0,0985 |

O sea: el mecanismo 1 hace que la casa deje de estar sobre suelo ajeno —la manzana se extiende bajo su solar—
pero la casa sobresaldría 8,71 m por delante de la línea de fachada de sus vecinas, que es lo que el
corrimiento evita. Lo miden un test unitario (el frente contra el borde de la manzana, con el control de que
sin corrimiento salía 9 m) y un E2E (el frente contra el campo de manzanas que sirve el sitio); y
`tests/unit/corrimientos-hitos.test.js` vigila que este texto no vuelva a prometer lo que no pasa.

## El modelo

No lleva constructor propio: `src/hitos/datos/casa-natal.js` lo arma con las partes `cuerpo` y `ventanas` que ya
existían (310 triángulos con las cuatro fachadas). Dos piezas:

- `cuerpos`: las siete crujías de un piso con tejado de teja, iguales en las seis épocas;
- `fachada`, una por fase:

| Fase | Épocas | Qué lleva | De dónde |
|---|---|---|---|
| `colonial` | 1772 | portón y cuatro ventanas voladas con reja de madera | Landaeta, p. 11, y su lámina |
| `republicana` | 1843, 1889 | las mismas ventanas, sin las rejas de madera; las de hierro no se dibujan | Landaeta, p. 11 |
| `comercio` | 1911 | tres puertas en la sala del sur, portón y la ventana del norte | Landaeta, p. 11 |
| `restaurada` | 1936, 1946 | forro liso de piedra clara, marco de piedra en el portón y cuatro ventanas; el escudo y las rejas no se dibujan | IPC, Guía CCS; el número de ventanas, de fotos de 1967 y 2013 |

Interpretativo, y dicho en `verificar` y en la ficha: todas las alturas, el tamaño de los patios, el ancho y el
lugar exacto de cada vano, y que el volumen no cambie entre épocas.

## Qué queda de #247

- El piso alto anterior a 1812: falta una fuente que diga dónde estaba.
- Una vista fechada de la fachada entre 1883 y 1916, y de la fachada recién restaurada.
- La casa por dentro antes de 1916 (Lecuna y Planchart, 1924).
- Regenerar y publicar los datos: la reserva cambia el reparto de casas de la manzana.
- El borde este de la manzana de la casa, cortado por la costura del mosaico de 1936: la calle sale el
  doble de ancha. Mientras tanto la casa va corrida 9,7 m al oeste para no pisarla; al corregir el borde hay que
  devolverla a su lugar (`CORRIMIENTO_M = 0`).
- El entorno posterior a 1946 (Museo Bolivariano, Sociedad Bolivariana) queda fuera de las épocas del mapa.
