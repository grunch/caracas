# La Universidad con su fondo completo: la cuadra, los patios, el Museo y la torre del observatorio (#254)

Lo que quedaba del [issue #254](https://github.com/grunch/caracas/issues/254) después del convento de 1772 y
1843 ([#323](convento-san-francisco-integracion.md)): el hito `universidad` (1889 → 1946) era un bloque de
96 × 56 m sin patios, menos hondo que lo que dibujan los planos (unos 105 m, de calle a calle), sin el Museo de
1875–1883 ni la torre del observatorio. Este PR lo rehace. La ficha de evidencias por etapa, las fuentes y las
contradicciones están en el documento de #323 y no se repiten; acá va solo lo nuevo.

## Qué cambia

- El hito `universidad` vive en su propio archivo (`src/hitos/datos/universidad.js`) y reusa del convento
  (`convento-san-francisco.js`) la columna de claustros: los mismos tres patios, crujías y corredores del
  levantamiento del edificio de hoy, que es el apoyo de todo el conjunto (#323).
- **El frente**: la fachada neogótica ya no mide 96 m centrados en el marco, sino 108 m de La Bolsa al muro
  oeste de la iglesia (a = −58 a 50, el frente que raya el plano de 1936), porque el Museo de 1875 fue «una
  continuación de la fachada» (IAM Venezuela, citando el catálogo del IPC: cita de segunda mano) y en 1883 el
  edificio se completó para la Exposición Nacional: en 1889 ya estaba entero. La extensión de la fachada norte
  de 1922 (Wikipedia, sin citas) no se diferencia.
- **La torre del observatorio**: IAM Venezuela da el lugar (corona el edificio del Museo, la continuación oeste
  de la fachada) y la planta («de planta hexagonal»): va como prisma hexagonal en a = −52,5, de 16 m (proporción
  contra la fachada de 9 m, sin medida), con el remate llano porque no se halló una vista cotejada. La torre
  central de reloj y aguja de la foto de fines del XIX la pone, como antes, la parte `frenteNeogotico`.
- **Los patios**: los tres del claustro quedan abiertos (antes el bloque los tapaba); el del sur queda abierto
  a la calle hasta 1936, porque Mestre lo dibuja abierto y Briceño-Iragorry dice que la fachada sur «era
  abierta, con escalinatas» hasta la reforma de 1930. Se suman el patio del noroeste (el hueco del plano de
  1936 detrás de la Academia de la Historia; en H en el de 1946, acá rectangular) y el patio del suroeste que
  Mestre deja en blanco, que se cierra en 1936 cuando el DCN raya la cuadra entera.
- **El fondo**: la columna de claustros llega a los 97 m del levantamiento y la reserva, de calle a calle
  (b = 105). El resto del interior (las alas del oeste y del fondo) va como volúmenes lisos de 6 m: ningún
  plano lo dibuja por dentro y así va dicho en `verificar`.
- La marca **no se mueve** (el marco sigue en el píxel 8645, 7192) y el convento de 1772 y 1843 no cambia:
  sus tests siguen verdes tal cual, salvo la caja de la Universidad, que era del modelo viejo.
- La ficha de la época de 1889 ya no dice «bloque sin patios»: describe el conjunto y lo que es lectura.

La lectura de los planos calzados, en [`universidad-georreferencia.json`](universidad-georreferencia.json).

## R13: la manzana se retira desde 1889

Medido en seco con `node tools/hitos-manzanas-tabla.mjs` sobre **copias** de los informes `retiro-<año>`
publicados (`/disco/dev/caracas-datos-sur`, solo lectura):

| Épocas | Manzana | Recinto | Manzana bajo el recinto | Ocupación con la iglesia | Clase | Decisión |
|---|---|---|---|---|---|---|
| 1772, 1843 (convento, #323) | `U1772-0202` (16.782 m²) | 3.133 m² | 18,7 % | 26,1 % | chico | se conserva (igual que antes) |
| 1889 a 1946 | `U1772-0202` | 11.340 m² | 67,6 % | 75,0 % | **grande** | **se retira entera** |

El recinto queda entero dentro de `U1772-0202` (100 %): **no pisa ninguna otra manzana**. Con el fondo
completo el conjunto pasa del 40,2 % de ocupación (el bloque viejo) al 75,0 %, y la regla R13
(`specs/13-reglas-de-construccion.md`) retira la manzana entera de 1889 a 1946 al regenerar los datos. En 1772
y 1843 nada cambia.

### Qué queda vacío al retirar la manzana

Retirar `U1772-0202` quita **toda** la manzana, pero los dos recintos cubren el 75,0 % de ella: **quedan
4.191 m² sin cubrir**. Eso no es «justo lo que piden los planos»: es el precio de aplicar R13 a una cuadra que
el tejido de 1772 dibuja más grande que lo edificado desde 1889. En concreto:

- **Al este y al sur de la iglesia**, donde el DCN de 1936 sí raya edificado y hoy lo cubren tres casas
  genéricas, quedan **unos 900 m² vacíos** (medida de la revisión independiente del PR; yo verifiqué el total
  de 4.191 m², no este reparto). Es lo único que se pierde de lo que un plano dibuja.
- **La franja entre `b` = 97 y `b` = 105**, 864 m² (108 × 8 m): está dentro de la reserva y vacía a propósito,
  porque la columna de claustros del levantamiento llega a 97 m y el borde de la cuadra, a 105.
- **Los cinco patios** (los tres del claustro, el del noroeste y, hasta 1936, el del suroeste) **pierden el
  suelo verde de manzana** al regenerar: hoy se ven con él porque la manzana sigue ahí.

Lo demás que se va —las casas genéricas y los árboles de dentro de la cuadra— sí es lo que los planos piden:
de 1889 a 1946 esa cuadra es la Universidad, la Academia y la iglesia.

**Este PR no regenera ni publica datos.** Con los datos publicados, la reserva nueva esconde desde 1889 las
casas genéricas que quedaban dentro de la cuadra (las que #323 dejó anotadas como «vuelven en 1889»); el suelo
de manzana y el reparto de casas cambian al regenerar (`npm run datos`), cuando el paso `retiro-<año>` retire
la manzana. `docs/manzanas-hitos.json` no se toca acá: se regenera con los datos (la tabla en seco de arriba
salió de los informes publicados, que son anteriores a #404).

## Qué es interpretativo

- El interior fuera de la columna de claustros: alas lisas, sin fuente para sus crujías reales.
- Todas las alturas (9 m la fachada, 6 m las alas, 5 m las crujías del claustro) y la altura y el remate de la
  torre del observatorio.
- El patio del suroeste (solo Mestre lo dibuja, corrido por su calce) y el año en que se cubrió.
- Que en 1911 el resto de la cuadra siguiera como en 1889: Razetti solo pinta de rojo la franja de los
  claustros y los cuerpos 24 y 25.
- Qué es el cuerpo «4» de Mestre sigue sin saberse: la leyenda no está transcrita en el repo.

## Rendimiento

431 triángulos netos más: 660.207 antes de 1946 y 1.139.720 en total; los topes de los tests suben a lo medido
más 2.000 (662.000 y 1.142.000). Build: ver la nota de `tools/rendimiento/presupuesto.json` de este PR.

## Pendiente (sigue del documento de #323)

- Consultar a Duarte y Gasparini (1991) y el catálogo del IPC; transcribir la leyenda de Mestre (el cuerpo 4).
- Abrir la plazuela de San Francisco en el tejido de 1843: es del mecanismo 2 del generador (#245) y lo lleva
  otro PR.
- Alinear la fachada de la iglesia con el frente del conjunto (8 m): decisión de #323, no se tocó.
- Las arquerías de los claustros, la escalinata y la estatua de Bolívar de la fachada sur abierta.
- Regenerar y publicar los datos (la manzana `U1772-0202` se retira desde 1889); la prueba a mano de una persona.
