# Índice de los edificios, casas, plazas y monumentos que faltaban (#397): estado al 4-12-2026

El [issue #397](https://github.com/grunch/caracas/issues/397) abrió 64 issues (#333–#396) el 28-11-2026, con una
matriz de épocas propuesta para cada uno, y dejó tres cosas que no vivían en ningún hijo: la fecha del plano de
Sosa, doce candidatos sin issue propio y una lista de entradas de leyenda sin investigar. Este documento pone la
matriz al día **contra el código** y da destino a las tres.

- **Código medido:** `origin/main` [`97070ea8`](https://github.com/grunch/caracas/commit/97070ea8), después de
  fusionar los PR #494–#528.
- **Planos leídos para este documento** (el 4-12-2026, sobre los escaneos originales del checkout): las leyendas
  de Mestre (1889), Razetti (1911) y Sosa, el sello de la copia de Sosa y, en el plano de 1889 calzado, el
  rótulo del cementerio de la Concepción. Lo que no se leyó lo dice cada fila.
- **Lo que no es:** no se modeló nada, no se abrieron issues nuevos y no se revisaron los dossiers de los 64
  hijos más allá de lo que se cita.

## Cómo se midió (reproducible)

```sh
# en un checkout de origin/main con node_modules: épocas vivas de cada hito (vértices) y de cada marca
node --input-type=module -e '
import { HITOS, construirHitos } from "./src/hitos.js"
import { MARCAS } from "./src/marcas-datos.js"
import { normalizarMarcas, vivaEn } from "./src/marcas.js"
import { crearCoords } from "./src/coords.js"
const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
const datos = construirHitos(HITOS, coords), marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
const vivos = (id, e) => datos.rangos.filter((r) => r.id === id).reduce((n, { desde, hasta }) => {
  for (let i = desde; i < hasta; i++) { const [a, b] = [datos.vidas[2 * i], datos.vidas[2 * i + 1]]; if (a <= e && !(b && b <= e)) n++ }
  return n }, 0)
for (const id of process.argv.slice(1)) console.log(id, [1, 2, 3, 4, 5, 6].map((e) => vivos(id, e)).join("/"),
  [1, 2, 3, 4, 5, 6].map((e) => (marcas.find((m) => m.id === id) && vivaEn(marcas.find((m) => m.id === id), e) ? 1 : 0)).join(""))
' convento-dominicas san-lazaro hospital-psiquiatrico

# los límites R9 «hito pendiente» de cada época
node -e 'for (const a of [1772,1843,1889,1911,1936,1946]) { const j = require("./specs/reglas/limites-" + a + ".json")
  console.log(a, j.marcas.filter((l) => l.tipo === "hito pendiente").map((l) => l.elemento).join(" ")) }'

# el estado de los 64 issues y el PR que cerró cada uno
gh api --paginate "repos/grunch/caracas/issues?state=all&per_page=100" --jq ".[] | select(.number >= 333 and .number <= 396) | [.number, .state, .state_reason] | @tsv"
```

## El resultado, en corto

**Los 64 issues están cerrados.** 58 por un PR fusionado y 6 como límite documentado (#340, #346, #357, #359,
#382, #383). De los 58:

- **44 dejaron geometría**: 32 con volumen de edificio y 12 de suelo (las diez plazas de #386–#394 y #396, y las
  huellas del hipódromo y del circo de 1889, #365 y #366).
- **14 quedaron como marca con ficha y sin volumen** (#342, #358, #367, #370, #373, #374, #376–#381, #384 y #395).
  Trece son marcas de edificio y llevan su límite R9 «hito pendiente» en `specs/reglas/limites-<año>.json` en
  cada época en que viven, que es lo que vigila `tests/unit/limites-r9.test.js`; la decimocuarta,
  `plaza-19-de-abril`, es de clase `espacio`, a la que R9 no alcanza.

Además, cinco hitos tienen épocas en que **solo vive la marca**, cada una con su límite R9: el Asilo de Huérfanos
en 1889 (`asilo-huerfanos-1889`), el Manicomio de Catia en 1911 y 1936 (`hospital-psiquiatrico`), y el Asilo de
Mendigos de Cotiza, el Museo Boliviano de Pajaritos y el Palacio de Educación en 1936, cuando estaban en obras.

## Matriz por época

**Propuesta** son las columnas del 28-11-2026, sin tocar (1772, 1843, 1889, 1911, 1936, 1946): ● debe aparecer ·
◐ en obras o por etapas · ○ por continuidad · ? dudoso · — no debe aparecer · · sin evidencia. **En el código** es
lo medido el 4-12-2026, en el mismo orden de épocas: ▲ hito con geometría (volumen o suelo) · ◆ marca sin hito ·
· nada. **Diferencias** solo dice algo donde el código se aparta de la propuesta o donde hay un límite.

| Issue | Propuesta | En el código | Ids | Cierre | Diferencias y límites |
|---|:-:|:-:|---|---|---|
| #333 Convento de Dominicas: ubicar e identificar el convento de la letra D de 1843 | ·●···· | ·▲···· | `convento-dominicas` | PR #521 |  |
| #334 San Lázaro: hospital, iglesia y casona colonial (luego Artes y Oficios y Liceo Andrés Bello) | ●●●●●○ | ·▲▲▲▲▲ | `san-lazaro` | PR #521 | 1772 sin nada: el plano de 1772 pone el símbolo de iglesia y un recinto abierto donde iría la casona (`src/hitos/datos/san-lazaro.js`). |
| #335 Oratorio de San Felipe Neri: el antecedente de Santa Teresa en 1772 y 1843 | ●●———— | ▲▲···· | `san-felipe-neri` | PR #456 |  |
| #336 Gran Templo Masónico: incorporar el edificio de Jesuitas a Maturín (1889–1946) | ——●○●○ | ··▲▲▲▲ | `templo-masonico` | PR #455 |  |
| #337 Iglesia del Corazón de Jesús: capilla de 1892 y su ampliación | ——◐○●○ | ··▲▲▲▲ | `corazon-de-jesus` | PR #494 |  |
| #338 María Auxiliadora y Colegio Salesiano de Sarría (1911–1946) | ———●●○ | ···▲▲▲ | `maria-auxiliadora` | PR #506 |  |
| #339 Santuario Nacional Expiatorio: representar las obras por etapas (1911–1946) | ———◐◐◐ | ·····▲ | `santuario-expiatorio` | PR #521 | 1911 y 1936 sin nada: en 1936 la obra estaba parada y el plano la raya en rojo; se levanta solo la de 1946, sin torre ni cimborrio (`docs/religiosos-integracion.md`). |
| #340 Iglesia de Santa Rosa de Lima de Quebrada Honda (1911–1946) | ···●●○ | ······ | — | límite (#495) | Sin planta medible en los planos de 1911 ni 1936; haría falta calzar el de Razetti de 1919, que la trae en su leyenda. |
| #341 Iglesia de la Inmaculada Concepción de Palo Grande (hoy Lourdes de San Martín) | ————◐○ | ····▲▲ | `lourdes-san-martin` | PR #495 |  |
| #342 Capilla de Pagüita (El Calvario de 1884): incorporar la capilla de la colina | ——●●●? | ··◆◆◆◆ | `capilla-paguita` (marca) | PR #457 | Sin volumen, con límite R9 de 1889 a 1946. |
| #343 Santuario San José del Ávila: conjunto de 1936 y templo reconstruido en los años 40 | ——?·●● | ····▲▲ | `san-jose-del-avila` | PR #507 |  |
| #344 Seminario de Sabana del Blanco: edificio de La Pastora (1936–1946) | ————○○ | ····▲▲ | `seminario-sabana-blanco` | PR #511 |  |
| #345 Academia Militar de La Planicie (hoy Cuartel de la Montaña): modelar el edificio de 1906 | ———●○○ | ···▲▲▲ | `academia-militar` | PR #511 |  |
| #346 Observatorio Cajigal: el edificio original con cúpula (1911–1946) | ——·●●○ | ······ | — | límite (#511) | Sin planta: en 1936 el edificio cae sobre la juntura de las dos hojas; sin marca, para no abrir otro límite R9. |
| #347 Cuartel Central de Bomberos de la plaza López (1946) | —————● | ·····▲ | `bomberos-plaza-lopez` | PR #511 |  |
| #348 Casa Nacional de Beneficencia, entre Mercedes y Salas (1889–1936) | ——●●●· | ··▲▲▲· | `casa-beneficencia` | PR #509 |  |
| #349 Asilo de Huérfanos: sedes y casa de La Pastora (1889–1946) | ——?●○○ | ··◆▲▲▲ | `asilo-huerfanos-1889` (marca), `asilo-huerfanos` | PR #509 | En 1889 solo la marca de la primera sede (`asilo-huerfanos-1889`, con límite R9); la casa de La Pastora, con volumen desde 1911. |
| #350 Hospital de Nuestra Señora de la Caridad para mujeres, junto a San Pablo (1772–1889) | ●○●——— | ▲▲▲··· | `hospital-caridad` | PR #498 |  |
| #351 Hospital Civil para hombres de la esquina del Hoyo (1843–1889) | —●●?·· | ·▲▲··· | `hospital-civil-hoyo` | PR #498 | La propuesta dudaba de 1911: el código no lo pone. |
| #352 Hospital Linares, luego Militar y de la Cruz Roja: un solo edificio (1911–1946) | ———●●● | ···▲▲▲ | `hospital-linares` | PR #498 |  |
| #353 Manicomio de Catia y Hospital Psiquiátrico de Villanueva (1889–1946) | ——?●◐● | ···◆◆▲ | `hospital-psiquiatrico` | PR #509 | Marca desde 1911 (Manicomio de Catia), volumen solo en 1946; límites R9 en 1911 y 1936. |
| #354 Instituto Anatómico de la esquina de San Lorenzo (1911–1946) | ———●○○ | ···▲▲▲ | `instituto-anatomico` | PR #408 |  |
| #355 Asilo de Mendigos de Cotiza (1936 en obras, 1946) | ————◐● | ····◆▲ | `asilo-mendigos-cotiza` | PR #509 | En 1936, en obras: solo la marca, con límite R9; volumen en 1946. |
| #356 Colegio San José de Tarbes de El Paraíso (1911–1946) | ——?●○○ | ···▲▲▲ | `colegio-tarbes-1911`, `colegio-tarbes` | PR #512 | Volumen desde 1911; dos marcas, la de la sede de 1911 y la de 1936, las dos sobre el hito. |
| #357 Colegio San Ignacio del centro: casas de 1936 y edificio de 1940 en Mijares | ————●● | ······ | — | límite (#512) | Los planos calzados no dan una forma medible (`docs/educacion-georreferencia.json`). |
| #358 Colegio La Salle de Tienda Honda (1936–1946) | ————●● | ····◆◆ | `colegio-la-salle-tienda-honda` (marca) | PR #415 |  |
| #359 Escuela Gran Colombia de Villanueva, sobre el Cuartel El Mamey (1946) | —————● | ······ | — | límite (#512) | Los planos calzados no dan una forma medible (`docs/educacion-georreferencia.json`). |
| #360 Liceo Fermín Toro de Cipriano Domínguez (1946) | —————? | ·····▲ | `liceo-fermin-toro` | PR #512 | La propuesta dudaba de 1946: entró con la planta del plano de 1946. |
| #361 Matadero viejo de San Martín (1889–1911) | ··●●—— | ··▲▲·· | `matadero-san-martin` | PR #500 |  |
| #362 Matadero de El Empedrado: el complejo industrial de 1902 (1911) | ———●·· | ···▲·· | `matadero-empedrado` | PR #500 |  |
| #363 Cervecería Nacional (Cervecería Caracas) de la avenida Este (1911–1946) | ———●●○ | ···▲·· | `cerveceria-nacional` | PR #500 | Solo en 1911: desde 1936 el plano no rotula la fábrica (el «Cervecería» de 1936 es el nombre de la esquina) y nadie fija qué edificios eran suyos. |
| #364 Mercado de San Pablo, junto al Teatro Municipal (1889) | ——●——— | ··▲··· | `mercado-san-pablo` | PR #411 |  |
| #365 Hipódromo del plano de 1889, al noreste de San Bernardino | ——●··· | ··▲··· | `hipodromo-1889` | PR #515 |  |
| #366 Circo de Puente Nuevo: el anillo del plano de 1889 | ——●··· | ··▲··· | `circo-puente-nuevo` | PR #515 |  |
| #367 Biblioteca Nacional y Museo Boliviano, al norte de la Plaza Bolívar (1911–1946) | ———●○○ | ···◆◆◆ | `museo-boliviano` (marca) | PR #428 | Sin volumen, con límite R9 en las tres épocas; el volumen se cerró como límite en #434. |
| #368 Museo Boliviano de Pajaritos, de Villanueva (1936 en obras, 1946) | ————◐● | ····◆▲ | `museo-pajaritos` | PR #518 | En 1936, en obras: solo la marca, con límite R9; volumen en 1946. |
| #369 Cuadra de Bolívar: la casa de campo junto al Guaire | ?○○○○○ | ·▲▲▲▲▲ | `cuadra-bolivar` | PR #426 | 1772 sin nada: la casa campestre es posterior a 1786. |
| #370 Villa Zoila de El Paraíso (1911–1946) | ———○○○ | ···◆◆◆ | `villa-zoila` (marca) | PR #450 | Sin volumen, con límite R9; el volumen se cerró como límite en #452. |
| #371 Quinta Santa Inés de Caño Amarillo (1889–1946) | ——●○○○ | ··▲▲▲▲ | `villa-santa-ines` | PR #513 |  |
| #372 Hotel Ávila de San Bernardino (1946) | —————● | ·····▲ | `hotel-avila` | PR #414 |  |
| #373 Hotel Klindt / Edificio Washington de la esquina de La Torre (1911–1946) | ——·●○○ | ···◆◆◆ | `hotel-klindt` (marca) | PR #427 | Sin volumen, con límite R9; el volumen se cerró como límite en #434. |
| #374 Teatro Ayacucho del boulevard oeste del Capitolio (1936–1946) | ————●● | ····◆◆ | `teatro-ayacucho` (marca) | PR #413 | Sin volumen, con límite R9 en 1936 y 1946. |
| #375 Palacio de Educación Nacional de la esquina del Conde (1936 en obras, 1946) | ————◐● | ····◆▲ | `palacio-educacion` | PR #512 | En 1936, en obras: solo la marca, con límite R9; volumen en 1946. |
| #376 Villa Julia, la casa de hierro de El Paraíso (1911–1946) | ———○○○ | ···◆◆◆ | `villa-julia` (marca) | PR #449 | Sin volumen, con límite R9. |
| #377 Quinta Las Acacias (Boulton) de El Paraíso (1911–1946) | ———?○○ | ····◆◆ | `quinta-las-acacias` (marca) | PR #451 | Sin volumen, con límite R9; el volumen se cerró como límite en #452. |
| #378 Casas de Llaguno y de Vegas (Colegio Chaves), entre Carmelitas y Llaguno | ?●●●●● | ·◆◆◆◆◆ | `colegio-chaves` (marca) | PR #513 | Sin volumen, con límite R9 de 1843 a 1946. |
| #379 Casa de la familia de Francisco de Miranda en Padre Sierra (1772–1946) | ●○○○○○ | ◆◆◆◆◆◆ | `casa-miranda` (marca) | PR #461 | Sin volumen, con límite R9 en las seis épocas. |
| #380 Casa del Conde de San Javier, esquina del Conde (1772–1911) | ●○●●?— | ◆◆◆◆·· | `casa-conde-san-javier` (marca) | PR #462 | Sin volumen, con límite R9 de 1772 a 1911; la propuesta dudaba de 1936 y el código no lo pone. |
| #381 Casa de los Jesuitas o Casa Mendoza, de Veroes a Jesuitas (1772–1946) | ●●○○○○ | ◆◆◆◆◆◆ | `casa-jesuitas` (marca) | PR #460 | Sin volumen, con límite R9 en las seis épocas. |
| #382 Casa y taller de Arturo Michelena en La Pastora (1911–1946) | ———●○○ | ······ | — | límite (#513) | Se sabe la esquina de Urapal, no el ángulo: una marca en un ángulo elegido sin fuente desinformaría. |
| #383 Solar y casa de Andrés Bello en Las Mercedes (identidad por resolver) | ·????? | ······ | — | límite (#513) | La identidad de la casa no está resuelta; falta Boulton, *El solar caraqueño de Andrés Bello* (1978), que no está en línea. |
| #384 Casa del Vínculo, en el ángulo sureste de Las Gradillas | ?○○○○? | ·◆◆▲▲▲ | `casa-vinculo` | PR #513, #1055 | Volumen desde 1911, con las fotos de su fachada; en 1843 y 1889 solo la marca, con límite R9. |
| #385 Casona Anauco Arriba de San Bernardino (no es la Quinta Anauco) | ?○○○○○ | ·▲▲▲▲▲ | `anauco-arriba` | PR #513 |  |
| #386 Plaza del Panteón y Parque Miranda, con la estatua de Miranda | ··●●○· | ··▲▲▲▲ | `plaza-panteon` | PR #501 | La propuesta no miró 1946 (·): el suelo sigue en 1946. |
| #387 Plaza La Pastora (José Félix Ribas): jardín y busto de 1911 | ··●●●· | ··▲▲▲▲ | `plaza-la-pastora` | PR #501 | La propuesta no miró 1946 (·): el suelo sigue en 1946. |
| #388 Plaza de La Candelaria: pilastras, pilas y estatua de Monagas por épocas | ●●●●●· | ▲▲▲▲▲▲ | `plaza-candelaria` | PR #501 | La propuesta no miró 1946 (·): el suelo sigue en 1946. |
| #389 Plaza Capuchinos (Abril, «27 de Abril», Zamora): fuentes y estatua | ●○●●●○ | ·▲▲▲▲▲ | `plaza-capuchinos` | PR #505 | 1772 sin nada: el espacio está abierto en el plano de 1772, pero sin forma de plaza. |
| #390 Plaza Washington del centro, junto a Santa Teresa (1889–1911) | ——●●·· | ··▲▲▲▲ | `plaza-washington` | PR #505 | En 1936 y 1946 el mismo suelo sigue como Plaza Henry Clay (marca `plaza-henry-clay`, sin hito propio). |
| #391 Plaza Falcón o de Las Mercedes y su estatua (1889–1911) | ··●●○· | ··▲▲▲▲ | `plaza-falcon` | PR #505 | La propuesta no miró 1946 (·): el suelo sigue en 1946. |
| #392 Plaza Aclamación / San Lázaro y el grupo de Girardot y Ricaurte | ··●●○· | ··▲▲▲▲ | `plaza-aclamacion` | PR #514 | La propuesta no miró 1946 (·): el suelo sigue en 1946. |
| #393 Plazas del Capitolio y la Universidad: boulevard, plaza Guzmán Blanco y estatuas | —·?●·· | ··▲▲·· | `plaza-guzman-blanco` | PR #514 | Desde 1936 el plano pone ahí una calle, y no se marca. La estatua ecuestre no se levanta (sin medidas). |
| #394 Monumento a Colón en el Golfo Triste: plazas López, Macuro y España | ———●—— | ···▲▲▲ | `plaza-macuro`, `plaza-espana` | PR #514 | El issue era el monumento a Colón de 1911, que no se levanta (sin medidas); las dos plazas siguen como suelo hasta 1946. |
| #395 Plaza 19 de Abril de El Paraíso (hoy Madariaga) y su monumento | ———●○· | ···◆◆◆ | `plaza-19-de-abril` (marca) | PR #416 | Marca de espacio, sin suelo ni monumento, por decisión del responsable. |
| #396 Plaza La República de El Paraíso y la estatua de Páez | ———●○· | ···▲▲▲ | `plaza-republica-paraiso` | PR #454 | La propuesta no miró 1946 (·): el suelo sigue en 1946. |

Las diferencias que quedan son decisiones con su motivo escrito en el código o en el dossier del PR, no omisiones:
donde la propuesta pedía algo (● ◐ ○) y el código no lo pone, la fila dice por qué. Las columnas de la propuesta
**no se volvieron a verificar**: siguen siendo la lectura del 28-11-2026.

## La fecha del plano de Sosa

**Hecho en este PR:** las `notas` de `fuentes/mapas/1935-uwm-agsl-caracas-monumental-sosa/ficha.json` (y su copia
en `fuentes/catalogo.json`) registran los indicios. El `año` sigue en 1935 porque es el dato del catálogo, y la
nota dice que es eso: la signatura de la AGSL es «M-[1935?]», con signo de duda.

Lo comprobado el 4-12-2026 sobre el escaneo original (`original.jp2`, 14.497 × 9.776 px):

| Indicio | Qué se lee | Qué prueba |
|---|---|---|
| Sello de entrada, arriba a la izquierda | «[RE]CEIVED OCT 25 1937» (la R inicial se pierde en el borde) | que la copia llegó a la biblioteca el 25-10-1937: el plano es anterior |
| Anotación a lápiz, abajo a la derecha | «Caracas [193…]», el último dígito dudoso | nada más que la década |
| Leyenda «Clínicas y hospitales» | «10-S.—Instituto Anticanceroso "Dr. Luis Razetti"» | Guillermo Soto, [«Apuntes para la historia médica de los hospitales del Distrito Federal»](https://revista.svhm.org.ve/ediciones/1953/1/art-3/), Revista de la Sociedad Venezolana de Historia de la Medicina 1 (1953), cotejado textualmente: el instituto «se inaugura el 5 de julio de 1936 en una casa situada en la Avenida San Martín». El plano es, muy probablemente, posterior a esa fecha |
| Leyenda «Edificios públicos» | «15-I.—Cuartel de Bomberos», en el cuadro vecino de «14-I.—Plaza López» | la [Fundación Arquitectura y Ciudad](https://fundaayc.com/2025/03/27/1937-inauguracion-del-cuartel-central-de-bomberos/) pone el Cuerpo Central de Bomberos de la Plaza López inaugurado «el día 5 de julio», en una entrada fechada en 1937 (el año sale del encabezado, no de la frase). Indicio más débil: no está probado que no hubiera un cuartel anterior |

Lo más probable, entonces, es un plano de entre julio de 1936 y octubre de 1937, posterior a la época de marzo de
1936 del sitio. No cambia nada en el código: desde antes, `limites-1936.json`, `limites-1946.json` y los dossiers
que lo citan lo tratan como «vista pictórica de fecha insegura» que **no se usa para medir ni para ubicar**.

## Los doce candidatos sin issue propio: destino de cada uno

Ninguno se promovió a issue: los que se pueden medir quedan aquí como **candidatos**, con la fuente y el paso que
falta; los demás se **descartan** con el motivo, y se reabren si aparece lo que se dice.

| Candidato | Destino | Por qué, y con qué fuente |
|---|---|---|
| San Antonio (leyenda de 1843, F) | **En #267** | Sigue como candidata en el atlas de #267 (F en (10990, 5995), certeza baja): falta confirmarla con una ampliación |
| María Auxiliadora de la calle Sur 7 (1911) | **Candidato medible** | Razetti la trae en «Templos»: «(16) María Auxiliadora — S 7», distinta de la (17) de los salesianos, que es el hito `maria-auxiliadora` (#338, PR #506). Falta buscar el (16) en el dibujo |
| Cuarteles de Artillería/Mamey, del Hoyo, del Cuño, de Caballería y La Planta | **Candidatos medibles** los tres de 1911; **descartados** los dos solo de Sosa | Razetti, con dirección: «37 Cuartel del Cuño.—N. 4.—Caja de Agua», «38 Cuartel de Artillería.—S. 4.—Esquina Mamey», «40 Cuartel del Hoyo.—S. 2.—Esquina del Hospital»; Mestre ya trae «14 Cuartel de artillería» en 1889. Caballería (7-S) y La Planta (16-S) solo están en la leyenda de Sosa, que no se usa para ubicar. El solar del Mamey en 1946 se cerró como límite en #359 |
| Hospital Militar de Poleo (1938) | **Descartado** | Fechas contradictorias (`docs/hospitales-integracion.md`: «hasta 1931, cuando fue mudado a la esquina de Poleo», contra el Hospital Militar todavía en el antiguo Hospital Linares en 1934) y sin forma; solo tocaría 1946 |
| Degredo (1911) y Hospital de la Providencia | **Candidatos por ubicar** | Razetti, «Hospitales»: «h — Providencia — O 8» e «i — Degredo — al S. O.». No se buscaron las letras en el dibujo; #334 deja el Degredo como otro solar, distinto de San Lázaro |
| Instituto Anticanceroso (casa de la avenida San Martín) | **Descartado** | Una casa reutilizada, no un edificio propio (Soto, 1953: «en una casa situada en la Avenida San Martín, donde estuvo antes la Dirección de Sanidad Nacional»), inaugurada el 5-7-1936, después de la época de 1936; para 1946 no consta que siguiera ahí |
| Teatro Calcaño, Teatro Circo Olimpia y Teatro Bolívar | **Candidatos medibles** los dos de 1911; **descartado** el Bolívar | Razetti, «Teatros y locales de espectáculos»: «Teatro Calcaño.—E. 6.—Camejo á Colón» y «Teatro Circo Olimpia.—S. 4.—Reducto á Glorieta». El Bolívar (2-H) solo está en Sosa |
| Palacio del Centenario / Exposición de 1883 | **Corrección lista** | La leyenda de Mestre dice «4 Palacio del Centenario». La fuente del hito `universidad` (`src/hitos/datos/universidad.js`) dice que «el número 4 rotula otro cuerpo junto a La Bolsa, cuyo nombre no se leyó porque la leyenda de Mestre no está transcrita»: ya se puede escribir el nombre. #254 está cerrado |
| Casona Ibarra | **Descartado como edificio** | Solo «siglo XVIII», sin forma; queda la marca de sector `hacienda-ibarra` (1936–1946, #264) |
| Casas de la Misericordia, de José Gregorio Hernández, de Las Madrices, de la Sociedad Patriótica, de Teresa de la Parra, de Antonio L. Guzmán, de la Guipuzcoana y de Ribas o Mijares | **Descartadas** | Sin ubicación precisa, sin forma o con una sola fuente débil; una marca de edificio sin hito abriría un límite R9 sin huella que ofrecer, como en #382 |
| Quinta Guzmán | **Candidato medible** | Mestre rotula «Quinta Guzman» al oeste del Cuartel San Carlos, y el DCN de 1936 «Quinta Guzmán» en el mismo lado (`docs/san-carlos-integracion.md`): dos planos la nombran |
| Plazas La Sabana, Altagracia, Santa Rosalía, Urdaneta y Palo Grande | **Candidatas medibles** | Pintadas como plazas en las leyendas: Mestre «K la Sabana» (1889); Razetti «V Altagracia — N 4», «W Santa Rosalía — S 1», «A1 La Sabana — N 12», «B1 Redoma Palo Grande — S 8», «E1 Urdaneta — O 2» (1911). Se harían como las de #386–#394: suelo propio |
| Plaza Santa Ana | **Hecha** | Es la Plaza España de #394 (Razetti «D1 Santa Ana — E 1»; hito `plaza-espana`, PR #514) |
| Plazas San Martín, San José, Diego de Lozada, Santa Rosa, Uzlar y Mohedano | **Descartadas por ahora** | Solo en la leyenda de Sosa (17-M, 14-E, 4-H, 22-J, 5-Z, 20-K): se reabren si un plano medible las dibuja |
| Estatuas de Guzmán Blanco | **Hecho** | Las trató #393 (PR #514): la ficha de `plaza-guzman-blanco` dice que la estatua ecuestre no se levanta, por falta de medidas |

## Las entradas de leyenda sin investigar: triadas

Todas caen dentro de la hoja de 1936; ninguna se descarta por quedar fuera del área modelada.

| Entrada | Plano y lectura | Destino |
|---|---|---|
| Escuela Politécnica | Mestre, «44 Escuela Politécnica»: bloque rosado (edificio público) en la esquina de El Mamey, junto a «Oeste 16» | **Candidato medible** |
| Gasómetro | Mestre, «31 Gasómetro»: un círculo en un solar junto a la esquina de Castán, al lado de «30» (la cárcel) | **Candidato medible** |
| Mercado de ganados | Mestre, «33 Mercado de ganados»: el solar abierto entre la Escuela de artes y oficios (32, hoy el hito `san-lazaro`) y el matadero (34, el hito `matadero-san-martin`), en la esquina de San Martín | **Candidato medible**, como suelo |
| Instituto de los territorios federales, hidroterapia, alumbrado eléctrico | Mestre, «27», «27 bis Hydrothérapie», «25 bis Alumbrado eléctrico» | **Por ubicar**: no se buscaron los números en el dibujo |
| Oficinas públicas en casas (1889) | Mestre, «10 Correos», «11 Telégrafo», «12 Mrio. de Fomento Imprenta nacional», «13 Mrio. de Obras Públicas», «16 Registro público», «17 Comandancia de armas», «18 Mrio. de Hacienda» | **Por ubicar**; `correos` ya es marca, con límite R9 en 1889. Las demás, solo si el dibujo las separa como bloque propio |
| Cementerio de la Concepción | Mestre, «a la Concepción»: sobre el plano de 1889 calzado, el rótulo «Cementerio de la Concepcion» y la letra a caen en el recinto de tres campos donde está el ancla del hito `hijos-de-dios` (8620, 3670) | **Hecho**: es el cementerio de los Hijos de Dios, y su marca ya cita «cementerio a, Concepción» |
| Cementerios Alemán y Británico | Mestre, «b Alemán» y «c Británico»: dos recintos de borde verde junto a la esquina de Dolores (8132, 9095 en el mosaico de 1936, del diccionario de esquinas); Razetti, «r Alemanes — O 18» y «q Ingleses — O 18» | **Candidatos medibles** |
| Cementerio de Canónigos | Razetti, «p Canónigos — N 3» | **Por ubicar** en el dibujo |
| Escuela Modelo, colegios nacionales | Razetti, «29 Escuela Modelo.—O. 14, esquina Echezuría», «30 Colegio Nacional de Varones.—S. 1, esquina Colón á Cruz Verde», «31 Colegio Nacional de Niñas.—E. 2.—Dr. Paúl á Salvador de León» | **Candidatos medibles**, con dirección: falta buscar el número en el dibujo |
| Salón Apolo | Razetti, «Salón Apolo.—S. 4.—Mercaderes á San Pablo» | **Candidato medible**, con dirección |
| Teatro Coliseo, cine El Dorado, frontón, estadios, clubes, hoteles Royal y Madrid, pasajes | Solo Sosa: «15-L Teatro Coliseo», «18-P Cine "El Dorado"», «20-L Frontón "Jai-Alai"», «19-O Estadium San Agustín», «10-Y Estadium Escolar», «6-I Estadium Nacional», «12-Y Club Alemán», «12-H Club Venezuela», «9-I Club Paraíso», «13-I Hotel Royal», «13-J Hotel Madrid», «13-K Pasaje Ramella», «12-J Pasaje Capitolio» | **Descartados de este índice**: Sosa no se usa para ubicar. Se reabren si el DCN de 1936 o el de 1946 los rotula |

## Qué queda, y dónde

- Los **candidatos medibles** de las dos tablas de arriba, cada uno con su fuente. Abrirles issue o no lo decide
  el responsable; ninguno se implementó aquí.
- La **corrección de texto** de la fuente de `universidad` («4 Palacio del Centenario»).
- Lo que #267 sigue cargando (letras sin buscar, recortes, persistencias, el Viaducto Unión): está en
  [`issue-267-equipamientos.md`](issue-267-equipamientos.md).
