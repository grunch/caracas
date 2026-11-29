# El Colegio La Salle de Tienda Honda, en Altagracia junto al Catuche (#358)

Tarea T82.LS del plan, para el [issue #358](https://github.com/grunch/caracas/issues/358). En `main` no había
nada suyo: ni marca, ni ficha, ni hito.

## Qué se hizo y qué no

**No se instala modelo 3D.** El issue lo pide en 1936 y 1946, y el colegio existía (se concluyó en 1926 y
sigue en pie), pero **ninguna fuente leída publica una sola altura, ni el número de pisos, ni los
materiales**, y **no hay estudio en `grunch/miraflores`**. Con la planta sola, el alzado sería invención
entera. Lo que entra:

- una **marca** «Colegio La Salle de Tienda Honda» en 1936 y 1946, sobre el frente norte de la calle, entre
  las esquinas Tienda Honda y Santa Bárbara;
- su **ficha** por época, con las fechas, el autor, la planta en U y lo que falta;
- este documento y [`colegio-la-salle-georreferencia.json`](colegio-la-salle-georreferencia.json), que dejan
  **medida la figura candidata** del plano de 1936 para que otro PR la confirme y la modele.

A diferencia del Teatro Ayacucho (#374), aquí **sí hay una huella candidata**: el plano DCN de 1936 dibuja en
esa cuadra una figura con contorno propio, en L o U abierta al norte, de unos 50 × 38 m de recuadro. No se
instala porque el plano **no la rotula** y porque faltan las alturas; queda medida y razonada abajo.

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Fundación Arquitectura y Ciudad, «1926• Colegio La Salle de Tienda Honda» (10-5-2022): <https://fundaayc.com/2022/05/10/1926-colegio-la-salle-de-tienda-honda/> | Dirección: «Se concluye la construcción del Colegio La Salle de Tienda Honda, ubicado en la Av. Oeste 5,» «entre las esquinas Tienda Honda y Santa Bárbara, Nº 11, de la Parroquia Altagracia, Caracas,» «en un terreno de tres parcelas integradas, a orillas del río Catuche,» «diseñado dos años antes por el Hermano Juan, integrante de la orden La Salle.» Autor: «Las nuevas instalaciones educacionales fueron proyectadas y construidas por el sacerdote,» «de origen francés Hermano Juan, cuyo nombre seglar era Georges Marie Rouff Eisenkremer ( -1955),» «quien se destacó como ingeniero, arquitecto y perito agrónomo.» Cronología: «Al ser fundado el Colegio La Salle, el 09 de enero de 1922,» «abrió sus puertas en una casona» (en la Esquina de Cuartel Viejo); «para luego ser trasladado a las nuevas instalaciones en Quebrada Honda el 15 de mayo de 1924,» «con la edificación todavía en construcción»; «habiéndose concluido la fachada en 1925.» Planta: «En esta imagen se evidencia el criterio de diseño que llevó al hermano Juan a proyectar la planta de colegio en U» «dejando la abertura hacia el paisaje verde y la ciudad en donde se destaca el Panteón Nacional.» | **Ni una medida en metros**, ni pisos, ni altura, ni materiales, ni superficie. El **año 1926** está en el encabezado y en la categoría, **no en la frase** del párrafo. El año del diseño no se escribe: solo «dos años antes». La página escribe **«Quebrada Honda» por Tienda Honda** al contar el traslado de 1924. El pie de la imagen de 1947 habla de «los 50 años de existencia del Colegio en Tienda Honda», que no cuadra con la fundación en 1922 que el mismo texto da |
| Mosaico base DCN 1936 (`fuentes/derivados/1936/mosaico.tif` y `mosaico-costura.tif`) y su segmentación | La esquina **Santa Bárbara** (9505,0 · 6019,0) está rotulada y verificada en `tools/geo/esquinas/1936-esquinas.json`. En la cuadra hay **una** figura con contorno propio, en L o U abierta al norte (recuadro 9339–9440 × 5908–5984 px, unos 50 × 38 m), leída como `EDIFICADO` con una franja de `PATIO` por dentro; el resto de la cuadra, al norte, es terreno libre con arbolado (`CERRO` con manchas `VERDE`) | El plano **no rotula** la figura: que sea el colegio es una lectura. La esquina **Tienda Honda** no tiene nombre en el diccionario porque su rótulo cae justo en la **costura entre las dos hojas** del plano (columna 9240, `fuentes/derivados/1936/costura.json`): en el mosaico solo se leen las dos terminaciones del rótulo rojo, «…nda» sobre «…nda». El nombre de la calle también queda cortado: se leen «E S T E» y «C I N C O», sin distinguir si dice «Este cinco» u «Oeste cinco» |
| Derivado del plano DCN de 1946 | — | 2325 × 1850 para el marco de 18.600 × 14.800: **4 m por píxel**, no se lee una parcela |
| Plano de Sosa de 1935, «Caracas monumental» (leyenda «Colegio La Salle», 12-G, según el issue) | Prueba que el nombre figuraba en esa leyenda | **No se usa** para ubicar ni para medir: su ficha lo declara `tipo: vista`, `muestra_interior_manzanas: "no"` y dominio público dudoso, y la cautela del índice #397 avisa de que su fecha es insegura y de que es una vista pictórica |
| `fuentes/datos/osm-hoy` (© colaboradores de OpenStreetMap, ODbL 1.0) | — | El volcado del repo trae solo calles, vías férreas y agua: **sin edificios** |
| `grunch/miraflores` | — | **No hay estudio** del colegio |

La página de la FAC se leyó entera (texto y pies de imagen) y cada frase entre comillas se cotejó contra ese
texto.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 a 1911 | El colegio no existe | Planos de 1772, 1843, 1889, 1897, 1906 y 1911 | alta | nada |
| 9-1-1922 | «Al ser fundado el Colegio La Salle, el 09 de enero de 1922,» «abrió sus puertas en una casona» de la Esquina de Cuartel Viejo | FAC (2022) | media | nada: esa casona no se marca |
| ¿1924? | «diseñado dos años antes por el Hermano Juan»: el año no se escribe | FAC (2022) | baja (es un cálculo) | — |
| 15-5-1924 | «trasladado a las nuevas instalaciones en Quebrada Honda el 15 de mayo de 1924, con la edificación todavía en construcción» (la página escribe Quebrada por Tienda) | FAC (2022) | media | — |
| 1925 | «habiéndose concluido la fachada en 1925.» | FAC (2022) | media | — |
| 1926 | «Se concluye la construcción»: el año solo está en el encabezado «1926•» y en la categoría | FAC (2022) | media | — |
| 1935 | La leyenda del plano de Sosa trae «Colegio La Salle» (12-G) | Plano de Sosa, por el issue #358 | media (vista pictórica, fecha insegura) | — |
| 1936 (marzo) | El plano DCN dibuja en la cuadra una figura en U abierta al norte, sin rotularla, y terreno libre arbolado alrededor | Plano DCN de 1936 | alta (de la figura); **baja de que sea el colegio** | **marca y ficha**, sin volumen |
| 1946 | El colegio sigue en pie; el plano no da resolución para la parcela | Plano DCN de 1946 y FAC | baja | **marca y ficha**, sin volumen |
| 1947 | Una imagen «publicada en conmemoración de los 50 años de existencia del Colegio en Tienda Honda» muestra la U y «el patio interno y su vegetación» | FAC (2022) | media (y el pie se contradice con la fundación de 1922) | — |

## Dónde va la marca y con cuánto error

- El tramo entre Tienda Honda (9244,3 · 5976,0) y Santa Bárbara (9505,0 · 6019,0) mide **132,1 m**.
- El **frente norte** es ese eje metido media calzada, 5,52 m —la misma media banda con que el hito del
  Capitolio arma su manzana—: de (9246,1 · 5965,1) a (9506,8 · 6008,1).
- La marca va en el medio de ese frente, metida 12 m en la manzana: **(9380 · 5963)**.
- **Error: hasta ±65 m a lo largo del frente**, porque la dirección da la cuadra y no la parcela. Está dicho
  en el texto visible de la ficha y en las dudas de la marca.

## La figura candidata del plano de 1936

Recuadro **9339–9440 × 5908–5984 px** (unos **50 × 38 m**; el cuerpo largo, unos 38 × 10 m), en L o U abierta
al norte, con una franja de patio por dentro. Leída a ojo sobre el mosaico a 8 aumentos: **±3 m por lado**, no
es mensura.

Cuatro cosas coinciden sin haberse usado una a la otra:

1. la dirección publicada pone el colegio en esta cuadra, en la **Parroquia Altagracia** y «a orillas del río
   Catuche» (la marca `catuche` del repo está a 530 m, en 9080 · 5470);
2. es la **única** figura con contorno propio dentro de la cuadra;
3. la FAC describe «la planta de colegio en U dejando la abertura hacia el paisaje verde y la ciudad en donde
   se destaca el Panteón Nacional», y esta figura **abre al norte**, sobre el terreno libre arbolado del resto
   de la cuadra, con el **Panteón Nacional** (hito del repo, en 9395 · 5305) a **329 m justo al norte**;
4. el punto que sale **solo de la dirección** —el medio del frente norte, metido 12 m— cae **dentro** de la
   figura, sin haberla usado para calcularlo.

Aun así **no se modela**: el plano no la rotula, la página que da la dirección tiene erratas, y sobre todo
**no hay ninguna altura publicada**. Queda medida aquí para el PR que la confirme.

## R13: los hitos y las manzanas

No aplica: este PR no agrega ningún hito ni ninguna reserva, así que no retira, conserva ni devuelve ninguna
manzana, y no hay nada que medir con `tools/hitos-manzanas-tabla.mjs`. Las casas genéricas y los árboles de la
manzana siguen exactamente como en `main`.

## Rendimiento

No cambia la geometría: ni un triángulo, ni una llamada de dibujo, ni un worker. Solo crecen los textos (una
marca y una ficha), que viajan en el JS de entrada.

Eso sí, **el texto pesa**. Cuando se abrió este PR, `main` ya medía 362,4 kB al abrir con el tope en 362 y
fallaba `tools/rendimiento/presupuesto-build.mjs`: lo había dejado así el Teatro Ayacucho (#374), que dio el
rendimiento por «no aplica» mirando solo la geometría. La Universidad (#254) subió después los topes a **366 y
213**. Con el colegio encima, el build mide **365,9 / 210,1 kB**: entra, pero el de JS al abrir queda a 0,1 kB
del tope, así que el próximo PR que agregue textos tiene que volver a medirlo y subirlo. Queda dicho en la nota
de `tools/rendimiento/presupuesto.json`.

## Qué haría falta para modelarlo

1. **Alturas**: ninguna fuente leída publica una medida en metros, ni los pisos, ni los materiales.
2. **Una vista de época con licencia**: la FAC publica una imagen «de 1947, publicada en conmemoración de los
   50 años de existencia del Colegio en Tienda Honda» y una «Imagen reciente de las instalaciones (…) en
   2020», «Foto base Luis Solis». Ninguna declara licencia y la de 1947 no declara procedencia; una foto de
   hoy no prueba la fachada de 1925.
3. **Confirmar el contorno**: un plano de parcelas, una guía con el Nº 11 de la calle, o la imagen de 1947
   situada sobre el plano.
4. **Leer el rótulo cortado**: el nombre de la esquina Tienda Honda y el de la calle caen en la costura entre
   las dos hojas del plano DCN; están en los escaneos originales de cada hoja
   (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `-hoja2`), que aquí no se abrieron.
