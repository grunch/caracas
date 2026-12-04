# Equipamientos sin modelo: atlas de la leyenda de 1843 y cotejo de las sedes de 1936 (#267)

Avance del [issue #267](https://github.com/grunch/caracas/issues/267). Es documentación: **no agrega ninguna marca,
ficha, modelo ni geometría**, y los datos publicados no cambian.

> **Al día al 4-12-2026** contra `origin/main` `97070ea8`: lo que entró después del atlas (PR #456, #299, #463, #505
> y #521) está en [Lo que entró después del atlas](#lo-que-entró-después-del-atlas), y la matriz y los conteos ya lo
> reflejan. El índice de edificios que faltaban (#397) está en [`issue-397-indice-faltantes.md`](issue-397-indice-faltantes.md). Los datos viven en
[`evidencias/equipamientos-1843.json`](evidencias/equipamientos-1843.json); `tests/unit/equipamientos-267.test.js`
comprueba que el atlas cubra la leyenda transcrita (`specs/auditoria-1843/leyenda.json`), que cada posición caiga
dentro de su plano, que lo ubicado en otro documento cite un documento que existe y que las correcciones sean
propuestas, no cambios.

## Qué se hizo y cómo

- **Matriz de los equipamientos de la leyenda de 1843 sin hito propio**: las iglesias sin marca (D, F, O, Q, S),
  los ocho puentes (a–h), los puntos notables de la l a la z y los signos (caminos), y el rótulo «Campo de Marte».
  Para cada uno: nombre y lectura de la transcripción, función (la que dice el nombre), fechas de proyecto, obra,
  apertura y reforma (null salvo donde una fuente las da: el plano solo da nombre y lugar), estado de ubicación,
  persistencia en 1889, 1911, 1936 y 1946 (solo donde otro documento del repo ya leyó ese plano) y la marca o el
  issue que ya lo trata.
- **Dos letras ubicadas acá**, a ojo sobre el plano de 1843 calzado (RMS 12,4 m, p90 18,3 m), en recortes con
  rejilla: **o «Campo Santo»** (un recinto murado de unos 55 × 110 m al este del casco) y **t «Matanza»** (un recinto
  de unos 125 × 125 m con seis edificios chicos, al oeste del rótulo «Campo de Marte»), más el rótulo «Campo de
  Marte». Cuatro quedan como **candidatas** (D, F, S, q), vistas en una copia reducida y sin confirmar con una
  ampliación. Las demás van «no buscada» (9), «en otro documento» (14: #271 ubicó los puentes, #270 la alcabala
  x y los caminos, #248 el cuartel s) o «nombrada sin ubicar» (2: #270 enumera la puerta v y la alcabala w sin
  ubicarlas). Al 4-12-2026, con lo que ubicaron después #259, #335, #333 y #334, los conteos del campo
  `ubicacion.estado` del JSON, sobre sus 36 elementos (32 de la leyenda de 1843 y las 4 marcas de 1936), son:
  7 ubicadas (3 de 1843 y las 4 de 1936), 2 candidatas, 18 en otro documento, 3 nombradas sin ubicar, 6 no buscadas.
- **Cotejo de las cuatro marcas de 1936** (Escuela de Música, Liceo Andrés Bello, Viaducto Unión, Plaza Henry
  Clay) con el plano DCN de 1936 en recortes con rejilla: qué dibuja el plano, de qué tamaño, y si la marca cae
  donde el dibujo. El plano de 1946 se miró en la copia a 4 m por píxel y no deja leer ninguno de los cuatro
  solares: va «sin lectura».

## Lo que no se hizo

- **No se buscaron en el dibujo** las seis letras l, m, ñ, p, r, u (la l, por Briceño-Iragorry, debería caer en el
  convento de San Francisco; va «no buscada» hasta verla). De las nueve que había, la n la ubicó #334, la Q no se pudo
  leer pero #335 levantó el oratorio por sus cuerpos y sus fuentes, y la O la buscó #334 sin hallarla. Es trabajo de
  recortes letra por letra, con el original en el checkout; la unidad del triaje que pedía «recortes legibles en el
  repo» sigue pendiente.
- **No se investigaron aquí las sedes** de la Escuela de Música ni del Liceo Andrés Bello: cuando se escribió este
  atlas el repo solo tenía el rótulo del plano de 1936. Las dos se investigaron después y están cerradas: la de la
  **Escuela de Música** (`docs/escuela-musica-integracion.md`, PR #463) es de 1887 y el edificio que el plano dibuja,
  la reconstrucción de Chataing de 1904; la del **Liceo Andrés Bello** (`docs/religiosos-integracion.md`, PR #521) es
  la casona del antiguo hospital de San Lázaro, que ahora es un hito de 1843 a 1946.
- **No se leyeron** los planos de 1889, 1911 ni 1946 para la persistencia de los equipamientos de 1843.
- **No se modela nada acá**: cuando se escribió este atlas ninguno tenía alzado documentado. La Escuela de Música y
  la casona de San Lázaro (el Liceo Andrés Bello de 1936) ya lo tienen y son hitos; el Viaducto Unión sigue sin él, y
  la Plaza Henry Clay es suelo propio desde #505 (el de la Plaza Washington).

## Las dos letras ubicadas

| Letra | Nombre (leyenda) | Lectura | Posición (px del mosaico de 1936) | Qué dibuja el plano | Certeza |
|---|---|---|---|---|---|
| o | Campo Santo | segura | (11275, 7865) | Recinto murado de trazo grueso, unos 55 × 110 m, esquinas hacia (11225, 7740), (11335, 7760), (11320, 7970) y (11205, 7950); al este del casco, al sur del camino de Sabana Grande | media (lectura a ojo; p90 del calce 18,3 m) |
| t | Matanza | segura | (10200, 8090) | Recinto de unos 125 × 125 m con seis edificios chicos en dos filas, esquinas hacia (10110, 8100), (10350, 8100), (10350, 8340) y (10110, 8340); al oeste del rótulo «Campo de Marte» | media |

El rótulo **Campo de Marte** (sin letra) se lee hacia (10600, 8250), sin recinto dibujado.

## Matriz de la leyenda de 1843 (escrita a partir de `evidencias/equipamientos-1843.json`)

Las filas se copiaron del JSON con un script de una sola vez; no hay generador en el repo, así que `tests/unit/equipamientos-267.test.js` compara cada fila con el JSON (letra, nombre, estado, posición y nota). Función: la que dice el nombre, no un dato de archivo. Fechas de proyecto, obra, apertura y reforma: solo s (Flores, 2007, en #248) y el Viaducto Unión (Almandoz, 2021, en #251) tienen alguna; las demás, ninguna fuente leída las da. Persistencia en 1889, 1911, 1936 y 1946: «sin lectura» salvo donde otro documento ya leyó ese plano (s, x, w, los puentes, los caminos).

| Letra | Nombre (leyenda) | Lectura | Función | Ubicación | Nota | Marca | Issue |
|---|---|---|---|---|---|---|---|
| D | Convento de Dominicas | segura | convento | en otro documento | #333 (PR #521): la D está sobre un cuerpo pequeño en blanco pegado al frente sur de la manzana cuya esquina suroeste es la 13, «de Salas», con el medio del frente hacia (8875, 5882) (src/hitos/datos/dominicas.js), a unos 59 m al suroeste de la candidata que se había leído aquí en una copia reducida | `convento-dominicas` | #333 |
| F | San Antonio | segura | iglesia o capilla | candidata (10990, 5995) | una F se lee al noreste del casco, fuera del damero, hacia (10990, 5995), junto a un edificio aislado; no se confirmó con una ampliación | — | — |
| O | San Lazaro | segura | iglesia o capilla (la del hospital de lazarinos, ñ, por el nombre: no verificado) | nombrada sin ubicar | #334 (PR #521) la buscó junto a la casona de San Lázaro y no la pudo ubicar en el dibujo; Granier-Doyeux pone el oratorio dentro de la casona, sin medidas, y no se levanta aparte | — | #334 |
| Q | Oratorio de San Felipe | segura | oratorio | en otro documento | #335 (PR #456) levantó el oratorio en 1772 y 1843 sobre los dos cuerpos en blanco del lado este de la manzana de Santa Teresa; la letra Q no se pudo leer sobre el escaneo calzado, así que la posición sale de los cuerpos y de las fuentes, no de la letra | `san-felipe-neri` | #335 |
| S | Capuchinos | segura | iglesia o convento | en otro documento | #259 (PR #299): la S «Capuchinos» va sobre el solar de la iglesia de San Juan, con un recuadro chico al borde de la plaza; el templo estaba en obra (1841–1868) y no se levantó en 1843. La plaza de enfrente es suelo propio desde 1843 (plaza-capuchinos, PR #505) | — | #259 |
| a | de la Pastora | segura | puente | en otro documento | la letra a quedó dudosa en el dibujo; #271 identifica el puente, como identificación propia, con el actual Carlos III | — | #271 |
| b | de la Trinidad | segura | puente | en otro documento | ubicado sobre el plano de 1843 en #271 (cruce de la calle con el cauce, p90 18,3 m) | — | #271 |
| c | de Punceles | segura | puente | en otro documento | ubicado en #271 | — | #271 |
| d | de Candelaria | segura | puente | en otro documento | ubicado en #271 | — | #271 |
| e | de Monroy | dudosa | puente | en otro documento | ubicado en #271; la lectura del nombre («Mouroy») sigue dudosa | — | #271 |
| f | de Anauco | segura | puente | en otro documento | ubicado en #271 | — | #271 |
| g | de San Pablo | segura | puente | en otro documento | ubicado en #271 | — | #271 |
| h | de la Union | segura | puente | en otro documento | ubicado en #271 sobre el Caroata; no es el Viaducto Unión de 1886 (ver viaducto-union) | — | #271 |
| l | Colejio de la Yndependencia | segura | colegio | no buscada | no se buscó la letra; Briceño-Iragorry (2001), citado en #254, pone el Colegio de la Independencia en el antiguo convento de San Francisco en 1838, así que la l debería caer en esa cuadra | `universidad` | #254 |
| m | Teatro | segura | teatro | no buscada | no se buscó la letra; el Teatro Caracas (1854) y el Municipal (1881) son posteriores (#256): es otro teatro | — | #256 |
| n | Parque | segura | parque de artillería: la casona del antiguo hospital de San Lázaro, «entonces de la artillería» según src/religiosos-datos.js (#334) | en otro documento | #334 (PR #521): la n «Parque» rotula la manzana rayada de la casona del antiguo hospital de San Lázaro, de más de 115 m por 75 m, con un cuerpo en blanco de unos 25 × 11 m en el ángulo noroeste | `san-lazaro` | #334 |
| ñ | Hospital de Lazarinos | dudosa | hospital | no buscada | no se buscó la letra; la lectura del nombre es dudosa. #334 (PR #521) lo da por otro solar, distinto de la casona de San Lázaro, sin ubicarlo | — | — |
| o | Campo Santo | segura | cementerio | ubicada (11275, 7865) | la o está dentro de un recinto murado de trazo grueso, de unos 55 × 110 m, al este del casco y al sur del camino de Sabana Grande: esquinas hacia (11225, 7740), (11335, 7760), (11320, 7970) y (11205, 7950) | — | #250 |
| p | Cementerio de San Pedro | segura | cementerio | no buscada | no se buscó la letra | — | #250 |
| q | Cementerio Britanico | segura | cementerio | candidata (11060, 7905) | una q se lee junto a un recinto chico, unos 110 m al oeste de la o del Campo Santo (219 px a 0,5 m por píxel); podría ser un número de manzana mal leído | — | #250 |
| r | Almacen de Polvora | segura | polvorín | no buscada | no se buscó la letra | — | — |
| s | Cuartel veterano | segura | cuartel | en otro documento | #248: la s va junto a un cuadro rayado aislado de unos 87 m de lado, unos 45 m al este del contorno de 1936 | `san-carlos` | #248 |
| t | Matanza | segura | matadero | ubicada (10200, 8090) | la t está sobre el borde norte de un recinto de unos 125 × 125 m con seis edificios chicos en dos filas, al oeste del rótulo «Campo de Marte»: esquinas hacia (10110, 8100), (10350, 8100), (10350, 8340) y (10110, 8340) | — | — |
| u | Estanque de Agua | segura | estanque | no buscada | no se buscó la letra | — | — |
| v | Puerta de La Guaira | segura | puerta (control de entrada) | nombrada sin ubicar | #270 la enumera con las alcabalas; solo la x quedó ubicada | — | #270 |
| w | Alcabala del Valle | segura | alcabala | nombrada sin ubicar | #270 la enumera; no ubicada | — | #270 |
| x | Alcabala de Candelaria | segura | alcabala | en otro documento | #270: la x está sobre la calle del este, unos 55 m al este de la esquina «Alcabala» de 1936 | — | #270 |
| y | Camino de Sabana Grande | segura | camino | en otro documento | #270 (eje de 1772 ya en tools/geo/referencias/1772-calles-1936.json) | — | #270 |
| z | Camino de La Guaira | segura | camino | en otro documento | #270 | — | #270 |
| ȝ̃ | Camino de Catia | dudosa | camino | en otro documento | #270; el signo es dudoso | — | #270 |
| + | Camino de la Vega | segura | camino | en otro documento | #270 | — | #270 |
| — | Campo de Marte | segura | campo de ejercicios | ubicada (10600, 8250) | rótulo «Campo de Marte» escrito en el plano al este de la matanza, hacia (10600, 8250); el plano no dibuja un recinto | — | — |

## Las cuatro marcas de 1936

| Marca | Qué dibuja el plano de 1936 | Tamaño leído | Posición del dibujo | La marca | 1946 |
|---|---|---|---|---|---|
| `escuela-musica` | Edificio rayado (público) en la cuadra de la Santa Capilla, pegado a su costado este; rótulo «ESCUELA DE MÚSICA» | unos 24 × 31 m | (9029, 6510) | ahora el hito, sobre el edificio; antes (9040, 6480), fuera de él | sin lectura (4 m por píxel) |
| `liceo-andres-bello` | Conjunto rayado en U alrededor de un patio con árboles; rótulo «LICEO ANDRÉS BELLO» dentro; jardín con árboles al oeste (el Parque Carabobo) | envolvente de unos 103 × 63 m (releída) | (10340, 7870) | antes (10310, 7860), dentro del conjunto; desde #521 es el nombre de 1936 de la marca `san-lazaro`, que toma el lugar de su hito | sin lectura |
| `viaducto-union` | Doble línea de norte a sur desde (7365, 6600) hasta (7372, 6855), rótulo «VIADUCTO UNIÓN» a lo largo; llega al pie de la capilla del Calvario | unos 6 × 128 m | (7365, 6725) | (7365, 6760): sobre el trazo | sin lectura |
| `plaza-henry-clay` | Jardín entre la iglesia de Santa Teresa (norte) y el Teatro Nacional (sur), con un círculo en el centro; rótulo «Plaza Henry Clay» | unos 42 × 60 m | (8812, 7890) | (8795, 7860): dentro del jardín, que desde #505 es el suelo propio del hito `plaza-washington` | sin lectura |

**Liceo Andrés Bello: el rótulo no es el edificio famoso.** El de la avenida México, de planta en E con **dos**
patios y un lote de unos 160 × 126 m, lo inauguró Isaías Medina Angarita en **1945** y es de Luis Eduardo
Chataing (Catálogo del Patrimonio Cultural Venezolano 2004-2007 del IPC, Municipio Libertador, «Lo Construido»,
p. 143; [FAC](https://fundaayc.com/2022/08/08/1945-inauguracion-del-liceo-andres-bello/)). Con la
georreferenciación del repositorio (`tools/geo/geo1936.py`), su lote (OSM way 135000873) cae en el píxel
**11373 · 7863**, a **516 m al este** del rótulo; la cuadra de **San Lázaro a Puente Victoria** cae en
**10427 · 7814**, a **48 m**. Suzuky Margarita Gómez (CONHISREMI 2 (1), 2006) documenta que la última sede antes
de 1945 fue «un edificio entre las esquinas de San Lázaro a Puente Victoria», **sin fechar los traslados**.

Conviene separar lo probado de lo probable. **Probado (medición)**: el rótulo **no** es el edificio de 1945.
**Seguro (lectura del plano)**: el rótulo y el conjunto rayado con su envolvente. **Candidato, no hecho**: que ese
conjunto sea la sede de San Lázaro a Puente Victoria. Nadie dice desde cuándo la ocupaba, la única fuente de
Gómez para ese pasaje es la revista *Mene* (MENEVEN) de 1981, que no está en línea, y los 48 m son la distancia a
la esquina, no una identificación del inmueble. De esa sede candidata no se halló ni foto ni descripción: por eso
sigue sin hito. **Y para 1946, además**, no está probado que hubiera ahí un edificio en pie: el liceo se mudó a la
avenida México en 1945 y el plano de 1946 no deja leer el solar.

**Resuelto después por #334 (PR #521).** Granier-Doyeux («La Casona de San Lázaro», Revista de la Sociedad
Venezolana de Historia de la Medicina, 1953) pone en la casona del antiguo hospital de San Lázaro, en el ángulo
sudeste de la esquina, la Escuela de Artes y Oficios, el Liceo Andrés Bello y la Escuela Técnica Industrial, y Calvo
Lairet (SVHM, 2011) recuerda en 1932 el liceo «en una edificación construida en los jardines de esta casa». El
conjunto rotulado en 1936 es esa casona: la marca `liceo-andres-bello` pasó a ser el nombre de 1936 de la marca
`san-lazaro`, con su hito de 1843 a 1946, y sus límites R9 se retiraron. Las citas y la cronología están en
`docs/religiosos-integracion.md` y en la nota de cierre del JSON.

**Viaducto Unión.** Almandoz (2021, leído para #251; secundaria sin referencias) da un viaducto de hierro de 134 ×
8 m, de 1886, hasta la capilla; el plano de Mestre de 1889 ya lo dibuja (lectura de #251). Los 128 m del trazo de
1936 (255 px a 0,5 m por píxel) son compatibles con los 134 m de Almandoz. El
puente «de la Unión» (h) de la leyenda de 1843 es otro, sobre el Caroata (#271). **Plaza Henry Clay.** FAC (2023,
leída para #266) pone la estatua de Washington «desde 1883» entre Santa Teresa y el Teatro Nacional, hasta su
traslado a El Paraíso el 19-4-1921; Tacconi (en #256) llama «Plaza Washington» al jardín. El plano de 1936 ya la
llama Henry Clay; no se halló la fecha del cambio de nombre. **Hecho después por #390 (PR #505)**: la plaza es suelo
propio desde 1889 (hito `plaza-washington`), con la marca «Plaza Washington» de 1889 a 1911 y la de «Plaza Henry
Clay» desde 1936; las leyendas lo confirman («G ” Washington» en Mestre, 1889; «O ” Washington — Av. S.» en Razetti,
1911). La estatua de Washington no se levanta (sin medidas). **Viaducto Unión, en 1911**: la leyenda de puentes de
Razetti lo trae «sobre Caroata» como «VIII Viaducto Unión», con la dirección «Calv.». Sigue sin ficha y sin geometría.

## Correcciones listas para código (propuestas; ninguna hecha acá)

El atlas propuso nueve. Al 4-12-2026 quedan **seis campos `correccion`** del JSON que proponen algo; las otras tres
se resolvieron en PR de otros issues, de la forma que dice la tabla de abajo. El del Liceo Andrés Bello siempre fue
null: la marca caía dentro del edificio. Van en condicional porque dependen de una decisión del responsable o de un
cotejo pendiente.

1. Puede agregarse una marca «Campo Santo» en 1843 en (11275, 7865), con la letra o como fuente, después de
   cotejarla con los cementerios de #250 (no es el de los Hijos de Dios, que está al norte); `muere` solo con un
   plano posterior leído.
2. Puede agregarse una marca «Matanza» en 1843 en (10200, 8090), con la letra t; antes, cotejar si Mestre (1889)
   numera el matadero. (Mestre sí lo numera: «34 Matadero», junto a la esquina de San Martín, leído en su leyenda el
   4-12-2026, y ese matadero es el hito `matadero-san-martin` de 1889 a 1911, #361. El ancla del hito, (10355, 8246),
   cae sobre el borde este del recinto de la t, de x 10110 a 10350 e y 8100 a 8340: es probable que sea el mismo
   matadero, pero no está comprobado. Si lo es, lo que corresponde es que el hito nazca en 1843, no una marca nueva.)
3. Puede agregarse una marca de sector «Campo de Marte» en 1843 en (10600, 8250), con el rótulo del plano como
   fuente (el texto de la línea de tiempo de 1843, en `tools/geo/epocas/epocas.json`, ya dice que «Jesurún rotula
   el Campo de Marte al sureste del casco»).
4. `viaducto-union` puede nacer en 1889 citando a Mestre (lectura de #251) y a Almandoz (1886) con su clase de
   fuente; Razetti lo trae también en 1911 («VIII Viaducto Unión»).
5. La marca `san-juan` puede nacer en 1843 como «Capuchinos», con la letra S como fuente; el hito no, porque #259
   decidió no levantar el templo de 1843, que estaba en obra.
6. Si la l cae en la cuadra del convento de San Francisco, la ficha `universidad` de 1843 puede citar la letra l
   además de Briceño-Iragorry.

| Propuesta del atlas | Qué pasó | Dónde |
|---|---|---|
| La Escuela de Música va sobre el edificio de 1936 | Hecha: es un hito desde 1936 y la marca toma su lugar | PR #463 |
| `plaza-henry-clay` nace en 1911 como «Plaza Washington» | Hecha de otro modo: una marca propia, `plaza-washington` (1889–1911), con el suelo de la plaza como hito; `plaza-henry-clay` sigue desde 1936 | PR #505 (#390) |
| `santa-teresa` nace en 1843 como «Oratorio de San Felipe», si la Q cae ahí | Resuelta de otro modo: el oratorio es un hito propio, `san-felipe-neri`, de 1772 a 1843; la letra Q no se pudo leer y Santa Teresa sigue en 1889 | PR #456 (#335) |
| Las seis de arriba | Sin aplicar | — |

## Lo que entró después del atlas

Comprobado en el código de `origin/main` `97070ea8` (`src/hitos/datos/`, `src/marcas-datos.js` y los archivos
`src/*-datos.js` y `src/*-fichas.js`), no en los informes de los PR:

| Elemento del atlas | Qué hay ahora | PR |
|---|---|---|
| D «Convento de Dominicas» | Hito y marca `convento-dominicas`, solo en 1843, sobre el cuerpo en blanco donde está la D, a unos 59 m de la candidata que se había leído aquí | #521 (#333) |
| n «Parque» y el Liceo Andrés Bello de 1936 | Hito y marca `san-lazaro` de 1843 a 1946: la casona del antiguo hospital de San Lázaro, con nombres por época («Parque», «Escuela de Artes y Oficios», «Liceo Andrés Bello») | #521 (#334) |
| O «San Lázaro» | Buscada y no hallada; el oratorio iba dentro de la casona y no se levanta aparte | #521 (#334) |
| Q «Oratorio de San Felipe» | Hito y marca `san-felipe-neri`, 1772–1843 | #456 (#335) |
| S «Capuchinos» | Ubicada sobre el solar de San Juan; sin templo en 1843 (estaba en obra); la plaza es suelo propio desde 1843 (`plaza-capuchinos`) | #299 (#259), #505 (#389) |
| Plaza Henry Clay | Suelo propio desde 1889 (`plaza-washington`) | #505 (#390) |
| Escuela de Música | Hito desde 1936 | #463 |
| ñ «Hospital de Lazarinos» | Nada: #521 lo da por otro solar, sin ubicarlo | — |
| Viaducto Unión | Nada nuevo en el código: sigue la marca de 1936, sin ficha; el paseo de El Calvario de 1889 (#516) usa el pie del viaducto como punto de calce | #516 solo lo usa |
| Puentes a–h | Ubicados y documentados en `docs/puentes-quebradas-evidencia.md`; los planos de 1911 y 1946 se leyeron en #523 | #313, #523 |

## Criterios del issue

| Criterio | Estado |
|---|---|
| Matriz de elementos, ubicación, fechas y fuentes por afirmación | Hecha para los 36 elementos (32 de 1843 y 4 de 1936); fechas solo donde hay fuente (s, Viaducto Unión, Escuela de Música); por `ubicacion.estado`: 7 ubicadas (o, t y Campo de Marte en 1843; las 4 de 1936), 2 candidatas (F, q), 18 en otro documento (D, Q, S, n, a–h, s, x, y, z, Catia, Vega), 3 nombradas sin ubicar (O, v, w), 6 no buscadas (l, m, ñ, p, r, u) |
| Contradicciones y datos desconocidos explícitos | La fecha del Viaducto Unión (1886 según Almandoz, sin documento citado); el nombre de la plaza (Washington / Henry Clay, sin fecha del cambio); las lecturas dudosas (e, ñ, Catia) conservadas; la Q, ilegible sobre el escaneo |
| Comparación con lo implementado y correcciones listas para código | Hecha y al día: de las nueve propuestas, una aplicada (Escuela de Música), dos resueltas de otro modo (Plaza Washington, San Felipe Neri) y seis sin aplicar, listadas arriba |
| Referencias visuales con procedencia, fecha y licencia | **Sin cumplir**: no hay imagen de ninguno de estos equipamientos en `fuentes/imagenes/`; no se buscó |
| Expedientes de Viaducto Unión y Plaza Henry Clay | Plaza Henry Clay: cerrado con #505 (suelo, marcas, fichas y `docs/plazas-centro-georreferencia.json`). Viaducto Unión: solo lo que hay aquí (Almandoz, Mestre por #251, Razetti leído hoy); **sin ficha ni expediente propio** |
| Sedes de la Escuela de Música y del Liceo Andrés Bello | **Las dos cumplidas**: la Escuela de Música con el decreto del 4-8-1887 y la obra de Chataing de 1903-1904 (`docs/escuela-musica-integracion.md`, PR #463); el Liceo Andrés Bello de 1936 es la casona de San Lázaro (`docs/religiosos-integracion.md`, PR #521), no el edificio de 1945 de la avenida México |
| Implementación derivada con pruebas y capturas | La que hubo vino por sus propios issues (#463, #456, #505, #521), con sus pruebas y capturas; este atlas no implementa nada |

## Qué falta para cerrar #267

- Buscar en el dibujo las letras l, m, ñ, p, r, u y confirmar las candidatas F y q con una ampliación.
- Los recortes legibles de la leyenda y de cada letra en el repo.
- Leer los planos de 1889, 1911 y 1946 para la persistencia de cada equipamiento de 1843 (hoy solo la de los que
  otro documento ya leyó).
- El expediente propio del Viaducto Unión (ficha, fecha con fuente primaria, huella) y decidir las seis correcciones.
- Referencias visuales con licencia, o la constancia de que se buscaron y no hay.
