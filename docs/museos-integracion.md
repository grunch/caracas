# Los museos de Los Caobos: Bellas Artes y Ciencias (#261)

Tarea T82.MU del plan, para el [issue #261](https://github.com/grunch/caracas/issues/261). En `main` (`2a40559`)
el Museo de Bellas Artes era una marca sin hito sobre cinco casas genéricas, y el Museo de Ciencias no existía:
ni marca, ni ficha, ni hito.

## Qué se hizo y qué no

**No hay estudio en Miraflores** para ninguno de los dos (ni `src/patrimonio-*.js`, ni `docs/prioridades/`, ni
`entregables/`). Con el criterio de los hitos por época ya fusionados, va lo que tiene **planta en un plano** y
**época en una fuente escrita**:

- **Museo de Bellas Artes**, desde 1936: el anillo de salas alrededor del patio en abanico, como lo raya el
  plano DCN de 1936;
- **Museo de Ciencias**, desde 1946: el frente curvo sobre la plaza circular y los dos cuerpos de atrás, con el
  mismo contorno.

Los dos son **envolventes de techo plano**. De ninguno hay una altura publicada: la de cada uno es una
estimación declarada. **No se modela** lo que las fuentes nombran sin medir ni ubicar: el pórtico de cuatro
columnas y las dos columnatas de Bellas Artes, la columnata curva de Ciencias, los relieves de Francisco Narváez,
el lucernario. Tampoco la plaza ni los jardines (#265, Los Caobos).

La lectura de los planos, con las coordenadas, está en [`museos-georreferencia.json`](museos-georreferencia.json).

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Efraín Subero y Roldán Esteva Grillet, «Museos», *Diccionario de Historia de Venezuela*, Fundación Empresas Polar: <https://bibliofep.fundacionempresaspolar.org/dhv/entradas/m/museos/> | Bellas Artes: decreto del 24 de julio de 1935; proyecto contratado con Villanueva en 1936, «iniciándose de inmediato su construcción»; «concluyó el mismo año»; inaugurado el 20 de febrero de 1938. Ciencias: inaugurado el 24 de julio de 1940; su antecesor, el Museo Nacional, fue desde 1917 «Museo de Arqueología e Historia Natural» | No da arquitecto, fecha de obra ni lugar del Museo de Ciencias. No da medidas |
| *CCS Guía de arquitectura*, ficha 75 «Museo de Bellas Artes» (firma WNA): <https://guiaccs.com/obras/museo-de-bellas-artes/> | «1935-1938», Carlos Raúl Villanueva; geometría radial; «patio abierto en forma de abanico»; pórtico de acceso entre cuatro columnas; dos fachadas laterales como columnatas; tres relieves de Narváez; «ampliado en 1952» | No dice cuántos pisos ni da medidas. No ubica el pórtico ni las columnatas |
| Ídem, ficha 74 «Museo de Ciencias» (firma WNA/IGV): <https://guiaccs.com/obras/museo-de-ciencias/> | «Museo de Ciencias, 1938», Villanueva; «inaugurado en 1940»; «un museo vertical de dos plantas»; frente con dos alas, vacío central de doble altura con lucernario y espacio posterior; «monumental columnata curva que reproduce la forma circular de la planta»; tres relieves de Narváez | No da medidas. No nombra el «Museo de Arqueología» |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `hoja2`): fotografiado en marzo de 1936 y restituido de marzo a diciembre | Los dos contornos, rayados como edificios públicos, con los rótulos «Museo de Bellas Artes» y «Museo de Arqueología» | Dibuja el segundo dos años antes de la fecha que le da la guía CCS (ver decisiones) |
| Plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`) | Los mismos dos contornos y rótulos; «Plaza Los Museos» | 1,1 m por píxel |
| Foto «Fachada Museo de Ciencias de Caracas.jpg», Ifigenia76, 12-2-2010, CC BY-SA 4.0: <https://commons.wikimedia.org/wiki/File:Fachada_Museo_de_Ciencias_de_Caracas.jpg> | Referencia del frente actual | **Foto actual**: no prueba el aspecto de 1946. Solo registrada; no entra al paquete de fotos y no se tomó nada de ella |

Las tres páginas (el Diccionario y las dos fichas de la guía) se leyeron a través de un resumen automático con
citas breves; no se copió su texto. Una búsqueda en Wikimedia Commons no dio ninguna imagen de la sede original
de Bellas Artes ni del Museo de Ciencias **anterior a 1946 con licencia identificada**: el criterio del issue
sobre referencias visuales de época queda sin cumplir.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 a 1911 | Campo al este de la ciudad | Planos de 1772, 1843, 1889 y 1911 | alta | nada |
| 1917 | El Museo de Bellas Artes funciona en la Academia de Bellas Artes; el Museo Nacional pasa a «Museo de Arqueología e Historia Natural» | DHV | media | — (otras sedes) |
| 24-7-1935 | Decreto de la nueva sede de Bellas Artes en Los Caobos | DHV | media | — |
| 1936 | Proyecto contratado con Villanueva; la obra empieza de inmediato y «concluyó el mismo año» | DHV | media | **Bellas Artes**, con la marca «(sin inaugurar)» |
| marzo a diciembre de 1936 | El plano raya los dos edificios, con nombre: «Museo de Bellas Artes» y «Museo de Arqueología» | Plano DCN de 1936 | alta para el dibujo; **en disputa** qué estado dibuja | Bellas Artes sí; el otro **no** |
| 1938 | «Museo de Ciencias, 1938» | Guía CCS, ficha 74 | media | — |
| 20-2-1938 | Inauguración de Bellas Artes | DHV | media | — |
| 24-7-1940 | Inauguración del Museo de Ciencias | DHV; guía CCS («1940») | media | — |
| 1946 | Los dos contornos, «Plaza Los Museos»; el segundo sigue rotulado «Museo de Arqueología» | Plano DCN de 1946 | alta | los dos |
| 1952 | Ampliación de Bellas Artes | Guía CCS, ficha 75 | media | fuera de las épocas del mapa |

## Decisiones interpretativas

1. **El Museo de Ciencias no se dibuja en 1936, aunque el plano de 1936 lo dibuja.** El plano lo raya y lo
   nombra; la guía CCS fecha el edificio en 1938 y las dos fuentes escritas ponen la inauguración en 1940. O el
   plano dibujó el proyecto (se restituyó hasta diciembre de 1936), o había una obra empezada que nadie fecha.
   No se dibuja como terminado lo que la fuente da por posterior: nace en 1946. La ficha de Bellas Artes de 1936
   lo dice en su texto visible. En 1936 el mapa sigue mostrando ahí las casas genéricas que el generador saca
   del rayado (manzanas `M5-4807-A0` y `M5-4817-A0`), igual que en `main`: **no son evidencia de nada** y quedan
   como pendiente (abajo).
2. **Bellas Artes sí se dibuja en 1936.** El DHV da la obra por concluida ese año, y el issue lo pide «recién
   construido». Queda la duda de fondo: las fotos del plano son de marzo y el proyecto se contrató ese mismo
   año, así que el contorno puede ser el del proyecto. La marca dice «(sin inaugurar)» y la ficha lo explica.
3. **El nombre.** Los dos planos escriben «Museo de Arqueología»; la marca lleva «Museo de Ciencias», que es el
   nombre con que se inauguró en 1940 según el DHV, y cita el rótulo. No se halló cuándo cambió en el uso.
4. **Alturas estimadas.** Bellas Artes, 8 m (un piso alto de salas; la guía no dice cuántos pisos), ±2 m.
   Ciencias, 11 m (las «dos plantas» de la guía), ±3 m. Ninguna sale de una medida.
5. **Contornos simplificados.** Bellas Artes: seis lados por fuera y seis en el patio, que dan seis alas
   convexas; los entrantes de menos de 4 m y las cuatro rendijas en blanco del rayado no se modelan. Ciencias: el
   frente es una corona circular centrada en la plaza (la curva que mejor sigue el rayado) en ocho tramos, y
   detrás van dos cuadriláteros.
6. **Los marcos van derechos con el plano** (eje al este) y los contornos se escriben en píxeles, como se leyeron.

## Tolerancias

- Contornos: lectura a ojo, ±1 px (0,5 m) por vértice; la simplificación deja fuera o mete hasta 4 m en los
  entrantes. El plano de 1936 respecto del terreno, sin medir aquí.
- Frente de Ciencias: radios de 36,5 y 52 m alrededor del centro de la plaza, ±1,5 m; la punta este del rayado
  queda unos 3 m más corta que la corona.
- Alturas: sin fuente (decisión 4).

## R13: los hitos y las manzanas

Medido con `medirHitos` (`tools/hitos-manzanas.mjs`) contra los informes de retiro de los datos completos
(`caracas-datos-sur`, solo lectura), en las seis épocas:

| Época | Hito | Manzana | Área (m²) | Bajo la huella | Bajo el recinto | Clase | Decisión |
|---|---|---|---:|---:|---:|---|---|
| 1772 a 1911 | — | | | | | sin cruces | |
| 1936, 1946 | Bellas Artes | `M5-4653-A0` | 2.353 | 77,2 % | 89,7 % | grande | **retirar** |
| 1946 | Ciencias | `M5-4807-A0` | 969 | 95,2 % | 95,2 % | grande | **retirar** |
| 1946 | Ciencias | `M5-4817-A0` | 236 | 90,1 % | 90,1 % | grande | **retirar** |

- Las tres son **las manzanas del propio museo**: el generador las sacó del mismo rayado (cada una es el
  rectángulo que envuelve un trozo del contorno). No se retira ninguna otra, y ninguna vuelve.
- La primera versión de la reserva (un rectángulo con 1,5 m de holgura alrededor de cada cuerpo) alcanzaba además
  a `M5-4866-A0`, un quiosco suelto de 23 m² al oeste del Museo de Ciencias, y la regla lo retiraba. **Se
  corrigió antes de seguir**: la reserva es ahora el contorno mismo, sin holgura, y el quiosco queda fuera (hay
  un test). `M5-4916-A0`, otro edificio suelto de 52 m², tampoco se toca.
- La reserva de Ciencias son **los tramos del frente y los dos cuerpos**, nada más: una versión intermedia cerraba el
  lado cóncavo del frente con una cuerda y dejaba reservada una franja de plaza de hasta 10 m (lo marcó la
  revisión); se quitó, con un test en esa franja.
- El ala oeste de Bellas Artes sobresale unos 5 m del rectángulo de `M5-4653-A0`: el plano y el modelo no
  discrepan (la manzana es una caja alrededor del mismo dibujo); como la manzana se retira entera, no hay
  límite que el edificio pueda pasar.

Sobre `ciudad.pak` y los `arboles*.bin` publicados, lo que la reserva esconde **al cargar**:

| | 1936 | 1946 |
|---|---:|---:|
| Casas genéricas bajo Bellas Artes | 5 | 5 |
| Árboles en su recinto | 3 | 3 |
| Casas genéricas bajo Ciencias | 0 (no existe) | 4 |
| Árboles en su recinto | 0 | 5 |

**Este PR no regenera los datos publicados.** Hasta que se regeneren, la reserva actúa al cargar (`suprime`,
`sinArboles`, `solarCompleto`).

## Rendimiento

Los dos hitos van en la malla única de los hitos: **ninguna llamada de dibujo más**. Suman 160 triángulos (60
Bellas Artes, 100 Ciencias). Las cifras medidas, en el PR y en [`mediciones/museos-261/`](mediciones/museos-261). Con `main`
hasta #328 el build mide 344,8 kB al abrir y 200,4 kB de workers: el tope de workers sube de 200 a 202 (lo medido
más 2 kB, redondeado). Triángulos: 657.114 hasta 1936 y 1.136.587 en total, dentro de los topes.

## Qué queda abierto de #261

- **Fotografías de las dos sedes originales con fecha y licencia**: sin ellas no hay pórtico, columnatas,
  relieves ni alturas. Es el trabajo previo que pide el issue y sigue pendiente.
- **Qué había en 1936 en el lugar del Museo de Ciencias**: proyecto u obra. Mientras tanto el mapa de 1936
  conserva ahí casas genéricas sacadas del rayado; lo correcto sería un solar o una obra, y eso pide tocar el
  generador o una decisión del responsable.
- La **Plaza Los Museos** y la relación con los jardines de **Los Caobos** (#265).
- Cuándo cambió el nombre de «Museo de Arqueología» a Museo de Ciencias en los planos.
- El **estudio en Miraflores** de los dos edificios, cuando haya fuentes.
- Regenerar y publicar los datos (se van tres manzanas y nueve casas genéricas).
