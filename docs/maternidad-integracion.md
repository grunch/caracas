# Maternidad Concepción Palacios: el cuerpo original, en 1946 (#263)

Tarea T82.MA del plan, para el [issue #263](https://github.com/grunch/caracas/issues/263). En `main` (`2a40559`)
la Maternidad no existía en el mapa: ni marca, ni ficha, ni hito, ni ancla; y el solar, en 1946, estaba vacío.

## Qué se hizo y qué no

**No hay estudio en Miraflores** (ni `src/patrimonio-*.js`, ni `docs/prioridades/`, ni `entregables/`). Con el
criterio de los hitos por época ya fusionados, va lo que tiene **planta en un plano** y **volumen en una fuente
escrita**:

- el **cuerpo principal**, solo en 1946: el contorno con patio que dibuja el plano DCN de 1946, levantado a los
  **tres niveles** que le da el registro de Docomomo Venezuela.

Es una **envolvente de techo plano**; la altura por nivel es una estimación declarada. **No se modela** lo que
Docomomo nombra sin medir (el escalonado hacia el eje central, la marquesina, los corredores de columnas, el
patio de palmeras) ni el **ala de pabellones** que el plano de 1946 dibuja al suroeste, de la que ninguna fuente
dice qué era. No se dibuja nada en 1936.

La lectura de los planos, con las coordenadas, está en
[`maternidad-georreferencia.json`](maternidad-georreferencia.json).

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Valeria Ragonne, registro Docomomo Venezuela «Maternidad Concepción Palacios», 27-6-2011 (aprobado por Hannia Gómez, Guillermo Heilbock y Valeria Ragonne): <https://docomomovenezuela.blogspot.com/2011/06/docomomo-iscregisters_2334.html> | Nombre original «Casa de Maternidad Modelo»; concurso convocado en la Gaceta Oficial n.º 4994 del 4-7-1936 y fallado el 16-7-1936 (lema «Lux», ingeniero Willy Ossott); obra iniciada en noviembre de 1936; inaugurada el 17-12-1938; **tres niveles** alrededor de un **patio central**, corredores abiertos de columnas cilíndricas pareadas; cuerpo horizontal que sube en escalones hacia un eje central, con marquesina; muros portantes de ladrillo con concreto armado; pintura blanca original; ampliación de los años cincuenta hacia el oeste con un bloque de diez pisos paralelo a la avenida | No da medidas ni alturas. En otro apartado dice «adobe», que contradice el ladrillo. Cita a Puigbó y Briceño-Iragorry (2004) y a Gasparini y Posani (1969, p. 341), **que no se leyeron**. Sus imágenes no tienen licencia establecida: no se usan |
| Plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`), de fotos aéreas de 1946; calce de 2,07 m RMS | El contorno del cuerpo principal con su patio; un ala de pabellones en peine al suroeste; el jardín hacia la avenida | No rotula el edificio. 1,1 m por píxel |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `hoja2`): fotografiado en marzo y restituido de marzo a diciembre de 1936 | El rótulo «Casa de Maternidad» sobre un bloque rayado, en el mismo lugar | El rayado es **anterior a la obra** y tiene otra forma (ver decisiones) |
| OpenStreetMap, way 216686973 «Maternidad Concepción Palacios» (amenity=hospital), © OpenStreetMap contributors, ODbL 1.0: <https://www.openstreetmap.org/way/216686973> | El solar del hospital de hoy, para identificar el edificio sin rótulo del plano de 1946 | Es el conjunto actual, con las ampliaciones: no se toma ninguna forma de él |

La página de Docomomo se leyó a través de un resumen automático con citas breves; no se copió su texto.

### Referencias visuales (solo enlace: licencia no establecida, no se redistribuyen)

El registro de Docomomo trae veinte imágenes con pie. Las anteriores a los años cincuenta, **según sus pies** (no
las abrí ni tomé de ellas ninguna forma ni medida: se anotan para quien haga el estudio):

| Imagen (pie del registro) | Fecha del pie | Crédito del pie | Licencia |
|---|---|---|---|
| IMG_01 «Maternidad Concepción Palacios, c. 1930s» | años treinta | maternidadconcepcionpalacios.com | no establecida |
| IMG_04 a IMG_09: obra (columnas y cimientos de concreto armado, muros portantes de ladrillo, techos) | hacia 1936 | ídem | no establecida |
| IMG_11 e IMG_17 «Maternidad Concepción Palacios (c. 1936)» | hacia 1936 | ídem | no establecida |
| IMG_12 «courtyard (c. 1936)»: el patio | hacia 1936 | ídem | no establecida |
| IMG_14 «corridors (c. 1936)»; IMG_15 e IMG_16 «interior (c. 1936)» | hacia 1936 | ídem | no establecida |
| IMG_02 «Maternidad Concepción Palacios.» | sin fecha | Gasparini y Posani, *Caracas a través de su arquitectura* (1969) | derechos reservados |
| IMG_13 «corridors in 1950» | 1950 | Plinio Apuleyo Mendoza, *Así es Caracas* (1951) | derechos reservados |
| IMG_10 «Location» | sin fecha | «bifmu 3986», Instituto del Patrimonio Cultural / Fundación de la Memoria Urbana | no establecida |

Todas están en <https://docomomovenezuela.blogspot.com/2011/06/docomomo-iscregisters_2334.html>. Los pies fechan
«c. 1936» vistas del edificio y del patio terminados, cuando el mismo registro pone el inicio de la obra en
noviembre de 1936 y la inauguración en diciembre de 1938: **esas fechas de pie no son fiables** y las fotos deben
de ser de 1938 o posteriores. Las posteriores (IMG_18, patio en 2009; IMG_19, ampliación de los cincuenta; IMG_20,
Google Maps, 2011) no sirven para 1946. **Sigue faltando** una imagen o un plano de época con licencia que permita
incorporarlo al paquete de fotos o medir el alzado: el criterio del issue queda cumplido solo en la parte de
identificar y enlazar.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 a 1911 | Campo al suroeste de la ciudad | Planos de 1772, 1843, 1889 y 1911 | alta | nada |
| 4 y 16-7-1936 | Convocatoria y fallo del concurso | Docomomo (2011) | media | — |
| marzo a diciembre de 1936 | «Casa de Maternidad»: bloque rayado, escalonado, sin patio, de unos 55 × 65 m; dos edificios chicos a los lados | Plano DCN de 1936 | alta para el dibujo; es el **proyecto**, no un edificio | **nada**: ni hito ni marca |
| noviembre de 1936 | Empieza la obra | Docomomo (2011) | media | — |
| 17-12-1938 | Inauguración | Docomomo (2011); el issue | media | — |
| 1946 | Cuerpo con patio de unos 53 × 47 m; ala de pabellones al suroeste; jardín a la avenida | Plano DCN de 1946 | alta | el **cuerpo principal**, tres niveles; el ala, no |
| años cincuenta | Bloque de diez pisos al oeste | Docomomo (2011) | media | fuera de las épocas del mapa |

## Decisiones interpretativas

1. **Nada en 1936.** El plano de ese año ya escribe «Casa de Maternidad» sobre un bloque rayado. Pero el
   concurso se falló en julio de 1936 y la obra empezó en noviembre: lo rayado es el proyecto (o el solar
   destinado), y además no tiene la forma de lo que se construyó. No se dibuja como terminado lo que la fuente da
   por no empezado. La ficha de 1946 lo cuenta en su texto visible. (El mismo plano hace lo mismo con el «Museo
   de Arqueología», #261.)
2. **El edificio sin rótulo del plano de 1946 es la Maternidad.** Se identifica por tres cosas: está donde el
   plano de 1936 escribe «Casa de Maternidad», cae en el solar que el hospital ocupa hoy según OpenStreetMap, y
   es un cuerpo alrededor de un patio central, como lo describe Docomomo.
3. **Tres niveles de 4 m.** Los niveles son de Docomomo; los 4 m, una estimación (±1 m por nivel, ±3 m en total).
   El escalonado hacia el eje central no se modela: no se sabe cuántos escalones ni dónde.
4. **Cuatro alas rectas.** El contorno se simplifica a cuatro vértices por fuera y cuatro en el patio. El lado
   sur leído mide 61 m y el norte 53: el cuerpo no es un rectángulo en el plano, y va como se leyó.
5. **El ala de pabellones no se modela ni se reserva.** El plano de 1946 la dibuja; ninguna fuente dice qué era,
   de cuándo es ni cuántos pisos tenía. No es el bloque de diez pisos de los cincuenta. Queda como está en `main`.
6. **La avenida es la del plano de 1946.** No se toma nada del trazado actual. (El issue da un ensanche en 1954;
   no se cotejó.)

## Tolerancias

- Contorno: lectura a ojo sobre un plano de 1,1 m por píxel, ±1 m por vértice, más el calce de ese plano (2,07 m
  RMS).
- Contra OpenStreetMap: el patio y el lado sur caen dentro del polígono del hospital actual; **el frente norte
  queda de 4 a 7 m fuera**, hacia la avenida. Puede ser el margen de los calces o el ensanche de la avenida: no
  se resolvió, y el edificio va donde lo dibuja el plano de 1946.
- Alturas: sin fuente (decisión 3).

## R13: el hito y las manzanas

Medido con `medirHitos` (`tools/hitos-manzanas.mjs`) contra los informes de retiro de los datos completos
(`caracas-datos-sur`, solo lectura), en las seis épocas: **ningún cruce**. El generador no hizo manzana del
edificio de 1946, y las dos manzanas chicas que salen del plano de 1936 a sus lados (`M5-5533-A0` al oeste y
`M5-5511-A0` al este) quedan fuera del contorno: no se retira ni vuelve ninguna.

Sobre `ciudad.pak` y los `arboles*.bin` publicados, la reserva **no esconde ninguna casa** en ninguna época y
esconde **un árbol** en 1946 (0 antes: el hito no existe). No hay manzana propia contra la que medir un límite;
el contorno no toca la avenida (el jardín del plano queda entre los dos; hay un test con un punto del jardín y
otro de la calzada).

**Este PR no regenera los datos publicados** ni necesita hacerlo.

## Rendimiento

El hito va en la malla de lo que nace en 1946 (la de El Silencio), que se arma al llegar a esa época: **ninguna
llamada de dibujo más**. Suma 40 triángulos. Las cifras medidas, en el PR y en
[`mediciones/maternidad-263/`](mediciones/maternidad-263). Con `main` hasta #330 el build mide 346,5 kB al abrir
y 201,4 kB de workers: los topes suben a 349 y 204 (lo medido más 2 kB, redondeado). Triángulos: 657.114 hasta
1936 y 1.136.627 en total, dentro de los topes.

## Qué queda abierto de #263

- **Fotografías y planos anteriores a los años cincuenta con licencia**: sin ellos no hay escalonado, marquesina,
  corredores ni alturas.
- **El ala de pabellones** del plano de 1946: qué era y de cuándo.
- **La autoría** (Ossott, según Docomomo), con una segunda fuente; leer a Puigbó y Briceño-Iragorry (2004) y a
  Gasparini y Posani (1969).
- **El frente norte** contra el borde actual del solar: calce o ensanche.
- En 1936 el mapa conserva los dos edificios chicos del plano de 1936 como casas genéricas; no se sabe qué eran.
- El **estudio en Miraflores**, cuando haya fuentes.
