# Tres casas coloniales del casco: qué se sabe y qué no se dibuja

Dossier de la tanda de los issues [#381](https://github.com/grunch/caracas/issues/381) (Casa de los Jesuitas
o Casa Mendoza, de Veroes a Jesuitas), [#379](https://github.com/grunch/caracas/issues/379) (casa de la
familia de Francisco de Miranda, en Padre Sierra) y [#380](https://github.com/grunch/caracas/issues/380)
(Casa del Conde de San Javier, en la esquina del Conde). **Va en tres PR apilados, uno por issue, y este
dossier crece con cada uno.** Acá está, por ahora, la primera casa.

Las tres son **casas particulares del casco colonial**, y las tres entran al mapa **como marca y ficha, sin
volumen**. La razón es la misma en los tres casos y está medida, no supuesta: ningún plano del catálogo trae
una planta acotada de ninguna de ellas, y ninguna fuente da una altura en metros. Las mediciones, plano por
plano y ventana por ventana, están en
[`casas-coloniales-centro-georreferencia.json`](casas-coloniales-centro-georreferencia.json).

Como no hay hito, el rótulo de cada una queda dentro de su manzana sin nada que lo sostenga. Eso incumple
**R9**
(«Cada nombre en su lugar», [`specs/13-reglas-de-construccion.md`](../specs/13-reglas-de-construccion.md)),
y la excepción queda escrita como límite «hito pendiente» en `specs/reglas/limites-<año>.json`, uno por cada
época en que la marca vive (specs/13 § 2.7, punto 7).

**Dónde cae cada rótulo, medido y no supuesto.** La fórmula «cae sobre casas genéricas» es falsa más veces
de las que parece, así que se midió el punto de cada marca contra los triángulos de techo de cada época
(`fuentes/derivados/epocas/cubiertas-<año>.json`). De las dieciséis parejas marca-época medibles, solo seis
caen de verdad sobre una casa: la del Conde en sus cuatro épocas y la de los Jesuitas en 1911 y 1936. La de
los Jesuitas queda a 5,0 m del techo más cercano en 1772 y a 18,2 m en 1843 y 1889, en el corazón de la
manzana; la de la familia Miranda no cae sobre ninguna casa en ninguna época, pero queda entre 0,1 y 2,0 m
del techo más cercano. En 1946 no se puede medir: la herramienta de cubiertas solo llega a 1936.

## Resumen

| | #381 Casa de los Jesuitas |
|---|---|
| Esquinas | de Veroes a Jesuitas |
| Épocas | 1772 · 1843 · 1889 · 1911 · 1936 · 1946 |
| Huella en un plano de época | no |
| Huella de hoy | sí: OpenStreetMap, y una planta publicada del estado restaurado |
| Pisos con fuente | sí: «de una sola planta» (Catálogo del IPC) |
| Altura en metros | no |
| Imagen de época con licencia establecida | no |
| Entra al mapa | marca y ficha |

## Lo que cambió respecto de lo que decía el issue

1. **El #381 sí tiene planta publicada, y aun así no se modela.** La Guía de arquitectura y paisaje publica
   una planta con barra de escala y norte, y OpenStreetMap trae el polígono del edificio. Pero las dos son
   del **estado de hoy**: la casa se restauró entre 1997 y 2001, y antes de eso Ascanio Negretti la había
   **partido en dos casas en 1871**, que los Mendoza volvieron a unir a partir de 1903. Dibujar ese contorno
   en 1772, en 1843 o en 1889 sería un anacronismo, no una reconstrucción. Y la planta de la Guía lleva «©
   Iván González Viso, Federico Vegas, María Isabel Peña», sin licencia libre.
2. **El #381 ya tiene número de pisos: una sola planta.** El issue lo daba por no verificado. El Catálogo del
   Patrimonio Cultural Venezolano (Municipio Libertador, *Lo Construido*, p. 149) dice «de una sola planta».
3. **La confusión del #381 queda resuelta: son dos casas enfrentadas.** La que elbibliote llama «Casa José
   Martí», en el n.º 31 y de Juana Aristiguieta, está en la **acera oeste**; la Casa de los Jesuitas, en los
   n.º 22 y 24, en la **acera este**. No es la misma casa.

---

## #381 · Casa de los Jesuitas, después Casa Mendoza

### Dónde está

**Acera este** del Boulevard del Panteón, entre las esquinas de Veroes y de Jesuitas, dentro de la manzana
`U1772-0096` (15.911 m²). No ocupa ninguna de las dos esquinas: todas las fuentes dicen «**entre** esquinas»,
y son los números 22 (el del sur, el mayor, lado Veroes) y 24 (el del norte, lado Jesuitas).

**Que la calle es esa** está comprobado con el propio repositorio: en el volcado de OpenStreetMap
(`fuentes/derivados/hoy/osm.json`) la vía llamada «Boulevard del Panteón» pasa por los píxeles (9295 · 5772),
(9200 · 6221) y (9156 · 6472) del mosaico de 1936, es decir por las dos esquinas que el plano de ese año
rotula.

**Que la acera es la este** lo sostienen tres líneas independientes:

1. La única fuente que nombra una acera lo dice de la casa de **enfrente**: el Colegio Santa María, hoy Casa
   de Nuestra América «José Martí», era «una casona de amplio frente y una crujía con muros de "fábrica",
   ubicado en la **acera Oeste** de Veroes a Jesuitas»
   ([Alfonso C. Olivares Garcés, 26-7-2020](https://pfgarqubv.wixsite.com/arqubv/post/la-casa-de-nuestram%C3%A9rica-jos%C3%A9-mart%C3%ADen-caracas-venezuela),
   que dice haber dirigido su intervención). Y Paiva dice que el colegio El Salvador del Mundo, que sí estuvo
   en la casa de los jesuitas, tenía «**enfrente del cual**» al Santa María.
2. En OpenStreetMap la «Casa de Estudios Históricos Lorenzo Mendoza» (way 222642367) cae en el píxel
   9263,4 · 6329,6, **al este** del eje de la calle, mientras que la «Casa de Martí» (way 222642377,
   9115,8 · 6327,0) y la «Casa de las Primeras Letras Simón Rodríguez» (way 279828447, 9111,9 · 6355,2) caen
   **al oeste**, justo donde Olivares pone el Santa María.
3. En la planta publicada por la Guía de arquitectura, con el norte hacia arriba, el único muro con hilera de
   ventanas es el del borde oeste: la fachada mira al oeste, o sea que la casa está en la acera este.

**Un pin descartado.** La ficha de IAM Venezuela lleva embebido un mapa de Google con un marcador «Casa
Mendoza» en lat 10,508290 · lon −66,915701. Pasado a píxeles del mosaico con `tools/geo/geo1936.py` da
8735 · 6333: a **219 m al oeste del eje del Boulevard del Panteón**, medidos perpendicularmente al
eje, encima de la Avenida Norte 4. Es un marcador de iframe, no un
levantamiento, y no se usó. El método se comprobó antes con la Plaza Bolívar: el píxel 8968,2 · 6839 devuelve
10,506000 · −66,914640, que es la plaza de verdad.

### La huella: hay dos, y las dos son de hoy

| Qué | Medida | Licencia |
|---|---|---|
| Polígono de OpenStreetMap (way 222642367) | 2.257 m², bbox 76,7 × 44,4 m, **frente de 28,4 m** sobre el Boulevard del Panteón | © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright) |
| Planta publicada por la Guía de arquitectura y paisaje, con barra de escala y norte | ~26 m de frente, ~29 m de fondo del cuerpo construido, solar en L que se ensancha a ~33 m | «© Iván González Viso, Federico Vegas, María Isabel Peña». **Sin licencia libre** |

Las dos concuerdan en el frente (28,4 m contra ~26 m), lo que da confianza en las dos. Pero **las dos son el
edificio de hoy**: restaurado entre 1997 y 2001, con las dos casas ya unidas. En 1889 eran **dos casas
separadas** (Negretti las partió en 1871) y en 1911 la unión apenas empezaba. Por eso ninguna sirve como
huella de ninguna de las seis épocas, y por eso no se modela.

### Dónde se buscó la huella de época y no está

| Plano | Ventana mirada | Qué hay |
|---|---|---|
| 1772, Exacto mapa | x 9050–9330 · y 6180–6560 | manzanas macizas, sin edificios |
| 1843, Jesurún | misma | grabado rayado de manzanas |
| 1889, Mestre | misma | las dos manzanas del tramo salen en el color liso del papel; el único relleno de la ventana es el n.º 35 (Teatro Caracas), ya fuera del tramo |
| 1911, Razetti | misma | del lado oeste, el rótulo «CAPILLA» y el n.º 21; del lado este, entre Veroes y Jesuitas, ninguna mancha roja: Razetti no traza los edificios privados |
| 1936, DCN | misma, en `mosaico.tif` y en `mosaico-costura.tif` | la costura del mosaico pasa por x 9240 y borra una franja, pero el tramo queda a su oeste y se lee entero. La manzana del este sale maciza, sin líneas de parcela; la del oeste tiene una figura blanca en peine (suelo sin edificar) junto a la esquina de Jesuitas, que no identifica ninguna casa |
| 1946, hoja de 1950 | — | no dibuja parcelas en el casco |

### Cronología

| Fecha | Qué pasó | Fuente | Certeza |
|---|---|---|---|
| 1761 | Los jesuitas empiezan la construcción como colegio y residencia | [IAM Venezuela](https://iamvenezuela.org/2016/12/casa-de-estudio-de-la-historia-de-venezuela-lorenzo-a-mendoza-quintero/), [Guía de arquitectura](https://guiaccs.com/obras/casa-de-estudio-de-la-historia-de-venezuela-lorenzo-a-mendoza-quintero/), [ICOMOS Venezuela](http://icomosdevenezuela.blogspot.com/2023/04/18-de-abril-de-2023-dia-internacional.html), Fundación Empresas Polar | **alta** (1762 lo dice solo Paiva) |
| 1767 | Carlos III expulsa a los jesuitas; la casa deja de ser colegio | IAM | alta |
| **1771-1777** | **Sede del Batallón de Veteranos de Caracas** | IAM, Guía de arquitectura, ICOMOS, Fundación Polar | **alta**. Es el uso de la época de 1772 |
| 1793-1816 | Renta del Tabaco | IAM, ICOMOS, elbibliote | media-alta (la Guía y Polar no la mencionan) |
| 1810-1818 **o** 1817-1818 | Real Casa de la Moneda, de donde el apodo «el Cuño» | Guía y Polar dan 1810-1818; IAM, ICOMOS y elbibliote, 1817-1818 | media, **contradicción sin resolver** |
| 1849-1859 | Colegio El Salvador del Mundo, de Juan Vicente González | IAM, Guía, ICOMOS, Polar, elbibliote | alta |
| 1859 | Colegio Santa María, de Agustín Aveledo | IAM y cuatro más | media: Paiva y Olivares lo ponen **enfrente** |
| **1871** | **Ascanio Negretti compra y parte la casa en dos** | IAM, citando la exposición permanente de la casa | media-alta. En 1889 eran dos casas |
| 1893 | Lorenzo Mendoza Buroz compra la n.º 22, la mayor | IAM | alta |
| 1903 | Isabel Martínez de Mendoza compra la n.º 24 y empieza el proceso de unir las dos | IAM, ICOMOS, Guía | alta. En 1911 la unión apenas empezaba |
| años 1930 | Reformas neobarrocas en las dependencias de servicio, al gusto de los proyectos de Manuel Mujica Millán | IAM | media-alta. Es el estado de 1936 |
| años 1940 | «su momento de máximo esplendor»; en 1941 se aloja allí el presidente colombiano Eduardo Santos | IAM | media. En 1946 era casa de habitación en uso |
| hasta mediados de los 1950 | Residencia de los Mendoza | IAM | media-alta |
| 1997-2001 | Restauración de la Fundación Empresas Polar, arq. Luis Guillermo Marcano con el IDEC | ICOMOS, IAM | media-alta |
| 2001 | Reabre como casa de estudio, biblioteca y museo | IAM, Guía | alta |

**Hueco documental: 1843.** Entre la Casa de la Moneda (hasta 1818) y El Salvador del Mundo (1849) no hay uso
documentado. IAM solo dice que «hasta finales del siglo XIX, la casa funcionó alternativamente como
residencia particular y como sede de diversas instituciones».

### Forma

- **Una sola planta**, con fuente: «Ejemplo notable de la arquitectura doméstica caraqueña del siglo XIX, **de
  una sola planta** que emplea en su lenguaje formal elementos del estilo clásico. Sus espacios se organizan
  alrededor de un patio central… y cuenta con un zaguán y un patio de fondo. […] Se observan a su vez cinco
  ventanas de iguales proporciones, con repisas voladas y rejas de hierro muy elaboradas. Toda la fachada
  remata en una cornisa que la recorre a todo lo largo» (Catálogo del Patrimonio Cultural Venezolano,
  Municipio Libertador, *Lo Construido*, p. 149; la página se leyó en el PDF del propio catálogo, no en una
  transcripción de tercero).
- «Se organiza a partir de un primer cuerpo de diez habitaciones y un patio interior, de grandes arcadas, con
  una pileta central… El patio posterior alberga un cuidado parque con dos antiguos chaguaramos» (Guía de
  arquitectura y paisaje). Es la forma **actual restaurada**.
- «Ambas casas tienen patio interior rodeado por corredores; la principal central y la del lado norte,
  lateral, compartiendo entre ambas un traspatio» (ICOMOS).
- **Medidas en metros publicadas: ninguna del edificio.** La única cifra en texto es la del pozo, «de siete
  metros de profundidad» (Guía) o «más de siete metros» (IAM), contra «un foso de 10 m» (elbibliote).

### Referencias visuales

| Qué | Dónde | Autoría | Licencia |
|---|---|---|---|
| Tres fotografías **actuales** | Wikimedia Commons | Guillermo Ramos Flamerich (2008); Mitchell Maniglia (2017, dos) | CC BY 2.5 la primera; CC BY-SA 4.0 las dos de 2017 |
| Planta a escala y foto del patio | [Guía de arquitectura y paisaje](https://guiaccs.com/obras/casa-de-estudio-de-la-historia-de-venezuela-lorenzo-a-mendoza-quintero/) | «© Iván González Viso, Federico Vegas, María Isabel Peña» | **ninguna libre** |
| Dos fotografías (fachada y patio) | Catálogo del IPC, p. 149 | sin crédito | **ninguna** |
| Diez fotografías | IAM Venezuela | «Foto: Mayerling Zapata López» | **ninguna** |

**No hay ninguna fotografía, grabado ni postal de época** (1772-1946) de esta casa: se buscó en Wikimedia
Commons (por API y por búsqueda de medios), en la Guía, en IAM, en la Fundación Arquitectura y Ciudad y en el
Catálogo del IPC. Quedan sin consultar, por no tener búsqueda pública accesible, la Fundación Boulton, el
Archivo Fotografía Urbana y la Biblioteca Nacional de Venezuela. **No se copió ninguna imagen al
repositorio.**

### Contradicciones que quedan abiertas

- 1761 (cinco fuentes, incluida la dueña) contra 1762 (solo Paiva).
- Real Casa de la Moneda: 1810-1818 (la Guía y la propia Fundación Polar) contra 1817-1818 (IAM, ICOMOS,
  elbibliote). Las dos cadenas se remontan a Polar.
- Colegio Santa María en 1859: cinco fuentes lo ponen dentro de esta casa; Paiva y Olivares, enfrente.
- Renta del Tabaco: IAM, ICOMOS y elbibliote la ponen aquí entre 1793 y 1816; Paiva pone «la Tercera, o
  Factoría del Tabaco» en la esquina de Jesuitas como un inmueble distinto, destruido por el terremoto de 1812.
- El Catálogo del IPC data el lenguaje arquitectónico en el **siglo XIX**, mientras todas las demás fuentes
  datan la fábrica en 1761.
- Los números: 22 y 24 en casi todas las fuentes, «22 y 53» en el Catálogo del IPC. Comprobado en el PDF
  original del Catálogo, p. 149: dice literalmente «nº 22 y 53», así que no es una errata de transcripción.
- El nombre de la calle: «Boulevard Panteón» en la Guía de arquitectura y en IAM Venezuela, «Bulevar Simón
  Bolívar» en el Catálogo del IPC y «Boulevard del Panteón» en OpenStreetMap, que es el nombre con el que se
  comprobó que la vía pasa por las dos esquinas.
- La remodelación «de los años 1870» aparece solo en el pie de una figura indexada por un buscador, en una
  página que no se pudo abrir: **no verificada**.

### Qué haría falta para modelarla

1. Una planta o un levantamiento **anterior** a la restauración de 1997-2001, y mejor aún anterior a la unión
   de las dos casas. El informe de restauración del IDEC y del arquitecto Luis Guillermo Marcano debería
   tenerlo; no está en línea.
2. Una altura en metros. «De una sola planta» es el dato más firme, pero no es una cota.
3. Saber qué parte del edificio de hoy es cada una de las dos casas que Negretti separó en 1871.
4. Una imagen de época.
