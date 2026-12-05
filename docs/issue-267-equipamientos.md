# Equipamientos sin modelo: atlas de la leyenda de 1843 y cotejo de las sedes de 1936 (#267)

Avance del [issue #267](https://github.com/grunch/caracas/issues/267). Es documentación: **no agrega ninguna marca,
ficha, modelo ni geometría**, y los datos publicados no cambian. El único cambio de código que salió de aquí es una cita:
la marca `universidad` nombra la letra l en su fuente (ver [Las letras buscadas en el dibujo](#las-letras-buscadas-en-el-dibujo-5-12-2026)).

> **Al día al 5-12-2026**: se buscaron en el dibujo del facsímil, a su resolución, las letras que faltaban (l, m, ñ, p,
> r, u), se confirmaron o corrigieron las candidatas (F, q) y se hallaron la O, la v y la w, que nadie había ubicado.
> Los recortes de la leyenda y de cada letra están en [`capturas/equipamientos-267/`](capturas/equipamientos-267/).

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
  `ubicacion.estado` del JSON, sobre sus 36 elementos (32 de la leyenda de 1843 y las 4 marcas de 1936), eran:
  7 ubicadas, 2 candidatas, 18 en otro documento, 3 nombradas sin ubicar, 6 no buscadas. **Al 5-12-2026**, con la
  búsqueda letra por letra de abajo, son: 16 ubicadas (12 de 1843 y las 4 de 1936), 1 candidata, 18 en otro
  documento, 1 nombrada sin ubicar, ninguna sin buscar.
- **Cotejo de las cuatro marcas de 1936** (Escuela de Música, Liceo Andrés Bello, Viaducto Unión, Plaza Henry
  Clay) con el plano DCN de 1936 en recortes con rejilla: qué dibuja el plano, de qué tamaño, y si la marca cae
  donde el dibujo. El plano de 1946 se miró en la copia a 4 m por píxel y no deja leer ninguno de los cuatro
  solares: va «sin lectura».

## Lo que no se hizo

- ~~No se buscaron en el dibujo las seis letras l, m, ñ, p, r, u~~: **buscadas el 5-12-2026**, ver
  [Las letras buscadas en el dibujo](#las-letras-buscadas-en-el-dibujo-5-12-2026). Cinco están; la ñ no se halló.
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
| t | Matanza | segura | (10325, 8070) | Recinto de unos 125 × 125 m con seis edificios chicos en dos filas, esquinas hacia (10200, 8065), (10445, 8115), (10390, 8380) y (10145, 8330); al oeste del rótulo «Campo de Marte» | media |

El rótulo **Campo de Marte** (sin letra) se lee hacia (10600, 8250), sin recinto dibujado. La t y su recinto se
releyeron el 5-12-2026 en el facsímil: el atlas los había puesto unos 65 m al oeste, en (10200, 8090), con esquinas
de x 10110 a 10350.

## Las letras buscadas en el dibujo (5-12-2026)

**Cómo.** Se recorrió el dibujo entero del facsímil de la NYPL (`fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler/original.tiff`,
7216 × 5412 px, dominio público), dentro de su marco (x 1740 a 4960, y 1160 a 4080), en ventanas a su resolución con
una rejilla de 50 a 200 px, y cada letra hallada se amplió al triple. La posición en el mosaico de 1936 sale del TPS
del calce (los 57 GCP de `tools/geo/gcp/calce-1843-nypl-jesurun-facsimil-muller-stapler.json`, suavizado 0,03): lleva
el error del calce (RMS 12,4 m, p90 18,3 m). Se comprobó contra el plano calzado: la t, la O y la n caen donde
`fuentes/derivados/1843/calzado.tif` las dibuja. Las letras al norte de y 4136 del mosaico caen **fuera del calce**
(el plano calzado empieza ahí) y solo tienen posición en el facsímil.

**Los recortes** (del facsímil, dominio público): la leyenda de las iglesias
([`capturas/equipamientos-267/leyenda-iglesias.jpg`](capturas/equipamientos-267/leyenda-iglesias.jpg)) y la de los
puntos notables ([`capturas/equipamientos-267/leyenda-puntos-notables.jpg`](capturas/equipamientos-267/leyenda-puntos-notables.jpg)),
a la resolución del original, y uno por letra, de 220 × 160 px del facsímil al doble, con la letra en un círculo rojo.

| Letra | Nombre (leyenda) | Facsímil (px) | Mosaico de 1936 (px) | Qué hay junto a la letra | Certeza | Recorte |
|---|---|---|---|---|---|---|
| F | San Antonio | (4127, 2113) | (11099, 5956) | edificio punteado en L, aislado al noreste del casco; la candidata del atlas estaba 58 m al oeste | media | [`letra-F.jpg`](capturas/equipamientos-267/letra-F.jpg) |
| O | San Lazaro | (3910, 3065) | (10131, 7899) | cuerpo angosto en blanco, en la manzana al oeste de la casona de San Lázaro (79 m al oeste de la n) | media: O por eliminación | [`letra-O.jpg`](capturas/equipamientos-267/letra-O.jpg) |
| l | Colejio de la Yndependencia | (3135, 2930) | (8627, 7237) | la cuadra del convento de San Francisco, junto a la N; 24 m del ancla del hito `universidad` | media | [`letra-l.jpg`](capturas/equipamientos-267/letra-l.jpg) |
| m | Teatro | (3680, 2920) | (9711, 7457) | cuerpo chico en blanco en una manzana rayada al sureste de la plaza; a 48 m de la esquina «El Coliseo» de 1936 | media | [`letra-m.jpg`](capturas/equipamientos-267/letra-m.jpg) |
| o | Campo Santo | (4371, 2931) | (11275, 7865), del atlas | recinto murado (ya ubicado; el recorte es para comparar su tamaño con la O) | media | [`letra-o.jpg`](capturas/equipamientos-267/letra-o.jpg) |
| p | Cementerio de San Pedro | (3596, 2235) | (9866, 6001) | edificio chico rayado, aislado, al sur del rótulo «Ñarauli»; sin recinto dibujado | media: p por eliminación | [`letra-p.jpg`](capturas/equipamientos-267/letra-p.jpg) |
| q | Cementerio Britanico | (3043, 3778) | (7998, 9194) | recinto murado al suroeste del casco, con un cuerpo rayado chico al norte | media | [`letra-q.jpg`](capturas/equipamientos-267/letra-q.jpg) |
| r | Almacen de Polvora | (2265, 1377) | fuera del calce | edificio chico rayado y aislado, al noroeste, al oeste del camino de La Guaira | media | [`letra-r.jpg`](capturas/equipamientos-267/letra-r.jpg) |
| t | Matanza | (4006, 3115) | (10325, 8070) | recinto con seis edificios (releído: ver arriba) | media | [`letra-t.jpg`](capturas/equipamientos-267/letra-t.jpg) |
| u | Estanque de Agua | (2643, 1401) | fuera del calce | construcción ochavada con un vacío al centro, al norte; la letra está borrosa | baja: **candidata** | [`letra-u.jpg`](capturas/equipamientos-267/letra-u.jpg) |
| v | Puerta de La Guaira | (2484, 1256) | fuera del calce | dos edificios rayados a los lados del camino de La Guaira, junto a la z | media | [`letra-v.jpg`](capturas/equipamientos-267/letra-v.jpg) |
| w | Alcabala del Valle | (3825, 3695) | (9684, 9329) | borde sur de la manzana 156, en la salida hacia El Valle | media | [`letra-w.jpg`](capturas/equipamientos-267/letra-w.jpg) |

- **La q candidata del atlas era el número de manzana «69»**
  ([`letra-q-candidata-69.jpg`](capturas/equipamientos-267/letra-q-candidata-69.jpg)), a 24 m de donde se había leído.
  La q de la leyenda es el recinto murado del suroeste.
- **O y o, P y p no se distinguen por el tamaño** en este dibujo (la O mide 14 px de alto en el facsímil y la o del
  Campo Santo, 12): se asignan por eliminación. La leyenda trae una sola O y una sola o, y la o está en el recinto
  murado del este; la P «San Pablo» está junto a su iglesia, a 27 m de la marca de San Pablo, así que la otra es la p.
- **La ñ no se halló** en ningún lugar del dibujo. Queda «nombrada sin ubicar».
- **La Q**: una letra borrosa que podría ser ella está pegada al sur de los dos cuerpos en blanco que #335 levantó
  como el oratorio, hacia (8818, 7898): no cambia nada y queda sin confirmar.
- **Lo que esto no dice**: la letra da el lugar, no la forma ni las fechas. Ninguna de estas letras trae alzado, y la
  m solo coincide de nombre con la esquina «El Coliseo» de 1936: no se halló fuente que diga qué teatro era.

## Matriz de la leyenda de 1843 (escrita a partir de `evidencias/equipamientos-1843.json`)

Las filas se copiaron del JSON con un script de una sola vez; no hay generador en el repo, así que `tests/unit/equipamientos-267.test.js` compara cada fila con el JSON (letra, nombre, estado, posición y nota). Función: la que dice el nombre, no un dato de archivo. Fechas de proyecto, obra, apertura y reforma: solo s (Flores, 2007, en #248) y el Viaducto Unión (Almandoz, 2021, en #251) tienen alguna; las demás, ninguna fuente leída las da. Persistencia en 1889, 1911, 1936 y 1946: «sin lectura» salvo donde otro documento ya leyó ese plano (s, x, w, los puentes, los caminos).

| Letra | Nombre (leyenda) | Lectura | Función | Ubicación | Nota | Marca | Issue |
|---|---|---|---|---|---|---|---|
| D | Convento de Dominicas | segura | convento | en otro documento | #333 (PR #521): la D está sobre un cuerpo pequeño en blanco pegado al frente sur de la manzana cuya esquina suroeste es la 13, «de Salas», con el medio del frente hacia (8875, 5882) (src/hitos/datos/dominicas.js), a unos 59 m al suroeste de la candidata que se había leído aquí en una copia reducida | `convento-dominicas` | #333 |
| F | San Antonio | segura | iglesia o capilla | ubicada (11099, 5956) | la F está a la derecha de un edificio punteado en L, aislado al noreste del casco, fuera del damero; la candidata del atlas, (10990, 5995), estaba unos 58 m al oeste | — | — |
| O | San Lazaro | segura | iglesia o capilla (la del hospital de lazarinos, ñ, por el nombre: no verificado) | ubicada (10131, 7899) | una letra redonda junto a un cuerpo angosto en blanco, en la manzana al oeste de la casona de San Lázaro (unos 79 m al oeste de la n «Parque»); el tamaño no la distingue de una minúscula (14 px de alto en el facsímil, contra 12 de la o del Campo Santo), así que es la O por eliminación: la leyenda solo tiene una O y una o, y la o está en el recinto murado del este. No se levanta nada: Granier-Doyeux pone el oratorio dentro de la casona, sin medidas | — | #334 |
| Q | Oratorio de San Felipe | segura | oratorio | en otro documento | #335 (PR #456) levantó el oratorio en 1772 y 1843 sobre los dos cuerpos en blanco del lado este de la manzana de Santa Teresa; la letra Q no se pudo leer sobre el escaneo calzado. En el facsímil, hacia (3295, 3200), una letra borrosa que podría ser la Q cae pegada al sur de esos dos cuerpos, hacia (8818, 7898) del mosaico: no cambia la lectura de #335 y queda sin confirmar | `san-felipe-neri` | #335 |
| S | Capuchinos | segura | iglesia o convento | en otro documento | #259 (PR #299): la S «Capuchinos» va sobre el solar de la iglesia de San Juan, con un recuadro chico al borde de la plaza; el templo estaba en obra (1841–1868) y no se levantó en 1843. La plaza de enfrente es suelo propio desde 1843 (plaza-capuchinos, PR #505) | — | #259 |
| a | de la Pastora | segura | puente | en otro documento | la letra a quedó dudosa en el dibujo; #271 identifica el puente, como identificación propia, con el actual Carlos III | — | #271 |
| b | de la Trinidad | segura | puente | en otro documento | ubicado sobre el plano de 1843 en #271 (cruce de la calle con el cauce, p90 18,3 m) | — | #271 |
| c | de Punceles | segura | puente | en otro documento | ubicado en #271 | — | #271 |
| d | de Candelaria | segura | puente | en otro documento | ubicado en #271 | — | #271 |
| e | de Monroy | dudosa | puente | en otro documento | ubicado en #271; la lectura del nombre («Mouroy») sigue dudosa | — | #271 |
| f | de Anauco | segura | puente | en otro documento | ubicado en #271 | — | #271 |
| g | de San Pablo | segura | puente | en otro documento | ubicado en #271 | — | #271 |
| h | de la Union | segura | puente | en otro documento | ubicado en #271 sobre el Caroata; no es el Viaducto Unión de 1886 (ver viaducto-union) | — | #271 |
| l | Colejio de la Yndependencia | segura | colegio | ubicada (8627, 7237) | la l está en la cuadra del convento de San Francisco, a la izquierda de la N «San Francisco», bajo el cuerpo en blanco del frente norte; cae a unos 24 m del ancla del hito universidad (8645, 7192). Confirma a Briceño-Iragorry (2001), que pone el Colegio de la Independencia en el antiguo convento en 1838 | `universidad` | #254 |
| m | Teatro | segura | teatro | ubicada (9711, 7457) | la m está bajo un cuerpo chico en blanco, dentro de una manzana rayada al sureste de la plaza; la esquina más cercana del diccionario de 1936 es «El Coliseo», a unos 48 m (coincidencia de nombre: no se halló fuente que diga qué teatro era ni cómo era) | — | #256 |
| n | Parque | segura | parque de artillería: la casona del antiguo hospital de San Lázaro, «entonces de la artillería» según src/religiosos-datos.js (#334) | en otro documento | #334 (PR #521): la n «Parque» rotula la manzana rayada de la casona del antiguo hospital de San Lázaro, de más de 115 m por 75 m, con un cuerpo en blanco de unos 25 × 11 m en el ángulo noroeste | `san-lazaro` | #334 |
| ñ | Hospital de Lazarinos | dudosa | hospital | nombrada sin ubicar | se buscó la letra en todo el dibujo del facsímil, a su resolución, y no se halló; la lectura del nombre es dudosa. #334 (PR #521) lo da por otro solar, distinto de la casona de San Lázaro, sin ubicarlo | — | — |
| o | Campo Santo | segura | cementerio | ubicada (11275, 7865) | la o está dentro de un recinto murado de trazo grueso, de unos 55 × 110 m, al este del casco y al sur del camino de Sabana Grande: esquinas hacia (11225, 7740), (11335, 7760), (11320, 7970) y (11205, 7950) | — | #250 |
| p | Cementerio de San Pedro | segura | cementerio | ubicada (9866, 6001) | la p está a la derecha de un edificio chico rayado, aislado al noreste del casco, al sur del rótulo «Ñarauli» y al este del Catuche; el plano no dibuja recinto. Una P y una p no se distinguen por el tamaño: es la p por eliminación, porque la P «San Pablo» está junto a su iglesia, a unos 27 m de la marca de San Pablo | — | #250 |
| q | Cementerio Britanico | segura | cementerio | ubicada (7998, 9194) | la q está dentro de un recinto murado de trazo grueso, al suroeste del casco, con un cuerpo rayado chico pegado a su lado norte. La q candidata del atlas, en (11060, 7905), era el número de manzana «69» (recorte letra-q-candidata-69.jpg) | — | #250 |
| r | Almacen de Polvora | segura | polvorín | ubicada | la r está dentro de un edificio chico rayado y aislado, al noroeste del casco, al oeste del camino de La Guaira; queda fuera del calce (el plano calzado empieza en y 4136 del mosaico), así que no tiene posición en el mosaico de 1936 | — | — |
| s | Cuartel veterano | segura | cuartel | en otro documento | #248: la s va junto a un cuadro rayado aislado de unos 87 m de lado, unos 45 m al este del contorno de 1936 | `san-carlos` | #248 |
| t | Matanza | segura | matadero | ubicada (10325, 8070) | la t está sobre el borde norte de un recinto de unos 125 × 125 m con seis edificios chicos en dos filas, al oeste del rótulo «Campo de Marte»: esquinas hacia (10200, 8065), (10445, 8115), (10390, 8380) y (10145, 8330). El atlas la había leído en (10200, 8090), unos 65 m al oeste; el recorte del facsímil y el TPS del calce la ponen aquí | — | — |
| u | Estanque de Agua | segura | estanque | candidata | una u borrosa junto a una construcción ochavada con un vacío al centro, al norte del casco, entre el camino de La Guaira y el Catuche; queda fuera del calce. La forma cuadra con un estanque, pero la letra no se lee con seguridad | — | — |
| v | Puerta de La Guaira | segura | puerta (control de entrada) | ubicada | la v está entre dos edificios rayados que flanquean el camino de La Guaira, junto a la z «Camino de La Guaira», en el borde norte del dibujo; queda fuera del calce, así que no tiene posición en el mosaico de 1936 | — | #270 |
| w | Alcabala del Valle | segura | alcabala | ubicada (9684, 9329) | la w está al pie del borde sur de la manzana 156, en el extremo sureste del casco, sobre la salida hacia El Valle | — | #270 |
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

## Correcciones listas para código (propuestas; una hecha acá)

El atlas propuso nueve. Al 5-12-2026 quedan **cinco campos `correccion`** del JSON que proponen algo; tres se
resolvieron en PR de otros issues y la de la l se aplicó aquí, de la forma que dice la tabla de abajo. El del Liceo Andrés Bello siempre fue
null: la marca caía dentro del edificio. Van en condicional porque dependen de una decisión del responsable o de un
cotejo pendiente.

1. Puede agregarse una marca «Campo Santo» en 1843 en (11275, 7865), con la letra o como fuente, después de
   cotejarla con los cementerios de #250 (no es el de los Hijos de Dios, que está al norte); `muere` solo con un
   plano posterior leído.
2. Puede agregarse una marca «Matanza» en 1843 en (10325, 8070), con la letra t; antes, cotejar si Mestre (1889)
   numera el matadero. (Mestre sí lo numera: «34 Matadero», junto a la esquina de San Martín, leído en su leyenda el
   4-12-2026, y ese matadero es el hito `matadero-san-martin` de 1889 a 1911, #361. El ancla del hito, (10355, 8246),
   cae dentro del recinto de la t releído el 5-12-2026, a unos 30 m de su borde este (con la lectura anterior del
   atlas caía en el borde): es probable que sea el mismo matadero, pero no está comprobado. Si lo es, lo que corresponde es que el hito nazca en 1843, no una marca nueva.)
3. Puede agregarse una marca de sector «Campo de Marte» en 1843 en (10600, 8250), con el rótulo del plano como
   fuente (el texto de la línea de tiempo de 1843, en `tools/geo/epocas/epocas.json`, ya dice que «Jesurún rotula
   el Campo de Marte al sureste del casco»).
4. `viaducto-union` puede nacer en 1889 citando a Mestre (lectura de #251) y a Almandoz (1886) con su clase de
   fuente; Razetti lo trae también en 1911 («VIII Viaducto Unión»).
5. La marca `san-juan` puede nacer en 1843 como «Capuchinos», con la letra S como fuente; el hito no, porque #259
   decidió no levantar el templo de 1843, que estaba en obra.
6. ~~Si la l cae en la cuadra del convento de San Francisco, la ficha `universidad` de 1843 puede citar la letra l
   además de Briceño-Iragorry.~~ **Aplicada el 5-12-2026**: la l cae en esa cuadra, a 24 m del ancla del hito. La
   marca `universidad` cita «l «Colejio de la Yndependencia»» en su fuente, y sus dudas (y las de la ficha, en
   `src/centro-fichas.js`) ya no dicen que la leyenda no nombra el convento.

| Propuesta del atlas | Qué pasó | Dónde |
|---|---|---|
| La Escuela de Música va sobre el edificio de 1936 | Hecha: es un hito desde 1936 y la marca toma su lugar | PR #463 |
| `plaza-henry-clay` nace en 1911 como «Plaza Washington» | Hecha de otro modo: una marca propia, `plaza-washington` (1889–1911), con el suelo de la plaza como hito; `plaza-henry-clay` sigue desde 1936 | PR #505 (#390) |
| `santa-teresa` nace en 1843 como «Oratorio de San Felipe», si la Q cae ahí | Resuelta de otro modo: el oratorio es un hito propio, `san-felipe-neri`, de 1772 a 1843; la letra Q no se pudo leer y Santa Teresa sigue en 1889 | PR #456 (#335) |
| La 6, la l en la ficha `universidad` | Hecha: la marca cita la letra l | este PR (#267) |
| Las cinco de arriba (1 a 5) | Sin aplicar | — |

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
| Matriz de elementos, ubicación, fechas y fuentes por afirmación | Hecha para los 36 elementos (32 de 1843 y 4 de 1936); fechas solo donde hay fuente (s, Viaducto Unión, Escuela de Música); por `ubicacion.estado`: 16 ubicadas (F, O, l, m, o, p, q, r, t, v, w y Campo de Marte en 1843; las 4 de 1936), 1 candidata (u), 18 en otro documento (D, Q, S, n, a–h, s, x, y, z, Catia, Vega), 1 nombrada sin ubicar (ñ, buscada en todo el dibujo); ninguna queda «no buscada» |
| Contradicciones y datos desconocidos explícitos | La fecha del Viaducto Unión (1886 según Almandoz, sin documento citado); el nombre de la plaza (Washington / Henry Clay, sin fecha del cambio); las lecturas dudosas (e, ñ, Catia) conservadas; la Q, ilegible sobre el escaneo; O/o y P/p, que el dibujo no distingue por el tamaño y se asignan por eliminación; la u, borrosa |
| Comparación con lo implementado y correcciones listas para código | Hecha y al día: de las nueve propuestas, dos aplicadas (Escuela de Música; la l en la marca `universidad`, aquí), dos resueltas de otro modo (Plaza Washington, San Felipe Neri) y cinco sin aplicar, listadas arriba |
| Referencias visuales con procedencia, fecha y licencia | **Sin cumplir**: no hay imagen de ninguno de estos equipamientos en `fuentes/imagenes/`; no se buscó |
| Expedientes de Viaducto Unión y Plaza Henry Clay | Plaza Henry Clay: cerrado con #505 (suelo, marcas, fichas y `docs/plazas-centro-georreferencia.json`). Viaducto Unión: solo lo que hay aquí (Almandoz, Mestre por #251, Razetti leído hoy); **sin ficha ni expediente propio** |
| Sedes de la Escuela de Música y del Liceo Andrés Bello | **Las dos cumplidas**: la Escuela de Música con el decreto del 4-8-1887 y la obra de Chataing de 1903-1904 (`docs/escuela-musica-integracion.md`, PR #463); el Liceo Andrés Bello de 1936 es la casona de San Lázaro (`docs/religiosos-integracion.md`, PR #521), no el edificio de 1945 de la avenida México |
| Implementación derivada con pruebas y capturas | La que hubo vino por sus propios issues (#463, #456, #505, #521), con sus pruebas y capturas; este atlas no implementa nada |

## Qué falta para cerrar #267

- ~~Buscar en el dibujo las letras l, m, ñ, p, r, u y confirmar las candidatas F y q~~ y ~~los recortes legibles de
  la leyenda y de cada letra en el repo~~: hechos el 5-12-2026. Queda la u como candidata (letra borrosa) y la ñ sin
  hallar; una lectura de otro ejemplar (el de guiaccs.com, con sello, `fuentes/mapas/1843-guiaccs-jesurun-con-sello/`)
  podría decidirlas.
- Leer los planos de 1889, 1911 y 1946 para la persistencia de cada equipamiento de 1843 (hoy solo la de los que
  otro documento ya leyó).
- El expediente propio del Viaducto Unión (ficha, fecha con fuente primaria, huella) y decidir las cinco correcciones que quedan.
- Referencias visuales con licencia, o la constancia de que se buscaron y no hay.
