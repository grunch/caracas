# El Paraíso: el hipódromo por plano y los monumentos sin emplazamiento verificado (#266)

Tarea T82.HP del plan, para el [issue #266](https://github.com/grunch/caracas/issues/266). En `main` (`4dcc936`)
el hipódromo era una marca con dos nombres (1911 y 1936) y una ficha de dos líneas, y El Paraíso una marca de
sector; de La India y de Washington no había nada. El pipeline ya reservaba el «Hipódromo Nacional y caballerizas»
en 1946 (`tools/geo/referencias/1946-reservas.json`) para no generar casas encima.

## Qué se hizo y qué no

**No hay estudio en Miraflores** para nada de esto. Con el criterio del encargo (reservas, suelo propio, marcas y
fichas por época, y solo lo que los planos dibujen), se instaló:

- **La pista del hipódromo, por plano, desde 1911**: un anillo a ras del suelo (prismas de 15 cm, color tierra)
  con la forma de estadio que dibuja cada plano. **Dos trazados**, porque los planos dibujan dos pistas distintas:
  la de Razetti (1911), de unos 415 × 220 m, y la del DCN (1936 y 1946), de unos 690 × 185 m, más larga y corrida
  100 m al oeste. El óvalo de cada pista reserva las casas genéricas de su época; los árboles solo se quitan de la
  pista. **No se dibujan** las tribunas, las caballerizas, los edificios rojos del sur de 1911 ni el rectángulo
  sin rótulo del norte de 1936: ninguna fuente da su volumen, y la única foto disponible está cuestionada.
- **La India y Washington: sin marca ni modelo.** La fuente escrita (FAC) da sus emplazamientos por nombres de
  avenidas que los planos de 1911 y 1936 no rotulan en el sector; el plano de 1911 dibuja un monumento sin nombre
  en una redoma, y el de 1936 un pedestal entre dos plazas gemelas, a 12 m de la redoma. Los dos quedan aquí como
  **candidatos**, en la ficha de El Paraíso y en el JSON, y no se georreferencian como dato.

La lectura de los planos, con las coordenadas, está en [`paraiso-georreferencia.json`](paraiso-georreferencia.json).

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Fundación Arquitectura y Ciudad, «1908• Inauguración del Hipódromo de El Paraíso» (31-1-2018): <https://fundaayc.com/2018/01/31/1908-inauguracion-del-hipodromo-de-el-paraiso/> | Inaugurado en 1908 por el Jockey Club (Gustavo J. Sanabria y otros); unas 10 ha compradas «un año antes» a los hermanos García Prim en la naciente urbanización; gradería del hipódromo de Las Delicias, columnas del mercado de San Jacinto, rejas de la Escuela de Artes y Oficios | **Sin largo ni forma de la pista, sin tribunas medidas, sin arquitecto, sin cierre.** Dos fotos sin crédito ni licencia; un comentario de lector (15-6-2019) dice que una es del segundo hipódromo de Maracay: no se usa ninguna |
| Fundación Empresas Polar, cronología, 1908: <https://bibliofep.fundacionempresaspolar.org/_custom/static/cronologia_hv/zoom/s20/1908-1.html> | «Se inaugura oficialmente el Hipódromo Nacional en El Paraíso»; 10 ha a 22 mil bolívares; el primer ganador | Sin día ni mes explícitos (la entrada queda bajo «Junio 20» en la maqueta, sin que se afirme); llama «Nacional» al de 1908, que Razetti rotula «del Paraíso» |
| Fundación Arquitectura y Ciudad, «¿Sabía usted… 104?» (6-8-2023): <https://fundaayc.com/2023/08/06/sabia-usted-104/> | Avenida del Paraíso (1875) → Castro (1903) → Carabobo (1921) → José Antonio Páez (1956); 19 de Diciembre abierta en 1910 y renombrada 9 de Diciembre en 1935; **La India** (monumento a la Batalla de Carabobo, de Eloy Palacios) develada el 21-8-1911 en el cruce de la avenida de La Vega con la 19 de Diciembre; en 1921 trasladada «a un costado del Hipódromo», frente a dos plazas gemelas; en 1966, a la redoma actual; **Washington** puesto el 19-4-1921 en el cruce que dejó La India, venido de su sitio de 1883 entre Santa Teresa y el Teatro Nacional, y después a una plaza sobre la avenida Páez; **Sucre** ecuestre en 1924 en 19 de Diciembre con San Martín | Fuente secundaria con pies de foto; **sin coordenadas ni distancias**; no fecha el segundo traslado de Washington. Sus imágenes (El Cojo Ilustrado 1911, colecciones privadas, Pinterest, Flickr) no se usan |
| Plano de Razetti de 1911 (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`, calce RMS 6,7 m, sin anclas en el sector) | «Hipódromo del Paraíso»: óvalo de doble línea de 409 × 214 m (línea interior), edificios rojos al sur, camino de acceso; «Avenida del Paraíso»; una redoma con un círculo rojo en (5385, 10570) | No rotula La Vega ni 19 de Diciembre; esquemático lejos del centro |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1`) | «Hipódromo Nacional»: pista de línea continua y discontinua, campo interior con redondel, rectángulo sin rótulo al norte, edificios al sur; dos plazas gemelas con un pedestal entre ellas en (5398, 10545), junto al Instituto Pedagógico | No rotula las avenidas del sector (las letras sueltas son de rótulos grandes); no nombra el pedestal |
| Plano DCN de 1946 (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`) | «Hipódromo Nacional», «Caballerizas»; la misma pista | 4 m por píxel en la copia consultada |

Las tres páginas se leyeron a través de un resumen automático con citas breves; no se copió su texto. **No hallé
ninguna imagen del hipódromo ni de los monumentos anterior a 1946 con licencia identificada**: el criterio del
issue sobre referencias visuales queda sin cumplir.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 a 1889 | Campo al suroeste del Guaire; el plano de 1889 no llega | Planos | alta | nada |
| hacia 1907 | Compra de unas 10 ha a los García Prim | FAC (2018); Polar (22 mil bolívares) | media | — |
| 1908 | Inauguración (Jockey Club) | FAC (2018); Polar | media | nace en 1911 |
| 1910 | Abre la avenida 19 de Diciembre | FAC (2023) | media | — |
| 1911 | «Hipódromo del Paraíso»: óvalo de 409 × 214 m (línea interior); redoma con monumento sin nombre | Plano de Razetti | alta para lo que dibuja | **pista de 1911** (estadio de 415 × 220 m) |
| 21-8-1911 | La India develada en La Vega con 19 de Diciembre | FAC (2023), con El Cojo Ilustrado (15-9-1911) | media | **no**: el cruce no se identifica en los planos (candidato: la redoma) |
| 1921 | La India al costado del hipódromo, frente a dos plazas gemelas; Washington al cruce que dejó (19-4-1921) | FAC (2023) | media | **no**: candidato, el pedestal de 1936 |
| 1924 | Sucre ecuestre en 19 de Diciembre con San Martín | FAC (2023) | media | no |
| 1935 | 19 de Diciembre pasa a 9 de Diciembre | FAC (2023) | media | — |
| marzo de 1936 | «Hipódromo Nacional»: otra pista, de unos 690 × 185 m, campo interior, rectángulo al norte, edificios al sur; plazas gemelas con pedestal | Plano DCN de 1936 | alta | **pista de 1936** |
| 1946 | La misma pista; «Caballerizas» | Plano DCN de 1946 | alta | igual |
| sin fecha | Ampliación o traslado de la pista entre 1911 y 1936; cierre del hipódromo | — | **desconocido** | la ficha lo dice |

## Decisiones interpretativas

1. **Solo la pista, y dos pistas.** Es lo que los dos planos dibujan y lo único que se puede medir. El cambio de
   trazado entre 1911 y 1936 no tiene fuente escrita: el mapa cambia la pista porque cambia el plano, y la ficha
   de 1936 lo dice. No se da por ampliación ni por traslado.
2. **Forma de estadio** (dos rectas y dos semicírculos) ajustada al rectángulo mínimo de cada óvalo, no un calco
   de la curva. En 1936 las rectas leídas caen a ±2 m del modelo y el extremo este a 6 m; el extremo oeste leído
   queda 40 m fuera del eje (lectura mala o curva no circular). En 1911, el ajuste es el de la línea interior
   (OpenCV) más 3 m de pista.
3. **Ancho de pista nominal, 12 m**; los planos dibujan de 3 a 7 m de símbolo. Altura de 15 cm: lo justo para que
   el suelo no la tape; no es un edificio.
3b. **La pista sigue el terreno vértice a vértice** (`sobreTerreno` en la parte `prismas`). La primera versión era
   una losa horizontal a la cota del ancla (885,4 m) y, según el DEM, el terreno bajo los óvalos va de 882,0 a
   886,7 m: las capturas rasantes lo confirmaron (una pared de hasta 3 m en el lado este de 1936; tramos
   enterrados al oeste y al norte). Con cada vértice en su cota, el anillo va a ras en todo el recorrido
   (`capturas/paraiso-266/paraiso-despues-*-ras-*.webp`: 1911 oeste y este; 1936 oeste, este y norte). Una pista
   real estaría nivelada: lo que se dibuja es la huella del plano sobre el terreno del DEM, no la obra.
4. **Nada de volumen**: tribunas (FAC solo dice de dónde vinieron la gradería y las columnas), caballerizas, los
   edificios rojos de 1911, el rectángulo de 1936. Sin vista con licencia y sin medidas.
5. **Los monumentos no se colocan.** El issue pide ubicarlos «según sus traslados»; la fuente los da por cruces de
   avenidas que los planos no rotulan en ese sector. Hay dos candidatos coherentes entre sí (la redoma de 1911 y
   el pedestal de 1936 distan 12 m), pero si la redoma fuera el cruce de La Vega con 19 de Diciembre, el pedestal
   de 1936 entre las plazas gemelas sería Washington, no La India, y «a un costado del hipódromo» quedaría sin
   lugar. Con esa duda, ponerlos sería inventar; quedan documentados.
6. **El Paraíso conserva su marca de sector**; la ficha suma la cronología de la avenida y de los monumentos, con
   su fuente y su duda.

## Tolerancias

- Pistas: ±10 m en los extremos y ±2° en el eje; el calce de Razetti no tiene anclas en el sector (RMS 6,7 m en
  general).
- Ancho de pista: nominal.
- Cota: la del terreno del DEM en cada vértice (de 882 a 886,7 m bajo los óvalos); la pista real, nivelada, no está
  documentada.

## R13: los hitos y las manzanas

Medido con `medirHitos` (`tools/hitos-manzanas.mjs`) contra los informes de retiro de los datos completos
(`caracas-datos-sur`, solo lectura), en las seis épocas, con el óvalo de cada pista como recinto:

| Época | Manzana | Área (m²) | Bajo la huella | Bajo el recinto | Clase | Decisión |
|---|---|---:|---:|---:|---|---|
| 1772 a 1911 | — | | | | sin cruces | |
| 1936, 1946 | `M5-6378-A0` | 102 | 100 % | 100 % | grande | **retirar** |

- `M5-6378-A0` es una edificación chica que el generador sacó de dentro del campo del hipódromo (el plano dibuja
  construcciones menores adentro): es del propio hipódromo. Ninguna otra manzana cruza los óvalos; las casas del
  sur (sobre la avenida) y las caballerizas del noroeste quedan fuera.
- Sobre `ciudad.pak` publicado, la reserva **esconde al cargar 1 casa genérica** en 1936 y 1946 (la de esa
  manzana) y ninguna en 1911 (el generador no tiene casas en el sector en esa época).

**Este PR no regenera los datos publicados.**

## Rendimiento

El hito va en la malla única de los hitos: **ninguna llamada de dibujo más**. Suma **720 triángulos** (32 cuadros
de 1911 y 40 de 1936, 10 triángulos cada uno: techo y cuatro paredes de 15 cm). Con `main` hasta #332: 657.834
hasta 1936 y 1.137.347 en total, dentro de los topes (660.000 y 1.140.000), que no se tocan; con #399 (+90) y #401
(+1.852) fusionados quedarían 659.776 y 1.139.289, todavía dentro. Build: 349,1 kB al abrir y 202,9 de workers
(346,5 / 201,4 en `main`): los topes suben a 352 y 206, los mismos que #399 y #401. Las mediciones con
`tests/e2e/medir-rendimiento.mjs` están en [`mediciones/paraiso-266/`](mediciones/paraiso-266) y en el PR.

## Qué queda abierto de #266

- **La India y Washington**: identificar en un plano rotulado (1919 UMN, 1929, 1934) las avenidas de La Vega y
  19 de Diciembre y las plazas gemelas; con eso, marcas por época (dos por monumento) y, con una imagen con
  licencia, pedestal y silueta.
- **Tribunas y caballerizas**: una vista o planta con licencia; el estudio en Miraflores.
- **La ampliación de la pista** entre 1911 y 1936 y el **cierre** del hipódromo: fuentes escritas.
- La foto de FAC cuestionada (Maracay): validarla o descartarla.
- Regenerar y publicar los datos; la prueba a mano de una persona.
