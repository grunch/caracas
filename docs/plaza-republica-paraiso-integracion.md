# La Plaza La República de El Paraíso en el mapa (#396)

La plaza de El Paraíso que el plano de Razetti de 1911 lista como «G1 ” La República» y que los planos de la
Dirección de Cartografía Nacional rotulan «Plaza la República» (1936) y «PLAZA DE LA REPUBLICA» (1946). Hoy es
la **Plaza Páez**. En el centro está, desde 1905, la estatua ecuestre de José Antonio Páez.

Entra con **hito de suelo, marca y ficha** desde 1911. **La estatua no se levanta**, y abajo está por qué.

El issue [#418](https://github.com/grunch/caracas/issues/418) describía esta misma plaza y se cerró como
duplicado de este. Las lecturas de planos, con sus vértices y áreas, están en
[`plaza-republica-paraiso-georreferencia.json`](plaza-republica-paraiso-georreferencia.json).

## Que #396 y #418 son el mismo lugar

| Lo que se leyó | Dónde |
|---|---|
| «G1 ” La República — S 12. / Av. El Paraíso», última entrada de la leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS» | Plano de Razetti de 1911 |
| «” de Páez», en la columna «MONUMENTOS» de esa misma leyenda, en la línea que le toca a G1 (la anterior, «F1 ” Macuro — N 7.», lleva «” de Colón») | El mismo plano |
| La letra «G1» sobre un cuadro con ocho caminos radiales y un cuadrito rojo en el redondel central, en el píxel (6712, 10357) del mosaico | El mismo plano |
| «Plaza la República» sobre ese mismo cuadro con su estrella de ocho puntas | Plano DCN de 1936 (el escaneo base) |
| «PLAZA DE LA REPUBLICA» sobre el mismo cuadro, en verde | Plano DCN de 1946 |

O sea: la «La República, S. 12» y la «estatua de Páez en la Av. El Paraíso» de #396 son **la misma línea de la
leyenda**, y el cuadro que la lleva es el que #418 había visto rotulado en 1936 y 1946.

El dibujo de 1911 cae unos **46 m al noreste** del de 1936 y sale más chico. **No son dos plazas**: el
corrimiento es el que tiene todo ese sector en el plano de Razetti, cuyo calce ahí **no tiene anclas** (6,71 m
RMS, 12,04 m p90, 19,84 m máx.). El dossier de la plaza vecina ya había medido lo mismo, en la misma dirección
y de la misma magnitud: «el vértice este cae unos 110 px (55 m) al oeste del de 1911»
(`plaza-19-de-abril-georreferencia.json`). Que sea el calce es la explicación más económica y la que sostiene la
identidad, pero **no está demostrada**: el calce de ese plano no se puede separar de un posible corrimiento real
del dibujo, y lo mismo vale para el tamaño, donde la diferencia (2.919 m² contra los 4.815 del cuadro que se dibuja) puede ser la
distorsión local del calce, una ampliación real de la plaza entre 1911 y 1936, o las dos cosas. Por eso el mapa
usa el cuadro de 1936, que está medido sobre el escaneo base y no depende de ningún calce.

## Qué dibuja cada plano

| Plano | Qué dibuja | Qué se midió |
|---|---|---|
| Razetti, enero de 1906 | El cuadro girado con la estrella de ocho caminos radiales y un punto en el centro, con la letra «B1» al lado. Su leyenda dice «B1 ” La República — S 12.» y, en la columna «MONUMENTOS» de esa misma línea, «” de Páez» | No se mide: es una reproducción 1:10.000 sin interior de manzanas y sin calzar. Sirve para el rótulo y la figura |
| Razetti, 1911 | Un cuadro con ocho caminos radiales desde un redondel central y el monumento en rojo en ese redondel | Cuadro de 2.919 m², vértices en (6673, 10291), (6771, 10313), (6749, 10429) y (6653, 10406) px; monumento en (6712, 10357) |
| DCN, marzo 1936 | El mismo jardín de ocho puntas, con sus cuñas de verde y una acera perimetral; el redondel central, sin monumento dibujado | Rectángulo mínimo del verde: **82,3 × 58,5 m (4.815 m²)**, centro en (6649,75 · 10429,25) px, eje 23,2° al sur del este |
| DCN, 1946 | El mismo cuadro, en verde, con los caminos radiales a trazos | Las esquinas norte y oeste coinciden con las de 1936; las esquinas este y sur quedan de 5 a 7 m adentro |
| Mestre, 1889 | — | El plano **no llega**: su calzado cubre el mosaico hasta el píxel y 10227 y la plaza empieza en y 10343. No dice nada, ni a favor ni en contra (criterio de aceptación de #418, comprobado) |
| 1772 y 1843 | — | Fuera del dibujo |

El cuadro de 1936 se midió por segmentación del color del jardín sobre el escaneo base (umbral g−r > 18 y
g−b > 18, cierre morfológico de 9 px) y el rectángulo mínimo de la unión de las ocho cuñas. El de 1946 se
comprobó remuestreando ese plano al marco del mosaico de 1936 y superponiendo el cuadro.

## Lo que entra al mapa

- **Hito `plaza-republica-paraiso`** (`src/hitos/datos/plaza-republica.js`): solo suelo, la terraza ajardinada
  genérica de las plazas del mapa (parte `terraza`, piso `jardin`: caminos en cruz y en X, vuelta del borde y
  redondel central), con el cuadro de 1936, desde 1911 y sin morir. Es el mismo tratamiento que el Parque
  Carabobo (#265). El dibujo genérico coincide con la estrella de ocho puntas de los tres planos.
- **Marca y ficha** en 1911, 1936 y 1946, con el nombre de la leyenda de Razetti.
- **No entra**: la estatua, el pedestal, el reloj público de hacia 1910, las bancas, las jardineras ni la
  reforma de los años cincuenta.

## Lo que se comprobó, con sus fuentes

| Afirmación | Fuente | Confianza |
|---|---|---|
| La Plaza La República es hoy la Plaza Páez | [Catálogo del Patrimonio Cultural Venezolano 2004–2007, Municipio Libertador, «La Creación Individual»](https://albaciudad.org/wp-content/uploads/2017/01/Libertador-CreacionIndividual.pdf), que da la dirección de la escultura: «Avenida José Antonio Páez, plaza Páez, parroquia El Paraíso»; [«Caracas del valle al mar», ficha 101](http://guiaccs.com/en/obras/plaza-paez-2/): «the former Plaza República, today Plaza Páez»; [IAM Venezuela](https://iamvenezuela.org/2023/07/paez-paez-paez/): «la antigua plaza República (hoy Páez)» | alta |
| En enero de 1906 la plaza y su monumento ya estaban | **Plano de Razetti de enero de 1906** (`fuentes/mapas/1906-guiaccs-razetti-plano-de-caracas`), que ya estaba en el catálogo del repo: «B1 ” La República — S 12.» y, en «MONUMENTOS», «” de Páez»; dibuja el cuadro con su estrella de ocho puntas y un punto en el centro | alta (documento de la época) |
| La plaza es de 1903 y la estatua se inauguró el 23 de mayo de 1905 | [IAM Venezuela](https://iamvenezuela.org/2023/07/paez-paez-paez/): «Por orden presidencial, la plaza fue edificada en 1903. La escultura fue entregada e inaugurada en 1905»; [Ulises Dalmau, «Una estatua para José Antonio Páez», Correo de Lara (5-10-2024)](https://correodelara.com/una-estatua-para-jose-antonio-paez/), que cita la Memoria del Ministerio de Obras Públicas de 1905 | media-alta |
| La escultura la diseñó Andrés Pérez Mujica y la vació en bronce Eloy Palacios, en 1904 | [Catálogo del IPC](https://albaciudad.org/wp-content/uploads/2017/01/Libertador-CreacionIndividual.pdf): «realizada en 1904 por Andrés Pérez Mujica y vaciada en bronce por Eloy Palacios en Berlín. […] La pieza descansa sobre un pedestal de mármol rojo»; [Correo de Lara](https://correodelara.com/una-estatua-para-jose-antonio-paez/) (concurso de 1903, contrato con Palacios del 10-12-1903) | alta |
| Planta rectangular, caminerías diagonales en cruz, estatua al centro | [IAM Venezuela](https://iamvenezuela.org/2023/07/paez-paez-paez/): «Su planta es rectangular, sembrada de jabillos y samanes»; [guiaccs](http://guiaccs.com/en/obras/plaza-paez-2/): «cross shaped diagonal walkways» | alta |
| El Paraíso se urbanizó en 1891 | [Catálogo del IPC, «Lo Construido»](https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf): «la cual data de 1891, durante el mandato del presidente Andueza Palacio» | alta |
| Remodelación de los años cincuenta (pavimentos nuevos y espejo de agua) | [guiaccs](http://guiaccs.com/en/obras/plaza-paez-2/): «In the 50s, the sense of the plaza was modified with new pavements integrated with vegetation and a reflecting pool» | alta |

**La forma de la plaza la dan los planos, no la bibliografía.** Ninguna fuente escrita dice «estrella de ocho
puntas»: lo más que dicen es «cruz» y «diagonales». La estrella está en los planos de 1911, 1936 y 1946, y esa
es la fuente que el mapa usa.

## Lo que no se cumple, y por qué

- **La estatua ecuestre de Páez no se levanta.** Está en el redondel central desde 1905 y es lo que da nombre
  a la mitad del issue, pero **ninguna fuente publica su altura ni la del pedestal**: ni el Catálogo del IPC,
  ni guiaccs, ni IAM Venezuela, ni Correo de Lara. Las cifras que aparecen en las búsquedas (3 m, 2 m) son de
  otras estatuas de Páez (Mérida, Coro). Levantarla sería inventar un volumen.
- **No hay imagen de época con licencia comprobable.** Se buscó en Wikimedia Commons (texto y categorías
  «Sculptures of José Antonio Páez», «History of Caracas», «Caracas in the 1900s», «Caracas in the 1910s»,
  «Equestrian statues in Venezuela») y en la colección Detroit Publishing de la Library of Congress. Existen
  una foto de Oswald Lubeck de hacia 1910, una postal de hacia 1905 y una estampa de hacia 1940, pero ninguna
  con autor y licencia verificables. Las dos imágenes libres que sí hay son modernas
  ([CC BY 2.5, 2007](https://commons.wikimedia.org/wiki/File:Plaza_P%C3%A1ez.JPG) y
  [CC0, 2022](https://commons.wikimedia.org/wiki/File:Estatua_ecuestre_de_Jos%C3%A9_Antonio_P%C3%A1ez_2.jpg)):
  una foto de hoy no prueba cómo era la plaza en 1911.
- **El cuadro de 1911 no se usa.** Está corrido 46,5 m al noreste y sale 1,65 veces más chico que el de 1936. En
  ese sector el calce de Razetti no tiene anclas, así que no se puede separar el error de calce de una posible
  ampliación real. El mapa usa el cuadro de 1936 también en 1911 y lo deja escrito.
- **La fecha de 1903 no está cotejada contra un documento primario.** Viene de IAM Venezuela. La fecha «24 de
  julio de 1903» que varias páginas dan como la inauguración de la plaza es, según IAM, un post de Facebook de
  2016; además esa fecha aparece grabada en el pedestal como la del decreto que ordena la estatua, lo que
  explicaría la confusión. No se usa.
- **Las fuentes se contradicen** en la ciudad donde se fundió la estatua (Berlín según el IPC, Múnich según
  Correo de Lara), en el material del pedestal (mármol rojo contra pórfido y granito) y en el día del decreto
  (24 de julio contra 24 de junio de 1903). Nada de eso se dibuja.
- **Quién trazó la plaza no está documentado.** IAM Venezuela solo conjetura que «es muy probable» que saliera
  de los trabajos de Alejandro Chataing.
- **Falta regenerar los datos.** El hito reserva su cuadro (`suprime`), y hasta la próxima corrida de
  `npm run datos` las manzanas y las casas del generador que caigan dentro siguen ahí.
- **Falta la prueba a mano de una persona.**

## Un error de Wikidata que conviene no heredar

El ítem [Q6079766](https://www.wikidata.org/wiki/Q6079766) se titula «Plaza Páez (Caracas)» y sus coordenadas
son las de Caracas, pero su ubicación administrativa (P131) apunta al Municipio San Casimiro y su
identificador de patrimonio (P2186) es `VE-ARASAN-0335`, de Aragua. Está confundido con otra Plaza Páez. El
mapa no usa esos campos.

## Pistas abiertas

1. El volumen 1 de «Lo Construido» del Catálogo del IPC para el Municipio Libertador no está publicado en
   albaciudad: la ficha de la plaza como bien construido podría estar ahí.
2. La «Memoria que presenta el ministro de Obras Públicas… 1905» no se halló digitalizada. Por su fecha estaría
   en dominio público y resolvería de un golpe decreto, medidas, materiales y fundición, y podría traer un
   grabado publicable.
3. El original de la foto de Oswald Lubeck (muerto en 1922) en un archivo alemán que documente autor y fecha
   sería la única vía realista a una imagen de época publicable.
