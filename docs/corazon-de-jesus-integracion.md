# La iglesia del Sagrado Corazón de Jesús: capilla de 1892 y ampliación (#337)

El issue [#337](https://github.com/grunch/caracas/issues/337) la encontró en los planos de 1889 y de 1911 sin
issue, marca ni modelo. Acá entra al mapa con dos etapas: la **capilla** que el plano de Mestre dibuja en 1889 y
que se inauguró en 1892, y el **templo de tres naves** que los dominicos levantaron entre 1918 y 1923, que es el
que dibuja el plano de 1936.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria sin cita, o dos que coinciden;
**baja** = una sola fuente sin respaldo, o interpretación.

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1762 | «En 1762 había sido fundada la primera hermandad del Corazón de Jesús, cuya sede era la iglesia de San Jacinto, luego demolida, lo que dejó a los fieles sin lugar de culto» | [Guía de arquitectura y paisaje de Caracas, ficha 56](https://guiaccs.com/obras/iglesia-del-sagrado-corazon-de-jesus/) | media: guía publicada sin referencias | fuera del mapa: la hermandad no es este edificio |
| 1889 | El plano de Mestre dibuja en este solar el **templo XIV**, un rectángulo con el símbolo de iglesia, en el ángulo noreste del cruce | Plano de Mestre de 1889 calzado (lectura propia) | alta para el dibujo | **el hito nace aquí**, como envolvente **sin fachada** |
| 1892 | «la capilla inaugurada por el sacerdote Gregorio Rodríguez Obregón en 1892»; la ficha fecha la obra en **1892** y da por autor al **ingeniero Guillermo Muñoz Tébar** | Guía CCS, ficha 56 | media | la fecha de la capilla; **el plano de 1889 la dibuja tres años antes** |
| 1903 | «La reedificación de la iglesia, de sencillo estilo neogótico, se inició en 1903, cuando fuera cedida a la orden de los dominicos, quienes modificaron la capilla» | Guía CCS, ficha 56 | media | **de aquí sale el neogótico** de la etapa de 1911 |
| 1911 | El plano de Razetti marca el edificio en **rojo con el número 13**, rotulado «CORAZON DE JESUS»: un bloque de unos 43,5 × 19,5 m | Plano de Razetti de 1911 calzado (lectura propia) | alta para el recuadro | **la planta de 1889 y 1911** |
| 1916 | «En 1916, éstos decidieron ampliarla, con el fin de convertirla en basílica» | Guía CCS, ficha 56 | media | — |
| 1918–1923 | «mantuvieron la antigua fachada de la llamada «Capilla del Catire», sobre la avenida Universidad, y construyeron sucesivamente la nave derecha en 1918, la nave central en 1922 y la nave izquierda, consagrada a la Virgen del Rosario, en 1923» | Guía CCS, ficha 56 | media | **la segunda etapa**: el templo que el plano de 1936 dibuja ya terminado |
| 1936 | El plano DCN dibuja el contorno del edificio pegado a las dos calles de la esquina, de unos 53 × 21,5 m, con entrantes en el costado este | Plano DCN de 1936 (lectura propia sobre el mosaico del repositorio) | alta para la planta | **la planta de 1936 y 1946** |
| — | «Las torres verticales le dan carácter a una pieza unitaria, sin los contrafuertes y arbotantes de las catedrales góticas europeas»; «En su interior exhibe hermosos vitrales y un rosetón central, que, a la hora del poniente, ilumina dramáticamente el altar mayor» | Guía CCS, ficha 56 | media | **de aquí sale la fachada neogótica**: rosetón y pilastras verticales con pináculo, sin contrafuertes |
| 1956 | «En 1956, con motivo de la construcción de la avenida Fuerzas Armadas, se demolieron ocho metros de la fachada principal, variando su tamaño y proporción, y afectando su espacio interior» | Guía CCS, ficha 56 | media | **fuera de las épocas**; explica por qué la huella de OSM empieza 13 m más al este |
| 1963 | «La nueva fachada, reconstruida en 1963, fue realizada en el sobrio estilo arquitectónico original» | Guía CCS, ficha 56 | media | **no se copia**: es posterior al corte de 1946 |
| hoy | El templo sigue en pie y «sigue siendo regentado por los dominicos» | Guía CCS, ficha 56 | media | `hoy` de la ficha |

### Contradicciones y dudas que siguen abiertas

- **El nombre del ingeniero.** La guía CCS dice «Guillermo Muñoz Tébar»; el issue #337 recoge «Luís Muñoz
  Tébar» de IAM Venezuela y de El Estímulo. **No se pudo cotejar**: `iamvenezuela.org` no responde desde esta
  máquina (`ECONNREFUSED` y tiempo de espera agotado con `curl`) y la Wayback Machine no tiene copia de esa
  página (`https://iamvenezuela.org/2016/07/iglesia-del-sagrado-corazon-de-jesus/`). La ficha del mapa deja
  constancia de las dos variantes y no elige.
- **El año de la fachada nueva**: 1963 según la guía CCS, 1962 según el catálogo del IPC citado por IAM en el
  issue. Fuera de las épocas del mapa; se recoge la discrepancia y no se usa.
- **El inicio de las obras.** El issue recoge «1885» de IAM (que toma el catálogo del IPC). No se pudo abrir esa
  página: el mapa **no usa 1885** y se apoya solo en que el plano de 1889 ya dibuja el templo.
- **Ninguna altura publicada.** Ni la guía CCS ni los planos dan alturas. Las del mapa (9 m en la capilla, 12 m
  en el templo) son proporción del ancho leído, como en `docs/templos-259-integracion.md`.
- **Ninguna imagen fechada del alzado anterior a 1956.** No se halló foto con licencia libre de la capilla del
  Catire ni del templo antes del corte de la avenida. La fachada neogótica del modelo sale de la descripción
  escrita, no de una vista.

## Huella, lugar y reserva

Lectura propia sobre el mosaico del repositorio ([`corazon-de-jesus-georreferencia.json`](corazon-de-jesus-georreferencia.json)):
`fuentes/derivados/1936/mosaico.tif`, 18.600 × 14.800 px a 0,5 m por píxel, en recortes ampliados 8 a 12
aumentos. El rótulo rojo «Corazón de Jesús» de la esquina cruza el dibujo, así que las lecturas se repitieron
sobre un recorte que deja solo la tinta negra.

| Qué | Lectura (px del mosaico) | En metros |
|---|---|---|
| Esquina «Corazón de Jesús» (`1936-esquinas.json`, verificada) | 10038 · 7459 | — |
| Muro oeste de 1936, esquina noroeste | 10064 · 7414 | largo del muro: 21,7 m |
| Muro oeste de 1936, esquina suroeste | 10058 · 7457 | |
| Extremo este de 1936 | x ≈ 10170 | largo: 53 m |
| Recuadro rojo (13) de Razetti, 1911 | de 10068 · 7419 a 10155 · 7458 | 43,5 × 19,5 m |
| Rectángulo «XIV» de Mestre, 1889 | de 10069 · 7408 a 10163 · 7466 | esquemático, no se usa como planta |

El origen del hito es el **pie de la fachada oeste**, en el medio del muro de 1936: **(10061 · 7435,5)**, con el
eje del damero del centro. Las dos plantas son rectángulos apoyados en ese muro: **43 × 19,5 m** de 1889 a 1911
y **53 × 21,5 m** desde 1936. La reserva (`suprime`, `sinArboles`) es el rectángulo de **55 × 23,5 m**, el
contorno de 1936 con un metro de holgura.

**Por qué la fachada va al oeste.** La guía CCS sitúa la antigua fachada «sobre la avenida Universidad» y la
dirección de su ficha es «Esquina Corazón de Jesús, Avenida Universidad». Lo que fija el lado es la demolición de
1956: los ocho metros se quitaron «con motivo de la construcción de la avenida Fuerzas Armadas», que es la calle
norte-sur de la esquina, y el trazo de OSM del edificio de hoy empieza unos **13 m al este** del muro oeste que
dibuja el plano de 1936. Es decir, el muro que se recortó es el del extremo oeste: ahí estaba la fachada.

### R13: ningún edificio sobre una manzana

Medido con `node tools/hitos-manzanas-tabla.mjs` en `main` y en la rama, con los mismos datos generados. El hito
añade **cuatro filas** a `docs/manzanas-hitos.json`, una por época, y **ninguna otra fila cambia**:

| Época | Manzana | Área manzana | Área huella | Recinto | Manzana bajo la huella | Huella en la manzana | Manzanas del hito | Clase | Decisión |
|---|---|---|---|---|---|---|---|---|---|
| 1889 | `V1772-37608-0-0` | 9.873 m² | 838 m² | 1.292 m² | 8,5 % | 100 % | 1 | chico | conservar |
| 1911 | `V1772-37608-0-0` | 9.873 m² | 838 m² | 1.292 m² | 8,5 % | 100 % | 1 | chico | conservar |
| 1936 | `V1772-37608-0-0` | 9.873 m² | 1.139 m² | 1.292 m² | 11,5 % | 99,2 % | 1 | chico | conservar |
| 1946 | `V1772-37608-0-0` | 9.873 m² | 1.139 m² | 1.292 m² | 11,5 % | 99,2 % | 1 | chico | conservar |

Es el caso que la regla resuelve con «si es un edificio pequeño puedes agregarlo dentro de la manzana»: la
manzana se conserva (12,6 % de ocupación, lejos del 50 % con que R13 la retira) y el hito va dentro, con las
casas genéricas y los árboles escondidos bajo la reserva. `manzanasDelHito` es 1 en las cuatro épocas: el solar
es de una sola manzana. Ninguna manzana nueva se retira y ninguna fila cambia de clase ni de decisión en las
seis épocas.

## Qué no se dibuja

El interior, los vitrales, el altar mayor, el deambulatorio y la separación de las tres naves (van dentro de una
sola envolvente, porque el plano dibuja un solo contorno). Tampoco el estado real de la obra en 1889: la
envolvente de esa época va sin fachada, que es lo más cerca que el constructor paramétrico llega de «todavía en
obras», y el tejado de la nave es una simplificación.
