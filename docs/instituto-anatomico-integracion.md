# El Instituto Anatómico de la esquina de San Lorenzo (#354)

Tarea del índice #397 para el [issue #354](https://github.com/grunch/caracas/issues/354). En `main` (`5072bca1`)
el Instituto Anatómico no existía en el mapa: ni marca, ni ficha, ni hito. El vecino Hospital Vargas (#249) sí
está modelado, y su reserva ya retiraba la manzana del generador que cubre este lugar.

## Qué se hizo y qué no

**No hay estudio en Miraflores** («anatom» no aparece en ese repo). Con el criterio de los hitos por época ya
fusionados (#328, #330, #399…), se instaló lo que tiene **planta en un plano** y **época en una fuente escrita**:

- el **edificio**, desde 1911: las alas rayadas que el plano DCN de 1936 rotula «Escuela de Medicina», entre las
  esquinas de Pirineos y San Lorenzo, levantadas como envolvente de techo plano a una altura estimada (7 m),
  como los museos de #261. La época sale de la fuente escrita: decreto del 19 de diciembre de 1910, obras del
  27 de diciembre de 1910 a junio de 1911 e inauguración el 25 de junio de 1911.

**Es una envolvente**: ninguna altura está publicada y no se halló ninguna vista de época con licencia
identificada. **No se modela** la fachada, los vanos, el anfiteatro interior (solo consta que existía), el muro
del solar ni el jardín con árboles del sur del solar (los árboles del plano quedan como están). La planta de
1936 **se lleva hacia atrás a 1911 sin prueba de que el edificio no cambió**, y la ficha de 1911 lo dice en su
texto visible.

La lectura de los planos, con las coordenadas, está en
[`instituto-anatomico-georreferencia.json`](instituto-anatomico-georreferencia.json).

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Daniel Sánchez, «Luis Razetti y el movimiento de renovación médica (1891-1911)», lawebdelasalud.com, 10-9-2021 (por cortesía del autor y de la ANM): <https://lawebdelasalud.com/luis-razetti-y-el-movimiento-de-renovacion-medica-1891-1911/> | «El 19 de diciembre de 1910 el presidente de la República, general Juan Vicente Gómez, decreta la construcción del Instituto Anatómico»; obras del 27-12-1910 a junio de 1911; «Ricardo Razetti fue el ingeniero proyectista y Carlos Martínez el ingeniero constructor»; Luis Razetti supervisó la obra; inauguración el 25-6-1911; pies de foto «Instituto Anatómico, esquina de San Lorenzo, 1911» y «Clase en el Anfiteatro del Instituto Anatómico, 1911»; desde 1912, con la UCV clausurada, sede de una escuela privada y luego de la «escuela médica de San Lorenzo»; «El instituto fue demolido en 1960 para dar paso a la Escuela de Medicina José María Vargas» | Secundaria (cita a Archila y a Razetti, no leídos). **No describe el edificio**: ni pisos, ni medidas, ni materiales. Las fotos de 1911 no cargaron al consultar la página (marcadores vacíos) y no traen autor ni licencia: no se usan |
| L. A. Angulo Arvelo, cronología 1910-1919: <https://historiadelamedicinaenvenezuela.blogspot.com/2018/03/capitulo-v-1910-1919.html> | 1911: «Inaugurado en Caracas el Instituto Anatómico construido de acuerdo con indicaciones del Dr. Razetti» | Sin día ni descripción física |
| Panel del Pabellón de Venezuela, Bienal de Venecia 2023 (mincultura.gob.ve): <https://www.mincultura.gob.ve/?p=10453> | «the old and inadequate building built in 1911, located next to the Vargas Hospital»; el Instituto Anatómico nuevo de la Ciudad Universitaria «Completed in 1949, it opened three years later» | La página se truncó al consultarla: el resto se leyó por resumen automático. No describe el edificio viejo |
| Plano de Razetti de 1911 (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`, calzado `fuentes/derivados/1911/`) | Leyenda n.º 17 «Instituto Anatómico.—E. 15.—Los Pirineos»; mancha roja esquemática entre los rótulos «PIRINEOS» y «S. LORENZO» | La mancha es un símbolo, no una planta medible; su centro cae unos 20 m al sur del rayado de 1936, dentro del error del calce (rms 6,7 m, p90 12 m, máx. 19,8 m) |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1` y `hoja2`) | Rótulo «ESCUELA DE MEDICINA» sobre alas rayadas (edificio público) en un solar amurallado con jardín de tres árboles al sur | 1:5.000: el trazo mide de 0,5 a 1 m; el rótulo tapa parte del rayado (alas este y central con ±2 m) |
| Plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`) | Un edificio destacado en el mismo solar | 4 m por píxel en la copia consultada: ni contorno ni rótulo legibles |

Las páginas web se leyeron a través de un resumen automático de cada una, con citas breves; las frases entre
comillas se cotejaron contra ese resumen el 29-11-2026. **No hallé ninguna imagen del edificio con licencia
identificada**: el criterio del issue sobre referencias visuales queda sin cumplir.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772–1889 | Ningún plano dibuja edificio aquí; el de Mestre (1889) ya trae el hospital vecino en obras, no esto | Planos de 1772, 1843, 1889 | alta (que no hay nada) | nada |
| 19-12-1910 | Gómez «decreta la construcción del Instituto Anatómico» | lawebdelasalud (2021) | media | — |
| 27-12-1910 a junio 1911 | Obras; proyecto de Ricardo Razetti, construcción de Carlos Martínez, supervisión de Luis Razetti | lawebdelasalud (2021) | media | — |
| 25-6-1911 | Inauguración | lawebdelasalud (2021); Angulo Arvelo da 1911 sin día | media | **nace en 1911** |
| 1911 | Mancha roja n.º 17 «Instituto Anatómico» entre Pirineos y San Lorenzo | Plano de Razetti (1911) | alta (que está ahí); la forma es esquemática | la posición |
| 1912 | Sede de una escuela privada de medicina y luego de la «escuela médica de San Lorenzo» | lawebdelasalud (2021) | media | el nombre de la marca desde 1936 |
| marzo 1936 | Alas rayadas rotuladas «ESCUELA DE MEDICINA» en el solar amurallado | Plano DCN de 1936 | alta | **de aquí sale la planta** |
| 1946 | Un edificio destacado en el mismo solar (contorno ilegible a 4 m por píxel) | Plano DCN de 1946 | media | igual, por continuidad |
| 1949–1952 | El Instituto Anatómico nuevo de la Ciudad Universitaria se termina en 1949 y abre tres años después | mincultura (2023) | media | — |
| 1960 | «El instituto fue demolido en 1960 para dar paso a la Escuela de Medicina José María Vargas» | lawebdelasalud (2021) | media | fuera de las épocas del mapa (`muere: 0`) |

## Decisiones interpretativas

1. **Nace en 1911 con la planta de 1936 llevada hacia atrás.** El plano de 1911 solo trae la mancha roja
   esquemática del n.º 17 (con entrantes, de proporción parecida), unos 20 m al sur del rayado de 1936: dentro
   del error del calce de ese plano. No es planta medible, así que la planta de todas las épocas es la de 1936,
   y la ficha de 1911 lo declara.
2. **Envolvente de techo plano de 7 m.** Ninguna altura está publicada; se sigue el criterio de los museos
   (#261): un piso institucional alto, techo plano, sin fachada ni vanos. Es una estimación declarada.
3. **Cuatro alas alrededor de los patios.** El rayado se lee entre las letras del rótulo: las bandas norte y sur
   son claras (±1 m); el ala este y el cuerpo central van con ±2 m, y si el cuerpo central es el anfiteatro es
   conjetura que no se dibuja distinta. El borde oeste del ala sur está sesgado unos 4,5 m en el plano y la
   envolvente lo cuadra al rectángulo.
4. **La reserva es el bloque envolvente de las alas, sin holgura.** No alcanza el jardín del sur del solar (sus
   tres árboles quedan), ni el muro del solar, ni nada del Hospital Vargas: su hito y su solar no se tocan.
5. **La leyenda de 1911 dice «E. 15.—Los Pirineos»; el rótulo y la foto dicen San Lorenzo.** Es la misma cuadra
   (la mancha está entre las dos esquinas); no se halló cuál era la entrada y queda como duda.

## Tolerancias

- Bandas norte y sur: ±1 m por lado (±2 px); alas este y central: ±2 m (el rótulo tapa el rayado); test de
  esquinas a menos de 2 m de las leídas.
- El calce del plano de 1911 sobre 1936: rms 6,7 m, p90 12 m, máx. 19,8 m (`fuentes/derivados/1911/calzado.json`).
- Alturas: sin fuente (decisión 2).

## R13: los hitos y las manzanas

Medido con `tools/hitos-manzanas-tabla.mjs` en seco sobre copia de los informes de retiro de los datos completos
(`caracas-datos-sur`, solo lectura), en las seis épocas:

| Época | Manzana | Área (m²) | Clase | Decisión |
|---|---|---:|---|---|
| 1772 a 1889 | — | | sin cruces (el hito no existe) | |
| 1911, 1936, 1946 | `M4-0044-A0` | 7.069 | a caballo | **ya retirada por `hospital-vargas`** |

- `M4-0044-A0` (la manzana del generador que cubre esta ladera) **ya la retira el hito `hospital-vargas`** en
  1911, 1936 y 1946 («el hito es mayor que la manzana», `retiradasPorHito` de los informes). Este hito **no
  retira ninguna manzana nueva y ninguna vuelve**; el cruce de la tabla es contra esa manzana ya retirada.
- La reserva de este hito no esconde casas (la manzana ya no las tiene) ni árboles (el jardín del solar queda
  fuera de la reserva).

**Este PR no regenera los datos publicados.**

## Rendimiento

El hito va en la malla única de los hitos: **ninguna llamada de dibujo más**. Son cuatro prismas rectangulares
(la medición de `tests/e2e/medir-rendimiento.mjs` en `main` y en la rama está en
[`mediciones/instituto-anatomico-354/`](mediciones/instituto-anatomico-354) y en el PR).

## Qué queda abierto de #354

- **Una vista del edificio con licencia** (la foto de 1911 de lawebdelasalud no cargó y no trae autor ni
  licencia): sin ella no hay fachada, vanos, anfiteatro ni alturas.
- **Cuál era la entrada** (¿Los Pirineos, como la leyenda de 1911, o San Lorenzo, como el rótulo y la foto?).
- Si el edificio **cambió entre 1911 y 1936** (la planta de 1936 se lleva hacia atrás).
- El **estudio en Miraflores**, si aparecen las fuentes.
- Regenerar y publicar los datos; la prueba a mano de una persona.
