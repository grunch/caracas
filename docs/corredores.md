# Accesos, rieles y alcabalas por época

La [matriz histórica](caminos-avenidas-evidencia.md) distingue tramo, fecha de obra, nombre y duda.
Ver [láminas, atribuciones y derechos](red-vial-temporal.md), [ferrocarriles](ferrocarriles-georreferencia.json),
[tranvías](tranvias-dcn.md). La coordenada está en píxeles del mosaico DCN (0,5 m/px).
El registro offline une polilíneas del visor. Cada etapa nueva se exporta como inferida.
Los documentos acreditan el contexto, sin garantizar cada vértice, ancho ni servicio.
En particular la evidencia del tranvía tardío viene del itinerario de Cilento sobre el callejero.
La fecha de 1946 corresponde al vuelo.

| Corte | Lectura incorporada |
|---|---|
|1772|Se conserva la red del plano y su incertidumbre.|
|1843|La letra x fija la alcabala oriental. En el registro se estima un tramo de 65 m desde ella hacia f con el rumbo del damero. El extremo no fija la cabeza del puente.|
|1889|Dos salidas medidas, ferrocarriles y tranvías de sangre. Los rótulos de esquina se separan del puesto fiscal.|
|1911|Carretera ocre de Catia por Agua Salud, ancho gráfico aproximado de 9 m, hasta el borde legible. Vías de Razetti y tendido representativo junto al Hospital Vargas.|
|1936|Sucre (9,5 m hasta x 2838, 11 m hasta x 4200 y 10,5 m de x 6195 a x 6825), «Sur Ocho» (11,5 m; [perfiles](calles-del-plano-275.md)) y San Martín en los sectores medidos, sin ensanche posterior; la Sucre, desde la Plaza La Libertad ([perfiles](sucre-catia-plaza-275.md)) y, al este de x 4200, en tramos más anchos hasta x 4840, hacia Agua Salud, con 12 m frente a El Nacimiento, 16 m frente a Alcabala y 14 y 16 m en la curva ([perfiles](sucre-agua-salud-275.md)); la San Martín, desde la esquina de Alcabala hasta x 5200 con 13,5 m ([perfiles](san-martin-alcabala-275.md)), frente al Instituto Luis Razetti con 12 m y la plazoleta de x 4790–4950 por su contorno ([perfiles](san-martin-plazoleta-275.md)), y al oeste de la plazoleta, hasta el cruce de x 4333, con 11 m ([perfiles](san-martin-suroeste-275.md)); al oeste de Las Tinajitas, de x 6825 a x 6960, la Sucre con 11 m ([perfiles](sucre-tinajitas-oeste-275.md)). Planta distinta de Palo Grande.|
|1946|Se estima continuidad de sección y volúmenes. No se prolonga el ramal del Paraíso. Hoy conserva su red independiente.|

## Centro y bordes

Ejecutar `node tools/medir-corredores.mjs public/datos` con el paquete completo.
El muestreo de eje y bordes cada 2 m incluye las juntas a ambos lados. Dos franjas que comparten punto cortan su extremo por el mismo inglete, así que entre ellas no queda una cuña sin calle. En el paquete base,
Agua Salud (428 secciones), Sucre (514, desde la Plaza La Libertad; 98 en El Nacimiento, 19 en Alcabala, 16 y 49 en la curva siguiente y 41 al oeste de Las Tinajitas) y San Martín (84, desde Alcabala hasta x 5200; 73 frente al Instituto Luis Razetti, y 139 al suroeste) no chocan con la rejilla, ni la plazoleta (635 puntos de una rejilla de 4 px).
Al este de Catia el primer eje seguía el borde norte. Se corrigió hasta 16 m mirando la hoja,
sin cambiar la reserva de casas. La «Sur Ocho» tenía 145 de 260 muestras de eje en conflicto y solo se exportaba; ahora las manzanas se abren para ella
([`claros-viales.md`](claros-viales.md)) y se dibuja. Quedan por verificar
el suplemento de 1946, agua y enlaces fuera de los sectores medidos.
La clasificación de caras del generador requiere otro calce y otra publicación para corregir las manzanas.

## Palo Grande

Lectura de las manchas al comparar las láminas en la caja (4250,8300)–(5120,8960).
Los datos del [informe de 1891](palo-grande-273.md) permiten comparar tamaños.
No identifican individualmente las manchas.

| Hoja | Envolventes modeladas en metros | Interpretación |
|---|---|---|
|1911|27,5 × 17,6 / 64,5 × 14,1 / 84 × 20|Primera compatible con el cobertizo, tercera más corta que el almacén. Segunda desplazada 8,3 m al noroeste para despejar la vía. Se conserva el contorno original.|
|1936 y 1946|40 × 10 / 116 × 16 / 45 × 36|Nave occidental, barra sur y cuerpo principal norte. Plantas aproximadas de las manchas comunes, sin adjudicarles la función de 1891.|

Altura de muro 6 m, tejado de 2 m, ventanas y materiales estimados. Se reserva la planta antes de sustituir cubiertas genéricas.
El test mide distancia al eje cada 0,5 m. El tramo aéreo del hospital usa ménsulas laterales y vanos de hasta 30 m con hilo a 5,4 m.
Son dimensiones ilustrativas. No se extienden apoyos a calles cuya sección se desconoce.

## Viaducto Unión y persistencia

La vista en torno a (7365,6760) muestra la calle que salva el Caroata hacia El Calvario.
Mestre 13 y Razetti IX identifican el cruce. En Razetti la franja recta ocupa aproximadamente
130 × 14 px (65 × 7 m). No se distinguen los estribos de los accesos. La ficha
conserva 1886 como referencia secundaria y 1889 como primera evidencia cartográfica.
No se encontró acta fechada ni fotografía con permiso verificable para deducir la elevación.
Como referencias visuales se enlazan las hojas originales y sus licencias arriba.

Cotejo local de los siete puntos de 1843 en ventanas de 160 × 160 m, centradas en
`src/equipamientos-1843-datos.js`, usando el recorte propio de cada lámina.

|Signo|1889|1911|1946|
|---|---|---|---|
|F San Antonio|Sin identificación|Casas junto al Juego de Pelota|Manzanas sin atribución|
|m Teatro|Sur 5|Cruce con tranvía|Rótulo Coliseo, insuficiente para identificar el edificio|
|p San Pedro|Relieve|Manzana al pie de la loma|Ocupación urbana|
|q Británico|Recinto junto a la calle|Recinto rojo, ver #568|Sin identificación del recinto|
|w Valle|Puente 15|Puente I|Puente Sucre. El topónimo de alcabala está más al norte|
|o Campo Santo|Entorno de Palo Verde|Manzana junto a plaza|Parque Carabobo y edificios|
|t Matanza|Manzana al sur del 33|Círculo rojo|Nuevo Circo|

Un uso posterior no fecha el derribo. Se mantiene la vida conservadora de cada marca y la excepción del Británico.
La ñ sigue sin ubicación. Para los restantes signos rige la [matriz](issue-267-equipamientos.md).

## Alcance de las estimaciones del registro

El eje España une los bordes de ambas plazas en el damero ya visible de Nueva Caracas.
El eje entre plazas se exporta. Dos cuadras interiores cuentan con sección medida y se dibujan desde 1936. Véase [la medición](avenida-espana-seccion.md).
Para las franjas modeladas el intervalo de ancho asume ±2 m por lectura de los dos bordes.
Es una tolerancia de dibujo propuesta, sin valor estadístico. El error de calce es aparte.
Los radios ferroviarios aproximan el círculo por tres puntos consecutivos.
La cuantización hace inestables los radios grandes, por lo que sirven para
detectar quiebres del calco y no para inferir velocidades ni parámetros de ingeniería.

## Fuentes específicas del Viaducto Unión

- [La Rábida, n.º 67, enero de 1917, reproducción n.º 94 en el catálogo UNIA](https://dspace.unia.es/bitstreams/fab78c69-fa3a-4208-86bc-e9285b6a2fa8/download#page=182).
  Vista histórica con ese nombre. Autor y fecha de toma sin confirmar. Enero de 1917
  es fecha de publicación. Sin licencia de la reproducción verificada. Solo enlace.
- [José Ochoa Iturbe, Boletín 37 de la Academia Nacional de la Ingeniería y el Hábitat](https://acading.org.ve/wp-content/uploads/2023/02/BOLETIN_37.pdf#page=109).
  Atribuye 1886 al viaducto y menciona su desmontaje durante las obras del Metro en Agua Salud.
  Esta última localización no coincide de forma inequívoca con el punto de los planos.
  No se usa el relato para trasladar el cruce ni fechar una reconstrucción.

### Localización de choques con las casas

`node tools/medir-corredores.mjs public/datos --json` devuelve por época los conteos y las posiciones de cada muestra que toca una casa. Las coordenadas px y py pertenecen al mosaico de 1936. El lado 0 marca el eje y los lados −1 y 1 sus bordes, respecto al sentido del tramo. Cada segmento conserva sus dos extremos para comprobar el cambio de normal en las juntas.

Los conteos son de muestras, no de edificios distintos, y las posiciones dicen en qué lugar del plano revisar la reserva de casas. Así se diagnosticó la «Sur Ocho» (`vega` en el registro) antes de abrirle las manzanas. Tenía 166 muestras afectadas en un borde, 145 en el eje y 158 en el otro, sobre 260 secciones en cada época tardía. Con los datos publicados en `datos-2026-12-23-f69917e` no queda ninguna, sobre 272 secciones.
