# Registro vial temporal — T82.P1.RED

Herramienta offline para #269, #277 y #278. No sustituye todavía la red dibujada,
las reservas de casas ni los datos publicados. Un resultado vacío significa
**cobertura pendiente**, no una ciudad sin calles.

```sh
node tools/red-vial.mjs auditar
node tools/red-vial.mjs exportar .cache/red-vial
```

Se escriben seis JSON para 1772, 1843, 1889, 1911, 1936 y 1946. La herramienta
rechaza escribir directamente en `public/`. Revisar el resultado antes de conectarlo
al pipeline; no publicar estos archivos como reemplazo de las redes existentes.

## Contrato: la ficha de evidencias de cada etapa

`version: 2`, `sistema: mosaico-1936-px` (`tools/red-vial-lib.mjs`). Cada tramo tiene un
`id` estable y **etapas**, una por corte del sitio. Cada etapa es una ficha de evidencias:

| Campo | Qué dice | Si no se sabe |
|---|---|---|
| `anio` | El corte del sitio en el que rige (1772 … 1946) | No hay etapa: el tramo queda **pendiente** en ese corte |
| `estado` | `existente`, `obra`, `proyecto`, `ausente` o `desconocido` | `desconocido`, que no es `ausente` |
| `documento` | La fuente que acredita la etapa: un documento histórico de ese corte | Sin documento no hay etapa |
| fecha del documento | `fuentes[documento].fecha_documento`: cuándo se hizo o publicó, `{desde, hasta}` | `null`, escrito |
| `fecha_hecho` | Cuándo pasó lo que la etapa afirma, y qué fue: `levantamiento`, `proyecto`, `obra`, `apertura`, `reforma`, `nombre` o `demolicion` | `null`, escrito |
| `certeza` | `documentada` (leída sobre el documento de la época), `inferida` (deducida de otro dato) o `dudosa` (las fuentes no cierran) | No se admite vacía |
| `nombre` | El rótulo del documento de **esa** época | `null`: el documento no lo rotula o nadie lo transcribió |
| `contradicciones` | Afirmaciones enfrentadas, cada una con su fuente, y si siguen `pendiente` o están `resuelta` (con su `resolucion`) | Lista vacía |
| `puntos`, `ancho_m`, `error_m` | El eje en píxeles del mosaico, el ancho que da el documento y el error del calce | `ancho_m` y `error_m` admiten `null`; sin eje, `medible: false` |
| `secciones` | Las demás secciones medidas de la vía en ese corte: `id`, `puntos`, `ancho_m`, `lectura` y, si se sabe, `error_m` | Opcional; ids sin repetir. La etapa lleva la sección principal |
| `recorte` | La caja del documento donde se lee, `{caja: [x0, y0, x1, y1]}` | `null` |

La fecha del documento y la del hecho son cosas distintas y el validador las cruza: **un
documento no acredita un hecho posterior a él**. El caso que lo motiva es el plano de
1946: las fotografías son de 1946 y la hoja está catalogada «[1950?]», así que su fuente
lleva `fecha_documento: 1946–1950` y `fecha_representada: 1946`. Las dos fechas salen de
la ficha de cada mapa (`año` y `año_representado` en `fuentes/mapas/*/ficha.json`), no se
escriben a mano. El facsímil de Jesurún no tiene fecha de impresión: su documento queda
en `null` y representa 1843.

Cada fuente identifica URL, tipo, años que acredita y fecha del documento. Una fuente
actual sola no acredita una calle histórica.

Un tramo puede llevar además su propia ficha: `tipo` (calle, avenida, autopista,
carretera, puente, túnel, viaducto, distribuidor), `nombres` con sus fechas, `encuadre`
(cuánto cae en la hoja del sitio), `cronologia` —una lista de afirmaciones fechadas, cada
una con su fuente y su certeza—, `contradicciones` y `desconocido` (lo que se buscó y no
se pudo documentar). Con `desde`, el tramo no existe antes de esa apertura; y solo puede
estar en `obra` o en `proyecto` en un corte anterior si su cronología lo dice para ese año.

### Qué sale en cada corte

| Lista | Qué contiene |
|---|---|
| `tramos` | Existentes, de certeza `documentada` y medibles. **Lo único utilizable como red** |
| `inferidos` | Existentes de certeza `inferida` o `dudosa`, con su geometría, aparte |
| `sinMedir` | El documento los acredita, pero no deja medir un eje (un sector sin calce, un puente sin cabezas) |
| `pendientes` | Sin evidencia para ese corte. **No son calles ausentes** |
| `ausentes` | El documento los niega, o su apertura es posterior |
| `proyectos`, `obras` | Lo que el documento dibuja sin estar abierto |
| `contradicciones` | Las pendientes de las etapas de ese corte |

No se interpola una fecha ni se copia una red entre mapas. Las salidas clonan coordenadas
y procedencia; no mutan los datos de entrada.

## Importación y cobertura

Se leen las referencias ya curadas del repo:

- `tools/geo/referencias/1772-calles-1936.json`: red de **1772 calzada al mosaico
  de 1936**, no prueba de que todas esas calles existieran en 1936. Se conservan
  puntos, banda, sector e identificadores de evidencia.
- `tools/geo/calles-historicas.json`: once trazados verificados en los planos de 1772 y
  de 1936. Se conservan anclajes, píxeles originales y notas; IDs con prefijo `recuperado:`.
- `docs/puentes-guaire-calce.json`: los seis cruces del Guaire calzados para #272, con lo
  que **cada plano** dibuja (`tools/red-vial-puentes.mjs`). IDs con prefijo `puente:`.
- `tools/geo/referencias/vialidad-posterior-1946.json`: las vías posteriores a 1946 por segmento
  y etapa, con una fuente por afirmación, sin ejes ni geometría de OSM. Cada una dice qué
  calle la precedía, como dato separado.

Salida de `node tools/red-vial.mjs auditar`:

| Año | Tramos | Inferidos | Sin medir | Pendientes | Ausentes | Contradicciones |
|---|---:|---:|---:|---:|---:|---:|
| 1772 | 449 | 0 | 33 | 194 | 30 | 0 |
| 1843 | 0 | 1 | 5 | 670 | 29 | 0 |
| 1889 | 2 | 18 | 2 | 653 | 29 | 0 |
| 1911 | 3 | 114 | 4 | 552 | 33 | 3 |
| 1936 | 14 | 50 | 11 | 602 | 29 | 1 |
| 1946 | 0 | 48 | 10 | 619 | 29 | 0 |

Son conteos de registros, no calles únicas ni kilómetros: los once trazados
recuperados pueden coincidir espacialmente con partes de la referencia extensa.
No se concatenan en producción sin resolver identidad, nudos y duplicados espaciales.
Los 29 segmentos posteriores a 1946 del catálogo ([`vialidad-posterior-1946.md`](vialidad-posterior-1946.md))
salen como ausentes en los seis cortes; la carretera vieja de La Guaira (1845), solo en 1772. En 1843 aparece en obras (columna adicional del comando).
En 1889 las dos trazas del Gran Ferrocarril también figuran en obras, antes de la apertura de 1890.

### Qué acredita cada plano en los cruces del Guaire

| Cruce | 1889 (Mestre) | 1911 (Razetti) | 1936 (DCN) | 1946 (DCN, fotos) |
|---|---|---|---|---|
| Sur 5 | Tramo; sin rótulo (n.º 14) | Tramo; «de Hierro» (n.º II) | Sin medir; «Puente de Hierro», 8 m | Sin lectura |
| Sur 7 | Tramo; sin rótulo (n.º 15) | Tramo; «Sucre» (n.º I) | Sin medir; «Puente Sucre», 9,8 m | Sin lectura |
| Sur 4 | Sin lectura | Dudoso; «Dolores» (n.º IV) | Tramo; «Puente Dolores» | Sin medir; «Puente Soublette», 19,5 m |
| Avenida Sur | Sin lectura | Dudoso; «Restaurador» (n.º III) | Sin medir; «Puente Restaurador», 7 m | Sin medir; «Puente Restaurador», 19,6 m |
| Av. 19 de Diciembre | Sin lectura | Dudoso; «19 de Diciembre» (n.º VI) | Sin medir; «Puente 9 de Diciembre», 11 m | Sin medir; «Puente 9 de Diciembre», 12,5 m |
| Sur 14 | Sin lectura | **Ausente**: el plano no dibuja puente | Sin medir; «Puente Ayacucho», 11,5 m | Sin medir; «Puente Ayacucho», 12 m |

«Tramo»: el plano deja leer las dos cabezas. «Sin medir»: dibuja una calzada continua con
su rótulo, sin cabezas; queda un punto del eje para ubicarlo. «Dudoso»: el plano de 1911
dibuja el cruce más lejos del de 1936 que el error máximo de su propio calce (19,84 m), y
la etapa guarda esa contradicción como pendiente en vez de elegir una de las dos posiciones.
«Sin lectura»: el calce de #272 no leyó ese plano para ese cruce; no es una ausencia.
Los anchos son los de la calzada que dibuja cada plano; el error de cada etapa es el p90
del calce de su plano (12,93 m en 1889, 12,04 m en 1911, 3,53 m en 1946) o la lectura a
ojo sobre el plano base (±1 m en 1936). El nombre de 1889 queda en `null`: la leyenda
numerada de Mestre no está transcrita en el calce.

No se usan las posiciones «adoptadas» con las que se instalaron los modelos de los
puentes: son una decisión de montaje, no la lectura de un plano.

### Lo que sigue sin cobertura

- **1843 tiene dieciséis enlaces del damero leídos directamente en Jesurún y la salida de Candelaria.** Falta digitalizar el resto del dibujo.
  Una prueba exploratoria de esta tarea, sin código versionado, comparó los 438 ejes
  medibles de 1772 con las 361 unidades aprobadas de `tools/geo/referencias/1843-manzanas.json`:
  148 ejes entran más de 5 m en alguna unidad y solo 78 corren libres entre dos de ellas.
  Los dos calces discrepan más que el ancho de una calle, así que esa comparación **no
  sirve para inferir** la red de 1843 y no se registró ninguna etapa con ella.
- **1889, 1911 y 1946** incluyen los [corredores de transporte](corredores.md). Sus calles siguen pendientes.
- **1936** tiene los once trazados recuperados y los cruces y corredores medidos. El resto de la red del
  plano base no está en el registro: el sitio la dibuja con el propio plano.
- **Ningún tramo importado de 1772 lleva nombre de época ni ancho**: las referencias de
  1772 no transcriben rótulos, y ningún plano da un ancho de calle que se haya medido.
- Las manzanas de 1911 del sitio se agrupan por las caras de la red clasificada de 1936
  (`docs/retiro-epocas.md` § 1911): no son una prueba independiente de las calles de 1911.

## Completar una época e integrar

1. Leer la ficha del plano y sus restricciones. Digitalizar ejes sobre el documento
   de la época, conservando coordenadas originales, transformación y error.
2. Añadir la etapa con su ficha de evidencias completa. Distinguir trazado abierto,
   proyecto, obras y fecha de ensanche; no usar la inauguración de una avenida
   como fecha de inexistencia de la calle que la precedió.
3. Revisar topología, duplicados, conexión de extremos y anchos documentados.
   El validador de esquema no sustituye esta inspección cartográfica.
4. Comparar en las seis épocas, con las reglas de construcción y los corredores
   libres. Incorporar por separado la lectura al pipeline/runtime con tests y
   capturas. Mantener las redes actuales mientras la cobertura esté incompleta.
5. Regenerar datos y publicar por el flujo de releases solo tras esa integración.

## Fuentes

| Corte | Documento | Fecha del documento | Representa | Licencia en su ficha |
|---|---|---|---|---|
| 1772 | [«Exato mapa de la ciudad de Caracas», AGI vía PARES](https://pares.cultura.gob.es/ParesBusquedas20/catalogo/description/26112) | 1772 | 1772 | Dominio público por antigüedad; imagen de PARES |
| 1843 | [Jesurún, facsímil de Müller i Stapler, NYPL vía Commons](https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas_(NYPL_b13925947-5382478).tiff) | Desconocida | 1843 | Dominio público (Commons) |
| 1889 | [Mestre, BnF vía Commons](https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg) | 1889 | 1889 | Dominio público (Commons) |
| 1911 | [Razetti, Princeton](https://maps.princeton.edu/catalog/princeton-05741v14j) | 1911 | 1911 | Sin derechos conocidos |
| 1936 | [DCN, Internet Archive](https://archive.org/details/WCWdb_18053) | 1936 | 1936 (fotografiado en marzo) | Sin establecer |
| 1946 | [DCN, Internet Archive](https://archive.org/details/WCWdb_18051) | 1946–1950 («[1950?]») | 1946 (fotografías) | Sin establecer |

Las licencias se conservan en `fuentes/mapas/`; no se incorpora ni redistribuye ningún
escaneo nuevo. Las medidas y los nombres de los cruces vienen de
[`puentes-guaire-calce.md`](puentes-guaire-calce.md) y
[`puentes-guaire-calce-cruces.md`](puentes-guaire-calce-cruces.md). Las fuentes de fechas
modernas están enlazadas una por una en el JSON; su contenido e imágenes se consultan, no
se redistribuyen.

## Calles del damero de Jesurún

Se leyó una cuadrícula de 24 intersecciones (cuatro filas A–D de norte a sur, seis columnas de oeste a este) en el facsímil georreferenciado, sobre la doble línea de calle alrededor de la plaza. La posición se expresa en píxeles del mosaico de 1936 usado por el visor. El calce de 57 controles arroja un error p90 de 18,27 m. El facsímil representa 1843 y su fecha de impresión se desconoce. [Facsímil digitalizado por la NYPL](https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas_(NYPL_b13925947-5382478).tiff).

De 38 segmentos entre intersecciones vecinas, 16 (1.966 m) tienen el eje libre de los polígonos del censo de manzanas aprobado. Los otros 22 atraviesan una o más unidades del mismo censo. En el registro del corte de 1843 se exportan solo los 16, con su fuente y su incertidumbre. Ninguno se extrapola a las calles de otra época. Se conserva el ancho físico desconocido.

La rejilla de colisiones del paquete de la ciudad agrega otra comprobación: de los 16 segmentos, cinco también están libres por el eje y sus dos laterales a 2 m del centro, muestreados cada 2 m. Esos cinco los dibuja el suelo del visor, empedrados y de pared a pared, como las demás calles del casco ([firmes de 1843 y 1889](firmes-1843-1889.md)); en su eje no se ponen árboles. No se eliminan casas para dar paso a los otros once. Los cruces compartidos conservan las mismas coordenadas en ambos segmentos.

| Tramos que se dibujan | Tramos reservados en el registro por colisiones en el visor |
| --- | --- |
| B4–B5, C4–D4, C5–D5, D1–D2 y D2–D3 | A1–A2, A1–B1, A2–B2, A3–B3, A4–A5, B2–B3, B3–B4, B4–C4, B5–C5, C2–C3 y D3–D4 |

## Incorporar los candidatos de las dos hojas de 1936

`node tools/red-vial.mjs auditar --ejes-1936` lee el archivo de núcleos del paquete descargado. Para revisar un tramo se puede exportar la red ampliada con `node tools/red-vial.mjs exportar .cache/red-vial --ejes-1936`. Sin la opción sigue disponible el registro curado aunque falten los datos pesados.

La clasificación automática del trazado actual contra el mosaico de [la primera hoja](../fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1/ficha.json) y [la segunda](../fuentes/mapas/1936-archiveorg-caracas-dcn-hoja2/ficha.json) aporta 2388 candidatos en el paquete del 22 de diciembre de 2026. En el corte de 1936 se pasa de 57 a 2445 inferidos. Los 14 tramos documentados se conservan. Un eje puede coincidir con un tramo leído a mano. No se deben sumar los largos de las dos listas como kilómetros de calles distintas.

Cada identificador `eje36:` se deriva de la polilínea sin depender del sentido ni del orden del archivo. Si cambia el dibujo, cambia la identidad. Para cruzarlo con el informe de alineación se guarda `C1936-N` y la huella del archivo de tramos en la procedencia. Se desconocen el nombre de época, el ancho real y el error individual. Los 4 m reservados para la calzada en el generador son un margen de trabajo. Los candidatos quedan pendientes en los otros cinco cortes hasta cotejarlos con sus respectivos planos.

### Extremos de los ejes clasificados

Con la opción `--ejes-1936`, la auditoría cuenta nudos que comparten extremo dos o más ejes distintos. La exportación escribe también `extremos-1936.json` con la huella de los tramos de origen. Usar un directorio nuevo para cada exportación. Se enumeran los anillos, los extremos que tocan el interior de otro eje en planta y los que quedan libres. Para cada extremo libre se identifica el eje ajeno más cercano y la distancia a su polilínea en metros. Si hay empate se conserva el primero del paquete. No se parten las calles ni se asignan conexiones por proximidad. Los cruces entre interiores de dos polilíneas quedan fuera de este recuento.

En el paquete del 22 de diciembre de 2026 y al repetir con los ejes de la plaza y San Francisco del #997 resultaron 1.429 nudos compartidos, ocho anillos y 826 extremos libres, sin contactos exactos de un extremo solitario con otra línea. De los 826, tres están a medio metro o menos de otro eje, cinco a un metro o menos y 16 a cinco metros o menos. Por ejemplo, el extremo (6595,8 px, 6985,1 px) de C1936-672 pasa a unos 0,20 m de C1936-677. Estas distancias miden el dibujo. Una separación puede corresponder al límite de la hoja, a un callejón, a una diferencia de nivel o a un error de trazado. Cada posible enlace necesita cotejo con la fuente antes de cambiar la red.
