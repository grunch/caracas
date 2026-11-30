# Villa Zoila, la casa de Cipriano Castro en El Paraíso (#370)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #370](https://github.com/grunch/caracas/issues/370). En `main` (`ff08480b`) la casa no existía en el
mapa: ni marca, ni ficha, ni hito. Es la segunda quinta de El Paraíso de esta tanda, junto con Villa Julia
(#376) y la Quinta Las Acacias (#377).

Está lejos de las otras dos: no en el sector del hipódromo y la plaza, sino al **final de la avenida Páez,
hacia Puente Hierro**, en el píxel (8700, 10370) del mosaico de 1936 —a unos 916 m al sureste de la plaza
Madariaga—, en la ladera que sube hacia la cota 905.

## Qué se hizo y qué no

Se instalan **marca y ficha en 1911, 1936 y 1946**. **No se instala hito**, y la excepción a R9 queda
registrada como límite «hito pendiente» en `specs/reglas/limites-1911.json`, `-1936.json` y `-1946.json`
([`specs/13`](../specs/13-reglas-de-construccion.md) § 2.7, punto 7).

Como en Las Acacias, la razón **no es que falte la huella**: es que la huella que hay no es la de la casa.

| Plano | Qué dibuja aquí |
|---|---|
| Razetti, 1911 | Nada reconocible: la trama de las laderas y un camino. La casa existía desde 1900-1903, así que esto no dice nada sobre ella: el plano se vuelve esquemático lejos del centro y aquí su calce no tiene anclas |
| **DCN, marzo 1936** | **Un conjunto de polígonos rayados** rotulado **«ESCUELA DE INVESTIGACION»**, con «BELLA VISTA» al noreste. El bloque principal, con un patio interior, mide unos **49,5 × 44 m**; al sureste y al sur hay dos cuerpos rayados más. Al norte del bloque, un recinto no rayado de contornos curvos que encaja con el jardín descrito por el Catálogo del Patrimonio Cultural |
| DCN, 1946 | La copia del repo va a 4 m por píxel: no se distingue el edificio |

Y aquí la comparación es la prueba, no una impresión:

> La **planta baja publicada** por la Guía de arquitectura y paisaje de Caracas, medida contra su barra de
> escala gráfica, da un cuerpo de **37,3 m de frente** y **entre 35,6 y 37,4 m de fondo**, con tres crujías
> paralelas. El fondo va como rango a propósito: no hay un número único, porque depende de qué par de líneas
> del dibujo se tome como borde.
> El bloque rayado del plano de 1936 mide unos **49,5 × 44 m**.

Doce metros de más en un lado y entre seis y ocho en el otro no son error de lectura: entre los dos hay lo que su uso
institucional le levantó encima. La propia Guardia Nacional lo enumera para el periodo 1936-1946: «el nuevo
edificio de dormitorios y clínica dental, del patio de maniobras y el gimnasio». Nada publicado permite
separar en el plano qué es la casa de 1903 y qué es la escuela.

A eso se suma que **ninguna fuente da altura**: ni pisos, ni cota, ni alzado, ni sección. Y que **no hay vista
de época con licencia**: la postal rotulada «1904» que publica la Fundación Arquitectura y Ciudad procede de
una colección privada y no declara autor ni licencia; las fotografías de 1923, 1924, 1936 y 1937 del estudio de
la Guardia Nacional tampoco. En Wikimedia Commons solo hay una fotografía del edificio, de **2008**
(CC BY-SA 4.0), que no prueba la fachada de época. El criterio del issue sobre referencias visuales queda
**sin cumplir**.

La lectura del plano y las medidas de la planta publicada quedan guardadas en
[`villa-zoila-georreferencia.json`](villa-zoila-georreferencia.json).

## Cómo se identificó el conjunto

El plano **no escribe «Villa Zoila»**: la rotula por su ocupante. A favor de la identificación: el punto de
Wikidata (Q6162445) cae sobre el bloque; el recinto está mapeado en OpenStreetMap como `way/221416322` «Villa
Zoila»; el rótulo nombra la escuela que las fuentes documentan allí desde el 28 de octubre de 1936; y
**«BELLA VISTA», el rótulo vecino, corrobora**: es el otro inmueble que la gaceta de 1957 nombra junto a Villa
Zoila. Sin resolver: la coordenada de Wikidata no lleva referencia, y el nodo del museo en OpenStreetMap cae 82
m al nornoroeste del punto de Wikidata, sin que ninguno de los dos tenga fuente.

Se intentó aislar el bloque por componente conexa (OpenCV, umbral 170 y cierre de 11 px) y **no sirve**: el
rayado, las letras del rótulo y los cuerpos vecinos se tocan y salen como una sola mancha. El contorno queda
como lectura a ojo con ±3 m, y no se publican vértices.

## La contradicción de fecha y autoría, sin elegir

El issue la señalaba («1900 con reforma de 1905, o 1904»). La investigación encontró **tres versiones** y una
cuarta que las concilia. Se registran todas:

| Versión | Quién la sostiene |
|---|---|
| **1900**, con reforma de Chataing en 1905 | La Guía (ficha «97. Villa Zoila, 1900»): «procedió a realizar reformas en 1905 proyectadas por Alejandro Chataing» |
| **1903** | IAM Venezuela y Wikipedia en español: «fue edificada en 1903, por mandato del presidente Cipriano Castro, y reacondicionada por el arquitecto Alejandro Chataing» |
| **1904**, Chataing la diseña y la construye | Fundación Arquitectura y Ciudad (2013): «1904• Alejandro Chataing diseña y construye la residencia presidencial de Cipriano Castro»; y el Diccionario de Historia de Venezuela (Leszek Zawisza): «En 1904, reforma el Panteón Nacional y construye la residencia presidencial de villa Zoila en El Paraíso» |
| **La que concilia**: la casa es de Julio Torres Cárdenas, 1900-1903; Castro la compra y Chataing la reforma | El **Catálogo del Patrimonio Cultural Venezolano** (IPC): «Villa Zoila surge como vivienda del doctor Julio Torres Cárdenas» que «había adquirido el terreno en noviembre de 1900, ordenando la construcción de la vivienda. La casa fue vendida luego al presidente Castro en abril de 1904, en la que procedió a realizar algunas significativas reformas bajo la dirección del arquitecto Alejandro Chataing, convirtiéndola en su residencia a partir de 1905». Lo mismo dice la propia Fundación en 2022, corrigiendo su entrada de 2013, y el estudio histórico de la Guardia Nacional |

**Lo que el mapa afirma** es solo lo que sostienen varias fuentes a la vez: que el volumen de la casa es
anterior a Castro, y que lo documentado de Chataing es «el acceso a la villa, la inserción de las escalinatas a
ambos lados del eje central, los jardines y la vialidad interna». Lo demás queda como discordia en la ficha.

Aparte, la Guía trae una **errata evidente**: «En 1885 se convirtió en el Museo Histórico Militar de la Guardia
Nacional Bolívariana», y lo repite en su versión en inglés. El museo es de **1991**.

## Qué era en cada época del mapa

- **1911 — no verificado.** Es el peor documentado. Castro salió del poder en 1908 y su hermana Laurencia
  Castro de Lázaro compró la casa en diciembre de 1908; la Nación la compró en enero de 1921. Entre medias las
  fuentes se contradicen: el Catálogo y la Guardia Nacional dicen que estuvo «rentada al gobierno y usada como
  cuartel hasta 1914»; IAM Venezuela y Wikipedia, que «la casa estuvo deshabitada hasta 1921». **Para 1911 no
  hay ni un dato directo**, y la ficha lo dice así.
- **1936 — documentado, y el año cambia a mitad.** Hasta octubre era una escuela femenina (normal para
  señoritas, según la Guardia Nacional, que advierte que «de este periodo no existen documentos oficiales»; de
  enfermería, según IAM y Wikipedia). El **28 de octubre de 1936** se inauguró allí la Escuela de Agentes de
  Seguridad Pública. La hoja del plano se fotografió en marzo y se restituyó hasta diciembre de 1936: su
  rótulo «ESCUELA DE INVESTIGACION» es de la segunda mitad del año.
- **1946 — documentado.** El 22 de junio de 1946, por decreto n.º 349, la casa pasa a alojar el Centro de
  Instrucción de las Fuerzas Armadas de Cooperación, que funciona allí hasta 1957. Un año antes, en 1945, el
  edificio sufrió un saqueo.

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Instituto del Patrimonio Cultural, Catálogo del Patrimonio Cultural Venezolano 2004-2007, municipio Libertador, «Lo construido», pp. 126-127: <https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf> | La ficha oficial. Dirección: «Avenida José Antonio Páez, parroquia El Paraíso». La cadena de propiedad completa (Torres Cárdenas 1900 → Castro abril de 1904 → Laurencia Castro de Lázaro → cuartel hasta 1914 → escuela normal 1921-1936). La construcción: «pilares y vigas de madera, con cerramientos de paredes de tipo Pan de Bois, delgadas armaduras de madera rellenas de ladrillos, y cubiertas de madera, recubiertas por láminas metálicas», «una torre central»; los tres cuerpos: «cinco salones alineados en sentido este-oeste», «tres pabellones cuadrados y los espacios que fueron usados como dormitorios» y «el tercer cuerpo de servicios: cocina, lavadero y habitaciones de servicio, dicho cuerpo colinda con el alto muro de contención»; «el amplio jardín que la precede, definido por una avenida central alborada». Monumento Histórico Nacional el 7-10-1985, Gaceta Oficial 33.323 | **Ninguna medida en metros ni m²**, ni altura, ni pisos. El PDF está alojado por un tercero, no por el IPC |
| Guía de arquitectura y paisaje de Caracas, ficha «97. Villa Zoila, 1900»: <https://guiaccs.com/obras/villa-zoila/> | «Arquitecto Alejandro Chataing»; «F8 Avenida José Antonio Páez, El Paraíso»; «adquirida por el presidente Cipriano Castro, quien la bautizó en honor a su esposa, Zoila Martínez de Castro»; «reformas en 1905 proyectadas por Alejandro Chataing: el acceso a la villa, la inserción de las escalinatas a ambos lados del eje central, los jardines y la vialidad interna»; «el sistema constructivo conocido como "Pan de Bois"»; «Las cubiertas de madera a cuatro aguas están soportadas por cerchas, protegidas inicialmente por láminas metálicas»; «rodeada por corredores que articulan las tres crujías»; «La torre mirador, similar a una pagoda con un distintivo techo a cuatro aguas»; «Castro residió en Villa Zoila solo tres años, hasta su salida del poder» | **Ni una medida en el texto**, ni pisos, ni altura. **No declara licencia.** Trae la errata «En 1885 se convirtió en el Museo Histórico Militar», repetida en su versión en inglés |
| Planta baja publicada por la misma Guía: <https://guiaccs.com/wp-content/uploads/2017/08/Villa-Zoila_planta.pdf> | PDF rotulado «PLANTA BAJA», con barra de escala gráfica 0–5–10. Medido contra esa barra (28,1 px/m a 600 ppp): frente total **unos 37 m**, fondo total **unos 35 m**; crujía de salones 29 × 4,8 m, crujía de pabellones y dormitorios 23,6 × 13,2 m, crujía de servicios 20 m de ancho; dos pabellones octogonales exentos en las esquinas delanteras y el muro de contención diagonal al sur | **Las cifras son nuestras, no de la Guía**: salen de medir su dibujo, con ±1 m. Sin escala numérica. **Solo planta baja**: no hay alzado ni cota |
| Fundación Arquitectura y Ciudad, «1904• Villa Zoila» (11-10-2013): <https://fundaayc.com/2013/10/11/1904-villa-zoila/> | «1904• Alejandro Chataing diseña y construye la residencia presidencial de Cipriano Castro, conocida como Villa Zoila en la urbanización El Paraíso» | Entrada de una línea. **La propia fundación la corrigió en 2022** (ver la siguiente). Su imagen no declara autor, fecha ni licencia |
| Fundación Arquitectura y Ciudad, «Algo más sobre la postal n.º 316» (17-7-2022): <https://fundaayc.com/2022/07/17/algo-mas-sobre-la-postal-no-316/> | La versión corregida: «el inmueble comenzó a construirse a finales del año 1900 como vivienda personal por el doctor Julio Torres Cárdenas», y «en 1903, Cipriano Castro adquiere la estancia» y se la encarga a Chataing. Los nombres de la avenida: «avenida Castro», luego «avenida de El Paraíso», hoy José Antonio Páez «en el sector próximo a Puente Hierro». Y la descripción de época de Mariano Picón Salas (*Los días de Cipriano Castro*, 1953), citada por Juan Pedro Posani: «con sus retorcidos techos y su abundancia de pintado hierro ornamental, tiene algo de pagoda y de pajarera de los trópicos» | La postal que acompaña procede de una colección privada y **no declara autor ni licencia** |
| Diccionario de Historia de Venezuela, Fundación Empresas Polar, «Chataing, Alejandro» (Leszek Zawisza): <https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/chataing-alejandro/> | «En 1904, reforma el Panteón Nacional y construye la residencia presidencial de villa Zoila en El Paraíso». Chataing: Caracas 24-2-1873 — Caracas 16-4-1928 | Una línea; dice «construye» donde el resto de las fuentes dice «reforma». Sin medidas |
| Estudio histórico del Museo Histórico Militar de la Guardia Nacional, republicado en el blog *Héroes en Uniforme* (autoría declarada: Sargento Mayor de Primera José Ramón Sierra Torres): <http://heroesenuniforme.blogspot.com/2011/10/museo-historico-militar-de-la-guardia.html> | La cronología institucional por periodos: compra del terreno a mediados de 1900 por Torres Cárdenas; «La casa fue adquirida en Diciembre de 1908, por la señora Laurencia Castro de Lázaro»; «se conoce el funcionamiento de un cuartel en ella para 1914»; la Nación la compra por Gaceta 14.259 del 3-1-1921 por 115.716 bolívares; Escuela Normal para Varones 1921-1931; el 28-10-1936 se inaugura la escuela de agentes; «el nuevo edificio de dormitorios y clínica dental, del patio de maniobras y el gimnasio»; «el saqueo que sufrió en 1945»; el CIFAC desde el decreto n.º 349 del 22-6-1946; el intento de demolición de 1977 sobre «siete hectáreas»; la restauración y la resolución EMG-DPA-DOS-922 del 17-4-1991 que crea el museo | Es un **blog** que declara la fuente institucional, no la página oficial de la Guardia Nacional, que no se halló. Tiene contradicciones internas (la fecha de la Gaceta 33.323 y la mudanza del CIFAC). **Sin medidas del edificio.** Sus fotografías de época no declaran licencia |
| IAM Venezuela, «Villa Zoila» (2016): <https://iamvenezuela.org/2016/07/villa-zoila/> | «"Villa Zoila" fue edificada en 1903, por mandato del presidente Cipriano Castro»; «La pareja presidencial habitó la casa hasta 1908»; el 28-10-1936 López Contreras crea allí la Escuela de Agentes de Seguridad Pública | **Se contradice dentro de la misma página**: afirma 1903 por mandato de Castro y copia el pasaje del Catálogo que dice que la construyó Torres Cárdenas. Cita como fuentes el Catálogo y Wikipedia |
| Wikipedia en español, «Villa Zoila»: <https://es.wikipedia.org/wiki/Villa_Zoila> (CC BY-SA 4.0) | «fue edificada en 1903»; decretada monumento el 7-10-1985; museo desde el 17-4-1991 | **Sin referencias bibliográficas en el artículo** |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1`) | El conjunto rayado, el rótulo «ESCUELA DE INVESTIGACION», el vecino «BELLA VISTA» y el jardín al norte | **No escribe el nombre de la casa.** No separa la casa de los edificios de la escuela |
| Plano de Razetti de 1911 calzado (`fuentes/derivados/1911/calzado.tif`) | Resultado negativo: no dibuja nada reconocible en el solar | Esquemático lejos del centro; calce de 6,71 m RMS y 12,04 m p90 **sin anclas en este sector**. La ausencia **no** es argumento: la casa existía |
| Wikidata Q6162445 y OpenStreetMap (© colaboradores de OpenStreetMap, ODbL 1.0) | La coordenada (10,490083 · −66,915722) y el recinto `way/221416322` «Villa Zoila», de unas 10 ha | El ítem de Wikidata **solo tiene país, ubicación y coordenada, sin referencia**. OSM **no tiene** polígono de edificio para la casa |
| Wikimedia Commons, «Villa zoila fachada2.jpg»: <https://commons.wikimedia.org/wiki/File:Villa_zoila_fachada2.jpg> | Antonio Gagliardi, noviembre de 2008, **CC BY-SA 4.0**: la única imagen del edificio con licencia válida | **Es de 2008**, posterior a la restauración de 1991: no prueba ninguna fachada de época. No se usa |

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 a 1889 | El sector está fuera del dibujo de los tres planos | Planos | alta | nada |
| noviembre de 1900 | Julio Torres Cárdenas compra el terreno y ordena construir | Catálogo del IPC; Fundación (2022); Guardia Nacional | media | — |
| 1903 **o** abril de 1904 | Cipriano Castro adquiere la casa | IAM, Wikipedia, Fundación (2022) **/** Catálogo del IPC | media | **contradicción registrada; no se elige** |
| 1904-1905 | Reformas de Chataing: acceso, escalinatas del eje central, jardines y vialidad interna; «convirtiéndola en su residencia a partir de 1905» | Catálogo del IPC; la Guía; Diccionario de Historia de Venezuela | media | — |
| 1908 | Castro sale del poder; deja de ser residencia presidencial. En diciembre, Laurencia Castro de Lázaro compra la casa | La Guía; IAM; Guardia Nacional | media | — |
| **1911** | **No hay ni un dato directo.** Propiedad privada de Laurencia Castro de Lázaro; «cuartel» para 1914 (Catálogo, Guardia Nacional) o «deshabitada hasta 1921» (IAM, Wikipedia) | — | **desconocido** | **nace la marca**, y la ficha dice que no se sabe qué era |
| 3 de enero de 1921 | La Nación compra la finca por 115.716 bolívares (Gaceta 14.259) | Guardia Nacional | media | — |
| 1921-1931 | Escuela Normal para Varones | Guardia Nacional; Catálogo; IAM | media | — |
| 1931-1936 | Escuela femenina: normal para señoritas (Guardia Nacional, sin documentos oficiales) o de enfermería (IAM, Wikipedia) | — | baja | **contradicción registrada** |
| marzo de 1936 | El plano fotografía el conjunto; el rótulo, de la restitución de ese mismo año, dice «ESCUELA DE INVESTIGACION» | Plano DCN de 1936 | alta para lo que dibuja | marca |
| 28 de octubre de 1936 | Se inaugura la Escuela de Agentes de Seguridad Pública | Guardia Nacional; IAM; Wikipedia | media | la ficha lo dice |
| 1936-1946 | Se le añaden «el nuevo edificio de dormitorios y clínica dental, del patio de maniobras y el gimnasio» | Guardia Nacional | media | la ficha lo dice; es parte de la razón de no modelar |
| 1945 | Saqueo del edificio | Guardia Nacional | media | la ficha lo dice |
| 22 de junio de 1946 | Decreto n.º 349: el CIFAC se instala allí, hasta 1957 | Guardia Nacional | media | marca |
| 7 de octubre de 1985 | Monumento Histórico Nacional, Gaceta Oficial 33.323 | Catálogo del IPC; IAM; Wikipedia | alta | la ficha lo dice |
| 17 de abril de 1991 | Se crea el Museo Histórico Militar de la Guardia Nacional, con sede en la casa restaurada | Guardia Nacional; Wikipedia | media | `hoy` lo dice |

## Decisiones interpretativas

1. **El volumen es anterior a Castro.** Es lo que sostienen el Catálogo del IPC, la Fundación en 2022 y el
   estudio de la Guardia Nacional, y lo que concilia las otras versiones. La ficha lo dice así y deja las
   demás como discordia.
2. **De Chataing solo se afirma lo documentado**: acceso, escalinatas del eje central, jardines y vialidad
   interna. No se repite «diseña y construye» como un hecho.
3. **1911 se declara desconocido**, no se rellena con la versión que mejor suene. La marca aparece porque la
   casa estaba en pie, no porque se sepa qué era.
4. **El rótulo de 1936 se explica, no se oculta.** La hoja se restituyó entre marzo y diciembre de 1936 y la
   escuela se inauguró en octubre: el rótulo es de la segunda mitad del año, y en marzo la casa era otra cosa.
5. **La errata de la Guía («En 1885 se convirtió en el Museo») no se arrastra.** El museo es de 1991.
6. **No se dibuja nada**: ni la casa, ni la torre mirador, ni los corredores, ni los pabellones octogonales,
   ni el muro de contención, ni los kioscos del jardín que describe Picón Salas.

## Qué cerraría el límite

Separar la casa de la escuela. Serviría: un **plano del recinto anterior a 1936**, un **levantamiento de la
restauración de 1986-1991** (el proyecto lo hicieron el Servicio de Ingeniería de la Guardia Nacional y el
Centro de Investigaciones Históricas y Estéticas de la Facultad de Arquitectura de la UCV, según el estudio
institucional), o una **vista de época con licencia** que permita leer el volumen y su altura. El Museo
Histórico Militar de la Guardia Nacional conserva las fotografías de 1923, 1924, 1936 y 1937: habría que
pedirle los derechos. Con cualquiera de esas cosas, la planta publicada (unos 37 × 36 m, tres crujías) y una
altura con fuente bastan para instalar el hito y retirar el límite.
