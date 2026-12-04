# La Biblioteca Nacional y el Museo Boliviano, al norte de la Plaza Bolívar (#367)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #367](https://github.com/grunch/caracas/issues/367). En `main` (`1845edf8`) no existía nada suyo: ni
«biblioteca» ni «boliviano» como marca o ficha. El edificio aparecía de pasada en el dossier de #260
(`docs/civiles-1935-integracion.md`), que lo nombra «el museo de Chataing (luego Biblioteca, Museo Boliviano
y Prefectura)» y avisa de que **no es parte del Palacio de la Gobernación y no se dibuja**.

## Actualización de #368 (4-12-2026): la mudanza ya tiene fuente

Lo que abajo figura como «sin fuente» sobre la salida del museo **ya no lo es**: la nota de la Fundación
Arquitectura y Ciudad «1936• Inauguración de la nueva sede del Museo Boliviano» (20-3-2018,
<https://fundaayc.com/2018/03/20/1936-inauguracion-de-la-nueva-sede-del-museo-boliviano/>) cuenta que el 19 de
abril de 1936 López Contreras inauguró la sede nueva de Pajaritos, de Villanueva, y llama a este edificio
«La vieja sede de la institución al norte de la Plaza Bolívar». En marzo de 1936 el museo sigue aquí, así que la
marca dice «Museo Boliviano» en 1911 y 1936, y **«Antiguo Museo Boliviano» en 1946**; la ficha de 1936 y 1946 lo
cuenta con su fuente. El uso del edificio después de la mudanza sigue sin fuente con fecha (solo consta que más
tarde fue Prefectura). La sede de Pajaritos está en [`museo-pajaritos-integracion.md`](museo-pajaritos-integracion.md).
Las tablas y decisiones de abajo se dejan como se escribieron para #367 y #430.

## Qué se hizo y qué no

**No se instala modelo 3D.** El issue lo pide en 1911, 1936 y 1946, y el edificio existía (y según la
Fundación Arquitectura y Ciudad «aún se conserva»), pero **ningún plano del catálogo separa su huella de la
de sus vecinos del frente norte** y **no hay estudio en `grunch/miraflores`**. Lo que sí entra:

- una **marca** «Museo Boliviano» en 1911, 1936 y 1946, en el segmento del frente norte inmediatamente al
  este del solar del Palacio de la Gobernación (#260);
- su **ficha** por época, con las dos plantas, el autor, el constructor, la inauguración del 24 de junio de
  1911 y las contradicciones de origen;
- este documento y [`museo-boliviano-georreferencia.json`](museo-boliviano-georreferencia.json), que dejan
  escrito **dónde se buscó la huella, con qué ventanas y aumentos**, y qué haría falta para modelarla.

Esto **contradice el triaje** del índice #397, que lo dio por «modelable, esfuerzo medio» con «planta en el
plano calzado 1911». La mancha roja de 1911 existe, pero **cubre de corrido el edificio de Correos y este**,
sin separación legible, y el error de calce de ese plano (p90 12 m) es del orden del frente de un edificio
que las propias fuentes llaman «pequeño». Las tres lecturas están abajo.

## Dónde está, y por qué no pisa a #260

La manzana es la del frente norte de la Plaza Bolívar (U1772-0081), entre las esquinas de **Principal**
(8880 · 6719) y **La Torre** (9088 · 6754), 95 m de frente. El Palacio de la Gobernación de 1935, ya modelado
en #260, ocupa el extremo de Principal: su planta va de (8900 · 6672) a (8959 · 6682), (8953 · 6722) y
(8894 · 6713). Las fuentes sitúan el edificio de Chataing **en ese mismo medio frente, pegado al palacio por
el este** («en un segmento del frente asociado a la esquina de Principal»), y el hotel de #373 ocupaba el
cuadrante de La Torre, más al este.

La marca va en (8984 · 6712): **12,5 m al este del borde este de la planta del palacio** y fuera de su
reserva, con un error estimado de ±20 m a lo largo del frente. **Este PR no reserva ningún solar**, así que
no hay nada que coordinar con #260 más allá de no pisar su marca ni su planta, y hay un test que lo
comprueba.

## Por qué no hay huella: las tres lecturas

| Plano | Ventana leída | Qué se ve |
|---|---|---|
| Razetti, **1911** (`fuentes/derivados/1911/calzado.tif`, recorte [1349, 2865]) | x 8830–9160, y 6600–6790 del mosaico, a 5 y 8 aumentos | **Una sola mancha roja** de edificio público de x 8904 a 9024, con una línea negra interior hacia x 9004. No se puede decidir qué parte es la Dirección General de Correos (n.º 14, «Av. O., esquina Principal») y qué parte este edificio (n.º 23). De x 9024 a La Torre la manzana sale gris (los privados no se dibujan). El calce de ese plano tiene rms 6,7 m y p90 12 m: el error es del tamaño del edificio |
| DCN, **1936** (mosaico base) | x 8870–9120, y 6630–6760, a 9 aumentos | El único dibujo de la manzana es el **recuadro rayado del Palacio de la Gobernación** (x 8900–8975, y 6680–6730). De x 8975 al borde este no hay ni una línea: ahí va el rótulo «PALACIO DE LA GOBERNACION» |
| DCN, **1946** (escaneo de 1950, **0,64 m por píxel**, no la copia derivada de 4 m) | 6770–6990 × 4230–4360 de la hoja, a 9 aumentos | **Un único polígono rayado** de unos 39 × 26 m, más largo que el recuadro de 1936 (unos 37 m de frente), **sin división interna**: es el palacio junto con lo contiguo. Coincide con lo que ya decía el dossier de #260 («un recuadro más largo, sin rótulo, que toma también lo vecino») |
| OpenStreetMap (`fuentes/derivados/hoy/osm.json`) | — | Trae calles, no edificios |
| `grunch/miraflores` | — | **No hay estudio** del edificio |

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Plano de Razetti de **1911** (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`) | Leyenda n.º 23: «Museo Boliviano.—Av. O.—Torres á Principal» | Prueba el nombre y el tramo, **no la huella**: la mancha roja va de corrido con la de Correos |
| Fundación Arquitectura y Ciudad, «1911• Inauguración del Museo Boliviano» (firma HVH, 5-6-2016): <https://fundaayc.com/2016/06/05/1911-inauguracion-del-museo-boliviano/> | «situado al Norte de la Plaza Bolívar, entre las esquinas de La Torre y Principal»; «edificio de dos plantas proyectado por el arquitecto Alejandro Chataing Poleo (1873-1928) e inaugurado un año antes»; «en la que fue previamente la sede de la Biblioteca Nacional»; «luego de los correspondientes trabajos de remodelación»; «El 24 de junio el General Juan Vicente Gómez» inauguró el museo; «Este centenario edificio aún se conserva.» | Dos plantas y nada más: **ni fachada, ni vanos, ni techo, ni patio, ni medidas**. «Inaugurado un año antes» de 1911 da 1910, lo que contradice a la nota de 2024 del mismo sitio. No nombra constructor. La única imagen va sin pie, fecha, autor ni licencia |
| Fundación Arquitectura y Ciudad, «1910• Biblioteca Nacional» (firma HVH, 12-10-2013): <https://fundaayc.com/2013/10/12/1910%E2%80%A2-biblioteca-nacional/> | «Se concluye la construcción del edificio para la Biblioteca Nacional»; «proyectado por el arquitecto Alejandro Chataing Poleo (1873-1928) y construido por el ingeniero Luis Briceño Arismendi»; «Esta edificación seria convertida en Sede del “Museo Boliviano” algunos años después»; «ubicado en la parte norte de la Plaza Bolívar, entre las esquinas de Principal y La Torre» | **Ninguna descripción física.** En los comentarios, la propia fundación aclara que no es el edificio contiguo al Palacio de las Academias. Imagen sin pie, fecha, autor ni licencia |
| Fundación Arquitectura y Ciudad, «Algo más sobre la postal n.º 421» (firma ACA, 22-9-2024): <https://fundaayc.com/2024/09/22/algo-mas-sobre-la-postal-no-421/> | «En 1899,» Chataing «diseñaría un pequeño, ecléctico y recargado edificio destinado a albergar el Museo de Historia Natural», «que luego hospedó a la Biblioteca Nacional (1903) y al Museo Bolivariano -o Boliviano- (1911)»; «en un segmento del frente asociado a la esquina de Principal»; «Se producía así, sin ningún tipo de consideración histórica, la primera fragmentación del solar fundacional»; después, «como sede de la Prefectura de Caracas dependiente de la Gobernación del Distrito Federal»; el plan de 1933 de Wallis, Lahalle y Levard proponía «eliminar el edificio de Chataing y el del Gran Hotel Venezuela»; en 1981 el frente norte lo formaban «las para entonces sedes de la Gobernación y de la Prefectura» | **Contradice a las otras dos en el origen** (1899 y Museo de Historia Natural, Biblioteca desde 1903, contra edificio concluido en 1910 para la Biblioteca). Del edificio solo dice «pequeño, ecléctico y recargado»: **ni una medida**. La foto que lo muestra (fig. 4) se acredita a «Gasparini G. y Posani J. P.; *Caracas a través de su arquitectura*, 1969» y a una colección, **sin licencia declarada**: no se usa. El texto se leyó literal hasta el carácter 39.927 de 58.488 (lo cortado es la barra lateral) |
| `docs/civiles-1935-integracion.md` (#260, ya en `main`) | Registra el edificio como «el museo de Chataing (luego Biblioteca, Museo Boliviano y Prefectura): **otro edificio**», que no se dibuja, y que en 1946 el plano trae «un recuadro más largo, sin rótulo, que toma también lo vecino» | Es trabajo propio del repo, no una fuente externa |

Las páginas se leyeron el 29-11-2026 a través de un resumen automático de cada una, con citas breves
limitadas a 125 caracteres; las frases entre comillas se cotejaron contra ese resumen. **Ninguna de las tres páginas declara
licencia ni estado de derechos**, ni de sus textos ni de sus imágenes: por eso de los textos solo se citan
frases breves entre comillas, con autor, título y fecha, y ninguna imagen se usa. El criterio del issue
sobre referencias visuales queda **sin cumplir**.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| h. 1866–1933 | En el mismo frente, al oeste, la Oficina del Telégrafo Nacional, de dos plantas | FAC (2024) | media | lo del palacio (#260) |
| **1899** | Chataing «diseñaría un pequeño, ecléctico y recargado edificio destinado a albergar el Museo de Historia Natural» | FAC (2024), firma ACA | media, **en contradicción** | — |
| 1903 | El edificio «hospedó a la Biblioteca Nacional (1903)» | FAC (2024) | media, **en contradicción** | — |
| **1910** | «Se concluye la construcción del edificio para la Biblioteca Nacional», de Chataing y Luis Briceño Arismendi | FAC (2013), firma HVH | media, **en contradicción** | — |
| 1889 | El plano de Mestre pone aquí «Correos» (10) y «Telégrafo» (11) | Plano de 1889, vía #260 | alta | **sin marca**: el edificio no existe todavía en ninguna de las dos versiones |
| 24-6-1911 | Gómez inaugura el Museo Boliviano, «luego de los correspondientes trabajos de remodelación» | FAC (2016) | media | **la marca nace aquí** |
| 1911 | Leyenda n.º 23, «Museo Boliviano.—Av. O.—Torres á Principal»; la mancha roja no lo separa de Correos | Plano de Razetti de 1911 | alta para el nombre y el tramo | marca y ficha, **sin volumen** |
| 1933–1935 | El proyecto del frente norte proponía «eliminar el edificio de Chataing»; solo se construyó el cuerpo de Principal | FAC (2024) | alta | explica el rótulo de 1936 |
| marzo 1936 | El DCN solo raya el palacio y cubre el resto con su rótulo | Plano DCN de 1936 | alta (que no se ve) | marca y ficha, sin volumen |
| 1936 | **Ninguna fuente consultada dice cuándo salió el museo del edificio**, ni qué uso tuvo después | — | **sin fuente** | las dos dudas, en la ficha y en la marca |
| 1946 | Un único polígono rayado que junta el palacio con lo contiguo | Plano DCN de 1946 (0,64 m/px) | alta (que no separa) | marca y ficha, sin volumen |
| sin fecha | «sede de la Prefectura de Caracas dependiente de la Gobernación del Distrito Federal»; en 1981 seguía siéndolo | FAC (2024) | media, **sin año** | el texto de 1946 y el «hoy» |
| 2016 | «Este centenario edificio aún se conserva.» | FAC (2016) | media | el «hoy» |

## Decisiones interpretativas

1. **Sin volumen.** Las dos plantas están documentadas, pero sin huella no hay dónde apoyarlas, y ninguna
   fuente da una medida en metros. Se marca y se ficha, no se dibuja.
2. **Nace en 1911**, la época en que el plano de Razetti lo rotula con su nombre. Con la cronología de 2024
   el edificio existiría desde 1899 y podría marcarse en 1911 igual; con la de 2013, desde 1910. En las dos
   lecturas, **en 1889 no hay nada que marcar** y en 1911 sí.
3. **El nombre no cambia** en 1936 ni en 1946: **ninguna fuente consultada dice cuándo salió el museo del
   edificio**, ni **qué uso tuvo después** (solo consta, sin fecha, que más tarde fue Prefectura). Antes que
   inventar un rótulo nuevo, o datar una mudanza que no consta, se deja «Museo Boliviano» y las dos dudas van
   en el texto visible de la ficha y en la marca. Que el rótulo siga es además lo coherente con no saber
   cuándo se fue el museo: la versión anterior de este dossier daba la mudanza de 1936 por hecha mientras
   esta misma tabla la registraba sin fuente (#430).
4. **El punto de la marca** es el segmento del frente inmediatamente al este de la planta del palacio de
   #260, metido 12 m en la manzana. Error declarado: ±20 m a lo largo del frente. Un test comprueba que no
   cae dentro de la planta ni de la reserva de #260.
5. **No se usa ninguna fotografía**: ninguna de las tres páginas acredita licencia.

## Contradicciones que quedan abiertas

1. **Origen del edificio: 1899 o 1910.** Las tres notas son del mismo sitio y firmas distintas (ACA y HVH), y
   ninguna cita documento. Coinciden en Chataing y en el museo de 1911. Las dos versiones van en la ficha.
2. **Cuándo salió el museo del edificio, y qué uso tuvo después**: sin fuente ninguno de los dos. Que pasara
   a Prefectura consta sin año.
3. **Destino original**: Museo de Historia Natural (2024) o Biblioteca Nacional (2013 y 2016).

## R13 y R9: las reglas de construcción

**R13 no aplica**: no hay hito ni reserva, así que el PR no cruza ninguna manzana, no retira ninguna y
ninguna vuelve. Se comprobó además, con un test, que la marca no cae dentro de la planta ni de la reserva
del Palacio de la Gobernación (#260), que es el hito vecino en la misma manzana. **Este PR no regenera los
datos publicados.**

**R9 («cada nombre en su lugar») no se cumple, y queda registrada como límite.** La regla pide que la marca
de un edificio en pie caiga sobre su hito o sobre un edificio que lo represente; sin huella separable no hay
hito, así que el rótulo cae sobre las casas genéricas de la manzana del frente norte. El cierre que admite
la propia regla es el límite «hito pendiente», y va registrado por época —con la regla, el elemento, la
evidencia, el motivo, el cierre y la fecha que pide `specs/13-reglas-de-construccion.md` § 2.7, punto 7— en
[`specs/reglas/limites-1911.json`](../specs/reglas/limites-1911.json),
[`limites-1936.json`](../specs/reglas/limites-1936.json) y
[`limites-1946.json`](../specs/reglas/limites-1946.json). El PR #427 (Hotel Klindt), ya fusionado, creó esos
tres archivos para su marca: aquí se añade la segunda entrada de cada año, al lado de la suya.

## Rendimiento

No se añade geometría —**ninguna llamada de dibujo ni un triángulo más**—, pero el texto de la marca y de la
ficha **sí engorda el JS que se baja al abrir**, así que se midió igual. Las cifras de
`tools/rendimiento/presupuesto-build.mjs` en `main` y en la rama van en el PR.

## Qué queda abierto de #367

- **La huella**: haría falta un plano de parcelas o un levantamiento de la manzana del frente norte, o una
  hoja del DCN sin el rótulo encima.
- **Una vista con licencia**: la fotografía existe (fig. 4 de la nota de 2024), pero viene de un libro de
  1969 y de una colección privada, sin licencia declarada.
- **Medidas**: frente, fondo y altura; solo consta «dos plantas» y «pequeño».
- **El origen** (1899 o 1910) y **el uso después de 1936**.
- La prueba a mano de una persona.
