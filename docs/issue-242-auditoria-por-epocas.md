# Cierre de la auditoría por épocas (#242) y estado del índice (#397)

Las dos tablas de los issues paraguas **#242** (auditoría del 26-11-2026) y **#397** (índice del 28-11-2026)
decían lo que era cierto el día que se escribieron. Este documento las coteja **contra el código y los datos**
de hoy, para que el cierre de #242 y lo que queda de #397 no se decidan de memoria.

- **Código medido:** `origin/main` [`1bc80d4`](https://github.com/grunch/caracas/commit/1bc80d40299aa844b77f4a16567521a2bca89650).
- **Datos medidos:** release `datos-2026-12-01-1bc80d4` (140 archivos en `public/`, 19.576 techos y 114.076 árboles).
- **Base de la auditoría, para comparar:** [`bc51344`](https://github.com/grunch/caracas/commit/bc51344f11d9319c3c056c9889f4af519bf47d0a).

Lo que **no** es: no es una auditoría nueva. No se volvió a leer ningún plano, no se revisó parcela por parcela
y no se verificó de nuevo ningún dato histórico de los issues hijos. Es un cotejo de inventario y de estado.

## Cómo se midió (reproducible)

```sh
# inventario de hitos, marcas y fichas
node --input-type=module -e '
import { HITOS } from "./src/hitos/datos/index.js"
import { MARCAS } from "./src/marcas-datos.js"
import { FICHAS } from "./src/fichas-datos.js"
console.log(HITOS.length, MARCAS.length, Object.keys(FICHAS).length)'

# las marcas de edificio que siguen sin hito, con su límite R9 registrado
node -e 'for (const a of [1772,1843,1889,1911,1936,1946]) {
  const j = require("./specs/reglas/limites-" + a + ".json")
  console.log(a, j.marcas.filter((l) => l.tipo === "hito pendiente").map((l) => l.elemento).join(" ")) }'

# estado real de cada issue hijo, y de cada PR que se cita
gh issue list --state all --limit 600 --json number,state,title
gh pr list --state all --limit 600 --json number,state,title
```

Los 69 PR que este documento cita como fusionados se comprobaron uno por uno contra esa lista: los 69 están
`MERGED`.

El mismo inventario en la base de la auditoría: `git archive bc51344 src | tar -x -C <carpeta>` y los mismos
comandos ahí (los módulos de `src/hitos/datos/` no importan three.js, así que corren sueltos).

## El inventario, medido

| | Base de la auditoría (`bc51344`, 26-11-2026) | Hoy (`1bc80d4`, 1-12-2026) |
|---|---:|---:|
| Definiciones de hito (`src/hitos/datos/index.js`) | 24 | **74** |
| Marcas (`src/marcas-datos.js`) | 65 | **101** |
| Marcas enlazadas a un hito (`hito:`) | 15 | **59** |
| Marcas **de edificio** sin hito (las que R9 persigue) | 50 sin hito, sin clasificar | **18**, todas con límite registrado |
| Fichas (`src/fichas-datos.js`) | 52 | **97** |

De los 24 hitos de la base, 10 eran partes del conjunto de El Silencio: los monumentos independientes eran 14.
Hoy son 74 definiciones, con los mismos 10 de El Silencio dentro.

**La tabla «Inventario completo de las marcas actuales» de #242 queda superada.** Una tabla congelada de 65
filas en el cuerpo de un issue no sobrevive a 36 marcas y 50 hitos nuevos en cinco días. El inventario vivo son
`src/marcas-datos.js` y `src/hitos/datos/index.js`, y la mitad que importaba de esa tabla —«marca sin hito
arquitectónico propio»— hoy la comprueba un test en cada PR: `tests/unit/limites-r9.test.js` falla si una marca
de edificio se queda sin hito **y** sin su límite «hito pendiente» en `specs/reglas/limites-<año>.json`.

### Las 18 marcas de edificio que siguen sin volumen

Por época, tal como las registran los archivos de límites (una `×` es una época en que la marca vive sin hito):

| Marca | 1772 | 1843 | 1889 | 1911 | 1936 | 1946 | Seguimiento |
|---|:-:|:-:|:-:|:-:|:-:|:-:|---|
| `casa-jesuitas` | × | × | × | × | × | × | #381 (cerrado, sin volumen) |
| `casa-miranda` | × | × | × | × | × | × | #379 (cerrado, sin volumen) |
| `casa-conde-san-javier` | × | × | × | × | | | #380 (cerrado, sin volumen) |
| `capilla-paguita` | | | × | × | × | × | #342 (cerrado, sin volumen) |
| `teatro-caracas` | | | × | × | | | #256 (cerrado, sin volumen) |
| `cano-amarillo` | | | × | × | × | × | #273 (abierto) |
| `fc-central` | | | × | × | × | × | #273 (abierto) |
| `hotel-klindt` | | | | × | × | × | #373 (cerrado) → **#434** |
| `museo-boliviano` | | | | × | × | × | #367 (cerrado) → **#434** |
| `banco-venezuela` | | | | × | × | × | #260 (cerrado, sin volumen) |
| `palo-grande` | | | | × | × | × | #273 (abierto) |
| `villa-julia` | | | | × | × | × | #376 (cerrado, sin volumen) |
| `villa-zoila` | | | | × | × | × | #370 (cerrado) → **#452** |
| `teatro-ayacucho` | | | | | × | × | #374 (cerrado, sin volumen) |
| `teatro-principal` | | | | | × | × | #256 (cerrado, sin volumen) |
| `colegio-la-salle-tienda-honda` | | | | | × | × | #358 (cerrado, sin volumen) |
| `liceo-andres-bello` | | | | | × | × | #267 (abierto) |
| `quinta-las-acacias` | | | | | × | × | #377 (cerrado) → **#452** |

«Sin volumen» no es un olvido: en catorce de los dieciocho casos el límite registrado dice que **ningún plano
del catálogo dibuja la huella** y que no hay medidas publicadas. Eso está en cada entrada de
`specs/reglas/limites-<año>.json`, con la ventana de píxeles donde se buscó.

## #242: el registro de tareas, contra la realidad

Estado real de las 37 tareas del registro. «Qué entró» es lo medido en el código, no lo que prometía el issue.

| Issue | Estado | Qué entró, medido | Qué queda |
|---|---|---|---|
| #243 Candelaria | ✅ cerrado | hito `candelaria` 1772–1946 (T82.CA, PR #314) | — |
| #244 La Merced | ✅ cerrado | hito `las-mercedes` 1889–1946 (T82.LM, PR #316) | 1772 y 1843 sin edificio **por decisión declarada** (sin fuente de la planta conventual) |
| #245 San Jacinto | 🔄 abierto | hitos `san-jacinto` (1772, 1843), `solar-mercado-san-jacinto` (1889) y `mercado-san-jacinto` (1911–1946) (T82.SJ, PR #322); mecanismos 1–3 del generador (`T82.SH`, `T82.PZ` y el tercero, que el PR #478 está renombrando a `T82.CL` para deshacer un código repetido, #476) | cuerpo sur del mercado, la plaza (`plaza-venezolano` sigue sin hito), la manzana por época, ninguna foto |
| #246 San Pablo | 🔄 abierto | hito `san-pablo` 1772–1843, 0 vértices desde 1889 (T82.SP, PR #317) | la marca del templo sigue siendo la del teatro (`teatro-municipal`); Hospital Real y Hospicio de la Caridad no existen |
| #247 Casa de los Bolívar | ✅ cerrado | hito `casa-natal` 1772–1946, una fachada por época (T82.CN, PR #319) | — |
| #248 Cuartel San Carlos | ✅ cerrado | hito `san-carlos` 1889–1946 (T82.CSC, PR #318) | 1843 sin edificio **por decisión declarada** (en ruinas) |
| #249 Hospital Vargas | ✅ cerrado | hito `hospital-vargas` 1889–1946 (T42.92, PR #236, #289, #306) | sucesor **#435**: los anexos de 1939 con fuente primaria |
| #250 Cementerios | 🔄 abierto | hitos `hijos-de-dios` y `cementerio-sur` 1889–1946 (T82.HD, PR #287, #307, #403; T42.100, PR #234, #288); la presencia de Hijos de Dios desde 1889 ya está corregida | huella georreferenciada en lugar del núcleo esquemático; Hijos de Dios idéntico en las cuatro épocas; ninguna foto |
| #251 El Calvario | ✅ cerrado | hitos `capilla-lourdes` (1889–1946) y `arco-federacion` (1911–1946) (T82.CAL, PR #328) | sucesor **#436**: paseo, terrazas, caminos, escalinata y estatuas |
| #252 Palacio Municipal y Santa Rosa | ✅ cerrado | hito `palacio-municipal` 1911–1946; las tres marcas `seminario`, `concejo` y `justicia` se unieron en una con nombres por época (T82.PM, PR #321) | sin geometría antes de 1911, declarado |
| #253 San Mauricio / Santa Capilla | ✅ cerrado | hitos `san-mauricio` (1772, 1843) y `santa-capilla` por etapas (T82.SC, PR #320) | — |
| #254 San Francisco / Universidad | 🔄 abierto | hitos `convento-san-francisco` (1772, 1843) y `universidad` rehecho con patios y torre (T82.CF, PR #323; T82.CF2, PR #409) | interior conventual sin fuente; arquerías, escalinata y estatua; **dos decisiones del responsable** (la plazuela de San Francisco como `plaza`, los 8 m de la fachada del #323) |
| #255 Carmelitas | ✅ cerrado | hitos `carmelitas`, `carmelitas-celdas` (1772, 1843) y `correos` (1936, 1946) (T82.CC, PR #326) | — |
| #256 Teatros | ✅ cerrado | hito `teatro-nacional` 1911–1946 (T82.TE, PR #327) | `teatro-caracas` y `teatro-principal` quedan con marca, ficha y límite R9: **sin volumen por falta de fuente**, declarado |
| #257 Circos | ✅ cerrado | `circo-metropolitano` 1911 y 1936 —**no 1946**— y `nuevo-circo` 1936–1946 (T82.NC, T82.CM, T82.CM.V; PR #283, #284, #308, #315) | — |
| #258 La Rotunda / La Concordia | ✅ cerrado | `rotunda` (1889, 1911), `solar-rotunda` (1936) y `concordia` (1946) (T82.RC, PR #285, #309) | — |
| #259 Templos parroquiales | ✅ cerrado | `santa-rosalia` 1843–, `san-juan` 1889–, `san-jose` 1911–, `san-agustin` 1936– (T82.SA, PR #286; T82.TP, PR #299) | — |
| #260 Gobernación, Fomento y Banco | ✅ cerrado | hitos `gobernacion` y `fomento` 1936–1946 (T82.CV, PR #329) | `banco-venezuela` y `museo-boliviano` con marca y límite R9, sin volumen; sucesor **#434** |
| #261 Bellas Artes y Ciencias | ✅ cerrado | hitos `bellas-artes` (1936–1946) y `museo-ciencias` (1946) (T82.MU, PR #330) | pórticos y columnas sin modelar, sin foto con licencia |
| #262 Quinta Anauco | ✅ cerrado | hito `quinta-anauco` 1843–1946 (T82.QA, PR #399) | huerta, anexo y «pabellón de la Marquesa» sin fuente |
| #263 Maternidad | ✅ cerrado | hito `maternidad` solo en 1946 (T82.MA, PR #332) | — |
| #264 Ciudad Universitaria | ✅ cerrado | `docs/issue-264-ciudad-universitaria.md`; marca `ciudad-universitaria` (1946, clase sector) | — |
| #265 Parques | 🔄 abierto | hito `parque-carabobo` como suelo propio 1889–1946 (T82.PQ, PR #401) | `los-caobos` sin hito (marca de clase `espacio`); 1.554 vértices iguales en las cuatro épocas: faltan las reformas de 1911 y 1924 y la fuente de Narváez |
| #266 El Paraíso | 🔄 abierto | hito `hipodromo` 1911–1946, los dos óvalos (T82.HP, PR #402) | **los monumentos no tienen ni marca** (La India, Washington): la mitad del issue; tribunas, caballerizas y accesos |
| #267 Equipamientos sin modelo | 🔄 abierto | atlas de los 32 equipamientos de la leyenda de 1843 (T82.EQ, PR #405) y hito `escuela-musica` 1936–1946 (T82.EM, PR #463) | las nueve correcciones propuestas sin aplicar; letras O, Q, l, m, n, ñ, p, r, u sin buscar; Liceo Andrés Bello sin hito ni ficha; `viaducto-union` y `plaza-henry-clay` sin ficha |
| #268 Trinidad y Plaza Bolívar | ✅ cerrado | PR #296 y `docs/issue-268-trinidad-plaza.md`; `plaza-bolivar` con nombres por época (Plaza Mayor en 1772) | — |
| #269 Vialidad histórica | 🔄 abierto | registro vial temporal offline con ficha de evidencias por etapa (T82.P1.RED, PR #282, #303) | 1843 sin ningún tramo; 1889, 1911, 1936 y 1946 sin digitalizar; ningún tramo con ancho ni nombre de época; el sitio sigue cargando solo las calles de 1772 |
| #270 Caminos y alcabalas | 🔄 abierto | `docs/caminos-avenidas-evidencia.md` y `docs/evidencias/caminos-avenidas.json` (PR #311) | sin geometría de ningún camino ni alcabala |
| #271 Puentes de quebrada | 🔄 abierto | `docs/puentes-quebradas-evidencia.md` (PR #313) | **ninguno existe como hito ni como marca**: solo están `catuche`, `caroata` y `anauco`, que son los cauces (clase `accidente`) |
| #272 Puentes del Guaire | 🔄 abierto | hitos `puente-hierro`, `puente-sucre`, `puente-dolores`, `puente-restaurador` (T82.P1.PUENTES, PR #281, #292, #294, #295, #300) | **en 1946 no queda ningún puente del Guaire vivo**; siete marcas de puente de clase `obra-vial` sin hito; el desajuste genérico «la marca vive más que su hito» ya tiene casa en **#480** y **#447** |
| #273 Ferrocarriles | 🔄 abierto | dossier de evidencias (PR #312) | `cano-amarillo`, `palo-grande` y `fc-central` con marca y límite R9, sin hito; sin trazas, patios ni cocheras |
| #274 Tranvías | 🔄 abierto | `docs/rieles-evidencia.md` (PR #312) | **ni hito, ni marca, ni una polilínea de riel** en todo `src/` |
| #275 Avenidas Sucre y San Martín | 🔄 abierto | `docs/caminos-avenidas-evidencia.md` (PR #311) | ninguna marca de la avenida Sucre, San Martín, Nueva Caracas, España ni la plaza de Catia |
| #276 Avenida Bolívar en 1946 | ✅ cerrado | `docs/issue-276-avenida-bolivar.md` | — |
| #277 Avenidas posteriores a 1946 | 🔄 abierto | `docs/vialidad-posterior-1946.md`, catálogo por segmento con cita por afirmación y tests de ausencia en las seis épocas (T82.P1.RED, PR #303) | revisión a ojo de los tramos; nada de la capa Hoy modelado |
| #278 Autopistas y Cota Mil | ✅ cerrado | inventario y controles de ausencia dentro de T82.P1.RED (PR #303) | — |
| #279 Expansión oriental de 1946 | ✅ cerrado | `docs/issue-279-expansion-oriental.md` | — |

**Resumen:** 22 cerradas, 15 abiertas (#245, #246, #250, #254, #265, #266, #267, #269, #270, #271, #272, #273,
#274, #275, #277). Seis issues nuevos nacieron de tareas cerradas y llevan su resto: **#434** (volumen del Museo
Boliviano y del Hotel Klindt), **#435** (anexos del Hospital Vargas), **#436** (el paseo de El Calvario),
**#437** (planta de la Cuadra de Bolívar), **#452** (volumen de Las Acacias y Villa Zoila) y **#453** (los
edificios rayados del plano de 1936 que el generador no levanta).

### Las seis correcciones de mayor prioridad de #242

| Corrección | Estado medido |
|---|---|
| Metropolitano: ausente en 1911, permanencia indebida en 1946 | **resuelta**: el hito vive en 1911 y 1936 y muere antes de 1946 (#257) |
| Hijos de Dios: cierre al uso no es demolición | **resuelta en la presencia**: el hito vive de 1889 a 1946 (#250 sigue abierto por la huella) |
| Rotunda: mes de demolición contra el corte de marzo de 1936 | **resuelta**: inicio de la demolición el 11-04-1936 en la ficha; `rotunda` hasta 1911, `solar-rotunda` en 1936 (#258) |
| Desacoplar nombre de Plaza Bolívar, jardín y estatua | **resuelta**: nombres por época en la marca (#268) |
| 1946: separar proyectos de obras ejecutadas | **resuelta** en lo documentado (#276, #264) |
| Que la geometría moderna no determine calles históricas | **parcial**: el registro vial temporal existe y hay tests de ausencia (#278), pero #269 y #277 siguen abiertos |

## #397: el índice, contra la realidad

De los 64 issues (#333–#396), **19 están cerrados y 45 siguen abiertos**. Lo que entró por los cerrados:

| Entró con hito propio | Entró con marca y ficha, **sin volumen** |
|---|---|
| #335 `san-felipe-neri` (1772, 1843) · #336 `templo-masonico` (1889–1946) · #354 `instituto-anatomico` (1911–1946) · #364 `mercado-san-pablo` (solo 1889) · #369 `cuadra-bolivar` (1843–1946) · #372 `hotel-avila` (1946) · #396 `plaza-republica-paraiso` (1911–1946) | #342 `capilla-paguita` · #358 `colegio-la-salle-tienda-honda` · #367 `museo-boliviano` · #370 `villa-zoila` · #373 `hotel-klindt` · #374 `teatro-ayacucho` · #376 `villa-julia` · #377 `quinta-las-acacias` · #379 `casa-miranda` · #380 `casa-conde-san-javier` · #381 `casa-jesuitas` · #395 `plaza-19-de-abril` |

Son 7 hitos y 12 marcas sin volumen: 19 issues cerrados, uno por fila. Once de las doce marcas son de edificio
y llevan su límite R9 registrado, con su dossier en `docs/` y la ventana de píxeles donde se buscó la huella; la
duodécima, `plaza-19-de-abril`, es de clase `espacio`, a la que R9 no alcanza.

**Los 45 abiertos no tienen nada en el código.** `src/hitos/datos/index.js` cita el issue de cada hito nuevo en
un comentario, y de los #333–#396 solo cita los siete de la columna izquierda. Las columnas ● ◐ ○ ? — · de la
matriz de #397 siguen siendo **propuestas**: no se volvieron a verificar aquí.

### Lo que #397 todavía carga, y que no vive en ningún hijo

> **Actualización del 4-12-2026:** las tres cosas de esta lista tienen destino en
> [`issue-397-indice-faltantes.md`](issue-397-indice-faltantes.md), que pone además la matriz al día (los 64 issues
> están cerrados). La fecha del 5-7-1936 del Instituto Anticanceroso **sí** está en el artículo de Soto: se cotejó
> textualmente, y la ficha del plano de Sosa ya registra los indicios.

1. **La fecha del plano de Sosa.** `fuentes/mapas/1935-uwm-agsl-caracas-monumental-sosa/ficha.json` sigue con
   `"año": 1935` y sus `notas` no registran los indicios de que sea posterior. La cautela sí se propagó a donde
   se usa: `specs/reglas/limites-1936.json` y `-1946.json`, `docs/teatro-ayacucho-integracion.md`,
   `docs/colegio-la-salle-integracion.md` y `docs/casas-coloniales-centro-georreferencia.json` dicen todos que
   es «una vista pictórica de fecha insegura» y **no se usa para medir ni para ubicar**. Falta la ficha.
   De los dos enlaces del hallazgo, revisados el 1-12-2026: el de la Fundación Arquitectura y Ciudad carga y
   dice textualmente «es inaugurado por el presidente Eleazar López Contreras el día 5 de julio, el Cuerpo
   Central de Bomberos» (el año 1937 sale del encabezado de la entrada, no de la frase); el de la Revista de la
   Sociedad Venezolana de Historia de la Medicina carga, pero **la fecha del 5-7-1936 del Instituto
   Anticanceroso no se pudo confirmar textualmente** en la parte leída. Quedó anotado así en #397.
2. **La tabla «Candidatos sin issue propio: evidencia insuficiente»** (13 filas). Ninguna se promovió ni se
   descartó con un motivo escrito. Dos se movieron solas: la «Casona Ibarra» quedó parcialmente cubierta por la
   marca `hacienda-ibarra` (1936, clase sector) de #264, y el solar del Cuartel El Mamey, por #359.
3. **La lista «En las leyendas y sin investigar todavía»** (una veintena de nombres de las leyendas de 1889,
   1911 y Sosa). Sin triar.

## Desajustes encontrados

1. **El inventario de 65 filas de #242 está superado** por 36 marcas y 50 hitos nuevos (arriba).
2. **De las 38 filas que decían «marca sin hito arquitectónico propio», 27 ya tienen hito.** Son
   `arco-federacion`, `gobernacion`, `carmelitas`, `correos`, `escuela-musica`, `san-jacinto`, `casa-natal`,
   `teatro-nacional`, `circo-metropolitano`, `rotunda`, `santa-rosalia`, `san-juan`, `san-agustin`,
   `nuevo-circo`, `parque-carabobo`, `puente-hierro`, `puente-sucre`, `las-mercedes`, `san-carlos`,
   `hospital-vargas`, `hijos-de-dios`, `san-jose`, `hotel-majestic`, `cementerio-sur`, `hipodromo`,
   `candelaria` y `bellas-artes`. Es decir: **más de dos tercios de esa columna estaban al revés**.
   Las 11 que siguen sin hito son `calvario`, `plaza-venezolano`, `plaza-henry-clay`, `viaducto-union` y
   `los-caobos` —que son espacio y obra vial, clases que R9 no alcanza— y seis de edificio: `teatro-caracas`,
   `banco-venezuela`, `liceo-andres-bello`, `cano-amarillo`, `palo-grande` y `fc-central`.
3. **Tres marcas del inventario ya no existen**: `seminario`, `concejo` y `justicia` se unieron en
   `palacio-municipal`, con sus nombres por época (#252).
4. **Cuatro tareas abiertas tienen trabajo entregado** y siguen abiertas a propósito, por lo que falta, no por
   olvido: #245, #250, #265 y #266 ya tienen su hito principal en pie.
5. **Cuatro tareas cerradas no entregaron volumen**, y es una decisión declarada, no un descuido: #244 (1772 y
   1843), #248 (1843), #256 (Caracas y Principal) y #260 (Banco de Venezuela).
6. **La vida de cuatro hitos de puente es más corta que la de su marca** (`puente-hierro` muere antes de 1946;
   `puente-sucre`, `puente-dolores` y `puente-restaurador`, antes de 1936), así que en 1946 no hay ningún
   puente del Guaire a la vista. Es el patrón genérico de **#480** y **#447**, y la mitad de **#272**.
7. **El plan decía que #374 seguía abierto** (fila `T82.TA`); se cerró el 1-12-2026. Se corrige donde se toque
   esa fila, no aquí.
8. **`tests/e2e/capturas-epocas.mjs` no saca las capturas de las seis épocas tal como está.** Tres defectos, los
   tres medidos acá. El tercero es el grave: no falla, miente.
   - **Sin `?planos`, muere a los 120 s sin escribir ni una captura.** Hace `goto(`${url}?capture&sinintro`)`, y
     el plano de cada época solo se carga con ese parámetro (`src/main.js:372`:
     `params.has('planos') ? planoDeEpoca(…) : null`). Sin él `uPlanoA` se queda en `SIN_PLANO`, un `DataTexture`
     de 1 × 1 cuya imagen no tiene `.src`, así que la espera de su línea 35 no puede cumplirse nunca. Medido: con
     `?planos`, la textura es un `HTMLImageElement` con `src = …/plano/1772/medio.webp`; sin él, un `DataTexture`
     sin `src`.
   - **Con `?planos` y la ciudad ya levantada, la textura tampoco llega dentro de los 120 s que el script
     espera**, y entonces el script muere. Eso es lo observado, en dos corridas; **no** es que el plano quede
     vacío para siempre: `traer()` (`src/planos.js`) instala la textura cuando la carga termina, llama a
     `poner()` y pide otro cuadro, aunque haya perdido la carrera contra `ESPERA_PLANO_MS` de `src/main.js`,
     que no cancela nada. Es lentitud, no un plano perdido: con la ciudad entera sobre SwiftShader el hilo
     principal va tan cargado que la decodificación tarda más que la espera del script. Por qué exactamente
     pasa de 120 s no se midió. Basta con esperar más, reintentar, o pedir los seis planos **antes** de
     levantar la ciudad: así la respuesta queda en la caché del navegador y después llegan en segundos, que es
     lo que se hizo acá.
   - **El año de cada captura está corrido una época.** Toma los años de
     `#epocas .años button:not(.andar)` y llama a `lineaDeTiempo.elegir(i)` con el lugar del botón, pero 1578
     está oculto (#95): el botón 0 es 1772, mientras que `elegir` y `uEpocaA` cuentan desde `AÑOS_DE_EPOCA`, donde
     1772 es la época 1. Medido con una copia del mismo bucle: la captura rotulada **1843** salió con
     `uEpocaA === 1` —o sea 1772— y con `plano/1772/medio.webp` debajo. Y 1946 (época 6) no se captura nunca,
     porque el bucle salta `i === 0` y llega hasta `i === 5`, que es la época 5: 1936.
   Las capturas de este cierre se sacaron con un script propio, fuera del repo, que pone `?planos`, saca el
   índice de época de `AÑOS_DE_EPOCA` y precarga las texturas. El arreglo del script del repo no entra acá: es
   código y pide su prueba a mano.

## Límites de este cotejo

- No es una auditoría: no se leyó ningún plano, no se midió ninguna huella y no se verificó ningún dato
  histórico de los issues hijos. El estado de cada hijo abierto se tomó de su propio comentario «Qué falta,
  medido», que a su vez se midió sobre `7b369bea` (antepasado de `1bc80d4`).
- Las columnas de época de la matriz de #397 no se volvieron a comprobar: siguen siendo propuestas.
- Los indicios sobre la fecha del plano de Sosa (el sello «RECEIVED OCT 25 1937» y los dos edificios de su
  leyenda) **no se volvieron a comprobar** sobre el escaneo en esta pasada: quedan como los dejó #397.
- Las capturas de `docs/capturas/auditoria-epocas-242/` las sacó un script con Chromium headless y SwiftShader;
  no reemplazan la revisión de una persona.
