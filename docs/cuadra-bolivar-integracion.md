# La Cuadra de Bolívar, la casa de campo junto al Guaire (#369)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #369](https://github.com/grunch/caracas/issues/369). En `main` (`4a290311`) la Cuadra de Bolívar no
existía en el mapa: ni marca, ni ficha, ni hito (`grep` sin resultados).

## Qué se hizo y qué no

**No hay estudio en Miraflores** («cuadra» no aparece en ese repo). Con el criterio de los hitos por época ya
fusionados (#262 Quinta de Anauco, #354 Instituto Anatómico), se instaló lo que tiene **lugar y planta en un
plano** y **época en una fuente escrita**:

- la **casa, desde 1843**: el lote que el plano de Razetti de **1911** dibuja como figura propia entre huertas
  (sus dos muros medianeros) y el reparto de lo edificado que el plano DCN de **1936** deja dentro de él (una
  crujía de 5,5 m sobre la calle, 14 m de patio y otra crujía de 7,5 m al fondo), levantado como **dos crujías
  de un solo nivel con techo de tejas a dos aguas** y altura estimada.
- **No se dibuja en 1772**: según el Diccionario de Historia de Venezuela, la viuda de Juan Vicente Bolívar y
  Ponte mandó a edificar la casa campestre **después de 1786**. La duda del issue queda resuelta en ese
  sentido y declarada en la ficha y en la marca.

**No se modela** nada que no esté en los planos ni en una fuente escrita: corredores de caña y madera, pileta
del patio, cocina de leña con campana, caballeriza con salida a la calle, zaguán, portón, la huerta que el
plano de 1911 raya al sur del lote, ni el jardín. **La casa que hoy se visita es una reconstrucción de los
años sesenta**, así que ninguna foto actual se usa como prueba de fachada.

La lectura de los planos, con las coordenadas, está en
[`cuadra-bolivar-georreferencia.json`](cuadra-bolivar-georreferencia.json).

## Dónde está

Entre las esquinas de **Bárcenas y Las Piedras** (hoy Oeste 18 con Sur 2, parroquia Santa Teresa), a unos
960 m al suroeste de la Plaza Bolívar. En píxeles del mosaico de 1936, el lote va de (8406 · 9168,5) a
(8503 · 9240,3): 54 m de frente por 27 m de fondo.

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Ildefonso Méndez Salcedo, «Cuadra Bolívar», *Diccionario de Historia de Venezuela*, Fundación Empresas Polar: <https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/cuadra-bolivar/> | Posesión «adquirida en 1750 por Juan Vicente Bolívar y Ponte en terrenos de la finca El Palmito cerca del río Guaire»; «Muerto Bolívar y Ponte en 1786», su viuda María de la Concepción Palacios «decidió edificar en la posesión una casa campestre»; paja de agua el 30-7-1789; decreto de compra de 1891 que «no pasó de ser un decreto»; venta de 1906 a Ramón Tello Mendoza; partición de 1923; usos de «ebanistería, embotelladora, lavandería, casa de vecindad, depósito de materiales»; «una buena parte del terreno fue parcelada y vendida»; traspaso a la Nación «el 12 de mayo de 1941»; Monumento Histórico Nacional en 1959; restauración decretada en 1963; inauguración «El 26 de julio de 1967»; terremoto «el 29 de ese mismo mes»; reinauguración «el 24 de junio de 1971»; ambientes «(salones, habitaciones, biblioteca, corredores, patios, cocina y sala de baño)»; «entre las esquinas de Bárcenas y Río» | **No describe el edificio**: ni niveles, ni techo, ni medidas. Da la ubicación por un par de esquinas distinto del de las otras dos fuentes. Cita bibliografía (Beaujon 1974, Lecuna y Schael 1983, Ricardo Tello 1936, Rivero 1980, Schael 1977) que **no se consultó** |
| *Guía de arquitectura y paisaje de Caracas*, ficha 70 «Cuadra de Bolívar, 1750» (firma MIP): <https://guiaccs.com/obras/cuadra-de-bolivar/> | «casa colonial en esquina con patio, que perteneció al padre del Libertador»; «de planta rectangular y grandes dimensiones»; «un patio ajardinado medianero con una pileta central y corredores de caña y madera que dan acceso a las habitaciones»; «magnífica cocina de leña con una campana de mampostería»; «la cuadra o caballeriza con salida directa a la calle, ubicada en el patio posterior»; **«de techo de tejas y un solo nivel»**; dirección «Oeste 18 con Sur 2, de Barcenas a Piedra, Parroquia Santa Teresa, Quinta Crespo»; traspaso de 1941, monumento en 1959, compra del Centro Simón Bolívar en 1963, museo en 1967, excavaciones de 2001 | Titula la ficha **1750**, que es el año de la compra del terreno, no el de la obra: contradice al Diccionario. **No publica plano ni medidas.** La descripción es de la casa restaurada. Sin fecha de publicación ni bibliografía; las fotos llegaron sin pie, autor ni licencia |
| Fundación Arquitectura y Ciudad, «1963• Proyecto de restauración de la Cuadra de Bolívar» (firma HVH, 15-9-2022): <https://fundaayc.com/2022/09/15/1963-proyecto-de-restauracion-de-la-cuadra-de-bolivar/> | «ubicada entre las esquinas de Piedras y Bárcenas (Av. Oeste 18 con Sur 2)»; el Centro Simón Bolívar «adquiere las construcciones que existían hasta la esquina de Bárcenas, donde se hallaba una cochera», y allí «originalmente estaba ubicada la cocina, los lavaderos y las caballerizas»; «para ese momento la Cuadra se encontraba en deplorables condiciones»; «Siguiendo el trazado de las bases de las fundaciones se pudo demoler paredes y rehacer muros»; «Se pudo reconstruir los techos de caña y mangle, y colocar tejas también recuperadas de otras edificaciones antiguas»; inauguración «el día 23 de julio de 1967»; reinauguración el 24-6-1971 | Fecha la inauguración **tres días antes** que el Diccionario (23 contra 26 de julio). Su única bibliografía es «Museo Virtual de América y el Caribe. Cuadra de Bolívar. Centro Nacional de Historia», sin enlace. Dos fotos sin pie, fecha, autor ni licencia: **no se usan** |
| Plano de Razetti de **1911** (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`, calzado en `fuentes/derivados/1911/`) | El lote como figura propia entre huertas: los dos muros medianeros (x 8406 y 8513), el frente sobre la calle y un borde trasero escalonado | Calce con error rms 6,7 m, p90 12 m, máx. 19,8 m. No rotula la casa ni la numera en la leyenda |
| Plano DCN de **1936** (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `hoja2`) | La línea de fachada, lo edificado y el blanco del patio dentro del lote | 1:5.000, 0,5 m por píxel. **No rotula la casa** (era propiedad privada) ni dibuja los linderos: el blanco del patio sigue hacia el este más allá del lote |
| Plano DCN de **1946** (escaneo de 1950, `fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn/original.tif`, 0,64 m por píxel) | Solo el contorno de la manzana | Ni rayado ni rótulo en este lote: 1946 va por continuidad |
| OpenStreetMap, way 230383776 «Casa Colonial de la Familia Bolívar» (© OpenStreetMap contributors, ODbL 1.0): <https://www.openstreetmap.org/way/230383776> | La huella de hoy y la calle de la dirección (`addr:street` «Avenida Oeste 18») | Trazado a mano sobre imágenes, no mensura; **es la huella posterior a 1963**. Mide 61,7 × 32,5 m (2.032 m²) contra 54 × 27 (1.458 m²) del modelo, y su centro de área cae 9,7 m del centro del lote |

Las páginas web se leyeron el 29-11-2026 a través de un resumen automático de cada una, con citas breves
limitadas a 125 caracteres; las frases entre comillas se cotejaron contra ese resumen. **Ninguna de las tres
fuentes publica un plano de planta, un levantamiento, medidas, superficie ni número de habitaciones**, y
ninguna imagen trae licencia declarada: el criterio del issue sobre referencias visuales queda **sin cumplir**.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1750 | Juan Vicente Bolívar y Ponte adquiere la posesión «en terrenos de la finca El Palmito cerca del río Guaire» | Diccionario (s/f) | media | — |
| 1772 | La casa campestre aún no existe (se edifica después de 1786); la Guía titula su ficha «1750» | Diccionario; Guía | media (las fuentes discrepan) | **nada**: no se dibuja |
| después de 1786 | Muerto Bolívar y Ponte, su viuda «decidió edificar en la posesión una casa campestre» | Diccionario | media | de aquí sale `nace` |
| 30-7-1789 | El Cabildo le concede el derecho de paja de agua | Diccionario | media | — |
| 1843 | El plano de Jesurún no dibuja el interior de las manzanas | Plano de 1843 | alta (que no se ve) | **nace**: planta llevada hacia atrás |
| siglo XIX | «alquilado y destinado a diversos usos» | Diccionario | media | — |
| 1889 | El plano de Mestre no traza esta casa | Plano de 1889 | alta (que no se ve) | igual, por continuidad |
| 1891 | El Congreso decreta la compra para la Nación; «esto no pasó de ser un decreto» | Diccionario | media | — |
| 1906 | Vendida al general Ramón Tello Mendoza «en 20.000 bolívares» | Diccionario | media | — |
| 1911 | El plano de Razetti dibuja el lote como figura propia entre huertas | Plano de 1911 | alta para los costados | **de aquí salen los costados** |
| h. 1923 | Partición de bienes; «una buena parte del terreno fue parcelada y vendida»; usos de ebanistería, embotelladora, lavandería, casa de vecindad y depósito | Diccionario | media | la duda sobre la extensión |
| marzo 1936 | El DCN dibuja lo edificado y el patio del lote, sin rótulo | Plano DCN de 1936 | alta para el reparto | **de aquí sale el reparto** |
| 12-5-1941 | Salomón de Jongh Ricardo traspasa la casa a la Nación | Diccionario | media | el texto de la ficha de 1946 |
| 1946 | El plano solo trae el contorno de la manzana | Plano DCN de 1946 | alta (que no se ve) | igual, por continuidad |
| 1959 | Monumento Histórico Nacional | Diccionario; Guía | alta (dos fuentes) | fuera de las épocas |
| 1963 | Restauración decretada; el Centro Simón Bolívar compra «las construcciones existentes hasta la esquina de Bárcenas», «recuperándose así la antigua extensión» | Diccionario; FAC; Guía | alta (tres fuentes) | fuera de las épocas |
| 1967 | Inauguración como museo: **26 de julio** (Diccionario) o **23 de julio** (FAC); terremoto días después | Diccionario; FAC | media, con contradicción | fuera de las épocas |
| 1971 | Reinauguración el 24 de junio | Diccionario; FAC | alta (dos fuentes) | fuera de las épocas |

## Decisiones interpretativas

1. **No se dibuja en 1772.** El issue lo marcaba como dudoso; el Diccionario data la casa campestre después de
   1786 y la Guía titula su ficha «1750», que es el año de la compra del terreno, no de la obra. Se sigue al
   Diccionario, que es el que distingue las dos cosas, y la duda queda en la ficha y en la marca.
2. **Nace en 1843**, la primera época del mapa posterior a 1786. La planta se lleva hacia atrás desde 1911 y
   1936 sin prueba de que la casa no cambió; las fichas de 1843 y 1889 lo dicen.
3. **El lote sale de 1911 y lo edificado, de 1936.** Los dos planos no reparten igual el interior: Razetti
   dibuja una franja edificada de unos 12 m de fondo con un patio chico al oeste; el DCN deja 5,5 m de crujía,
   14 m de patio y 7,5 m de crujía al fondo. Se levanta el reparto de 1936 porque es el plano base, a 0,5 m
   por píxel y sin error de calce, y la diferencia queda declarada.
4. **Dos crujías de un nivel con teja**, sin corredores ni pileta: lo único publicado del volumen es «de techo
   de tejas y un solo nivel». El nivel de 4,2 m y los tejados de 1,65 y 2,25 m son estimaciones declaradas,
   del orden de las de la Casa Natal y la Quinta de Anauco.
5. **Una sola planta para las cinco épocas**, aunque el terreno se parceló y en 1963 se recuperó «la antigua
   extensión»: ninguna fuente dice cuánto se perdió ni cuándo.
6. **La huerta no se modela.** El rayado en rombos que el plano de 1911 pone al sur del lote es el resto de la
   posesión; su extensión no consta.

## Tolerancias

- Frente (línea de fachada de 1936): ±1 m; fondo de lo edificado: ±2 m (el borde trasero se lee entre x 8435 y
  x 8510); costados (muros medianeros de 1911): ±1 m sobre el dibujo, más el error de calce de ese plano
  (rms 6,7 m, p90 12 m).
- Alturas: sin fuente (decisión 4).
- La huella de hoy de OpenStreetMap cae a 9,7 m del centro del lote del modelo y mide 7,7 m más de frente y
  5,5 m más de fondo; es posterior a 1963 y trazada a mano.

## R13: los hitos y las manzanas

Medido con `tools/hitos-manzanas.mjs` (`medirHitos`) **en seco**, sobre los informes de retiro de los datos
completos (`/disco/dev/caracas-datos-sur`, solo lectura), en las seis épocas:

| Época | Manzana | Área (m²) | Ocupación | Clase | Decisión |
|---|---|---:|---:|---|---|
| 1772 | — | | | sin cruces (el hito no existe) | |
| 1843, 1889, 1911, 1936, 1946 | `V1772-36772-0-0` | 4.097 | 31,7 % | chico | **conservar** |

- El hito **cabe dentro de su manzana**: ocupa el 31,7 % de ella, muy por debajo del 50 % que obligaría a
  retirarla, y no es mayor que ella. **No se retira ninguna manzana en ninguna época y ninguna vuelve.**
- El 89 % del recinto cae dentro de la manzana; los 160 m² restantes quedan al sur, sobre el patio que la
  manzana del generador ya excluye (las manzanas siguen lo edificado y dejan fuera los patios).
- La reserva esconde las casas genéricas y los árboles que caigan dentro, en vivo (`zonasDeSupresion` en
  `src/main.js`): **no hace falta regenerar los datos**.

**Este PR no regenera los datos publicados.**

## Rendimiento

El hito va en la malla única de los hitos: **ninguna llamada de dibujo más**. Son dos cuerpos con tejado, +28
triángulos sobre `main` (744.279 → 744.307 en `construirHitos`). La medición de
`tests/e2e/medir-rendimiento.mjs` en `main` y en la rama está en
[`mediciones/cuadra-bolivar-369/`](mediciones/cuadra-bolivar-369) y en el PR; el presupuesto del build
(`tools/rendimiento/presupuesto-build.mjs`) también se midió, porque el texto de la ficha engorda el JS de
apertura.

## Qué queda abierto de #369

- **Una vista de época con licencia** (ninguna de las tres fuentes acredita sus fotos): sin ella no hay
  fachada, vanos, corredores ni alturas.
- **El plano de planta de la casa restaurada** (la bibliografía del Diccionario —Beaujon 1974, Schael 1977,
  Lecuna y Schael 1983, Ricardo Tello 1936— no se consultó y podría traerlo).
- **La extensión del lote en cada época** y cuándo se parceló.
- **El día de la inauguración de 1967** (23 o 26 de julio) y el par de esquinas de la dirección («Bárcenas y
  Río» en el Diccionario contra «Bárcenas a Piedras» en las otras dos).
- La prueba a mano de una persona.
