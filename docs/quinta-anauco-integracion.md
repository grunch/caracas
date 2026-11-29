# La Quinta de Anauco: la casa de hacienda de 1797 (#262)

Tarea T82.QA del plan, para el [issue #262](https://github.com/grunch/caracas/issues/262). En `main` (`95726ae`)
la Quinta de Anauco no existía en el mapa: ni marca, ni ficha, ni hito. Solo estaba el ancla de georreferencia
«Quinta de Anauco» (centro de la casa, OSM way/232072818) en `tools/geo/gcp/1936-wgs84.json`, con un error dejando
uno fuera de 6,05 m, y, en 1936 y 1946, cuatro casas genéricas que el generador saca del bloque del plano.

## Qué se hizo y qué no

**No hay estudio en Miraflores** (ni `src/patrimonio-*.js`, ni `docs/prioridades/`, ni `entregables/`; «anauco» no
aparece en ese repo). Con el criterio de los hitos por época ya fusionados (#328, #330…), se instaló lo que tiene
**planta en un plano** y **época en una fuente escrita**:

- la **casa**, desde 1843: el bloque con patio que dibuja el plano DCN de 1936 (68,8 × 28,3 m, patio de 17 × 17 m),
  levantado como cinco crujías de un piso con tejado de teja. La época sale del Diccionario de Historia de
  Venezuela: terminada probablemente en 1797 y sin daño en 1812; 1843 es la primera época del mapa después.

**Es una envolvente**: no hay ninguna altura publicada, y el IPC solo dice que los techos son de teja. **No se
modela** lo que ninguna fuente mide ni ubica: corredores y columnas, zaguán y portón, el «pabellón de la Marquesa»
de dos plantas que nombra Wikipedia sin fuente, la fuente del patio (traída en 1942), el anexo de 7 × 14 m que el
plano de 1936 dibuja al oeste, la huerta, la alameda de palmas ni los cultivos. El paisaje de hacienda que pide el
issue queda, por eso, sin hacer: alrededor de la casa están los árboles del plano de 1936, en todas las épocas,
como en `main`.

La lectura de los planos, con las coordenadas, está en [`quinta-anauco-georreferencia.json`](quinta-anauco-georreferencia.json).

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Carlos F. Duarte, «Quinta de Anauco», *Diccionario de Historia de Venezuela*, Fundación Empresas Polar: <https://bibliofep.fundacionempresaspolar.org/dhv/entradas/q/quinta-de-anauco/> | Juan Javier Mijares de Solórzano compró media fanegada el 9-12-1796 (125 pesos), junto a una estancia heredada; las casas «debieron terminarse durante 1797»; sin daño en 1812; confiscada en 1821; arrendada al marqués del Toro en 1825 y comprada en 1827 por consejo de Bolívar, hospedado del 2 al 5-7-1827; «Quinta de Anauco» desde esa época; de los Eraso desde enero de 1860 (5.000 pesos), 97 años; donada para sede del Museo de Arte Colonial; Monumento Histórico Nacional el 24-1-1978 | Secundaria, sin notas. **No describe la arquitectura** (solo «reúne las características esenciales de la arquitectura civil venezolana de la segunda mitad del siglo XVIII»); no da medidas, pisos ni patios; no cuantifica la finca más allá de la media fanegada |
| IPC, *Catálogo del Patrimonio Cultural Venezolano 2004-2007*, municipio Libertador, «Lo construido», p. 82, «Quinta de Anauco, Museo de Arte Colonial»: <https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf> | Casa de campo «construida en 1797» en una hacienda colonial, «en medio de siembras de café, caña de azúcar y frutales»; «techos rojos producto de las tejas», pisos de piedra y de arcilla cocida, «grandes salones», jardines y patios; sede del museo desde el 12-10-1961; Gaceta Oficial 31.412 de 1978 | Da 1797 por segura. No dice cuántos pisos ni cuántos patios, ni mide nada. **La entrada vecina, «Quinta Anauco Arriba» (otra casa, de 1632, en la avenida Arístides Rojas), es la que habla de «una planta, con varios niveles y pasillo exterior», «más de 700 m» y «dos patios internos»**: Wikipedia copia ese texto en la entrada de la Quinta de Anauco, y por eso no se usa |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `hoja2`): fotografiado en marzo de 1936 y restituido de marzo a diciembre | El bloque relleno con su patio en blanco, el anexo del oeste, los árboles sueltos, los caminos y el rótulo «San Bernardino» de la hacienda | 1:5.000: el trazo mide de 0,5 a 1 m; **no rotula la casa** |
| Plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`) | El mismo bloque con el patio, entre las calles nuevas de la urbanización | 4 m por píxel en la copia consultada; sin rótulo propio |
| OpenStreetMap, way 232072818 «Quinta de Anauco», `building=house`, `historic=building`, geometría de Maxar (2021), © OpenStreetMap contributors, ODbL 1.0: <https://www.openstreetmap.org/way/232072818> | La huella actual: un rectángulo de 67,5 × 28,7 m cuyo centro cae 4,7 m al sureste del bloque del plano | Sin `building:levels` ni `height`. Su `alt_name` «Casa Anauco Arriba» confunde las dos casas |
| Wikipedia, «Quinta de Anauco» (CC BY-SA 4.0): <https://es.wikipedia.org/wiki/Quinta_de_Anauco> | Restauración de diciembre de 1958 a 1961; museo fundado el 16-12-1942 en la esquina de Llaguno y abierto aquí el 12-10-1961; fuente del patio traída de la esquina de Muñoz en 1942; descripción de la alameda de palmas por Miguel María Lisboa (1852); «pabellón de la Marquesa» de dos plantas al fondo | Terciaria. Cita a Duarte (1979, *Museo de Arte Colonial de Caracas - Quinta de Anauco*), **que no se leyó**. Atribuye la casa al primer marqués de Mijares (1652-1704), incompatible con el DHV, y recoge otra versión (Juan Sánchez Morgado, 1632) que es la de Anauco Arriba. Nada de esto entra como hecho |
| Planos del catálogo (`fuentes/mapas/`): 1772, Jesurún 1843, Mestre 1889, Razetti 1911 | Si cubren el lugar | **Ninguno lo dibuja**: ver la tabla de etapas |

La entrada del Diccionario y la de Wikipedia se leyeron a través de un resumen automático de cada página, con
citas breves; no se copió su texto. La ficha de la guía CCS (`guiaccs.com/obras/quinta-de-anauco/`) devuelve 404.
Una búsqueda en los textos del catálogo del IPC dio la entrada de la p. 82 que se cita. **No hallé ninguna imagen
de la casa anterior a 1946 con licencia identificada**: el criterio del issue sobre referencias visuales queda sin
cumplir, y las fotos actuales de Commons (categoría «Quinta Anauco») no prueban el aspecto antiguo y no se usaron.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 | Campo al noreste de la ciudad; el plano termina en el Anauco, 800 m al suroeste | Plano de 1772 | alta | nada |
| 9-12-1796 | El capitán adquirió un terreno de media fanegada junto a la estancia heredada de su madre; ese terreno «fue vendido por 125 pesos el 9 de diciembre de 1796» (que él fuera el comprador de esa venta es lectura nuestra) | DHV (Duarte) | media | — |
| 1797 | Las casas «debieron terminarse durante 1797» | DHV; el IPC da 1797 por seguro | **probable** | nace en 1843 |
| 1812 | «No sufrió daño alguno» en el terremoto | DHV | media | — |
| 1821 a 1827 | Confiscada; arrendada al marqués del Toro (1825) y comprada por él (1827); Bolívar se hospeda (2 al 5-7-1827); desde entonces «Quinta de Anauco» | DHV | media | el nombre de la marca desde 1843 |
| 1843 | El calce de Jesurún termina 370 m al oeste del lugar | Plano de 1843 (`fuentes/derivados/1843/calzado.json`) | alta | **casa**, con la planta de 1936 llevada hacia atrás |
| 1852 | Jardines con «una elegante alameda de palmas reales» regada por el Anauco | Lisboa, citado por Wikipedia (no leído) | baja | no se modela |
| enero de 1860 | Vendida a Domingo Eraso; la familia la conserva 97 años | DHV | media | — |
| 1889 | El lugar cae bajo el título de la hoja de Mestre | Plano de 1889 | alta (que no dibuja nada) | igual |
| 1911 | Razetti dibuja ahí el sombreado del relieve, sin edificio ni rótulo | Plano de 1911 | alta (que no dibuja nada) | igual |
| marzo de 1936 | Bloque relleno de 68,8 × 28,3 m con patio de 17 × 17 m, anexo al oeste, árboles sueltos; la hacienda rotulada «San Bernardino» | Plano DCN de 1936 | alta | **de aquí sale la planta** |
| 1939 | Se constituye la empresa de la urbanización San Bernardino | FAC (ya citada en `main`, marca `san-bernardino`) | media | — |
| 1942 | Fuente del patio traída de la esquina de Muñoz; museo fundado en otra sede | Wikipedia | baja | no se modela |
| 1946 | El mismo bloque con el patio, entre las calles nuevas | Plano DCN de 1946 | alta | igual |
| 1958 a 1961 | Restauración; el museo abre aquí el 12-10-1961 | Wikipedia; IPC (la fecha) | media | fuera de las épocas del mapa |
| 24-1-1978 | Monumento Histórico Nacional (Gaceta Oficial 31.412) | DHV; IPC | media | — |

## Decisiones interpretativas

1. **Nace en 1843 aunque ningún plano anterior a 1936 la dibuja.** Las fuentes escritas la dan en pie desde 1797 sin
   interrupción (sin daño en 1812, habitada en 1825-1851, de los Eraso desde 1860). Los planos de 1843, 1889 y 1911
   no niegan la casa: no llegan al lugar (1843), lo tapan con el título (1889) o dibujan ahí el relieve (1911). La
   planta de 1936 **se lleva hacia atrás sin prueba de que la casa no cambió**, y la ficha de cada una de esas
   tres épocas lo dice en su texto visible.
2. **Un piso de teja, 4,5 m.** El IPC describe «techos rojos producto de las tejas» y la casa es de la segunda mitad
   del siglo XVIII (DHV): va de un piso, como la Casa Natal (4,2 a 5 m), con el mismo tipo de partes. Es una
   estimación declarada (±1 m); los tejados miden de 1,3 a 2,4 m. Lo de las tejas lo dice el IPC de la casa de hoy.
3. **Un solo patio.** Es el único hueco que dibuja el plano de 1936 (y el de 1946). Los «dos patios» de Wikipedia
   son de la otra casa (ver fuentes). El cuerpo del norte, de 30,5 m sin patio en el plano, va partido en dos
   crujías para que el tejado no pase de 2,4 m: el plano no dibuja su interior.
4. **El bloque es el rectángulo mínimo del relleno** del plano (área rellena 1.626 m² contra 1.947 del rectángulo:
   la diferencia es el patio, 289 m², y el trazo). El eje queda 7,6° al este del norte. La huella de OpenStreetMap
   mide lo mismo (67,5 × 28,7 m) y cae 4,7 m al sureste: dentro del error de esa ancla (6,05 m). **No es una comprobación independiente**: el centro de esa huella es la propia ancla «Quinta de Anauco» del calce.
5. **La reserva es el bloque, sin holgura**, y `solarCompleto`: en 1936 y 1946 esconde las cuatro casas genéricas y
   los dos árboles que el generador puso en su propia manzana. No alcanza al anexo del oeste (la manzana
   `M5-2057-A0`, 73,5 m²), que sigue como casa genérica.
6. **No se modela el paisaje de hacienda** (huerta, alameda, cultivos): no hay fuente gráfica de ninguna fecha. Los
   árboles de alrededor son los del plano de 1936, también en 1843, 1889 y 1911, como en `main`.

## Tolerancias

- Bloque: rectángulo mínimo del relleno, ±1 px (0,5 m) por lado; las esquinas del modelo caen a menos de 1,5 m de
  las leídas a ojo (test). El plano de 1936 respecto del terreno, sin medir aquí; el control con OSM da 4,7 m.
- Patio: lectura a ojo, ±1 m por lado.
- Alturas: sin fuente (decisión 2).

## R13: los hitos y las manzanas

Medido con `medirHitos` (`tools/hitos-manzanas.mjs`) contra los informes de retiro de los datos completos
(`caracas-datos-sur`, solo lectura), en las seis épocas:

| Época | Manzana | Área (m²) | Bajo la huella | Bajo el recinto | Clase | Decisión |
|---|---|---:|---:|---:|---|---|
| 1772 a 1911 | — | | | | sin cruces (no hay manzanas en 120 m a la redonda) | |
| 1936, 1946 | `M5-2022-A0` | 1.757 | 83,5 % | 100 % | grande | **retirar** |

- `M5-2022-A0` es **la manzana de la propia casa**: el generador la sacó del mismo bloque del plano. No se retira
  ninguna otra, y ninguna vuelve. `M5-2057-A0` (el anexo, 73,5 m²) queda a 7 m y no se toca (hay un test con su
  coordenada).
- Sobre los informes de retiro, lo que la reserva esconde al cargar: **4 casas genéricas y 2 árboles** en 1936 y
  en 1946 (los de `M5-2022-A0`). En 1843, 1889 y 1911 no hay casas ni manzanas en el lugar.

**Este PR no regenera los datos publicados.** Hasta que se regeneren, la reserva actúa al cargar (`suprime`,
`sinArboles`, `solarCompleto`).

## Rendimiento

El hito va en la malla única de los hitos: **ninguna llamada de dibujo más**. Suma **90 triángulos** (cinco
cuerpos con tejado). Con `main` hasta #330: 657.204 triángulos hasta 1936 y 1.136.677 en total, dentro de los
topes (660.000 y 1.140.000). Build: 347,4 kB al abrir y 201,8 kB de workers (344,8 / 200,4 en `main`): los topes
suben a 350 y 204 (lo medido más 2 kB, redondeado). Las mediciones con `tests/e2e/medir-rendimiento.mjs` están en
[`mediciones/quinta-anauco-262/`](mediciones/quinta-anauco-262) y en el PR.

## Qué queda abierto de #262

- **Una vista de la casa anterior a 1946 con licencia** (grabado, foto): sin ella no hay corredores, columnas,
  zaguán, portón, color ni alturas.
- **Las medidas y la planta publicadas** (Duarte, 1979, *Museo de Arte Colonial de Caracas - Quinta de Anauco*, no
  consultado): dirían cuántos patios tiene, qué es el «pabellón de la Marquesa» y de cuándo.
- **El paisaje de hacienda**: la extensión de la finca por época, la huerta, la alameda de palmas de 1852, los
  cultivos; y el anexo del oeste que dibuja el plano de 1936.
- Si la casa **cambió de planta** entre 1797 y 1936 (la restauración de 1958-1961 es posterior).
- El **estudio en Miraflores**, si aparecen las fuentes.
- Regenerar y publicar los datos; la prueba a mano de una persona.
