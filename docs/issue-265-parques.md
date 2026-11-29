# Parques Carabobo y Los Caobos: ficha de evidencias y lo que entra al mapa (#265)

Tarea T82.PQ del plan, para el [issue #265](https://github.com/grunch/caracas/issues/265). En `main` (`95726ae`)
los dos parques eran marcas sin hito: `parque-carabobo` con dos nombres (plaza en 1889, parque en 1936) y una
ficha de dos líneas; `los-caobos` con el rótulo del plano de 1936 y sin ficha. Debajo de la marca de Carabobo, el
generador conservaba desde 1772 la manzana `U1772-0179`: el bloque con huerta que dibuja el plano de 1772, con sus
doce casas genéricas en el borde, también en 1889, 1911, 1936 y 1946, cuando los planos ya dibujan ahí la plaza.

## Qué se hizo y qué no

**No hay estudio en Miraflores** para ninguno de los dos (ni módulo, ni `docs/prioridades/`, ni mención). Los dos
son parques, no edificios: con el criterio del encargo (reservas, suelo propio, marcas y fichas por época, y solo lo
que los planos dibujen), se instaló:

- **Parque Carabobo, desde 1889**: un hito que es **solo suelo**, la terraza ajardinada que ya usan las plazas del
  mapa (parte `terraza` con piso `jardin`: caminos en cruz y en X, vuelta del borde y redondel central), sobre el
  cuadro de los canteros del plano DCN de 1936 (107 × 100,6 m) más 4 m de vuelta. Ese dibujo genérico coincide con
  lo que trazan los tres planos que la dibujan (Mestre 1889: ocho radiales desde un redondel; Razetti 1911 y DCN
  1936: diagonales y cruz), pero **no los calca**: el anillo interior de 1911 y 1936, los caminos intermedios de
  1934 y los cuatro recuadros rojos de 1911 no se dibujan. Tampoco la **fuente de Francisco Narváez (1934)**, los
  bustos, los bancos, las luminarias ni verja alguna: no hay imagen con licencia establecida ni medidas.
- **Los Caobos: marca y ficha, sin hito.** El plano de 1936 solo dibuja caminos, una glorieta y árboles sueltos,
  y los árboles ya están en el mapa (segmentados del propio plano en `datos/arboles.bin`). No hay nada que
  levantar que el plano dibuje y el mapa no traiga; el trazado de caminos y parterres no se modela.

La lectura de los planos, con las coordenadas, está en [`parques-georreferencia.json`](parques-georreferencia.json).

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| IAM Venezuela, «Fuente Parque Carabobo» (25-11-2015, sin firma): <https://iamvenezuela.org/2015/11/fuente-parque-carabobo/> | Plaza inaugurada por Guzmán Blanco «en 1881, con el nombre de Plaza Carabobo»; remodelada «sucesivamente en 1911, 1924 y 1934»; en 1934 Carlos Raúl Villanueva añadió caminos intermedios, bustos hacia las diagonales, 32 bancos y 24 luminarias, y la fuente se encargó a Francisco Narváez (cita a la Fundación Narváez); la fuente: cuatro grupos de figuras indígenas en el perímetro que echan agua hacia cuatro mujeres del centro; restauraciones de 1997, 2009 y 2014 | Secundaria, sin notas; **sin medidas ni materiales de la fuente, sin plano**; no dice qué había en el centro antes de 1934 ni cuándo pasó de «plaza» a «parque». Foto de Pedro Antonio Tortello (2015), sin licencia declarada: no se usa |
| Fundación Arquitectura y Ciudad, «1925• Parque Sucre (hoy Los Caobos)» (17-9-2013): <https://fundaayc.com/2013/09/17/1925-parque-sucre-hoy-los-caobos/> | En 1925 el gobierno nacional compró parte de la hacienda Mosquera, en Quebrada Honda (cacao a la sombra de caobos), para el Parque Sucre; en 1937 la vía que cruzaba el parque se llamó avenida Mosquera; el nombre popular siguió siendo Los Caobos | Sin fuentes citadas; **no da diseñador, fecha de apertura, extensión ni plano**; no dice cuándo se adoptó «Los Caobos» ni nombra la Fuente Venezuela de Maragall. Imagen «Parque Sucre.jpg» sin crédito ni licencia: no se usa |
| Plano de Mestre de 1889 (`fuentes/mapas/1889-bnf-mestre`, calce RMS 7,6 m) | Plaza E «de Carabobo» (leyenda): cuadro de 99,9 × 108,9 m con ocho canteros y ocho caminos radiales desde un redondel con la letra | Esquemático; el centro cae 3,3 m al sur del de 1936 |
| Plano de Razetti de 1911 (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`, calce RMS 6,7 m) | Plaza Z: diagonales, cruz, anillo interior, acera perimetral; cuatro recuadros rojos en los canteros, sin rótulo | El rojo es el color de los edificios públicos de ese plano: no se sabe qué son los recuadros |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `hoja2`) | «PARQUE CARABOBO»: canteros de 107 × 100,6 m, diagonales, cruz, anillo, caminos intermedios y redondel; cotas 886,0 al noroeste y 881,8 al sureste. «Parque Los Caobos»: árboles sueltos, caminos en diagonal, glorieta, un edificio con patio; sin parterres | 1:5.000; no dibuja la fuente ni los bustos |
| Plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`) | Los dos parques en verde, con sus rótulos; avenida Los Caobos; Autopista del Este al sur | 4 m por píxel en la copia consultada |
| Plano de 1772 (`fuentes/mapas/1772-pares-agi-exato-mapa`) | En el lugar del futuro parque, un bloque con edificios en el borde (rojo) y huerta adentro | Es lo que el generador conserva como `U1772-0179` hasta 1946 |
| Manuel Landaeta Rosales, *La iglesia y plaza de la Candelaria de Caracas* (1908), ya citado en la ficha de La Candelaria | Que la plaza de la Candelaria se llamó Carabobo desde 1877 y tuvo la estatua de José Gregorio Monagas desde 1881 | **No se cotejó si habla de este parque o de la plaza de la iglesia**: no se usa |

Las dos páginas web se leyeron a través de un resumen automático con citas breves; no se copió su texto. **No hallé
ninguna imagen de los dos parques anterior a 1946 con licencia identificada**: el criterio del issue sobre
referencias visuales queda sin cumplir.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

### Parque Carabobo

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 | Bloque edificado en el borde, con huerta adentro | Plano de 1772 | alta | como en `main`: la manzana `U1772-0179` |
| 1843 | El lugar, dentro del plano; no se leyó el detalle | Plano de Jesurún (1843) | — | como en `main` |
| 1881 | Inaugurada como Plaza Carabobo por Guzmán Blanco | IAM Venezuela (2015) | media | nace en 1889 |
| 1889 | Plaza E «de Carabobo»: ocho radiales desde un redondel | Plano de Mestre | alta | **suelo ajardinado** (cruz, X, vuelta, redondel) |
| 1911 | Remodelada | IAM Venezuela | media | — |
| 1911 | Plaza Z: diagonales, cruz, anillo interior, cuatro recuadros rojos | Plano de Razetti | alta | el mismo suelo; anillo y recuadros no |
| 1924 | Remodelada | IAM Venezuela | media | sin rastro en los planos del catálogo: no hay etapa |
| 1934 | Reforma de Villanueva: caminos intermedios, bustos, 32 bancos, 24 luminarias; fuente de Narváez | IAM Venezuela, citando a la Fundación Narváez | media | **no se dibuja** nada de eso |
| 1936 | «Parque Carabobo»: diagonales, cruz, anillo, intermedios, redondel; 107 × 100,6 m | Plano DCN de 1936 | alta | el mismo suelo; el redondel vacío |
| 1946 | El mismo cuadro, en verde | Plano DCN de 1946 | alta | igual |
| 1997, 2009, 2014 | Restauraciones de la fuente | IAM Venezuela | media | fuera de las épocas |

### Los Caobos

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 a 1911 | Fuera del casco; la hacienda Mosquera, en Quebrada Honda | FAC (2013); planos de 1889 y 1911 (campo) | media | nada |
| 1925 | Compra de parte de la hacienda Mosquera para el Parque Sucre | FAC (2013) | media | — |
| marzo de 1936 | «Parque Los Caobos»: árboles sueltos, caminos en diagonal, glorieta, un edificio con patio; Bellas Artes al oeste | Plano DCN de 1936 | alta | marca y ficha; los árboles del plano |
| 1937 | La vía que lo cruza pasa a llamarse avenida Mosquera | FAC (2013) | media | — |
| 1946 | «Parque Los Caobos», avenida Los Caobos, Autopista del Este al sur, Plaza Los Museos | Plano DCN de 1946 | alta | marca y ficha |
| sin fecha | Cambio de nombre oficial de Parque Sucre a Los Caobos | — | **desconocido** | la ficha lo dice |

## Decisiones interpretativas

1. **Carabobo es suelo, no edificio.** No se inventa volumen alguno: la única parte es la terraza ajardinada que ya
   usan las plazas del mapa, y la ficha de cada época dice que el dibujo es genérico y qué trazado tiene el plano.
2. **El cuadro es el de 1936** (canteros medidos como el rectángulo mínimo del verde) más 4 m de vuelta; el de 1889
   coincide a 3,3 m y el de 1911 a menos de 8 m, dentro del error de sus calces. El eje (10,8° al sur del este)
   se mide en el plano y difiere 1,3° del damero del centro.
3. **Nace en 1889**, la primera época posterior a 1881 (IAM Venezuela) y la primera cuyo plano la dibuja. No hay
   etapa para 1924: ningún plano calzado entre 1919 y 1935.
4. **Nada del centro**: ni la fuente de 1934 ni lo que hubiera antes; en 1936 y 1946 el redondel queda vacío, y la
   ficha lo dice. Tampoco bustos, bancos, luminarias ni verja (no se sabe si la tuvo).
5. **Sin terraza del relieve.** El shader del suelo admite cinco terrazas (`MAX_TERRAZAS`, `src/relieve.js`) y las
   cinco están tomadas; ampliarlo costaría una vuelta más del bucle en cada fragmento del suelo de toda la ciudad.
   La losa de la parte `terraza` sigue el terreno por su cuenta (plana donde baja, pegada donde sube) y el cuadro
   baja 4 m hacia el sureste: en las capturas el suelo no asoma por encima del piso y el zócalo queda a la vista en
   el lado bajo.
6. **Los árboles se quedan al cargar** (`sinArboles` no se declara): es un parque. Al regenerar, los 15 árboles de
   la manzana `U1772-0179` se van con ella (R13); los del plano, segmentados aparte, siguen donde están.
7. **Los Caobos sin hito.** El issue pide «extensión de cada plano, sin trasladar su aspecto actual»: la extensión
   queda leída en el JSON (norte, oeste y sur; el este no se leyó) y en la ficha, pero no se dibuja ningún
   perímetro ni parterre, porque el plano no dibuja parterres y el mapa ya pone los árboles del plano. La
   contradicción Parque Sucre (1925) / Los Caobos (rótulo de 1936) **no se resuelve**: se declara.

## Tolerancias

- Cuadro: ±1 px (0,5 m) por lado en 1936; los calces de 1889 y 1911, RMS 7,6 y 6,7 m. La losa es plana y queda
  sobre el terreno en el lado bajo (hasta 4 m de zócalo al sureste): el parque real baja con la calle.
- Trazado: el piso genérico pone la cruz de 5,2 m, las diagonales de 4,6 m, la vuelta de 5,2 m y el redondel de
  9,5 m de radio; el plano de 1936 dibuja caminos de 3 a 5 m y un redondel de unos 12 m de radio. No es un calco.

## R13: los hitos y las manzanas

Medido con `medirHitos` (`tools/hitos-manzanas.mjs`) contra los informes de retiro de los datos completos
(`caracas-datos-sur`, solo lectura), en las seis épocas:

| Época | Manzana | Área (m²) | Bajo la huella | Bajo el recinto | Clase | Decisión |
|---|---|---:|---:|---:|---|---|
| 1772, 1843 | — | | | | sin cruces (el hito no existe) | |
| 1889 a 1946 | `U1772-0179` | 15.114 | 82,1 % | 82,1 % | grande | **retirar** |

- `U1772-0179` es **el bloque de 1772** (143 × 141 m, con 12 casas genéricas en el borde y 15 árboles) que el
  generador conserva en todas las épocas: el plano de 1772 dibuja ahí un bloque edificado con huerta, y los planos
  de 1889, 1911, 1936 y 1946 dibujan la plaza entre calles. Que la plaza lo retire desde 1889 es lo que dicen
  esos planos; pero **es una manzana que no sale del rótulo del parque**, y queda avisado al responsable como
  pide el encargo. Ninguna otra manzana cruza el cuadro ni queda a 150 m.
- Sobre `ciudad.pak` publicado, la reserva **esconde al cargar las 12 casas genéricas** de `U1772-0179` desde 1889
  (0 en 1772 y 1843): sus lotes llegan desde el borde de la manzana hasta el cuadro del parque y lo pisan en más
  del 25 % (`PISA_MINIMO`), aunque su centro quede fuera. Ninguna otra casa cambia (medido con `suprimirTechos`
  sobre el `.pak`, época por época). Es lo que muestran las capturas: la plaza entre calles, sin el anillo de
  casas que `main` ponía alrededor del verde.
- **Estado intermedio, hasta regenerar.** Al cargar, los 15 árboles de la manzana se quedan (la reserva de árboles
  es solo `sinArboles`, que este hito no declara). Al regenerar, la R13 retira la manzana entera desde 1889:
  casas, árboles y suelo de manzana, como manda la regla y como hace el resto del repo; no se pide excepción. Los
  árboles que los planos dibujen en el parque vuelven como árboles de plano (`datos/arboles.bin`, segmentados del
  plano de 1936), que no dependen de la manzana. Se comprobó en capturas a ras de suelo (lados noroeste y sureste,
  `docs/capturas/parques-265/parques-despues-1936-ras-*.webp`) que ningún árbol queda enterrado en la losa.

**Este PR no regenera los datos publicados.**

## Rendimiento

El hito va en la malla única de los hitos: **ninguna llamada de dibujo más**. Suma **1.852 triángulos**: la
terraza sigue el relieve con una malla subdividida, como la de la Plaza Bolívar (el parque baja 4 m hacia el
sureste según las cotas del plano). Con `main` hasta #330: 658.966 triángulos hasta 1936 y 1.138.439 en total,
dentro de los topes (660.000 y 1.140.000), que no se tocan. Build: 347,2 kB al abrir y 201,4 kB de workers (344,8
/ 200,4 en `main`): los topes suben a 350 y 204 (los mismos que pide #399). Las mediciones con
`tests/e2e/medir-rendimiento.mjs` están en [`mediciones/parques-265/`](mediciones/parques-265) y en el PR.

## Qué queda abierto de #265

- **La fuente de Narváez (1934)**: una imagen con licencia y medidas; con eso iría en el redondel desde 1936.
- **El trazado de cada reforma** (1911, 1924, 1934) como piso propio en vez del genérico: pide una parte nueva
  que dibuje caminos a medida, y un plano de cada reforma.
- **Los Caobos**: diseñador, fecha de apertura, extensión por plano (el lado este), el edificio con patio del plano
  de 1936, la glorieta, la Fuente Venezuela; y resolver Parque Sucre / Los Caobos.
- La regla del suelo (`plazasDeEpoca`, `tools/suelo-manzanas-lib.mjs`) solo reconoce «Plaza» y «Plazuela»: en
  1936 y 1946 el parque no cuenta como plaza para el suelo de la ciudad. Con la terraza encima no se nota; al
  regenerar los datos conviene decidir si «Parque» entra en la regla.
- La manzana `U1772-0179`: regenerar los datos y comprobar que la R13 la retira desde 1889 y que vuelve en 1772 y
  1843; y la decisión del responsable sobre ese retiro.
- Imágenes de época con licencia; la prueba a mano de una persona.
