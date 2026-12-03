# Conjuntos institucionales: Academia Militar, Seminario, Bomberos y Observatorio (#344–#347)

Cuatro issues de la búsqueda del 28-11-2026 ([#397](https://github.com/grunch/caracas/issues/397)). Tres entran al
mapa con hito, marca y ficha, cada uno con la planta del plano calzado que lo dibuja; el cuarto, el Observatorio
Cajigal, queda como **límite documentado**, porque ningún plano calzado deja leer su planta. Las lecturas, en
píxeles del mosaico de 1936 y en metros del marco de cada hito, están en
[`conjuntos-georreferencia.json`](conjuntos-georreferencia.json). No se usa el plano de Sosa, por la cautela que le
ponen los propios issues.

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria, o dos que coinciden;
**baja** = una sola fuente sin respaldo, o interpretación.

## Academia Militar de La Planicie, hoy Cuartel de la Montaña (#345)

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 4-7-1903 | Concurso del MOP; ganan el ingeniero Alejandro Chataing y el arquitecto Jesús María Rosales | [FAC, etiqueta «La Planicie»](https://fundaayc.com/tag/la-planicie/) | media | ficha |
| 1904–1906 | «La construcción de la obra se había comenzado el 4 de enero de 1904 y terminada la obra gruesa el 4 de abril de 1906» | FAC | media | nada antes de 1911 (el plano anterior es el de 1889) |
| 1908 / 1910 | Inaugurada el 23-5-1908 y primer curso el 5-7-1910 (FAC); otras fuentes dan 1906, 1907 o 1910 | FAC; [Guía de Arquitectura y Paisaje de Caracas](https://guiaccs.com/obras/museo-historico-militar/) («Inaugurado en 1910») | baja para el día, alta para que en 1911 estaba en pie | verificar |
| 1911 | Bloque rojo 27 «Academia Militar.—Colina Cajigal, al Oeste de Caracas», sobre la «Planicie Cajigal»: unos 6.000 m², sin patios | Plano de Razetti de 1911 (calzado) | alta para la presencia | **hito desde 1911**, con la planta de 1936 |
| 19-4-1928 | El ministro de Guerra y Marina clausura la Escuela Militar | FAC | media | ficha de 1936 |
| 1936 | Contorno rotulado «Academia Militar»: anillo de crujías alrededor de un gran patio, resalto en el ala oeste, bloque del frente al este con un patio chico y dos torres redondas | Plano DCN de 1936 | alta para la planta | **la planta del hito** |
| 1945 | «el centro de formación regresó a La Planicie Cajigal [...] donde funcionó hasta 1949» | FAC | media | ficha de 1946 |
| 1946 | El mismo contorno, rotulado «Academia Militar» | Plano DCN de 1946 | alta | sigue |
| 1950–1981, hoy | Ministerio de la Defensa; Museo Histórico Militar; Cuartel de la Montaña | FAC | media | `hoy` de la ficha |

**Forma.** FAC: «parte de un doble patio», pórtico «remarcado por torres laterales»; la Guía: «planta rectangular
con un gran patio central». El plano de 1936 lo confirma: el gran patio (37 × 77 m), el patio chico del bloque del
frente (12,5 × 17,5 m) y dos círculos en las esquinas del frente este, las torres. FAC reproduce la planta y la
fachada este publicadas en *El Cojo Ilustrado* del 15-1-1904, sin licencia establecida: no se usan.

**Huella.** El plano de 1936 dibuja el edificio girado unos 10°: el marco tiene el eje `[0,9854, −0,1702]` y el
origen en el gran patio (6312 · 6565). La planta son once crujías rectangulares (4.643 m²) más dos torres
cilíndricas de 6 m de radio; el conjunto mide unos 97 × 101 m. Se simplifica: el ala norte sube unos 4 m más en su
tramo central y la sur baja unos 2 m, el ala este del anillo se ensancha en escalones, y las ranuras blancas de
las alas norte y sur no se dibujan.

**1911.** Es el mismo edificio, terminado en 1906: va la planta de 1936. El bloque de Razetti cae con su centro
unos 37 m al oeste-suroeste del centro del edificio de 1936, más que el máximo del calce de 1911 en sus puntos de
control (RMS LOO 6,89 m, máximo 19,58 m): es el calce lejos del centro y lo esquemático de las manchas de Razetti.

**Alturas.** Ninguna fuente da pisos ni metros: crujías de 10 m y torres de 14 m, por proporción, con techo plano.

## Seminario de Sabana del Blanco (#344)

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1918–1921 | Obra de 1918 a 1920 e inauguración el 3-7-1921 | resumen de búsqueda citado en el issue, sin cotejar | baja | no se usa |
| 1921 | «El Seminario se traslada al nuevo edificio de Sabana del Blanco gracias a la gestión del Arzobispo Felipe Rincón González» | [Cronología de la Universidad Católica Santa Rosa](https://pontificiaucsar.edu.ve/4867-2/) | media | ficha |
| 1936 | Contorno tostado rotulado «Seminario», entre Sabana del Blanco y el Cementerio de los Hijos de Dios: unos 64 × 75 m, con dos patios | Plano DCN de 1936 | alta | **hito desde 1936** |
| 1946 | Un bloque del mismo tamaño, unos 5 m al este y 10 m al norte, rotulado «Seminario», con el símbolo de cruz y otro dibujo por dentro | Plano DCN de 1946 | alta para la presencia | sigue con la planta de 1936 |
| 1955 | «Es inaugurado el edificio contiguo del Seminario ubicado en Sabana del Blanco» | Cronología de la UCSAR | media | fuera de época |
| hoy | Sede de la Universidad Católica Santa Rosa | OpenStreetMap (way 221407672) | media | `hoy` de la ficha |

La cronología de la UCSAR **no** trae el Interdiocesano de 1926–1927 que cita el issue: en 1926 y 1927 habla de
los estatutos. No se usa. **Antes de 1936 no se dibuja**: el plano de 1911 es anterior a la obra.

**Huella.** Marco derecho con el plano, origen en el patio de arriba (8411 · 3843). Siete cuerpos (3.087 m²):
el ala oeste entera (más angosta junto al patio de abajo), un bloque al noreste, el ala este, un travesaño y el
ala sur. Quedan abiertos el patio de arriba, la muesca por la que se abre al norte y el patio de abajo. El
rectángulo que el plano dibuja solo con su contorno dentro de la muesca no se modela. En 1946 la reserva llega
10 m más al norte y 5 m más al este, donde lo dibuja ese plano, para que no quede una casa genérica pegada al
frente. **Alturas**: 9 m por proporción, techo plano.

## Cuartel Central de Bomberos de la plaza López (#347)

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1934 | La estatua de Colón se lleva a Los Caobos; «Colón, desplazado por un cuartel de bomberos, fue instalado en Los Caobos» | [Cámara de Caracas, «El ballet de las estatuas»](https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/el-ballet-de-las-estatuas/); el año, de la tesis de Gonçalves citada en #394, sin cotejar aquí | media | ficha |
| 1936 | Trapecio rayado rotulado «Cuartel de Bomberos», con un patio en blanco, al este de la plaza España | Plano DCN de 1936 (fotografiado en marzo, restituido de marzo a diciembre de 1936) | alta para la planta; **no** para que estuviera en pie en marzo | **nada en 1936** |
| 5-7-1937 | «es inaugurado por el presidente Eleazar López Contreras el día 5 de julio»; «ubicado en la esquina de Plaza López de Caracas (hoy Plaza España)» | [FAC, «1937• Inauguración del Cuartel Central de Bomberos»](https://fundaayc.com/2025/03/27/1937-inauguracion-del-cuartel-central-de-bomberos/) | media | **hito en 1946** |
| 1946 | El mismo bloque, sin rótulo, unos 3 m más al norte | Plano DCN de 1946 | alta para la presencia | la planta de 1936 |
| 1952 | «La estación permaneció allí hasta el año 1952»; demolido para la avenida Urdaneta | FAC | media | `hoy` de la ficha |

Es el mismo caso de la Maternidad Concepción Palacios (#263): el plano de 1936 raya un edificio que en marzo de
ese año era una obra. **En 1936 no se dibuja**, y el tejido de 1936 sigue siendo el del plano. No se encontró
cuándo empezó la obra.

**Huella.** Marco derecho con el plano, origen en el patio (10221 · 6740). Un trapecio de unos 25 × 40 m (el lado
norte va con la calle, el oeste con la plaza, inclinado), con un patio de unos 9 × 16 m; el blanco del plano tiene
forma de C y se dibuja como ese patio con un cuerpo de unos 4,6 × 7,5 m dentro, pegado al ala este. Cinco prismas
convexos (896 m²). La reserva cubre también los 3 m del norte donde lo dibuja el plano de 1946. **Altura**: 8 m
estimados, techo plano. La foto de la fachada que publica FAC no tiene licencia establecida.

## Observatorio Cajigal (#346): límite documentado

| Plano | Qué se ve | Por qué no alcanza |
|---|---|---|
| Razetti, 1911 | Un símbolo rojo de 56 m² con el número 28, «Observatorio Cajigal.—Colina Cajigal» | es un símbolo, no una planta |
| DCN, 1936 | El rótulo «Observatorio Cajigal» en 5805 · 7372; el edificio cae sobre la juntura de las dos hojas, una franja de unos 7 m sin dato | solo trazos sueltos |
| DCN, 1946 | Rótulo «Observatorio Cagigal» y debajo una mancha de unos 30 × 13 m | a 0,44 px por píxel del mosaico no se distinguen muros ni cúpula |

Las fuentes tampoco dan forma: el artículo de 1988 del centenario
([tayabeixo.org](https://www.tayabeixo.org/articulos/centenario_cagigal.htm)) da el decreto del 8-9-1888, la foto
«Observatorio Cagigal en 1891», la refacción de 1933, la cúpula «pintada de rojo primero y de color plateado,
luego» y la demolición de 1953, pero no medidas, pisos ni arquitecto. **No se modela ni se marca**: una marca sin
edificio abriría un límite R9 (`specs/13`), como en #340. Haría falta una planta o una foto fechada con medidas, o
una copia del plano de 1936 sin la juntura en ese sitio.

## R13: ningún edificio sobre una manzana

Medido con `node tools/hitos-manzanas-tabla.mjs` sobre los informes de retiro del release
`datos-2026-12-03-c49f7c1`, en la rama (la tabla de `docs/manzanas-hitos.json` no se commitea aquí: con el release
nuevo cambian filas ajenas, y la regenera quien regenera los datos). Todas las manzanas que los hitos nuevos pisan
son **grandes** para el hito y se **retiran enteras** al regenerar los datos:

| Hito | Época | Manzana | Área (m²) | Ocupación | Decisión |
|---|---|---|---|---|---|
| academia-militar | 1911, 1936, 1946 | `M4-0222-A0` | 1.721 | 99,9 % | retirar |
| academia-militar | 1936, 1946 | `M5-3209-A0` | 4.510 | 98,8 % | retirar |
| seminario-sabana-blanco | 1936, 1946 | `M5-0641-A0` | 2.529 | 99,8 % | retirar |
| seminario-sabana-blanco | 1936, 1946 | `M5-0643-A0` | 650 | 100 % | retirar |
| seminario-sabana-blanco | 1936, 1946 | `M5-0663-A0` | 70 | 100 % | retirar |
| bomberos-plaza-lopez | 1946 | `V1772-38866-0-0` | 272 | 13,9 % | retirar (el recinto mide más de 1,25 veces la manzana y la pisa en más de un 10 %) |

Son las manzanas que el generador levantó del edificio mismo (las `M4-`, del rojo de Razetti; las `M5-`, del
tostado del plano de 1936) y un retazo heredado de 1772 junto a la plaza. Hasta que se regeneren los datos, la
reserva de cada hito (`suprime`, `solarCompleto`) ya esconde las casas genéricas que la tocan. En 1772, 1843 y
1889 ninguno de los tres existe y la tabla no cambia.

## Qué no se dibuja

Fachadas, vanos, almohadillado, almenas y el pórtico de la Academia; la capilla y los techos del Seminario; la
torre de prácticas, los portones y la fachada del Cuartel de Bomberos; el Observatorio entero. Lo que cambió
después de 1946.
