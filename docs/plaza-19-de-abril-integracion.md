# La Plaza 19 de Abril de El Paraíso, hoy Madariaga (#395)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #395](https://github.com/grunch/caracas/issues/395). En `main` (`3fdf54fb`) la plaza no existía en el mapa:
ni marca, ni ficha, ni hito. El hipódromo de El Paraíso (#402) y los parques (#401) ya están fusionados y no la
cubren; la Plaza de la República, a 150 m al oeste, tampoco está en el mapa.

## Qué se hizo y qué no

Se instalan **marca y ficha por época (1911, 1936 y 1946)**, con la ficha de evidencias de abajo. **No se instala
hito**: ni el suelo de la plaza ni el monumento. La razón está medida y es la misma que dejó a Los Caobos sin hito
en [#401](https://github.com/grunch/caracas/pull/401): **los tres planos la dibujan de tres maneras distintas** y
ninguna fuente escrita da la planta.

| Plano | Qué dibuja aquí | Huella que daría |
|---|---|---|
| Razetti, 1911 | Un triángulo con caminos, tres redondeles y el monumento en rojo; la leyenda lo lista como «C Plaza 19 de Abril» | Triángulo de ~6.900 m² con los vértices en (6935, 10105), (7110, 10180) y (6865, 10390) px |
| DCN, marzo 1936 | Solo árboles sueltos dentro de una cuña entre la calle de los Liberales y las avenidas; sin rótulo, sin caminos y sin monumento | Cuña de ~6.400 m², con el vértice este unos 110 px (55 m) al oeste del de 1911 |
| DCN, 1946 | Tres franjas verdes arboladas separadas por calzadas, dentro de la misma cuña; sin rótulo | Franjas sueltas de 200 a 1.000 m²; ya no se lee un triángulo compacto |

El calce del plano de 1911 sobre el mosaico de 1936 mide 6,71 m RMS, 12,04 m p90 y 19,84 m máximo, y por aquí no
tiene anclas: parte del corrimiento del vértice este puede ser del calce y parte, una reforma real. **No se
resolvió cuál trazar**, así que no se dibuja ninguna: el mapa muestra el lugar con los árboles que el propio plano
de 1936 pone ahí (`datos/arboles.bin`), igual que en Los Caobos.

El **monumento** tampoco se levanta. IAM Venezuela le da 10 m de alto y 1 m de ancho —la única medida publicada que
se halló—, pero no hay plano, alzado ni vista de época con licencia identificada, y los 10 m incluyen las tres
figuras de bronce sobre el pedestal de mármol, sin decir cuánto es cada parte. El criterio del issue sobre
referencias visuales queda **sin cumplir**.

La lectura de los tres planos, con las coordenadas, está en
[`plaza-19-de-abril-georreferencia.json`](plaza-19-de-abril-georreferencia.json).

## Efecto de la marca sobre los datos generados

La marca se llama «Plaza 19 de Abril», y `plazasDeEpoca` (`tools/suelo-manzanas-lib.mjs`) reconoce por el nombre
las plazas de cada época: al regenerar los datos, `despejarPlazas` pasará a calle el claro que contiene el punto de
la marca, hasta `PLAZA_MAX_M2` (30.000 m²). Es el comportamiento buscado —el lugar es una plaza desde 1910—, pero
**hay que regenerar los datos** desde el paso de suelo para verlo; mientras tanto el release publicado no cambia.
El lugar ya está casi libre en el modelo: dentro de la cuña solo hay dos manzanas de 88 y 31 m² con una casa cada
una (medido sobre los informes de `retiro-1936` y `retiro-1946`), y en 1911 no hay ninguna.

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Plano de Razetti de 1911 (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`, calzado en `fuentes/derivados/1911/`) | Leyenda «PASEOS, PLAZAS Y JARDINES PUBLICOS»: «C Plaza 19 de Abril»; la letra C cae en el triángulo, que el plano dibuja con caminos, tres redondeles y un cuadro rojo (los monumentos van en rojo en ese plano) en el redondel central. La leyenda «MONUMENTOS» incluye «de Salias y Madariaga» | Prueba el nombre, la posición y que en 1911 ya había plaza y monumento; no prueba su forma exacta (calce de 6,71 m RMS, 12,04 m p90 y 19,84 m máx., sin anclas en este sector) |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `hoja2`) | Árboles sueltos en la cuña entre la calle de los Liberales y las avenidas | **No la rotula ni dibuja sus caminos ni el monumento.** No prueba que la plaza siguiera trazada igual |
| Plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`) | Tres franjas verdes arboladas entre calzadas, en el mismo lugar | Sin rótulo. La plaza ya no se lee como un triángulo compacto |
| Herminia Gutiérrez, «Plaza Madariaga», IAM Venezuela (24-7-2023): <https://iamvenezuela.org/2023/07/plaza-madariaga/> | «La plaza fue edificada en 1910» por el MOP, en las obras del centenario; «La plaza presenta una forma triangular»; «Abarca 10.410 m²»; el triángulo lo forman «las avenidas Los Liberales, José Antonio Páez y Los Samanes»; el monumento lo diseñó y ejecutó Emilio Gariboldi, que ganó dos concursos en 1910, y «El monumento fue realizado en Milán y entregado e inaugurado en 1911»; «tres figuras vaciadas en bronce» (la Libertad, Vicente Salias y José Cortés de Madariaga) sobre pedestal de «mármol blanco»; «tiene 10 metros de altura y un metro de ancho»; cuatro relieves de bronce en la base; «En donde se dice que alguna vez hubo una laguna llamada Paraíso»; remodelación de la plaza en 2014 y restauraciones del conjunto desde 2012 | Secundaria y sin bibliografía puntual para cada dato. **No dice si los 10.410 m² son la medida de hoy**, ni cuándo ni por qué la plaza pasó a llamarse Madariaga. La propia página señala la contradicción de fechas: la inscripción del pedestal dice «19 de abril de 1910» y la placa, «en el año 1910», mientras el texto da 1911. No consta licencia de sus imágenes |
| `tools/geo/gcp/1936-wgs84.json`, punto 9 | «Plaza Madariaga (El Paraíso)», OSM way/217699488, px (6893,3 · 10330,4), «medido en el vértice norte del parque», error dejando uno fuera de 8,4 m | Es **un ancla del calce** del mosaico a WGS84: coincidir con OpenStreetMap aquí no es una comprobación independiente. Además, ese punto cae dentro de la cuña, no en el vértice norte del triángulo de 1911: la plaza de hoy no tiene la misma extensión |

La página web se leyó el 29-11-2026 a través de un resumen automático con citas breves; las frases entre comillas se
cotejaron contra ese resumen.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772–1889 | Ningún plano del catálogo dibuja nada aquí | Planos de 1772, 1843, 1889 | alta | nada |
| 1910 | «La plaza fue edificada en 1910», por el MOP de Alejandro Chataing, en las obras del centenario | IAM Venezuela (2023) | media | **la marca nace en 1911**, la primera época posterior |
| 1910 | Gariboldi gana dos concursos de la Gobernación del Distrito Federal | IAM Venezuela (2023) | media | — |
| 1911 | «El monumento fue realizado en Milán y entregado e inaugurado en 1911» | IAM Venezuela (2023) | media (la propia página da 1910 en la inscripción) | solo en la ficha: el monumento no se dibuja |
| 1911 | «C Plaza 19 de Abril» en la leyenda; triángulo con caminos, redondeles y el monumento en rojo | Plano de Razetti (1911) | alta (que está ahí y se llama así) | la posición de la marca |
| marzo 1936 | Árboles sueltos en la cuña, sin rótulo ni caminos | Plano DCN de 1936 | alta (que hay arbolado); nada sobre el trazado | la marca sigue; los árboles son los del plano |
| 1946 | Franjas verdes arboladas entre las avenidas, sin rótulo | Plano DCN de 1946 | alta | la marca sigue |
| 1959 | La plaza de Capuchinos empieza a llamarse «19 de Abril» | Issue #395 (cautela del índice), sin cotejar aquí | — | se declara para no confundirlas |
| 2012–2016 | Restauraciones del conjunto escultórico | IAM Venezuela (2023) | media | posterior a las épocas del mapa |
| 2014 | «La plaza fue remodelada en 2014» | IAM Venezuela (2023) | media | posterior |

## Decisiones interpretativas

1. **Nace en 1911.** La plaza es de 1910 y el monumento se inauguró en 1911; 1911 es la primera época del mapa
   posterior a las dos fechas, y además es el plano que la rotula.
2. **Sigue en 1936 y en 1946.** El issue pedía comprobar 1946 antes de dibujar: el plano de ese año sí dibuja el
   lugar como verde arbolado, así que la marca se mantiene. Ninguna fuente dice que la plaza se quitara.
3. **Se conserva el nombre «Plaza 19 de Abril» en las tres épocas.** Es el nombre que da el único plano que la
   rotula; IAM Venezuela no fecha el cambio a Madariaga, así que no se inventa una época de cambio de nombre. El
   nombre de hoy va en el campo `hoy` de la ficha.
4. **Sin hito.** Ver la tabla de arriba: las tres fuentes gráficas discrepan y no hay fuente escrita de la planta.
   Dibujar el triángulo de 1911 en 1936 y 1946 lo pondría encima de calzadas que esos planos sí dibujan.
5. **Sin monumento.** Los 10 m de alto y 1 m de ancho de IAM Venezuela son la única medida; faltan la forma del
   pedestal, la del grupo escultórico y su orientación, y no hay vista con licencia.
6. **La marca va en (6870, 10280) px**, dentro del arbolado de la cuña en el plano de 1936 y fuera de toda
   calzada, no sobre el cuadro rojo del monumento de 1911 (6955, 10250): ese punto cae muy cerca del borde de la
   calle de los Liberales del plano de 1936, dentro del error del calce de 1911.

## Lo que queda pendiente (por eso el issue no se cierra)

- **El suelo de la plaza**: decidir qué trazado se dibuja (el triángulo de 1911, la cuña de 1936 o las franjas de
  1946) y con qué tolerancia declarada. Hace falta una fuente que fije la forma, o la decisión del responsable.
- **El monumento**: sin plano ni vista con licencia no se levanta, aunque haya altura publicada.
- **Referencias visuales**: no se identificó ninguna foto ni grabado de época con autor y licencia.
- **El nombre**: cuándo y por qué pasó a Madariaga.
- **La Plaza de la República** (1903 según IAM Venezuela), a 150 m al oeste, tampoco está en el mapa y el plano de
  1936 sí la rotula: queda como candidata para otro issue.
