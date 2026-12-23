# Caminos de salida, alcabalas y avenidas del oeste: ficha de evidencias

Avance de [#270](https://github.com/grunch/caracas/issues/270) (caminos históricos y alcabalas) y de
[#275](https://github.com/grunch/caracas/issues/275) (avenidas Sucre y San Martín). Es documentación: **no se
agrega ninguna marca, ficha ni geometría al sitio**, y los datos publicados no cambian. Sí trae ejes y anchos leídos
sobre los planos, como etapas del catálogo, para cuando exista la red vial por épocas de
[#269](https://github.com/grunch/caracas/issues/269).

Los datos viven en [`evidencias/caminos-avenidas.json`](evidencias/caminos-avenidas.json), con la ficha de
evidencias del registro vial ([`red-vial-temporal.md`](red-vial-temporal.md)): una fuente por afirmación, fecha del
documento aparte de la del hecho, certeza, contradicciones sin resolver y lo que no se pudo documentar. Las tablas
que siguen a la marca de abajo se generan desde ahí; `tests/unit/caminos-avenidas.test.js` comprueba que no se
desfasen.

## Qué se hizo y cómo

- **Planos de 1936 y 1946.** Se leyeron recortes del mosaico de 1936 (0,5 m por píxel) y del plano de 1946
  reducido (unos 2 m por píxel en la primera lectura; 1,1 m por píxel, `public/plano/1946/grande.webp`, en la
  segunda), en Catia, Palo Grande, Candelaria, El Valle y Sabana Grande.
- **Planos de 1889 y 1911.** Segunda lectura (04-12-2026): los dos planos calzados sobre el mosaico de 1936
  (`fuentes/derivados/<año>/calzado.tif`, en sus mismos píxeles). El de Mestre (1889, escala 1:5.000) tiene un RMS
  dejando uno fuera de 7,81 m y un p90 de 13,11 m; el de Razetti (1911), 6,89 m y 12,19 m. El error de cada etapa
  de esos planos es ese p90. La hoja de 1889 termina hacia x 5853, así que no llega a Catia, a la Plaza Italia ni a
  la esquina de Alcabala del camino de La Vega; la de 1911 trae su leyenda sobre Catia y al este de Quebrada Honda.
- **1772.** No se volvió a mirar el plano: se usa lo que ya está transcrito en
  `specs/auditoria-1772/trazado-calles-original.json` y `tools/geo/referencias/1772-calles-1936.json`.
- **1843.** Se parte de la leyenda transcrita en `specs/auditoria-1843/leyenda.json`, y el dibujo se releyó para
  ubicar sus signos: la letra x (Alcabala de Candelaria), al leer los puentes de #271; el signo ȝ̃ del camino de
  Catia, con su punteado (#757); y la y (Sabana Grande), la z (La Guaira) y la + (La Vega), en #771. Los caminos de
  Catia y de Sabana Grande se dibujan en el sitio; la z y la + caen fuera del calce y no
  ([`caminos-1843.md`](caminos-1843.md)).
- **Fuentes escritas.** Cilento (Academia Nacional de la Ingeniería y el Hábitat), el capítulo de Vargas de
  *GeoVenezuela* (Fundación Empresas Polar), Altez (Boletín de la Academia Nacional de la Historia, 2008) y cinco
  entradas de la Fundación Arquitectura y Ciudad. Todas secundarias. Las leyeron dos subagentes, que devolvieron
  citas textuales con página; nadie las cotejó contra un archivo.
- Las posiciones entre paréntesis son píxeles del mosaico de 1936, leídos a ojo sobre una rejilla. Las de un rótulo
  sirven para encontrarlo; las de un eje (`puntos`) son el centro de la calle leído en recortes ampliados, y su
  error es el del calce del plano. Ninguna es todavía una huella del sitio.
- **Anchos.** Se leyeron a ojo sobre recortes a dos o tres aumentos con una rejilla de 5 m, de línea a línea de
  las dos orillas que dibuja el plano y en perpendicular al eje. Cada sección vale ±1 m; el ancho de la etapa es el
  media de las secciones medidas, redondeada al medio metro, y las secciones se citan en su lectura.

## Hallazgos

1. **Tres infraestructuras distintas hacia La Guaira**, que no se sustituyen: el camino de recuas colonial, la
   carretera de carruajes de 1837–1845 y la autopista de 1953. En 1843 la carretera estaba en obra (se inaugura el
   14 de enero de 1845); **qué tramo estaba abierto en 1843 no lo dice ninguna fuente leída**. El plano de 1936 la
   rotula «Carretera Caracas–La Guaira» en Catia.
2. **El plano de 1889 dibuja las dos salidas a La Guaira y las distingue por el nombre.** El «Camino viejo de la
   Guaira» baja recto del norte a La Pastora, entre la quebrada de Los Padrones y el Catuche; el «Camino de la
   Guayra» sale al oeste por Las Tinajitas, hacia Catia. Que el segundo sea la carretera de 1845 es una inferencia
   por su rumbo y por el «viejo» del otro. El camino viejo de 1889 corre **unos 125 m al oeste** del eje de 1772
   (L1772-0077, sector de calce débil): la contradicción queda pendiente. En 1911 y 1936 esa calle llega a la
   esquina «Puerta de Caracas».
3. **El eje de 1772 del camino de La Vega no es la «Sur Ocho» de 1936: la cruza.** La lectura anterior de este
   documento decía que L1772-0083 caía sobre la «Sur Ocho»; superpuesto al plano, pasa a unos 6 m de la esquina
   «Cruz de la Vega» (6230, 8700), pero hacia el oeste corre unos 40 m al norte de la calle y al este termina dentro
   de una manzana. Que la «Sur Ocho» y la avenida San Martín sigan el viejo camino lo dice FAC [7], no el plano de
   1772: la etapa de 1936 queda como inferida. La posición de la esquina sigue siendo una lectura propia: no está en
   el diccionario de esquinas del repo.
4. **El camino de Catia de 1772 es, en su tramo oeste, la «Calle Real de Colombia» de 1936**, al sur del río
   Caroata: los tres primeros puntos de L1772-0076 caen a menos de 10 m de esa calle. El rótulo «Avenida Sucre»
   va por la otra orilla, y es la orilla del «Camino de la Guayra» de 1889.
5. **En 1936 «Avenida San Martín» empieza en la esquina de Alcabala.** El rótulo va de ahí hacia el suroeste; el
   tramo de Capuchinos a la Plaza Italia se sigue llamando «Sur Ocho». FAC da el nombre San Martín desde 1922, sin
   decir en qué tramo. En 1911 la misma calle ya lleva el tranvía, sin rótulo.
6. **Las esquinas de alcabala son más viejas que el plano de 1936.** El plano de 1889 rotula «Alcabala» la esquina
   de Candelaria, a unos 12 m de la esquina «Alcabala» de 1936, y «Alcabala Sur» la que el plano de 1936 llama
   «Alcabala Vieja», a unos 4 m. Los planos de 1911 y 1946 repiten los dos nombres. La leyenda de 1843 solo enumera
   dos alcabalas (Valle y Candelaria) y la Puerta de La Guaira. La de Candelaria es la única ubicada: su letra x
   está sobre la calle del este, unos 55 m al este de la esquina «Alcabala» de 1936 y unos 65 m antes del puente de
   Anauco. Que una esquina sea el lugar de una alcabala de 1843 sigue siendo una inferencia, y ningún plano dibuja
   un edificio de alcabala.
7. **El camino de Sabana Grande sería el «Camino de Petare» de 1889**: es una inferencia por el rumbo. El plano de
   1889 dibuja un camino de doble trazo en el mismo lugar que el de la y de 1843, al este del puente de Anauco, y
   rotula «Camino de Petare» unos 850 m más al este, al sur del Ferrocarril Central. Ahí el doble trazo sale al
   este-sureste y termina justo antes del rótulo, en (14473, 8053); cómo sigue no se sabe: la línea sola que llega
   al borde de la hoja es el lindero de una casa, no la vía.
8. **La plaza de Catia se llama «Plaza La Libertad» en el plano de 1936**, mientras FAC dice que de 1935 a 1941 se
   llamó «Agustín Codazzi». Contradicción pendiente.
9. **La estatua de Sucre no está en Catia en 1936 ni en 1946.** Según FAC, la plaza la recibe «después de 1951»
   (una cota inferior: no da el año); la ecuestre de Lorenzo González de 1922 estaba en el cruce de la avenida San
   Martín con la 19 de Diciembre (foto de hacia 1945). El issue pedía cotejar esto antes de modelar el monumento:
   no se modela.
10. **El «ensanche de 1924» de la avenida Sucre no aparece en la fuente.** La entrada de FAC solo cita, para enero
    de 1924, mejoras y veintidós focos de alumbrado. Queda como dato sin documentar.
11. **Nueva Caracas ya tiene toda su retícula en 1936**, con la avenida España y la Plaza Pérez Bonalde, pero casi
    vacía; en 1946 las manzanas del norte están edificadas.

## Anchos: lo que mide el plano de 1936

Ningún documento escrito da el ancho de un camino, ni el de las avenidas Sucre o San Martín antes de sus ensanches
de 1952 y 1954. Los 26 m y los 30 m de esas obras **no valen para 1936 ni 1946**. El plano de 1936 sí deja medir
la distancia entre las dos orillas que dibuja:

| Vía en 1936 | Secciones | Ancho de la etapa | Después del ensanche |
|---|---|---:|---:|
| Avenida Sucre, de la Plaza La Libertad (2275, 4411) a (4840, 4996), y en Las Tinajitas | 8,31–10,27 m de x 2275 a x 2575 (12 perfiles); 10,5–12,5 m de x 2600 a x 4206 (32 perfiles, mediana 11,75 m; 10,5 m en x 2625); 11,43–13,21 m de x 4225 a x 4550 (11 perfiles); 15,37–16,37 m de x 4600 a x 4675 (4 perfiles), de 14,61 a 18 m en la curva hacia x 4840; 12,21–12,52 m de x 6825 a x 6950 (6 perfiles), de línea a línea | 9,5 m hasta x 2838 ([`sucre-catia-plaza-275.md`](sucre-catia-plaza-275.md)); 11 m hasta x 4200 ([`calles-del-plano-275.md`](calles-del-plano-275.md)); 12 m de x 4200 a x 4580 y 16 m de x 4580 a x 4650, 14 m hasta x 4685 y 16 m hasta x 4840 ([`sucre-agua-salud-275.md`](sucre-agua-salud-275.md)); 11 m de x 6825 a x 6960 ([`sucre-tinajitas-oeste-275.md`](sucre-tinajitas-oeste-275.md)) y 12,5 m de x 6960 a x 7053 ([`las-tinajitas-275.md`](las-tinajitas-275.md)) | 26 m (1952) |
| Avenida San Martín, al suroeste de Alcabala | 12,69–13,83 m de Alcabala a x 5200 (25 perfiles); 11,55–12,63 m de x 5200 a x 4950 (21 perfiles); 9,87–12,90 m de x 4790 a x 4375 (17 perfiles), de línea a línea | 13,5 m hasta x 5200 ([`san-martin-alcabala-275.md`](san-martin-alcabala-275.md)); 12 m hasta la plazoleta, que se dibuja por su contorno ([`san-martin-plazoleta-275.md`](san-martin-plazoleta-275.md)); 11 m al oeste de x 4790 | 30 m (1954) |
| «Sur Ocho», de la Plaza Italia a Capuchinos | 10,5–12,9 m (75 perfiles, mediana 11,9 m), de línea a línea | 11,5 m ([`calles-del-plano-275.md`](calles-del-plano-275.md)) | 30 m (1954) |

En la avenida Sucre las dos líneas no son fachadas: las casas quedan atrás y sueltas, así que es el ancho de la vía
que dibuja el plano, no el de la calle entre fachadas. En la San Martín y en la «Sur Ocho» las líneas sí siguen el
frente de las manzanas. El plano de 1946, reducido, no deja medir con ese detalle.

Otra medida es la de [`mediciones/vialidad/secciones-modernas.json`](mediciones/vialidad/secciones-modernas.json)
(#303), que mide el eje de *hoy* contra las manzanas que el sitio dibuja: donde hay corredor, su ancho mediano es de 22 m para la avenida
Sucre en 1936 y 1946, y de 21 y 23 m para la San Martín; el 15 % y el 19 % de esos ejes cae dentro de una manzana
de 1936. Es una medida de las manzanas del sitio sobre un eje moderno, no el ancho histórico de la calle, y no se
compara tramo a tramo con la tabla de arriba: toma todo el eje de hoy con ese nombre. Donde sí se miraron juntos,
en los tramos sospechosos de #277 (Las Tinajitas), el plano dibuja la avenida Sucre con 12 a 13 m y el sitio deja
unos 20.

## Estado de los criterios

| Criterio | #270 | #275 |
|---|---|---|
| Ficha de evidencias por etapa | Hecha para 1772, 1843, 1889, 1911 y 1936; 1946 en las alcabalas y el camino de La Vega | Hecha para 1911, 1936 y 1946; 1889 no llega a Catia ni a Palo Grande |
| Huella georreferenciada | Ejes leídos del camino viejo de La Guaira (1889), de los caminos de Catia y de Sabana Grande (1843), del camino de Catia (1936) y de la «Sur Ocho» (1936, con ancho); las alcabalas no tienen solar | Ejes y anchos de 1936 de la Sucre y la San Martín; falta llevarlos al sitio (#269) |
| Variantes por época | En 1889, el «Camino viejo de La Guaira» y el «Camino de Petare» se dibujan como franja de tierra, con marca y ficha ([`caminos-1889.md`](caminos-1889.md)); en 1843, los caminos de Catia y de Sabana Grande ([`caminos-1843.md`](caminos-1843.md)); el resto depende de la red vial por épocas (#269) | No hay marca ni ficha: depende de #269 |
| Referencias visuales | Ninguna imagen con licencia; las de las fuentes no se incorporan | Igual |
| Pruebas y capturas | Tests del catálogo y de los caminos de 1889 y 1843 (`tests/unit/caminos-1889.test.js`, `tests/unit/caminos-1843.test.js`), capturas en las seis épocas (`capturas/caminos-1889/`) y en 1843 (`capturas/caminos-1843/`) | Tests del catálogo; nada que capturar |
| Reglas de construcción y rendimiento | Los caminos de 1889 son suelo sin planta: ninguna casa ni manzana del sitio debajo, ni árboles; medido en [`caminos-1889.md`](caminos-1889.md) | No aplica |
| Dudas abiertas | Escritas por elemento, abajo | Escritas por elemento, abajo |

## Qué sigue

- Llevar estos ejes y anchos a la red vial por épocas de #269 y medir ahí, contra las manzanas de cada época, lo
  que el sitio deja de calle. Hoy el sitio no dibuja calles propias por época: las deja entre manzanas.
- El camino de La Guaira (z) y el tramo oeste del de La Vega (+) de 1843 quedan fuera del calce: falta un segundo plano
  que confirme el lugar. El tramo de La Vega dentro del calce se dibuja ([`caminos-1843.md`](caminos-1843.md)). La x, la ȝ̃ y
  la y ya están ubicadas, y sus caminos se dibujan; el atlas de #267 ([`issue-267-equipamientos.md`](issue-267-equipamientos.md))
  ubica la w en (9684, 9329) y la v sobre el dibujo, entre dos edificios a los lados del camino de La Guaira y junto
  a la z, pero fuera del calce: sin posición en el mosaico.
- Dibujar los demás caminos donde su plano los trae fuera de la ciudad (lo pendiente, en [`caminos-1889.md`](caminos-1889.md) § Lo que queda).
- El camino de El Valle: comparados el doble trazo de 1889, la calle del tranvía de 1911, la de 1936 y el eje de 1772
  ([`camino-valle-270.md`](camino-valle-270.md)). Para dibujarlo falta un punto de control al sur del Guaire en los
  calces de 1889 y 1911.
- Marcas: solo cuando haya posición leída. Hoy la tendrían la Plaza La Libertad y la Plaza Pérez Bonalde (son
  puntos de control en `tools/geo/gcp/1936-wgs84.json`); las alcabalas, como nombres de esquina, la tienen en
  1889, 1911, 1936 y 1946.
- El monumento de la plaza de Catia y el de la avenida San Martín quedan sin modelar: no hay estudio en Miraflores.

## Referencias visuales

No se incorpora ninguna imagen. Las entradas de FAC anotan la procedencia («Colección Crono Arquitectura
Venezuela», «Colección Fundación Arquitectura y Ciudad», redes) sin licencia; quedan como enlaces de consulta. El
único mapa del catálogo con licencia establecida que cubre los caminos fuera del casco es
`fuentes/mapas/1908-archiveorg-laguaira-caracas-vicinity-wardept` (dominio público, 1:62.500): no se leyó acá.

<!-- catálogo: lo que sigue se genera con `node tools/catalogo-evidencias.mjs`; no editar a mano -->

## Lo que deja leer el plano de cada corte

«Sin lectura» es que nadie leyó ese plano para ese elemento: no es una ausencia. La certeza va entre paréntesis.

| Elemento | 1772 | 1843 | 1889 | 1911 | 1936 | 1946 |
|---|---|---|---|---|---|---|
| Camino de La Guaira (Camino Real, «de los Españoles») | **Existe** (documentada). Trazo L1772-0077, de (8304, 4713) a (7976, 3719), hacia el norte de La Pastora. Eje aproximado leído sobre el original, inspeccionado y no aprobado para generar; el doble trazo no se midió, así que no hay ancho. Sector de calce débil (banda de 30 m): no medible. | **Existe** (documentada). «Camino de La Guaira». Letra z de la leyenda («id. de La Guaira»); la letra v es la «Puerta de La Guaira». El atlas de #267 (docs/issue-267-equipamientos.md) pone la v junto a la z, en el borde norte del dibujo; la v queda fuera del calce y la z no tiene posición leída en el mosaico de 1936. La z está en el facsímil hacia (2458, 1192), sobre un camino de línea punteada que baja al sur-sureste hasta la punta norte de La Pastora, al norte del recorte calzado y de los puntos de control: sin un segundo plano que confirme el lugar, no se dibuja (docs/caminos-1843.md). | **Existe** (documentada). «Camino viejo de la Guaira». Rótulo «Camino viejo de la Guaira» a lo largo de un doble trazo recto que baja del norte, entre la quebrada de Los Padrones y el Catuche, de (7583, 3100) a (7868, 4300), donde entra en La Pastora junto a «la Represa». El doble trazo está a unos 8 m de línea a línea; no se toma como ancho. A la altura de y 3719 corre unos 125 m al oeste del eje L1772-0077. Error: p90 del calce del plano (13,11 m). | **Existe** (inferida). Sin rótulo de camino. La calle que sube de La Pastora por el mismo rumbo llega a la esquina «Puerta de Caracas», hacia (7650, 3520); el borde de la hoja corta el dibujo hacia y 3200. | **Existe** (inferida). Sin rótulo de camino. La calle que sube de La Pastora a la esquina «Puerta de Caracas» (7550, 3150) pasa a unos 10 m o menos del eje de 1889 en y 3700 y en y 4000 (lectura a ojo). Más al norte el plano solo dibuja veredas sin nombre. | Sin lectura |
| Carretera de La Guaira (carretera de Catia o Camino del Norte) | Sin lectura | **En obra** (inferida). El plano no la rotula como carretera. La leyenda trae un «Camino de Catia» de signo dudoso. Que en 1843 estaba en obra sale de las fechas de la obra (1837–1845), no del plano. | **Existe** (inferida). «Camino de la Guayra». Rótulo «Camino de la Guayra» en (6100–6300, 5400–5550), al oeste de Las Tinajitas. La vía, de doble trazo, sale del caserío al norte del río Caroata, de (6500, 5605) a (6850, 5690), y el dibujo se acaba hacia x 6400; el ferrocarril lleva aparte la flecha «La Guayra». Que sea la carretera de 1845 y no el camino de Catia es una inferencia: va hacia Catia y el mismo plano llama «Camino viejo» al colonial. | **Existe** (inferida). Vía en ocre, sin rótulo, de Las Tinajitas por «Agua Salud» (5600, 5260) hacia Catia, hasta el borde del dibujo en (4560, 4870), al norte del ferrocarril «F. L. G. C.». No se midió su distancia al eje de 1936. | **Existe** (documentada). «Carretera Caracas–La Guaira». Rótulo al norte de la Plaza La Libertad de Catia, entre (2400, 4000) y (2750, 4250), junto a la vía del ferrocarril. | Sin lectura |
| Camino de Catia («Viejo Camino del Oeste») | **Existe** (documentada). Trazo L1772-0076, de (6585, 5696) a (7002, 5874), al oeste de Pagüita. Eje aproximado leído sobre el original, inspeccionado y no aprobado para generar; el doble trazo no se midió, así que no hay ancho. | **Existe** (dudosa). «Camino de Catia». «id. de Catia», con un signo de lectura dudosa (ȝ̃, una z con tilde). El signo está en el dibujo hacia (6545, 5065), en la punta noroeste de un punteado sencillo que baja al sureste, distinto de la cuadrícula proyectada, de (6589, 5100) a (7380, 5862), donde se junta con una línea de la cuadrícula: unos 560 m. A la altura de x 7000 corre unos 125 m al norte del eje L1772-0076: que sean la misma vía no está resuelto. Error: p90 del calce del plano (18,27 m), mayor fuera de la ciudad. En el sitio, solo en 1843 (docs/caminos-1843.md). | Sin lectura | Sin lectura | **Existe** (documentada). «Calle Real de Colombia». El tramo oeste del eje L1772-0076, de (6585, 5696) a (6720, 5725), cae a menos de 10 m del eje de la calle que el plano rotula «Calle Real de Colombia», al sur del río Caroata, leído en (6585, 5703) y (6720, 5712). Al este, el eje de 1772 baja hacia (7002, 5874) y se aparta de esa calle. El rótulo «Avenida Sucre» va por la otra orilla. | Sin lectura |
| Camino de La Vega (camino de Antímano, Carretera de Occidente) | **Existe** (documentada). Trazo L1772-0083, de (5923, 8653) a (6332, 8753): doble trazo hasta la orilla. Eje aproximado leído sobre el original, inspeccionado y no aprobado para generar; el doble trazo no se midió, así que no hay ancho. Cae sobre la calle que el plano de 1936 rotula «Sur Ocho», a unos 6 m de la esquina «Cruz de la Vega». | **Existe** (documentada). «Camino de la Vega». «id. de la Vega», con una cruz por signo. La + está en el facsímil hacia (1782, 3665), en el marco oeste, sobre el camino de dos líneas que sale de San Juan hacia el oeste-suroeste, unos 540 m al oeste del recorte calzado: esa parte no tiene posición en el mosaico de 1936 y no se dibuja. El sitio dibuja el tramo de dentro del recorte, de x 6202 a x 6725 (docs/caminos-1843.md). | Sin lectura | **Existe** (documentada). La calle con el tranvía en rojo va de la «Alcabala Palo Grande» (5500, 8800) al noreste, hacia Guarataro, con la esquina «Cruz de la Vega» rotulada hacia (6200, 8700). No rotula la calle. | **Existe** (inferida). «Sur Ocho». «Sur Ocho» de la Plaza Italia (5760, 8830) a la de Capuchinos (6800, 8330), con la esquina «Cruz de la Vega» en (6230, 8700). De línea a línea, setenta y cinco perfiles cada 6 m dan una mediana de 11,9 m (de 10,5 a 12,9 entre el p10 y el p90; docs/calles-del-plano-275.md); la lectura a ojo de antes daba 13 m. Que sea el camino de La Vega lo dice FAC [7]; el eje L1772-0083 no la sigue: la cruza en «Cruz de la Vega», corre unos 40 m al norte de ella hacia el oeste y al este termina dentro de una manzana. | **Existe** (documentada). La misma calle, con la esquina «Cruz de la Vega» rotulada hacia (6250, 8610). Leído sobre el plano reducido. |
| Camino de El Valle | **Existe** (documentada). Trazo L1772-0084, de (9603, 10378) a (9817, 9443). Eje aproximado leído sobre el original, inspeccionado y no aprobado para generar; el doble trazo no se midió, así que no hay ancho. La conexión con la trama urbana está sin resolver. | **Existe** (inferida). La leyenda no enumera un camino del Valle, pero sí su alcabala (letra w) y la calle «de la alcabala del Valle» (n.º 136). | **Existe** (documentada). «Camino del Valle». Rótulo «Camino del Valle» en (9330–9550, 10030–10160), entre las dos líneas de un doble trazo que sale en curva de la calle del puente n.º 14, hacia (9294, 10000), y baja al sureste hasta la esquina sur del cerco de la «Estación del Ferrocarril del Valle», en (9521, 10159), donde se junta con la calle del puente n.º 15 y sigue al marco de la hoja. Medido en diez perfiles: de 9,6 a 10,4 m, unos 10 m de línea a línea, con las letras entre las dos; la línea del noreste es también el cerco de la estación, pero la vía se separa. No se dibuja: el punto de control del calce más cercano está a unos 430 m, al norte del Guaire, y su lugar es una extrapolación (docs/camino-valle-270.md). | **Existe** (inferida). Sin rótulo de camino. Del puente de Hierro (9450, 9420) sale al sur una calle con el tranvía en rojo que pasa por «El Portachuelo». Al sur de las casas, de (9640, 10160) a (9582, 10540), el plano dibuja solo su orilla oeste en negro y la línea roja del tranvía donde iría la del este, de 8 a 10 m una de otra (veinte filas). De y 10160 a y 10378, donde termina el eje L1772-0084, ese medio va a 14 m o menos de él; de y 10360 a y 10520, donde se midió la calle de 1936, queda de 41 a 46 m al oeste de ella: los puntos de control del calce están de unos 220 a 380 m. No se dibuja (docs/camino-valle-270.md). | **Existe** (inferida). La calle que baja de Roca Tarpeya al sur, junto al rótulo «El Portachuelo», hacia El Peaje: su medio, leído por filas entre sus dos orillas (de 7,5 a 10 m), va de (9674, 10360) a (9663, 10520). Que sea el camino de El Valle es una inferencia por el rumbo. Es el plano base: no tiene error de calce, pero el sitio no la dibuja como camino, porque en 1936 es una calle entre manzanas (docs/camino-valle-270.md). | Sin lectura |
| Camino de Sabana Grande (Camino Real de Petare, Carretera del Este) | Sin lectura | **Existe** (documentada). «Camino de Sabana Grande». Letra y de la leyenda. La y está en el borde este del dibujo, hacia (4935, 2685) del facsímil, junto al camino de dos líneas (unos 11 m de una a otra) que sale de la Alcabala de Candelaria (x), cruza el Anauco por su puente (f) y sigue al este entre huertas hasta el marco. Ese tramo queda fuera del recorte calzado (x hasta 11596) y de los puntos de control del calce (el más oriental, en x 10994): el eje es el medio de la banda blanca entre las dos líneas, un perfil por columna del facsímil, llevado al mosaico con el calce (Calce.a_1936, como la referencia de manzanas de 1843), de (11612, 7251), al este del puente, a (12733, 7546), unos 583 m. El plano de 1889 calzado dibuja un camino de doble trazo en el mismo lugar, a menos de 16 m de cada perfil; que sea el que ese plano rotula «Camino de Petare», unos 850 m más al este, es una inferencia por el rumbo; en los últimos 50 m antes del marco el dibujo de 1843 se curva al sureste y se aparta más de 18,27 m (el p90 del calce de 1843): ese trozo no se mide. Error: p90 del calce del plano (18,27 m), extrapolado. En el sitio, solo en 1843 (docs/caminos-1843.md). | **Existe** (documentada). «Camino de Petare». Rótulo «Camino de Petare» en (14450–14800, 8010–8120), al sur del «Ferrocarril Central». El plano dibuja la vía con un doble trazo, a unos 10 m de línea a línea, que sale al este-sureste entre las últimas manzanas desde hacia (13600, 7960) y termina en (14473, 8053), justo antes del rótulo; el eje es el de su tramo al este de la última manzana, de (14202, 8011,5) a (14473, 8053), unos 137 m de punta a punta; el sitio lo dibuja entero; el agua que pinta en el cruce, entre x 14314 y x 14345, es la quebrada Canoa del plano de 1936, solo referencia en 1889 (docs/hidrografia-epocas.md). La línea sola que sigue hasta el borde del dibujo, hacia (14950, 8198), cierra por el sur la casa que el plano dibuja junto al doble trazo, hacia (13780–13930, 7990–8030), así que es un lindero: no se toma como vía, y que el camino siga junto a ella no se puede saber (corrige la lectura anterior, que daba la vía hasta el borde). No se comparó con la «Calle Real de Sabana Grande» de 1936, que el plano de 1889 no alcanza. Error: p90 del calce del plano (13,11 m). | Sin lectura | **Existe** (documentada). «Calle Real de Sabana Grande». Calle edificada desde (16500, 9180) hasta el borde del dibujo en (18280, 9950). | Sin lectura |
| Alcabala de Candelaria | Sin lectura | **Existe** (documentada). «Alcabala de Candelaria». Letra x de la leyenda, dibujada en (11420, 7160) sobre la calle que sale al este, unos 65 m antes de la letra f (el puente de Anauco). El plano no dibuja un edificio propio. | **No se sabe** (documentada). «Alcabala». Rótulo «Alcabala» en la esquina de (11315, 7127), al sureste de la plaza de Candelaria. Es un nombre de esquina: el plano no dibuja un edificio de alcabala. | **No se sabe** (documentada). «Alcabala». Rótulo «ALCABALA» en la esquina con la «S. 15», hacia (11300, 7140), al oeste del «Puente Anauco». Es un nombre de esquina. | **No se sabe** (documentada). «Alcabala». Queda el nombre en una esquina, (11310, 7151), a unos 140 m al oeste del rótulo «Puente Anauco». Es un topónimo: no prueba que hubiera alcabala en 1936. | **No se sabe** (documentada). «Alcabala». Rótulo «Alcabala» hacia (11360, 7075), en la misma esquina. Es un nombre de esquina. Leído sobre el plano reducido. |
| Alcabala del Valle | Sin lectura | **Existe** (documentada). «Alcabala del Valle». Letra w de la leyenda. El atlas de #267 (docs/issue-267-equipamientos.md) ubica la w al pie del borde sur de la manzana 156, sobre la salida hacia El Valle, en (9684, 9329) del mosaico de 1936, con certeza media. No se cotejó aquí contra el calce: la posición es la de esa lectura. | **No se sabe** (documentada). «Alcabala Sur». Rótulo «Alcabala Sur» en la esquina de (9742, 9127), al norte del Guaire y del puente n.º 15. Es un nombre de esquina: el plano no dibuja un edificio de alcabala. | **No se sabe** (documentada). «Alcabala». Rótulo «ALCABALA» a lo largo de la calle norte–sur, hacia (9820, 9040). Es un nombre de lugar. | **No se sabe** (documentada). «Alcabala Vieja». Queda el nombre en una esquina, (9745, 9120), con la cota 879,29. Es un topónimo: «vieja» dice que ya no lo era. | **No se sabe** (documentada). «Alcabala». Rótulo «Alcabala» hacia (9820, 9090), sobre la calle norte–sur. Es un nombre de lugar. Leído sobre el plano reducido. |
| Esquina de Alcabala (camino de La Vega) | Sin lectura | Sin lectura | Sin lectura | **No se sabe** (documentada). «Alcabala Palo Grande». Rótulo «ALCABALA PALO GRANDE» sobre una manzana, hacia (5500, 8850), al sur de la «Est. Palo Gr.»; el tranvía pasa en rojo por su borde. Es un nombre de lugar: el plano no dibuja un edificio de alcabala. | **No se sabe** (documentada). «Alcabala». Nombre de esquina en (5480, 8980), al suroeste de la Plaza Italia. Es un topónimo. | **No se sabe** (documentada). «Alcabala». Rótulo «Alcabala» hacia (5510, 8890), al suroeste de la Plaza Italia, donde el plano de 1936 pone su esquina. Es un topónimo. Leído sobre el plano reducido. |
| Puerta de La Guaira | **No se sabe** (dudosa). El original dibuja una alcabala en el camino de La Guaira (`EX1772-012`), sin pareja segura en 1936; nadie transcribió su rótulo. | **Existe** (documentada). «Puerta de La Guaira». Letra v de la leyenda. El atlas de #267 (docs/issue-267-equipamientos.md) ubica la v sobre el dibujo, entre dos edificios rayados a los lados del camino de La Guaira y junto a la z, en el borde norte; queda fuera del calce, así que no tiene posición en el mosaico de 1936. | Sin lectura | Sin lectura | Sin lectura | Sin lectura |
| Avenida Sucre (Catia) | Sin lectura | Sin lectura | Sin lectura | Sin lectura | **Existe** (documentada). «Avenida Sucre». Rótulo «AVENIDA SUCRE» desde la Plaza La Libertad (2180, 4450) hacia el este, hasta pasar (4000, 5000); edificada a trechos, con la Capilla de Catia y el depósito del MOP sobre ella; las casas quedan detrás de las dos líneas que dibuja el plano, sin línea de fachada continua. El eje y el ancho de esta etapa son los de la franja de 11 m, de x 2838 a x 4200: treinta y dos perfiles entre x 2600 y x 4206 dan una mediana de 11,75 m (docs/calles-del-plano-275.md). Las demás secciones van en `secciones`. Junto a la plaza es más angosta, 9,5 m de x 2275 a x 2838. De x 2275 a x 2575, doce perfiles de la tinta, de línea a línea, dan de 8,31 a 10,27 m (mediana 8,92 m; docs/sucre-catia-plaza-275.md). En x 2620 se miden 10,51 m entre centros; el perfil da 10,5 m en x 2625. Hacia Agua Salud el plano la dibuja más ancha, en tramos con su propia franja: 12 m de x 4200 a x 4580, frente a «El Nacimiento» (once perfiles, de 11,43 a 13,21 m), y 16 m de x 4580 a x 4650, frente a «Alcabala» (cuatro perfiles entre x 4600 y x 4675, de 15,37 a 16,37 m; docs/sucre-agua-salud-275.md). La curva continúa con 14 m de x 4650 a x 4685 y 16 m de x 4685 a x 4840. El borde sur se interpola hasta x 4725. La franja deja libre la bifurcación al este de x 4840. El mismo rótulo vuelve en Las Tinajitas, de (6150, 5300) a (6550, 5560), junto a la placita «Diego de Losada»: allí la avenida tiene 11 m de x 6825 a x 6960 (seis perfiles, de 12,21 a 12,52 m; la franja es más angosta que el plano porque las casas del paquete pisan la calle; docs/sucre-tinajitas-oeste-275.md) y 12,5 m de x 6960 a x 7053 (docs/las-tinajitas-275.md; la lectura cada 5 px da de 12,71 a 12,95 m entre x 6955 y x 6975). Al oeste, 10,5 m de x 6195 a x 6825, de 9,5 a 12,5 m de línea a línea. | **Existe** (documentada). «Avenida Sucre». El mismo rótulo, de la plaza a Agua Salud (4900, 4900), y la avenida sigue al sureste. Leído sobre el plano reducido a 2 m por píxel. |
| Avenida San Martín | Sin lectura | Sin lectura | Sin lectura | **Existe** (documentada). La calle con el tranvía en rojo sigue al suroeste de la «Alcabala Palo Grande» (5450, 8850) hasta (4300, 9530), y pasa por el «Pte. Los Suspiros» (4900, 9150). No rotula la calle. De línea a línea mide 19 m (veintinueve perfiles entre x 4649 y x 5391, de 18 a 20 m), pero es el signo del plano y no se toma como ancho: con el mismo método, las calles del casco dan 15,5 m en 1911 y 7,5 m en 1936 (docs/calles-del-plano-275.md). | **Existe** (documentada). «Avenida San Martín». Rótulo «AVENIDA SAN MARTIN» al suroeste de la esquina Alcabala, de (5400, 9000) a (4700, 9500), frente a la Casa de Maternidad. El eje y el ancho de esta etapa son los del tramo de la esquina de Alcabala a x 5200: veinticinco perfiles de la tinta, de línea a línea, dan de 12,69 a 13,83 m (media 13,37 m), y la franja tiene 13,5 m, con el eje por el punto medio de las dos líneas (docs/san-martin-alcabala-275.md). Más al suroeste la calle es más angosta: 12 m de x 5200 a x 4950, frente al Instituto Luis Razetti (veintiún perfiles, de 11,55 a 12,63 m), luego la plazoleta de x 4790–4950, que se dibuja por su contorno (docs/san-martin-plazoleta-275.md), y 11 m de x 4790 a x 4333 (diecisiete perfiles, de 9,87 a 12,90 m; docs/san-martin-suroeste-275.md). Al oeste de x 4325 la casa del norte termina y la avenida se abre al cruce: solo queda la línea sur, y no hay ancho que medir (docs/calles-del-plano-275.md). La lectura a ojo de antes, sobre una rejilla ampliada, daba más ancho, y los perfiles de la tinta no lo confirman (docs/san-martin-alcabala-275.md § La lectura anterior). Al noreste, de la Plaza Italia a Capuchinos, la misma vía se rotula «Sur Ocho». | **Existe** (documentada). «Avenida San Martín». Rótulo «AVENIDA SAN MARTIN» en el mismo tramo, de (5400, 9050) a (4300, 9600). Leído sobre el plano reducido a 2 m por píxel. |
| Nueva Caracas, avenida España y Plaza Pérez Bonalde | Sin lectura | Sin lectura | Sin lectura | Sin lectura | **Existe** (documentada). «Nueva Caracas». Retícula completa entre x 1500 y 2700, y 4700 y 6600, con la «Avenida España» de norte a sur y la «Plaza Pérez Bonalde» en (1770, 6090); calles Colombia, México, Argentina, Brasil, Bolívar y Ecuador. La mayoría de las manzanas tiene pocas casas sueltas. | **Existe** (documentada). «Nueva Caracas». La misma retícula, ahora con las manzanas del norte rellenas de edificación; rótulos «Nueva Caracas», «Avenida España» y avenidas numeradas. Leído sobre el plano reducido a 2 m por píxel. |
| Plaza de Catia (hoy Plaza Sucre) | Sin lectura | Sin lectura | Sin lectura | Sin lectura | **Existe** (dudosa). «Plaza La Libertad». Plaza ajardinada en (2180, 4450), con ese rótulo, donde empieza la avenida Sucre. | **Existe** (documentada). La plaza sigue en el mismo sitio; su rótulo, de dos líneas, no se lee en el plano reducido. |

## Caminos de salida

### Camino de La Guaira (Camino Real, «de los Españoles»)

`camino:la-guaira-colonial` · camino de recuas · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

No es la carretera de 1845 ni la autopista de 1953.

**Nombres:** «Camino de La Guaira» (¿?–¿?) [3]; «Camino viejo de la Guaira» (¿?–¿?) [4].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1597 | Obra | Osorio ordena en 1597 el «Camino de la Montaña» sobre una pica indígena | «en 1597, ordenó la construcción de un camino, el “Camino de la Montaña”, siguiendo una pica indígena llamada “La Culebrilla”» (p. 175) | documentada | [1] |
| 1762 | Reforma | Empedrado en 1762 | «El hoy llamado “Camino de los Españoles” que data de inicios del siglo XVIII, se empedró en 1762 y, durante tres siglos, fue el único camino transitable entre Caracas y La Guaira» (p. 175) | dudosa | [1] |
| Sin fecha | Levantamiento | Camino de recuas y de gente a pie, no de carruajes | «Se trataba de un camino usado por recuas de mulas y gente a pie, de acuerdo a lo señalado por Cruxent, y no por carruajes o carretas» (p. 47) | documentada | [2] |
| Sin fecha | Nombre | Su nombre formal era Camino Real | «conocido históricamente como "el camino de los españoles", a pesar de que su nombre formal fuese el de Camino Real» (p. 47) | documentada | [2] |

**Contradicción pendiente — Desde cuándo es el único camino a La Guaira:**

- Data de inicios del siglo XVIII y se empedró en 1762 [1]
- Era el único camino desde principios del siglo XVII [2]

**Contradicción pendiente — Por dónde salía de Caracas:**

- El eje L1772-0077 sube por x 7950–8000, cerca del Catuche [5]
- El «Camino viejo de la Guaira» sube por x 7600–7800, unos 125 m al oeste, entre la quebrada de Los Padrones y el Catuche [4]

**No se pudo documentar:**

- Su ancho.
- Dónde estaba la puerta o alcabala en Caracas: el plano de 1772 dibuja una en este camino y no tiene pareja segura en 1936 (`EX1772-012`).
- La posición de la «Puerta de La Guaira» de la leyenda de 1843.
- Fortines del tramo de Caracas, con fechas.
- Si la «Puerta de Caracas» de 1911 y 1936 es la «Puerta de La Guaira» de 1843: es la misma salida, pero no el mismo nombre.

### Carretera de La Guaira (carretera de Catia o Camino del Norte)

`camino:carretera-la-guaira` · carretera de carruajes · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

El catálogo de vías posteriores a 1946 la trae como `moderno:carretera-vieja-la-guaira` para separarla de la autopista; acá va su obra y lo que dibujan los planos.

**Nombres:** «Carretera Caracas–La Guaira» (¿?–¿?) [7].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1837 | Proyecto | En 1837 la Diputación Provincial autoriza contratar la apertura del camino nuevo por la pica de Amado Pérez | «En 1837 la Diputación Provincial de Caracas había autorizado a la Junta Superior de Caminos para contratar “la apertura del nuevo camino… por la pica de Amado Pérez, hasta perfeccionarlo carretero”» (p. 175) | documentada | [1] |
| 1837–1845 | Obra | Se construye entre 1837 y 1845 | «carretera de Catia o Camino del Norte, que une Caracas con La Guaira, construido entre los años 1837 y 1845» (p. 344) | documentada | [6] |
| Sin fecha | Obra | Dirección técnica de Juan José Aguerrevere; no más de 5 % de pendiente y ocho varas de piso firme | «el menor declive posible (no más del 5%)… “ocho varas de piso firme en las partes rectas, y de doce por lo menos en las oblicuas o recodos”» (p. 11) | documentada | [1] |
| 1845 | Apertura | Inaugurada el 14 de enero de 1845 | «inaugurada el 14 de enero de 1845» (p. 11) | documentada | [1] |
| Sin fecha | Levantamiento | Sube por el cañón del Tacagua | «aprovechando la suavidad ofrecida por el cañón del Tacagua» (p. 51) | documentada | [2] |

**No se pudo documentar:**

- Qué tramo estaba abierto en 1843: ninguna fuente leída lo dice, solo que las «primeras ruedas» corrieron en enero de 1845.
- Contratista.
- Por dónde salía exactamente de Caracas.
- Si el «Camino de Catia» de la leyenda de 1843 es esta obra o el camino anterior.

### Camino de Catia («Viejo Camino del Oeste»)

`camino:catia` · camino · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

Lo continúa la avenida Sucre, más abajo.

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1845 | Apertura | La fuente fecha el «Camino de Catia» en 1845 | «la construcción primero del llamado Camino de Catia (1845) y más tarde (1883) del Ferrocarril Caracas-La Guaira» | dudosa | [8] |
| Sin fecha | Levantamiento | La primera conexión a Catia salía de la esquina noroeste de Santa Capilla hasta la quebrada Agua Salud | «la primera conexión hacia Catia se inicia en la esquina noroeste de Santa Capilla, hasta llegar a la quebrada Agua Salud» | documentada | [8] |

**No se pudo documentar:**

- Si el «Camino de Catia» de 1845 y el «Viejo Camino del Oeste» son la misma vía: la fuente usa los dos nombres sin aclararlo.
- Su ancho.
- Cómo lo dibuja el plano de 1889: al sur del Caroata no se distingue un camino propio.
- El plano de 1911 no llega a Catia: la hoja trae ahí su leyenda.

### Camino de La Vega (camino de Antímano, Carretera de Occidente)

`camino:la-vega` · camino · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

Lo continúa la avenida San Martín, más abajo.

**Nombres:** «Camino de la Vega» (¿?–¿?) [3] [9].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1810 | Levantamiento | Antiguo «Camino de Antímano», que el plano de 1810 llama «Camino de la Vega» | «Realizada sobre parte del trazado de lo que fue el antiguo “Camino de Antímano” (señalado también como “Camino de la Vega” en el plano de 1810, una de las puertas de entrada a Caracas)» | documentada | [9] |
| 1863 | Apertura | En 1863 ya funcionaba el tramo de Caracas a Los Teques de la Carretera de Occidente | «En 1863 ya estaba en funcionamiento el tramo de Caracas a Los Teques, de la que fuera llamada “Carretera de Occidente”, construida por Augusto Pecherman» (p. 15) | documentada | [1] |

**No se pudo documentar:**

- Fecha de la carretera de carruajes en el tramo urbano: la fuente solo fecha el tramo a Los Teques.
- Su ancho antes de que la calle se edificara.
- El plano de 1889 rotula «Cruz de la Vega» en el borde de su hoja, donde las esquinas vecinas caen 100 a 150 m al noroeste de las de 1936: no se usó.

### Camino de El Valle

`camino:el-valle` · camino · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1772 | Levantamiento | El plano de 1772 lo dibuja con doble trazo hacia la ribera del Guaire | Trazo L1772-0084 del original | documentada | [5] |
| 1843 | Levantamiento | En 1843 había una alcabala del Valle y una calle que llevaba su nombre | «Alcabala del Valle» (letra w); calle 136, «de la alcabª del Valle» | documentada | [3] |

**Contradicción pendiente — Por dónde baja la calle de El Portachuelo:**

- El eje L1772-0084 baja por x 9605–9640 entre y 10070 y y 10378 [5]
- La calle del tranvía baja por x 9575–9640 entre y 10160 y y 10540; de y 10160 a y 10378, donde termina el eje de 1772, queda a 14 m o menos de él [10]
- La calle que baja junto al rótulo «El Portachuelo» va por x 9659–9674; de y 10360 a y 10520 queda de 41 a 46 m al este de la de 1911, y en y 10360, cerca de donde termina el eje de 1772, a 34 m de él [7]

**No se pudo documentar:**

- Ninguna fuente escrita leída lo describe.
- Fecha de una carretera de carruajes a El Valle.
- Por dónde cruzaba el Guaire en 1772: el eje llega a la ribera y el plano no define un puente.
- Si la calle del tranvía de 1911 es el mismo camino que rotula el plano de 1889: los dos planos lo ponen donde su calce extrapola (a más de 420 m y de 220 m del punto de control más cercano) y no se pueden comparar tramo a tramo (docs/camino-valle-270.md).
- Cuál de los tres planos acierta en el lugar de la calle de El Portachuelo: hace falta un punto de control al sur del Guaire en los calces de 1889 y 1911.

### Camino de Sabana Grande (Camino Real de Petare, Carretera del Este)

`camino:sabana-grande` · camino · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

El tramo de la hoja y lo que queda fuera de ella están en el diagnóstico de #279.

**Nombres:** «Camino de Sabana Grande» (¿?–¿?) [3]; «Camino de Petare» (¿?–¿?) [4].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1875 | Apertura | La Carretera del Este, de Caracas a Petare, se inaugura en mayo de 1875 | «La llamada “Carretera del Este”, que partía de Caracas a Petare… fue inaugurada también por Guzmán Blanco en mayo de 1875» (p. 16) | dudosa | [1] |
| 1934 | Levantamiento | En 1934 llevaba del centro a Petare y conectaba las urbanizaciones del este | «conectados por la Carretera del Este que llevaba del centro hasta Petare» | dudosa | [11] |
| 1947 | Apertura | Inaugurada oficialmente el 12 de marzo de 1947 | «el 12 de marzo de 1947 […] el entonces Gobernador de Caracas, Gonzalo Barrios, inaugurara oficialmente la que se conoció como “Carretera del Este”» | dudosa | [12] |

**Contradicción pendiente — Fecha de la Carretera del Este:**

- Guzmán Blanco la inaugura en mayo de 1875 [1]
- Ya llevaba del centro a Petare en el plano de Röhl de 1934 [11]
- El gobernador Gonzalo Barrios la inaugura oficialmente el 12 de marzo de 1947 [12]

**No se pudo documentar:**

- No figura en el plano de 1772.
- Su ancho.
- Cómo lo dibuja el plano de 1911: la hoja trae su leyenda al este de Quebrada Honda.

## Alcabalas y puertas

### Alcabala de Candelaria

`alcabala:candelaria` · alcabala · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1843 | Levantamiento | La leyenda de 1843 la enumera, y una calle lleva su nombre | «id. de Candelaria» (letra x); calle 45, «de alcabala de la Candelarª» | documentada | [3] |
| Sin fecha | Levantamiento | Una crónica la llama también Alcabala del Este | «Históricamente se le conoció como la Alcabala de La Candaria [sic] o Alcabala del Este» | dudosa | [13] |

**No se pudo documentar:**

- Fecha de instalación y de cierre.
- El solar: ningún plano leído dibuja el edificio.
- Si la esquina «Alcabala» de 1936 es el mismo lugar que la alcabala de 1843: la letra x cae unos 55 m al este de esa esquina, con un calce de 18 m de error; es una inferencia por nombre y cercanía.

### Alcabala del Valle

`alcabala:el-valle` · alcabala · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1843 | Levantamiento | La leyenda de 1843 la enumera, y una calle lleva su nombre | «Alcabala del Valle» (letra w); calle 136, «de la alcabª del Valle» | documentada | [3] |

**No se pudo documentar:**

- Fecha de instalación y de cierre.
- El solar.
- Si la esquina «Alcabala Sur» de 1889, que es la «Alcabala Vieja» de 1936, es el lugar de la alcabala de 1843: el extremo norte del camino del Valle de 1772 queda unos 165 m al sur de esa esquina, y la letra w no está ubicada.

### Esquina de Alcabala (camino de La Vega)

`alcabala:la-vega` · alcabala · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1911 | Levantamiento | El plano de 1911 rotula «Alcabala Palo Grande» la manzana vecina | «ALCABALA PALO GRANDE» | documentada | [10] |
| 1936 | Levantamiento | El plano de 1936 rotula «Alcabala» la esquina donde empieza el rótulo «Avenida San Martín» | «Alcabala», con la cota 885,739 | documentada | [7] |
| 1954 | Reforma | La ampliación de 1954 de la avenida San Martín va «de Angelitos a Alcabala», según la cronología de FAC, que no cita fuentes; su artículo con referencias da otros extremos | «concluye la construcción del tramo de la Avenida San Martín comprendido entre las esquinas Angelitos a Alcabala, unos 1.232 metros de longitud» | dudosa | [14] |

**No se pudo documentar:**

- Toda su historia: ninguna fuente leída dice cuándo hubo ahí una alcabala; la leyenda de 1843 no la enumera.
- El plano de 1889 no llega a esta esquina: su hoja termina hacia x 5853.
- El solar.

### Puerta de La Guaira

`alcabala:puerta-la-guaira` · puerta · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1843 | Levantamiento | La leyenda de 1843 la enumera | «Puerta de La Guaira» (letra v) | documentada | [3] |

**No se pudo documentar:**

- Su posición.
- Si es la alcabala que el plano de 1772 dibuja en el camino de La Guaira.
- Fechas.

## Avenidas del oeste

### Avenida Sucre (Catia)

`avenida:sucre` · avenida · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

El tercer tramo, de 1952, está en el catálogo de vías posteriores a 1946 (`moderno:sucre-tercer-tramo-1952`): su ancho de 26 m y sus 314 demoliciones no valen para 1936 ni 1946.

**Nombres:** «Avenida Sucre» (1922–hoy) [8].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1922 | Nombre | El «Viejo Camino del Oeste» se llama avenida Sucre desde 1922 | «ya el “Viejo Camino del Oeste” era conocido como avenida Sucre desde 1922» | documentada | [8] |
| 1924 | Reforma | En enero de 1924 el gobernador da cuenta de mejoras y de 22 focos más de alumbrado, no de un ensanche | «ordené a la compañía respectiva que se hicieran instalaciones para veintidós focos más, los cuales fueron distribuidos del puente de Catia a las jabonerías» | documentada | [8] |
| 1952 | Reforma | El tercer tramo se inaugura el 23 de noviembre de 1952: 26 m de ancho y 314 casas demolidas en todo o en parte | «Tiene 3.234 metros de longitud y está comprendida entre la Plaza de Catia y la Plazoleta de las Tinajitas con un ancho de 26 Ms.» | documentada | [8] |
| 1954 | Reforma | Se cierra en 1954 con el viaducto Nueva República, que sustituye al puente de Pagüita | «concluyéndose el tercero en 1952 y cerrándose finalmente con la construcción en 1954 del viaducto Nueva República que sustituyó al antiguo puente de Pagüita» | documentada | [8] [15] |

**No se pudo documentar:**

- El ensanche de 1924 que nombra el issue: la fuente leída solo habla de alumbrado y mejoras ese año.
- Fechas de los tramos primero y segundo.
- El ancho anterior a 1952: ningún documento escrito lo da; el plano de 1936 sí lo deja medir.
- El nombre anterior a 1922 por tramo.

### Avenida San Martín

`avenida:san-martin` · avenida · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

La ampliación de 1954 está en el catálogo de vías posteriores a 1946 (`moderno:san-martin-ampliacion-1954`): 30 m de fachada a fachada. Antes de eso la avenida existía, más angosta.

**Nombres:** «Sur 8» (1897–hoy) [9]; «Avenida San Martín» (1922–hoy) [9].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1897 | Nombre | Desde el plano de 1897 la vía figura como «Sur 8» | «desde el plano de 1897 se detecta el término “Sur 8” como denominación de la vía» | documentada | [9] |
| 1922 | Nombre | Se llama San Martín desde 1922 | «así denominada desde 1922 en honor al general y prócer argentino José de San Martín» | documentada | [9] |
| Sin fecha | Levantamiento | El tramo antiguo iba de la esquina de Angelitos a Palo Grande, donde remataba en la Plaza Italia | «desde la esquina de Angelitos en la parroquia San Juan hasta el sector Palo Grande donde remataba en una plaza (la plaza de Italia que toma ese nombre en 1911…)» | documentada | [9] |
| 1922 | Levantamiento | Desde 1922 la estatua ecuestre de Sucre está en el cruce con la avenida 19 de Diciembre | «el cruce con la 19 de diciembre (donde se ubica desde 1922 la estatua ecuestre de Antonio José de Sucre realizada por el escultor venezolano Lorenzo González)» | documentada | [9] |
| 1924 | Levantamiento | La estatua de San Martín estuvo desde 1924 en el eje de la avenida | «inicialmente estuvo ubicada desde 1924 en el eje de la avenida. La plaza, realizada en 1955 al concluirse la ampliación de la vía» | documentada | [9] |
| 1954 | Reforma | En 1954 se amplía a 30 m de fachada a fachada, con 18 m de calzada: la cifra está en el artículo con referencias (¿Sabía usted? 93) y la repite la cronología de FAC | «El ancho de la nueva vía tiene 30 metros de fachada a fachada, la calzada de 18 metros de ancho y el ancho de las aceras 5,90 metros.» | documentada | [9] [14] |
| 1954 | Reforma | La obra reduce las plazas Capuchinos e Italia | «redujo considerablemente las dimensiones de las plazas Capuchinos e Italia» | documentada | [9] |
| 1954 | Reforma | La ampliación va de la esquina de Angelitos a la de Alcabala, 1.232 m, según la cronología de FAC, sin fuentes citadas | «concluye la construcción del tramo de la Avenida San Martín comprendido entre las esquinas Angelitos a Alcabala, unos 1.232 metros de longitud» | dudosa | [14] |
| 1954 | Reforma | La ampliación va de El Silencio a Palo Grande, según el artículo con referencias | «su última ampliación en 1954 entre El Silencio y Palo Grande» | dudosa | [9] |

**Contradicción pendiente — Extensión de la obra de 1954:**

- De la esquina de Angelitos a la de Alcabala, 1.232 m [14]
- Entre El Silencio y Palo Grande [9]

**No se pudo documentar:**

- El ancho anterior a 1954: ningún documento escrito lo da; el plano de 1936 sí lo deja medir.
- Cuántas casas se demolieron en 1954 y cuáles.
- Hasta dónde llegaba el nombre «Avenida San Martín» hacia el este en 1936: el plano rotula «Sur Ocho» el tramo de Capuchinos a la Plaza Italia.
- Cómo rotula el plano de 1946 ese mismo tramo: no se lee en el plano reducido.

### Nueva Caracas, avenida España y Plaza Pérez Bonalde

`avenida:nueva-caracas` · urbanización · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

**Nombres:** «Nueva Caracas» (1928–hoy) [8].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1928 | Obra | El Banco Obrero la construye en 1928: unas 58 manzanas trazadas por Oscar Ochoa, con la avenida España como eje norte–sur entre las dos plazas | «la construcción en 1928 como parte del plan de viviendas del recién creado Banco Obrero de una nueva urbanización que se denominó “Nueva Caracas”, organizada con base a una retícula de aproximadamente 58 manzanas rectangulares y cuadradas diseñada por el ingeniero Oscar Ochoa, que contaba con la avenida España (hoy Bulevar de Catia) como eje principal norte-sur que uniría la plaza Sucre con la Pérez Bonalde» | documentada | [8] |

**No se pudo documentar:**

- Fecha de la Plaza Pérez Bonalde.
- Avance de la construcción manzana por manzana entre 1928 y 1946.
- Ancho de la avenida España.

### Plaza de Catia (hoy Plaza Sucre)

`avenida:plaza-catia` · plaza · sin lectura donde ningún plano lo acredita: **pendiente**, no ausente.

**Nombres:** «General Juan Crisóstomo Gómez» (1928–1935) [8]; «Agustín Codazzi» (1935–1941) [8]; «Plaza La Libertad» (¿?–¿?) [7]; «Plaza Sucre» (1941–hoy) [8].

| Fecha | Qué | Afirmación | Cita | Certeza | Fuente |
|---|---|---|---|---|---|
| 1928 | Apertura | Se crea en noviembre de 1928 con el nombre de Juan Crisóstomo Gómez | «plaza “General Juan Crisóstomo Gómez” bautizada así en noviembre 1928 cuando fue creada, pasando luego a llamarse “Agustín Codazzi” a la muerte de Juan Vicente Gómez en 1935, para finalmente denominarse plaza “Sucre” en 1941» | documentada | [8] |
| 1936 | Nombre | El plano de 1936 la rotula «Plaza La Libertad» | «Plaza La Libertad» | dudosa | [7] |
| 1935 | Nombre | Según FAC se llama «Agustín Codazzi» de 1935 a 1941 | «pasando luego a llamarse “Agustín Codazzi” a la muerte de Juan Vicente Gómez en 1935» | dudosa | [8] |
| 1941 | Nombre | Se llama Plaza Sucre desde 1941 | «para finalmente denominarse plaza “Sucre” en 1941» | documentada | [8] |
| Sin fecha | Reforma | La estatua ecuestre de Sucre la preside «después de 1951»: es una cota inferior, la fuente no da el año | «pasando después de 1951 a ser presidida por una estatua ecuestre del Mariscal de Ayacucho realizada por el escultor Lorenzo González en 1922» | inferida | [8] |

**Contradicción pendiente — Nombre de la plaza en 1936:**

- Se llama «Agustín Codazzi» desde la muerte de Gómez, en 1935, hasta 1941 [8]
- El plano fotografiado en marzo de 1936 la rotula «Plaza La Libertad» [7]

**No se pudo documentar:**

- Fecha exacta en que la estatua de Sucre llega a la plaza: la fuente dice «después de 1951».
- Si la estatua vino de la avenida San Martín: las dos fuentes hablan de una ecuestre de Lorenzo González de 1922, y que sea un traslado es una inferencia.
- Cómo rotula la plaza el plano de 1946: no se lee en el plano reducido.
- Qué había en el centro de la plaza en 1936 y 1946.

## Fuentes

| N.º | Clase | Documento | Enlace |
|---:|---|---|---|
| 1 | secundaria con referencias | sin fecha; consultada el 2026-11-28 | <https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf> |
| 2 | secundaria con referencias | 2008 | <https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/2008/vol91/no363/3.pdf> |
| 3 | plano de época | sin fecha; consultada el ¿? | <https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas_(NYPL_b13925947-5382478).tiff> |
| 4 | plano de época | 1889 | <https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg> |
| 5 | plano de época | 1772 | <https://pares.cultura.gob.es/ParesBusquedas20/catalogo/description/26112> |
| 6 | secundaria con referencias | sin fecha; consultada el 2026-11-28 | <https://bibliofep.fundacionempresaspolar.org/media/1056/gv_t7_c57_p302_415_vargas_lres_single_preview.pdf> |
| 7 | plano de época | 1936 | <https://archive.org/details/WCWdb_18053> |
| 8 | secundaria con referencias | 2020 | <https://fundaayc.com/2020/07/26/sabia-usted-46/> |
| 9 | secundaria con referencias | 2022 | <https://fundaayc.com/2022/10/23/sabia-usted-93/> |
| 10 | plano de época | 1911 | <https://maps.princeton.edu/catalog/princeton-05741v14j> |
| 11 | secundaria con referencias | 2020 | <https://fundaayc.com/2020/09/20/sabia-usted-50/> |
| 12 | secundaria con referencias | 2020 | <https://fundaayc.com/2020/11/15/sabia-usted-54/> |
| 13 | crónica sin referencias | sin fecha; consultada el 2026-11-28 | <https://www.soydonrefran.com/esquina-de-alcabala/> |
| 14 | secundaria sin referencias | 2019 | <https://fundaayc.com/2019/10/01/1954-avenida-san-martin/> |
| 15 | secundaria con referencias | 2025 | <https://fundaayc.com/2025/01/19/sabia-usted-128/> |
