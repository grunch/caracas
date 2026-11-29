# Caracas de 1936 y expansión de 1946 — issue #103

## Qué es cierto y qué cambia

- Hotel Majestic: inaugurado el 30 de diciembre de 1930, demolido en 1949. Corresponde a 1936 y 1946. Faltaban marca y ficha en main `bdd418a`; se agregan.
- San Bernardino: la empresa urbanizadora se constituye en 1939. No corresponde representar la urbanización en 1936. El plano de 1946 ya la rotula y dibuja sus avenidas y viviendas; se agrega marca de sector desde 1946.
- Avenida Urdaneta: inaugurada el 29 de noviembre de 1953. No se agrega en 1936 ni 1946. La calle anterior no equivale a la avenida ensanchada.
- El Paraíso: marca y ficha desde 1911 ya implementadas; las calles y casas están en el tejido derivado de los planos. Se añade una precisión en la ficha de 1936. Esto no equivale a modelos individualizados de cada quinta.

## Fuentes contrastadas

1. [FAC, inauguración Majestic](https://fundaayc.com/2013/09/14/1930-inauguracion-del-hotel-majestic/) y [demolición](https://fundaayc.com/2013/11/04/1949%E2%80%A2-demolicion-del-hotel-majestic/). Se usa solo el año de demolición porque otras crónicas difieren en el día.
2. [FAC, Hoteles Nacionales](https://fundaayc.com/2019/11/17/hoteles-nacionales-2/): frente al Teatro Municipal/plaza Monagas, adaptación de edificios previos; medidas del terreno, no levantamiento del edificio entero.
3. [FAC, empresa San Bernardino en 1939](https://fundaayc.com/2016/11/04/1939-constitucion-de-la-empresa-que-construira-san-bernardino/).
4. [FAC, avenida Urdaneta en 1953](https://fundaayc.com/2013/09/26/1953-inauguracion-de-la-avenida-urdaneta/).
5. [Willem van de Poll, 1948, Nationaal Archief](https://commons.wikimedia.org/wiki/File:Stadsgezicht_met_Hotel_Majestica_in_Caracas_in_Venezuela,_Bestanddeelnr_252-8437.jpg), CC0 verificado en ficha local. Se inspeccionó la fachada desde el pórtico del teatro: cinco niveles, balcones, toldos y torre cupulada. La foto de 1948 no se presenta como foto de 1936 ni 1946.
6. Plano DCN de 1936: https://archive.org/details/WCWdb_18053. Plano basado en fotos de 1946: `fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn/ficha.json` (el año del identificador del catálogo no es la época representada).

Artículos FAC: derechos no verificados, solo enlaces y paráfrasis. No se copian imágenes modernas ni se modifica la atribución de la foto archivística.

## Posiciones y límites

San Bernardino: recorte original de 1946 [8400,2200,10800,4500], nombre y avenidas legibles. Punto original (9300,3260), transformado con `mapa_1946.calibrar().a_1936` a (12069.27,5370.76), redondeado a (12069,5371). Es referencia del sector, no un edificio ni límite administrativo.

Majestic (lectura previa, PR #238): se cotejaron el sector del teatro en ambos mapas y la foto de 1948. Los planos no rotulan el hotel; la marca quedó aproximada en (8260,7520). Esa lectura se superó con el expediente de emplazamiento de abajo.

R9: marcas de sector sin geometría propia. R11: vidas verificadas. Las reglas geométricas mantienen sus entradas en las siete épocas; no se declara cerrada una auditoría arquitectónica.

## El solar del Majestic (expediente de emplazamiento, 29-11-2026)

Tres fuentes independientes coinciden y fijan el solar; ninguna por sí sola bastaba:

1. **Las medidas del lote (FAC, «Hoteles Nacionales»).** El terreno medía 473 m², con «33,96 m de frente hacia
   la plaza Monagas» y 13,93 m sobre la calle Sur 4 (33,96 × 13,93 = 473,1: el lote es un rectángulo), con la
   torre «en la esquina del lote», «en diagonal con el Teatro Municipal». La plaza José Gregorio Monagas es la
   antigua plaza de San Pablo, el frente del teatro.
2. **El plano de 1946** (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`, calzado al marco de 1936 con
   `tools/geo/mapa_1946.py`, RMS 2,07 m). En la manzana entre las esquinas Puente San Pablo y San Pablo, el
   relleno discontinuo «resto-sur» (`tools/geo/referencias/1946-avenida-bolivar.json`) tiene un brazo sureste
   que **sobresale hacia la plaza** justo en la esquina de la calle Sur 4, con un frente de ≈33 m: el mismo
   ancho que publica la FAC. El resto del brazo queda retirado de la plaza.
3. **La foto de Van de Poll (1948, CC0)**, tomada desde el pórtico del teatro: la fachada larga del hotel da a
   la plaza, con la estatua de Monagas delante, y la torre cupulada queda en el extremo de la calle Sur 4,
   con los comercios de la esquina San Pablo detrás («Quincalla de San Pablo»). La vista en diagonal desde el
   teatro coincide con la descripción de la FAC.

Con eso el lote se fijó como `rectanguloPx({x: 8388, y: 7557, eje: EJE_DAMERO}, 33.96, 13.93)` en
`src/hitos/datos/majestic.js`: el frente al sur (la plaza) y el costado corto al este (Sur 4). Los cuatro
vértices caen dentro del polígono «resto-sur» y fuera de todos los tramos «en blanco» del plano de 1946
(lo afirma `tests/unit/majestic.test.js`). Los polígonos de referencia se leyeron a ±5 px (unos 3 m): esa es
la incertidumbre de la posición fina, declarada en la marca y en `verificar`.

Las capturas comparables de las seis épocas están en [`docs/capturas/majestic-103/`](capturas/majestic-103/),
con la misma cámara (`tests/e2e/capturas-majestic-103.mjs`); `antes-1936.png` y `antes-1946.png` son esa misma
vista en `main`, donde la manzana va con casas genéricas y la marca aproximada cae a 67 m del solar
(de (8260, 7520) a (8388, 7557), 133 px de 0,5 m). En 1772, 1843, 1889
y 1911 no hay hotel, y `perspectiva-1936.png` lo mira desde el lado del teatro.

| `main` (1936) | esta rama (1936) | perspectiva (1936) |
|---|---|---|
| ![antes 1936](capturas/majestic-103/antes-1936.png) | ![1936](capturas/majestic-103/1936.png) | ![perspectiva](capturas/majestic-103/perspectiva-1936.png) |

**R13** medida en seco sobre copia de los informes de retiro: el
hito es «chico» y cae en una sola manzana (U1772-0052), que se conserva; la única otra fila que cambia es la
`ocupacionManzana` compartida con el Teatro Municipal en esa manzana (0,0133 → 0,0441).

**Límites del modelo** (instalado el 29-11-2026, hito `hotel-majestic`, 1936-1946): ninguna altura está
medida; la planta baja de 4,4 m, los cuatro pisos de 3,3 m y la torre salen de los cinco niveles y las
proporciones de la foto de 1948, y son interpretativos. La composición de los dos edificios adaptados no se
diferencia (las fachadas se unificaron, FAC). Balcones, toldos, la figura del remate y las fachadas norte y
oeste (sin fotografía) no se modelan. El hotel sigue en pie en la época de 1946: el plano de ese año lo
dibuja (con trazo discontinuo), las fotos de 1948 lo muestran intacto y la demolición es del 8-3-1949
(`docs/issue-276-avenida-bolivar.md`); la ficha de 1946 cuenta la demolición.
