# El Hotel Klindt / Edificio Washington, la esquina de La Torre (#373)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #373](https://github.com/grunch/caracas/issues/373). En `main` (`1845edf8`) no existía nada suyo: ni
«klindt», ni «washington» como edificio, ni marca ni ficha en el frente norte de la Plaza Bolívar aparte del
Palacio de la Gobernación (#260).

## Qué se hizo y qué no

**No se instala modelo 3D.** El issue lo pide en 1911, 1936 y 1946, y el edificio existía (de finales del
siglo XIX hasta 1957 o 1967), pero **ningún plano del catálogo dibuja su huella** y **no hay estudio en
`grunch/miraflores`**. Las reglas del repo («no dibujar lo que no tenga fuente»; «si no hay estudio con
fuentes, no instales modelo: documenta qué falta») mandan parar aquí. Lo que sí entra:

- una **marca** en 1911, 1936 y 1946, en el cuadrante noroeste del cruce de La Torre, que **cambia de nombre**:
  «Hotel Klindt» en 1911 y «Edificio Washington» en 1936 y 1946;
- su **ficha** por época, con los tres pisos, los cuatro locales de abajo, la escalera y los balcones sobre la
  plaza que describe la fuente, y las fechas en discordia;
- este documento y [`hotel-klindt-georreferencia.json`](hotel-klindt-georreferencia.json), que dejan escrito
  **dónde se buscó la huella, con qué ventanas y aumentos**, y qué haría falta para modelarla.

Esto **contradice el triaje** del índice #397, que lo dio por «modelable, esfuerzo medio» contando con que
había «planta en los planos calzados del centro». No la hay: lo que esos planos dibujan en esa manzana es el
Palacio de la Gobernación (1935), no el hotel. El detalle de las tres lecturas está más abajo.

## Dónde está

En el **cuadrante noroeste del cruce de La Torre**, es decir, en el extremo este de la manzana del frente
norte de la Plaza Bolívar (la misma del Palacio de la Gobernación). Entre las dos esquinas rotuladas en el
plano de 1936 —Principal (8880 · 6719) y La Torre (9088 · 6754)— hay **105,5 m** de frente; el rayado de la
Gobernación ocupa los 38 m del lado de Principal, así que el hotel cabe en los 67,5 m restantes. La marca va en
el medio de ese tramo, metida 12 m en la manzana (9049 · 6723), **con un error estimado de ±30 m a lo largo
del frente**: ninguna fuente dice cuánto medía.

## Por qué no hay huella: las tres lecturas

| Plano | Ventana leída | Qué se ve |
|---|---|---|
| Razetti, **1911** (`fuentes/derivados/1911/calzado.tif`, recorte [1349, 2865]) | x 8830–9160, y 6600–6790 del mosaico, a 5 y 8 aumentos | La mancha roja de los edificios **públicos** cubre de x 8904 a 9024 (la Dirección General de Correos, n.º 14, y el Museo Boliviano, n.º 23, sin separación legible). De x 9024 a La Torre (9088) la manzana sale **gris, sin dibujo**: Razetti no traza los edificios privados, y el hotel lo era. El n.º 23 de la leyenda está rotulado justo en esa zona gris |
| DCN, **1936** (mosaico base) | x 8870–9120, y 6630–6760, a 9 aumentos | El único dibujo de la manzana es el **recuadro rayado del Palacio de la Gobernación** (x 8900–8975, y 6680–6730). Desde x 8975 hasta el borde este de la manzana no hay ni una línea: ahí va el rótulo «PALACIO DE LA GOBERNACION» |
| DCN, **1946** (escaneo de 1950, `fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn/original.tif`, **0,64 m por píxel**) | 6770–6990 × 4230–4360 de la hoja, a 9 aumentos | **Un solo polígono rayado** de unos 39 × 26 m en el extremo de Principal, sin división interna, y **nada al este** hasta La Torre. (La copia derivada que usaban los PR anteriores, `fuentes/derivados/1946/plano.jpg`, da 4 m por píxel y no sirve para esto: aquí se leyó el escaneo original) |
| OpenStreetMap (`fuentes/derivados/hoy/osm.json`) | — | El volcado del repo trae calles, no edificios; y el solar está vacío desde la demolición |
| `grunch/miraflores` | — | **No hay estudio** del hotel |

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Fundación Arquitectura y Ciudad, «1906• Cierra sus puertas el Gran Hotel Venezuela» (firma HVH, 21-7-2025): <https://fundaayc.com/2025/07/21/1906-cierra-sus-puertas-el-gran-hotel-venezuela/> | «ubicado en la esquina de La Torre, frente a la Plaza Bolívar»; «Luego de cumplir once años de operación comercial»; propiedad «del Sr. Pedro Salas Camacho, destacado empresario de espectáculos taurinos»; «se acondiciona y abre como el Hotel Klindt, propiedad del Sr. Pedro Klindt»; «Se le atribuye esta remodelación, sin que se haya podido precisar, a Franco López, ingeniero de origen español»; «La larga fachada del edificio de tres pisos sobre la Plaza Bolívar»; los cuatro locales («una Barbería, la Botillería La Iberia, una Agencia de Lotería y por la Cervecería Strich»); «Al hotel se ingresaba por una ancha escalera que conducía al segundo piso del edificio»; el comedor en el centro del segundo piso; en el tercero «solo habían habitaciones, destacándose las mejores por tener ventana y balcón sobre la Plaza»; «El Hotel Klindt cerró sus puertas en la esquina de La Torre en 1920, abriendo de nuevo en 1926 en la esquina de Las Mercedes, con 40 habitaciones»; «Pedro Klindt murió en 1927»; «Tan pronto es vendido el edificio de la esquina de La Torre, es remodelado para ser utilizado para oficinas», «cambiando su nombre por el de Edificio Washington»; «el Edificio Washington fue demolido en 1957» | **No da año de construcción, ni ángulo del cruce, ni materiales, ni medidas, ni el año del cambio de nombre.** Las dos imágenes no traen pie, fecha, autor ni licencia. La entrada parece refechada (comentarios de 2024, imágenes subidas en 2016 y 2018) |
| Fundación Arquitectura y Ciudad, «1907• Reapertura del Hotel Klindt» (firma HVH, 8-5-2019): <https://fundaayc.com/2019/05/08/1915%E2%80%A2-apertura-del-hotel-klindt/> | «En el inmueble que ocupara el Gran Hotel Venezuela»; «reabre sus puertas en Caracas el Hotel Klindt», fechado «1907•»; «Ubicado entre las esquinas de Principal y La Torre, con sus ventanas abiertas hacia la Plaza Bolívar»; «Su construcción se le atribuye al ingeniero español Franco López» | El **slug de la URL dice 1915** y el título, 1907. Atribuye a Franco López la **construcción**, no la remodelación: contradice a la página anterior. Sin descripción física. Tres imágenes sin pie, autor ni licencia |
| Gerónimo Alberto Yerena Cabrera, «El Gran Hotel Klindt. Caracas», *Venezuela de Antaño* (3-2-2013): <https://venelib-antao.blogspot.com/2013/02/el-gran-hotel-klindt-caracas.html> | «Esquina de la Torre, ángulo noroeste»; «frente a la Plaza Bolívar y diagonal a la torre de la Catedral»; «Se mudo el hotel en la segunda década del siglo XX en un edificio de estilo europeo, construido a finales del siglo XIX»; «propiedad de don Pedro Salas cuñado de Pedro Klindt, tal como lo relata el famoso cronista José García de la Concha»; «El edificio paso a llamarse luego “Edificio Washington” donde se instalo en la planta baja la famosa cervecería Donzella»; «en el año 1967 se les ocurrió demoler el colonial e imponente “Edificio Washington”», «nada más y nada menos que para un estacionamiento»; del proyecto de Wallis, «sólo se construyo el cuerpo occidental en la esquina de Principal» | Blog personal, **sin bibliografía**: la cita de García de la Concha va sin obra ni página (**cita de segunda mano**). Se contradice dentro del mismo texto («segunda década del siglo XX» y «a principio del siglo XX»). Fecha la demolición en 1967, no en 1957. No da pisos ni medidas |
| Fundación Arquitectura y Ciudad, «ALGO MÁS SOBRE LA POSTAL Nº 421» (firma ACA, 22-9-2024): <https://fundaayc.com/2024/09/22/algo-mas-sobre-la-postal-no-421/> | «ocupando el cuadrante noroeste correspondiente a la esquina de La Torre» se había construido el Gran Hotel Venezuela; el plan de 1933 de Wallis, Lahalle y Levard para todo el frente norte proponía «eliminar el edificio de Chataing y el del Gran Hotel Venezuela»; pie de la fig. 4: «El Gran Hotel Klindt, Esquina de La Torre, Caracas. Circa 1908.» | La fotografía *circa* 1908 se acredita a «Gasparini G. y Posani J. P.; *Caracas a través de su arquitectura*, 1969» y a una colección privada, **sin licencia declarada**: no se usa. El texto se leyó literal hasta el carácter 39.927 de 58.488 (lo cortado es la barra lateral) |

Las páginas se leyeron el 29-11-2026 a través de un resumen automático de cada una, con citas breves
limitadas a 125 caracteres; las frases entre comillas se cotejaron contra ese resumen. **Ninguna imagen de
ninguna de las cuatro páginas declara licencia**: el criterio del issue sobre referencias visuales queda
**sin cumplir**.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| finales del siglo XIX | «un edificio de estilo europeo, construido a finales del siglo XIX» | Yerena (2013) | media | — |
| h. 1895 | De «once años de operación comercial» antes de cerrar en 1906 se seguiría una apertura hacia 1895 | FAC (2025), **cuenta nuestra** | baja | **1889 queda sin marca** |
| 1906 | Cierra el Gran Hotel Venezuela; el inmueble «se acondiciona y abre como el Hotel Klindt» | FAC (2025) | media | — |
| 1907 | «reabre sus puertas en Caracas el Hotel Klindt» en ese inmueble | FAC (2019) | media (Yerena dice «segunda década del siglo XX») | **la marca nace en 1911** |
| 1911 | El plano de Razetti no lo dibuja (es privado); la manzana sale gris de x 9024 a La Torre | Plano de 1911 | alta (que no se ve) | marca «Hotel Klindt», sin volumen |
| 1920 | «El Hotel Klindt cerró sus puertas en la esquina de La Torre en 1920» | FAC (2025) | media | el nombre cambia después |
| 1926–1927 | Reabre en Las Mercedes con 40 habitaciones; Pedro Klindt muere en 1927 y la familia lo opera cuatro años más | FAC (2025) | media | — |
| sin fecha | Vendido el inmueble, «es remodelado para ser utilizado para oficinas», «cambiando su nombre por el de Edificio Washington» | FAC (2025), **sin año** | **el año no consta** | el nombre de 1936 y 1946 |
| 1933–1935 | El plan de Wallis, Lahalle y Levard para el frente norte proponía «eliminar el edificio de Chataing y el del Gran Hotel Venezuela»; solo se construyó el cuerpo de Principal | FAC (2024); Yerena | alta | explica el rótulo del plano de 1936 |
| marzo 1936 | El DCN solo raya el Palacio de la Gobernación; el resto de la manzana va en blanco bajo el rótulo | Plano DCN de 1936 | alta (que no se ve) | marca «Edificio Washington», sin volumen |
| 1946 | El DCN repite un solo polígono rayado en el extremo de Principal | Plano DCN de 1946 | alta (que no se ve) | igual |
| 1957 **o** 1967 | «el Edificio Washington fue demolido en 1957» (FAC, para un proyecto de Tomás Sanabria «el cual nunca se materializó») contra «en el año 1967 se les ocurrió demoler» (Yerena, «para un estacionamiento») | FAC (2025); Yerena (2013) | contradicción sin resolver | fuera de las épocas del mapa |

## Decisiones interpretativas

1. **Sin volumen.** Ninguna de las tres lecturas da una huella y ninguna fuente da una medida en metros: solo
   «tres pisos». Se marca y se ficha, no se dibuja.
2. **1889 queda sin marca.** El issue decía «sin evidencia: no dibujar sin comprobar». Lo único que hay es la
   cuenta de los once años del Gran Hotel Venezuela, que llevaría la apertura a 1895, y «finales del siglo
   XIX» para el edificio: no alcanza para afirmar que en 1889 ya estaba.
3. **Nace en 1911** con el rótulo «Hotel Klindt»: el hotel está en esa esquina desde 1906-1907 según la
   Fundación, y 1911 es la primera época del mapa posterior. **La marca de 1911 depende de esa cronología**:
   la «segunda década del siglo XX» de Yerena incluye años posteriores a 1911, así que con su versión el
   hotel podría no haber llegado todavía. El edificio sí estaba («construido a finales del siglo XIX»), y lo
   que cambiaría es el rótulo, no la presencia.
4. **1936 y 1946 llevan «Edificio Washington».** El hotel se fue en 1920 y el inmueble pasó a oficinas con
   ese nombre; **el año del cambio no lo da ninguna fuente, y tampoco el de la venta**: los «cuatro años»
   que la familia siguió operando tras la muerte de Pedro Klindt en 1927 se refieren al hotel de Las
   Mercedes, no al inmueble de La Torre, así que de ahí no se deduce ninguna fecha. La duda va en la marca y
   en la ficha.
5. **El punto de la marca** es el medio del tramo que va del borde este del rayado de la Gobernación a la
   esquina de La Torre, metido 12 m en la manzana. Error declarado: ±30 m a lo largo del frente.
6. **No se usa ninguna fotografía**: ninguna de las cuatro páginas acredita licencia, y la postal *circa*
   1908 que publica la Fundación viene de un libro de 1969 y de una colección privada.

## Contradicciones que quedan abiertas

1. **Demolición: 1957 o 1967.** Las dos fechas van en la ficha, ninguna se elige. Las dos son posteriores a
   las épocas del mapa, así que no cambian el dibujo.
2. **Cuándo llegó el hotel a La Torre**: 1906-1907 (Fundación) o «segunda década del siglo XX» (Yerena, que
   en el mismo texto escribe «a principio del siglo XX»). La segunda incluye años posteriores a 1911: **el
   rótulo «Hotel Klindt» de 1911 se apoya en la cronología de la Fundación**, y así queda dicho en la ficha.
3. **Franco López**: la Fundación le atribuye en una página la *remodelación* de 1906 («sin que se haya
   podido precisar») y en otra la *construcción*.
4. **Pedro Salas**: «Pedro Salas Camacho», dueño del Gran Hotel Venezuela (Fundación), o «don Pedro Salas
   cuñado de Pedro Klindt», dueño del edificio (Yerena, citando a García de la Concha de segunda mano).
5. **Año de construcción**: solo «finales del siglo XIX».

## R13 y R9: las reglas de construcción

**R13 no aplica**: no hay hito ni reserva, así que el PR no cruza ninguna manzana, no retira ninguna y
ninguna vuelve. La marca es un rótulo flotante, no ocupa suelo. **Este PR no regenera los datos publicados.**

**R9 («cada nombre en su lugar») no se cumple, y queda registrada como límite.** La regla pide que la marca
de un edificio en pie caiga sobre su hito o sobre un edificio que lo represente; sin huella no hay hito, así
que el rótulo cae sobre las casas genéricas de la manzana del frente norte. El cierre que admite la propia
regla es el límite «hito pendiente», y va registrado por época —con la regla, el elemento, la evidencia, el
motivo, el cierre y la fecha que pide `specs/13-reglas-de-construccion.md` § 2.7, punto 7— en
[`specs/reglas/limites-1911.json`](../specs/reglas/limites-1911.json),
[`limites-1936.json`](../specs/reglas/limites-1936.json) y
[`limites-1946.json`](../specs/reglas/limites-1946.json). Son los primeros archivos de esa carpeta: la regla
los nombra desde que se escribió, pero ninguna tarea los había creado todavía.

## Rendimiento

No se añade geometría —**ninguna llamada de dibujo ni un triángulo más**—, pero el texto de la marca y de la
ficha **sí engorda el JS que se baja al abrir**, así que se midió igual (es lo que dejó `main` en rojo en el
PR #413). Las cifras de `tools/rendimiento/presupuesto-build.mjs` en `main` y en la rama van en el PR.

## Qué queda abierto de #373

- **La huella**: haría falta una planta a escala o un plano de parcelas de la manzana del frente norte
  (catastro, planos de seguros contra incendios, el Goad de 1897 completo: el catálogo solo tiene su *key
  plan* de 942 × 1134 px).
- **Una vista con licencia**: la postal *circa* 1908 existe, pero sin licencia identificada.
- **Medidas**: frente, fondo y altura; ninguna fuente da un metro.
- **El año del cambio a Edificio Washington** y el de la demolición (1957 o 1967).
- La prueba a mano de una persona.
