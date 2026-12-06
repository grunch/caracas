# El Mercado de Ganados de San Martín (#598)

El hito `mercado-ganados` (`src/hitos/datos/mercado-ganados.js`), su marca (`src/mercado-ganados-datos.js`) y su
ficha (`src/mercado-ganados-fichas.js`). Las lecturas en píxeles, en `docs/mercado-ganados-georreferencia.json`; los
recortes y las capturas, en `docs/capturas/mercado-ganados-598/`.

## Lo que dice cada fuente

| Fecha | Hecho | Fuente | Cotejo |
|---|---|---|---|
| 1889 | «32 Escuela de artes y oficios», «33 Mercado de ganados», «34 Matadero»: el 33 es el solar sin color de la manzana del 32, al sur del bloque rosado; la calle lo separa del 34 | plano de Mestre (`fuentes/mapas/1889-bnf-mestre`), recortes `leyenda-1889.png` y `plano-1889-calzado.webp` (en rojo, el recinto leído; en verde, las manzanas del modelo en 1889) | leído en el original y en el calzado |
| 1911 | El mismo solar sin número: un círculo rojo (edificio público) de unos 15 m en el medio y la parte este gris (edificada); al sur, «45 Antiguo Matadero» | plano de Razetti, `plano-1911-calzado.webp` | leído en el calzado; no se modela |
| 1916 | La demolición del Matadero de San Martín para el Nuevo Circo | [Fundación Arquitectura y Ciudad](https://fundaayc.com/2016/04/11/1916-demolicion-del-matadero-de-san-martin/) | leído el 6-12-2026: **no menciona el mercado** |
| 1936 | Un jardín geométrico rotulado «San Martín», al norte del Nuevo Circo y al sur del Liceo Andrés Bello | plano DCN, `plano-1936.webp` | leído en el mosaico; no se modela |

Lo que el issue citaba y no se pudo cotejar:

- La tesis de Orlando Marín Castañeda (UCV) en academia.edu (proyecto radial con pabellón central de 1883–86, un
  plano de 1906, «antiguo mercado» o La Playa en 1917): el sitio responde 403 a la lectura automática. Nada de eso
  entra en el modelo ni en la ficha como hecho; la ficha lo menciona como algo que no se pudo consultar.

## Qué se levanta

Solo en 1889 (`nace: 3`, `muere: 4`): el solar como **suelo de tierra a ras** (`sueloDeCapa`, `TIERRA`), de
12.514 m², sin cercas, corrales, bebederos ni pabellón, que Mestre no dibuja. Es transitable. Quita las casas
genéricas y los árboles de su recinto (`suprime`, `sinArboles`, `solarCompleto`), partido en dos piezas convexas por
la esquina sureste del 32 (el recinto es cóncavo ahí).

La calle que separa el 33 del 34 queda libre: entre el recinto y el del hito `matadero-san-martin` hay más de 10 m
(test). No se cruza con la Escuela de Artes y Oficios (`san-lazaro`) ni con el matadero en 1889.

Decisiones sin fuente (aplicadas, como pide el responsable):

- **Solo suelo.** El issue pide no extruir el terreno como edificio y dejar cercas y corrales para un segundo paso
  con fuente; el plano solo da el solar.
- **No se prolonga a 1911.** Razetti dibuja el círculo rojo sin número y sin entrada en la leyenda: puede ser el
  pabellón del mercado, pero no lo dice. Queda como lectura.
- **La plaza de 1936 no se hace aquí.** El issue la deja para una segunda fase, con su propia planta de jardín.

## R13: por qué el hito no lleva planta

Medido con `tools/geo/hitos_manzanas.py` (vía `tools/hitos-manzanas.mjs`) contra el informe de
`fuentes/derivados/retiro1889` (del 5-12-2026), con el recinto como planta:

| Época | Manzana | Área | Bajo el recinto | Clase | Ocupación | Decisión |
|---|---|---|---|---|---|---|
| 1889 | `V1772-38013-0-0` | 4.582 m² | 48,7 % | grande | 48,7 % | retirar |
| 1889 | `U1843-0277-A0` | 4.131 m² | 8,1 % | roce | 94,1 % (con `san-lazaro`) | retirar (ya la retira `san-lazaro`) |

Retirar `V1772-38013-0-0` en 1889 tendría un costo fuera de 1889: una manzana retirada vuelve en la época siguiente
**sin casas ni árboles** (`tools/hitos-manzanas-lib.mjs`, `devolverManzanas`), y Razetti dibuja edificada en 1911 la
parte este de esa cuadra. Por eso el hito no lleva `planta` (como los caminos de 1889 y las reservas de El Silencio):
los pasos de retiro no lo miden y la manzana se conserva; las casas que caen en el solar se quitan igual, solo en
1889, por `suprime`. El resultado en 1889 es el mismo que pide R13 (ninguna casa sobre el recinto), sin vaciar la
cuadra en 1911.

**Límite:** la parte de `V1772-38013-0-0` fuera del solar (bajo el 32) queda como la deja `san-lazaro`.

## Lo que no se sabe

- Cómo era el mercado por dentro: cercas, corrales, cobertizos, pabellón.
- Desde cuándo y hasta cuándo funcionó; qué es el círculo rojo de 1911.
- Si la plaza San Martín de 1936 ocupa el mismo solar entero o solo una parte.
