# La esquina de Carmelitas: convento, Hacienda y Correos (#255)

El [issue #255](https://github.com/grunch/caracas/issues/255): dos marcas sin edificio, `carmelitas` y `correos`,
que nombran **dos inmuebles distintos**, uno a cada lado del cruce de la Norte 4 con la Oeste 1. Tarea T82.CC del
plan.

## Qué había y qué se hizo

En `main` (`10ac597`) eran dos puntos con nombre sobre casas genéricas: `carmelitas` en (8730, 6300) y `correos`
en (8600, 6440), este último **fuera** del recuadro que el plano de 1936 raya para Correos.

No hay estudio en `grunch/miraflores` (ni `src/`, ni `docs/`, ni `entregables/`). Lo que se hizo acá:

- **Los dos solares, delimitados por separado**: el convento en el ángulo suroeste de su manzana (al noreste del
  cruce) y la casa de Correos en el ángulo noreste de la suya (al suroeste del cruce). Lectura de cada plano en
  [`carmelitas-georreferencia.json`](carmelitas-georreferencia.json).
- **El convento de las carmelitas descalzas, en 1772 y 1843**, con la planta de los «planos altos y bajos» de 1736
  del Archivo General de Indias que publica redibujados la Fundación CIEV.
- **Correos, desde 1936**: el edificio reformado en 1932, como lo describe la Guía de arquitectura de Caracas, sobre
  el recuadro del plano de 1936.
- **Lo que no se dibuja, dicho en la ficha de cada época**: la casa de la Comandancia de Armas y del Ministerio de
  Guerra antes de la reforma (1889 y 1911), sin fuente escrita del volumen; su solar queda cubierto por las casas
  genéricas de la cuadra.
- **El Ministerio de Hacienda (1889–1946), como volumen genérico** (#565): ni del convento reformado ni del palacio
  de Chataing de 1907 se halló una fuente del volumen, pero dejar el solar sin nada era peor: quedaba baldío, porque
  las casas genéricas de la cuadra se heredan de 1772, cuando el convento ocupaba el solar, y ninguna época lo vuelve
  a edificar. Va el recuadro rayado del plano de 1936 con sus dos patios (`src/hitos/datos/hacienda.js`), a la
  altura con que el generador levanta un edificio rayado (tres pisos de 5 m), sin fachada ni cubierta.
- Las marcas llevan el nombre que cada plano le da a su solar y apuntan a su hito.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria sin cita, o dos que coinciden;
**baja** = una sola fuente sin respaldo, o interpretación.

### El convento y el Ministerio de Hacienda (ángulo noreste del cruce)

| Etapa | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1725–1732 | Josefa Melchora de Ponte y Aguirre (CIEV, que en el texto escribe «de Aponte» y en un pie de imagen «de Ponte»; «Melchora Josefa de Ponte y Aguirre» en Wikipedia) pide convertir su casa en convento (1725, Wikipedia); obra desde 1727 en el solar de la casa materna; las carmelitas llegan de México en 1731 (CIEV) o 1732 (Wikipedia) | [Fundación CIEV](https://fundacionciev.com/convento-carmelitas-descalzas-caracas) (sin autor, fecha ni fuentes); [Wikipedia](https://es.wikipedia.org/wiki/Convento_de_las_Monjas_Carmelitas_(Caracas)), que cita a Carmen Clemente Travieso, *Las esquinas de Caracas* | media; el año de llegada, en disputa | — |
| 1736 | «Planos altos y bajos del convento de religiosas carmelitas descalzas, construido en la ciudad de Caracas […] con orden y disposición de José Félix Valverde, obispo […], 1736»: iglesia de una nave con coro bajo y alto, claustro procesional, celdas (21) en el piso alto, claustro de los lavaderos, casa del capellán, corrales y huerta. El convento «pudo ser ocupado» ese año (CIEV) | Archivo General de Indias, **redibujado por** la Fundación CIEV («actualizado por Fundación CIEV»). No se vio el original | alta para la distribución; **sin escala** | de aquí sale la planta |
| 1739 / 1740 | Se consagra la capilla (Wikipedia, 1739); el convento «se inauguró finalmente 4 años después» de 1736 (CIEV) | Wikipedia (sin nota para esa frase); CIEV | baja | — |
| 1772 | Símbolo de iglesia en un recuadro sobre el frente sur de la cuadra | Plano de 1772 (calce 18,7 m RMS) | alta para que la iglesia daba al sur | **convento**, como en el plano de 1736 |
| 1808–1809 | «Algunas remodelaciones en el monasterio» | CIEV | baja | no se distinguen |
| 1812 | El terremoto deja el monasterio «en ruinas»; las monjas vuelven «apenas se concluyeron las reparaciones» | CIEV | baja: sin fecha ni detalle | — |
| 1843 | H «Conv. de Carmelitas»; recuadro blanco de unos 28 × 8 m sobre el frente sur, a unos 10 m de la esquina | Plano de Jesurún (leyenda en `specs/auditoria-1843/leyenda.json`; calce 12,4 m RMS) | alta para el nombre y para la iglesia sobre el frente sur | **convento**, igual que en 1772 |
| 1874 | Exclaustración por decreto de Guzmán Blanco: 9 de mayo (CIEV) o 6 de mayo (El Universal, visto solo en un resultado de búsqueda). Wikipedia: «cerrado por la fuerza y destruido» | CIEV; Wikipedia | media; el día, en disputa | — |
| h. 1877 | «Tres años después el edificio fue transformado en sede del Ministerio de Hacienda» | CIEV | baja | — |
| 1889 | 18 «Mº de Hacienda»: recuadro de unos 62 × 62 m en el ángulo de la cuadra | Plano de Mestre (leyenda «Explicaciones», leída en el original; calce 7,6 m RMS) | alta | **volumen genérico** con la planta de 1936 (`ministerio-hacienda`, #565); marca «Ministerio de Hacienda» |
| 1907 | Chataing «construye el vistoso palacio del Ministerio de Hacienda en la esquina de Carmelitas, sobre los muros del antiguo edificio» (Zawisza). «Remodelación» inaugurada en 1907 (FAC). «Demolido en 1907 para la construcción del Palacio de Hacienda» (CIEV). «Neobarroco francés» que «logró romper la rígida alineación de la cuadrícula colonial» (IAM, investigación de Jesús Galíndez) | Leszek Zawisza, [Diccionario de Historia de Venezuela](https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/chataing-alejandro/); [Fundación Arquitectura y Ciudad](https://fundaayc.com/2018/08/04/1907-inauguracion-del-ministerio-de-hacienda-y-credito-publico-esquina-de-carmelitas/) (FAC, sin fuentes); CIEV; [IAM Venezuela](https://iamvenezuela.org/2019/05/alejandro-chataing-pieza-clave-de-la-arquitectura-en-la-venezuela-de-entresiglos/) | alta para autor y año; **nada sobre pisos ni planta** | — |
| 1911 | 6 «Ministerio de Hacienda — Norte 4, esquina Carmelitas» | Plano de Razetti (leyenda leída en el original; calce 6,7 m RMS) | alta | **volumen genérico** con la planta de 1936 (`ministerio-hacienda`, #565) |
| 1936 | Recuadro rayado «Minist. de Hacienda», unos 70 × 70 m, con dos patios | Plano DCN de 1936 | alta para la planta | **volumen genérico** con la planta de 1936 (`ministerio-hacienda`, #565) |
| 1946 | El mismo contorno, sin rótulo | Plano DCN de fotos de 1946 (calce 2,1 m RMS) | alta para la planta | **volumen genérico** con la planta de 1936 (`ministerio-hacienda`, #565) |
| después | Sede del Banco Central; demolido en 1953 «para dar paso a la avenida Urdaneta» (FAC). Venta del terreno al BCV en 1957 y sede de Tomás Sanabria en 1965 (CIEV) | FAC; CIEV | media | fuera de las épocas |

### La casa de la esquina suroeste: Comandancia, Guerra y Marina, Correos

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1781 | «Edificación colonial cuya construcción se remontaba a 1781»; casa del conde Martín de Tovar | [FAC, 2013](https://fundaayc.com/2013/11/04/1953-efectos-urbanos-asociados-a-la-inauguracion-de-la-avenida-urdaneta/) (sin fuentes); [Guía de arquitectura y paisaje](https://guiaccs.com/en/obras/post-and-telegraph-building/); Wikipedia (sin nota) | media: ninguna cita un documento | — (posterior a 1772) |
| 1772, 1843 | La cuadra entera edificada, sin separar la casa (1772); sin letra en la leyenda (1843) | Planos de 1772 y 1843 | — | sin marca |
| 1860–1861 | Residencia presidencial de Manuel Felipe de Tovar | [Wikipedia en inglés](https://en.wikipedia.org/wiki/Correo_de_Carmelitas), que cita a La Guía de Caracas (2022; el enlace no abrió) | baja | — |
| 1889 | 17 «Comandancia de armas»; el correo, 10, al norte de la plaza | Plano de Mestre | alta | **sin geometría**; marca «Comandancia de Armas» |
| 1911 | 7 «Ministerio de Guerra y Marina — N. 4 y O. 1, esquina Carmelitas»; 14 «Dirección General de Correos — Av. O., esquina Principal» | Plano de Razetti | alta | **sin geometría**; marca «Ministerio de Guerra y Marina» |
| 1932 | Reforma de Luis Eduardo Chataing por encargo de Gómez: concreto armado, tres pisos, patio central de 260 m² cubierto con vidrio y metal, acceso en la esquina con frontispicio más alto y frontón de volutas neobarrocas; conserva muros y las fachadas este y norte | Guía de arquitectura y paisaje (González Viso, Peña y Vegas), obra 18, fechada 1932. Wikipedia, sin cita: «nueva fachada neogótica» y un tercer piso añadido | media-alta: una fuente firmada | de aquí sale el volumen |
| 1936 | Recuadro rayado «Ofic. Principal de Correos», de unos 31 × 37 m, con la esquina en ochava | Plano DCN de 1936 | alta | **edificio**; marca «Correos» |
| 1946 | El mismo recuadro, con un «1» | Plano DCN de fotos de 1946 | alta para la planta | igual |
| hoy | En pie; Monumento Histórico Nacional desde 1984 | Wikipedia (dos notas) | media | — |

### Contradicciones y dudas que siguen abiertas

- **La lámina del convento contra su propio texto.** La rosa de los vientos y el rótulo «Av. Urdaneta» del redibujo
  de CIEV pondrían la iglesia sobre un lindero interior de la manzana. El texto de la misma página pone las «dos
  puertas de entrada por donde hoy es la Av. Urdaneta», el coro «haciendo esquina con la Av. Norte 4» y la portería
  y el locutorio sobre esa avenida, que es leer la lámina con el norte arriba. Los planos de 1772 y 1843 ponen la
  iglesia sobre el frente sur. Va así. La misma frase del texto dice que «el altar quedaba hacia el norte», que no
  cuadra con ninguna de las dos lecturas: con las puertas al sur, el altar queda al este.
- **La lámina no trae escala.** Se adoptó 0,04 m por píxel de su imagen. Si el cercado mide de ancho lo que el
  recuadro 18 de Mestre (62 m), serían 0,043; si de fondo llega al lindero de Altagracia del plano de 1936 (68 m),
  0,035. Con 0,04 la nave más la capilla mayor miden 30 m (el recuadro blanco de 1843, unos 28). Error posible: un
  10 %. El original del AGI debería traer escala en varas.
- **Qué pasó con el convento después de 1874**: «destruido» (Wikipedia), «transformado» en ministerio hacia 1877
  (CIEV), «demolido en 1907» (CIEV), «remodelación» de 1906–1907 (FAC), palacio hecho «sobre los muros del antiguo
  edificio» (Zawisza). No se resuelve; por eso en 1889 no se dibuja.
- **Hasta cuándo estuvo el palacio de Hacienda**: FAC da la demolición en 1953 y lo hace sede del Banco Central
  antes; CIEV pone un estacionamiento y la venta al BCV en 1957. El plano de 1946 lo dibuja en pie.
- **Dónde estaba la casa de Correos**: la Guía dice «en el ángulo sureste» de la esquina; el plano de 1936 raya y
  rotula el suroeste, y el de 1911 pone ahí Guerra y Marina. El ángulo sureste es el del Ministerio de Fomento
  (#260). Va donde el plano.
- **El estilo de 1932**: «neogótica» (Wikipedia, sin cita) o frontón «neobarroco» (Guía). Va el de la Guía.
- **Cuándo pasó a Correos**: el issue dice 1933; no se halló en ninguna fuente abierta. En 1911 era ministerio y en
  1936 ya era correo.
- **1781**: lo dan FAC y Wikipedia sin citar documento. No cambia el mapa: en 1772 la casa no lleva marca.
- **1772**: el nombre de la marca del convento no sale de la leyenda de ese plano, que no está transcrita.

## Huella, lugar y reserva

**Las dos plantas se miden desde la esquina de su manzana en el mapa**, hacia adentro, con medio metro de borde.
Así ninguna pisa la calle, aunque el plano y el mapa no coincidan.

| | Manzana del mapa | Planta | Corrimiento respecto del plano |
|---|---|---|---|
| Convento | `U1772-0067`, ángulo suroeste | cercado de 56,6 × 75,2 m (sin el ángulo sureste, que no era suyo): 3.960 m² | el frente sur del mapa queda de 2 a 5 m al sur del de 1936; el lugar de 1772 y 1843 no se puede medir mejor que el calce de esos planos |
| Correos | `U1772-0199`, ángulo noreste | 31 × 37,5 m, con ochava de 4,1 m: 1.162 m² | cada esquina del recuadro de 1936 queda a menos de 3 m de la del modelo (el test lo exige) |

El test unitario exige que **cada vértice de las plantas y de las reservas** esté dentro del `limite` de su
manzana. La reserva del convento no toca la del hito de Altagracia, que comparte la manzana (también en el test).

El convento son **dos hitos** (`carmelitas`: iglesia, claustro y casa del capellán; `carmelitas-celdas`: celdas,
lavaderos, corrales y huerta) solo porque el terreno sube unos 4 m hacia el norte y cada hito toma una sola cota:
con uno, o la iglesia quedaba sobre un zócalo de 3 m o las celdas, enterradas. El escalón entre los dos no está en
ninguna fuente.

### R13: ningún edificio sobre una manzana

Medido en seco con `medirHitos` (`tools/hitos-manzanas.mjs`) sobre los informes `retiro-<año>` de los datos
completos (`/disco/dev/caracas-datos-sur`), fuera del repo:

| Épocas | Hito | Manzana | Manzana bajo el recinto | Recinto en la manzana | Clase | Decisión |
|---|---|---|---|---|---|---|
| 1772, 1843 | `carmelitas` | `U1772-0067` (16.004 m²) | 9,4 % | 100 % | chico | se conserva |
| 1772, 1843 | `carmelitas-celdas` | la misma | 16,1 % | 100 % | chico | se conserva |
| todas | `altagracia` (sin cambios) | la misma | 7,7 % | 100 % | chico | se conserva |
| 1936, 1946 | `correos` | `U1772-0199` (15.944 m²) | 7,3 % | 100 % | chico | se conserva |

En 1772 y 1843 los tres hitos de `U1772-0067` suman el 33 % de la manzana, bajo el 50 % que la retiraría. **Ninguna
manzana se retira** y la lista de retiradas de cada época queda igual que en `main`. `docs/manzanas-hitos.json` no
se toca: lo reescribe la herramienta al regenerar los datos.

## Lo que se dibuja y lo que no

| Parte | Fuente | Qué es interpretación |
|---|---|---|
| Iglesia de una nave sobre la calle del sur, con dos portadas | plano de 1736; texto de CIEV; planos de 1772 y 1843 | alto (8 m) y tejado; la forma de las portadas |
| Sacristía más baja, al este | plano de 1736 | su alto |
| Claustro procesional con corredores de dos pisos | plano de 1736 («claustro alto») | corredores cerrados, sin arcos; 3,2 m por piso |
| Alas de celdas de dos pisos | plano de 1736 (21 celdas en el plano alto) | altos y tejados |
| Claustro de los lavaderos, de un piso | plano de 1736 | su tapia este |
| Casa del capellán | plano de 1736 (sala del capellán, cuarto del sacristán, patios) | un solo cuerpo |
| Corrales y huerta tapiados | plano de 1736 | alto de la tapia; el suelo, libre |
| Correos: crujías de tres pisos | Guía («tres pisos», «concreto armado») | 4,5 m por piso |
| Patio cubierto de 260 m² | Guía | su lugar (al centro) y la forma de la cubierta |
| Ochava con portada, frontispicio más alto y frontón de volutas | Guía; ochava del plano de 1936 | medidas y forma de todo |
| Vanos al norte y al este; sur y oeste ciegos | Guía (conservó las fachadas este y norte); medianeras en el plano | cuántos y dónde |

**No se dibuja**: torre o espadaña del convento (el plano no trae ninguna); el interior de las alas; el Ministerio de
Hacienda de 1889; el palacio de Chataing de 1907 (ni sus dos patios del plano de 1936, que serían planta sin
alzado); la casa de la esquina suroeste antes de 1932. La ficha de cada época lo dice.

**Corrección medida (2-12-2026, #480).** Donde esto decía «en esas épocas siguen las casas genéricas», la medición
dice otra cosa: con `tools/cubiertas-lib.mjs` sobre el release `datos-2026-12-01-1bc80d4`, el punto de la marca
`carmelitas` ([8732 · 6371]) **no cae sobre ninguna casa genérica** en 1889, 1911, 1936 ni 1946 —ni sobre un
triángulo de techo ni dentro de una huella del `pak`—; la casa más cercana es la 350, a 25,3 m. El punto queda sobre
suelo libre dentro del solar del convento. La reserva del hito solo actúa en 1772 y 1843 (`src/hitos/suprimir.js`),
así que el hueco no lo abre el visor: viene de los datos publicados, y **por qué el generador no levanta casas en
ese solar desde 1889 queda sin verificar** (anotado en el [#480](https://github.com/grunch/caracas/issues/480)). Lo
mismo midió el [#481](https://github.com/grunch/caracas/pull/481) para el punto de `correos` en 1889 y 1911. Por eso
las dos esquinas llevan su límite «hito pendiente» en `specs/reglas/limites-<año>.json`.

La imagen de CIEV «Esquina de Carmelitas antes de 1907» y las tres «Palacio de Hacienda» de FAC no traen autor,
fecha ni licencia: se consultaron y **no se usan como prueba ni se incorporan** al repo.

## Marcas y fichas

- `carmelitas`: `hito: 'carmelitas'`, punto en el claustro (antes, 35 m al norte). «Convento de las Carmelitas» en
  1772 y 1843; «Ministerio de Hacienda» desde 1889 (planos de 1889, 1911 y 1936; el de 1946 no rotula).
- `correos`: `hito: 'correos'`, punto dentro del recuadro. **Nace en 1889**, no en 1936: «Comandancia de Armas»
  (1889), «Ministerio de Guerra y Marina» (1911), «Correos» (1936). Antes no lleva marca: que fuera la casa de los
  Tovar no sale de un plano.
- Las dos fichas tienen un texto por época que dice de dónde sale lo dibujado y, donde no hay edificio, que no se
  dibuja y por qué.

## Datos generados

Este PR **no regenera ni publica datos**. Con los datos publicados, las reservas actúan al cargar: esconden las
casas y los árboles genéricos que pisan cada recinto en sus épocas (el del convento en 1772 y 1843; el de Correos
desde 1936), y fuera de ellas esas casas vuelven. `npm run datos:al-dia` avisa por `src/hitos/`.

## Rendimiento

1.261 triángulos más (iglesia y claustro 456, celdas y huerta 150, Correos 655): 655.545 antes de 1946 y
1.134.918 en total con `main` en `10ac597`, y 656.019 y 1.135.392 con la Casa Natal (#319) y el Cuartel San Carlos (#318)
fusionados, dentro de los topes de 660.000 y 1.140.000, que no se tocan. El tope de workers del build sube de 190 a
196 kB. La medición de carga, cuadro y
build está en [`mediciones/carmelitas-255`](mediciones/carmelitas-255/README.md).

## Capturas

`docs/capturas/carmelitas-255/carmelitas-<antes|despues>-<año>-<arriba|costado>.webp`: `main` (`10ac597`) y esta
rama, misma cámara, en las seis épocas, con los datos completos (`node tests/e2e/capturas-carmelitas.mjs`). La de
costado mira desde el sureste: el frente sur del convento y el frente este de Correos, con la ochava.

## Pendiente

- **El original del AGI** de los planos de 1736, para la escala en varas y la orientación. Con él se corrige el
  tamaño (hoy, ±10 %).
- **El Ministerio de Hacienda**: una descripción escrita o una vista fechada y con licencia del edificio de
  1877–1906 y del palacio de 1907 (pisos, esquina, cubierta). Pistas: Silvia Hernández de Lasala, *Venezuela entre
  dos siglos* (1997); Rafael Seijas Cook, *Alejandro Chataing* (1928); Anzola y Liberatore, *Por los lados del Banco
  Central* (Cuadernos BCV, 2001).
- **La casa de la esquina suroeste antes de 1932**: planta, pisos y fecha (1781), y cuándo pasó a Correos.
- Cuánto del convento seguía en pie en 1843 tal como en 1736.
- Fotos con licencia establecida para `fuentes/imagenes/`.
- Regenerar y publicar los datos; la prueba a mano de una persona.
