# La sede del Museo Boliviano en Pajaritos (#368)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #368](https://github.com/grunch/caracas/issues/368). En `main` no había nada suyo: ni marca, ni ficha, ni
hito en la esquina de Pajaritos. La sede vieja del museo, el edificio de Chataing del frente norte de la Plaza
Bolívar, ya estaba como marca sin volumen (#367, `docs/museo-boliviano-integracion.md`).

## Qué se hizo

- **Hito `museo-pajaritos` en 1946**: la franja que el plano DCN de 1946 raya como edificio público entre la
  Universidad y la calle del este, del pie de la iglesia de San Francisco a la esquina de Pajaritos: 15 × 40,5 m,
  un cuerpo de 10 m con techo plano (`src/hitos/datos/museo-pajaritos.js`).
- **Marca `museo-pajaritos` desde 1936**: en 1936, «Nueva sede del Museo Boliviano», con la nota «En obras»; en
  1946, «Museo Boliviano». En 1936 no tiene hito, así que su excepción a R9 va como límite «hito pendiente» en
  `specs/reglas/limites-1936.json`.
- **Ficha** de 1936 y 1946 (`src/museo-pajaritos-fichas.js`).
- **La sede vieja cambia de nombre en 1946**: la marca `museo-boliviano` del frente norte pasa a «Antiguo Museo
  Boliviano», y su ficha y sus dudas dejan de decir que la salida del museo no tiene fuente: la nota de 2018 de la
  Fundación la fecha (ver abajo). Su límite R9 de 1946 sigue: el edificio sigue en pie y sin huella.

## La fuente

Fundación Arquitectura y Ciudad, «1936• Inauguración de la nueva sede del Museo Boliviano» (20-3-2018):
<https://fundaayc.com/2018/03/20/1936-inauguracion-de-la-nueva-sede-del-museo-boliviano/>. Leída el 4-12-2026
a través de un resumen automático con citas literales:

- «ubicado en la esquina de Pajaritos, entre la avenida Sur 2 y la calle Oeste 6»;
- «al Sur del templo de San Francisco»;
- «diseñado por el arquitecto Carlos Raúl Villanueva (1900-1975)», «con la participación del artista plástico
  venezolano Francisco Narváez (1905-1982)», «quien creó el relieve alegórico de la fachada»;
- «decretar la construcción del nuevo edificio el 24 de julio de 1934»;
- «El día 19 de abril el Presidente Eleazar López Contreras inaugura la nueva sede del Museo Boliviano». El año
  1936 está en el título, no en esa frase;
- «La vieja sede de la institución al norte de la Plaza Bolívar»: la frase que fecha la mudanza que #430 había
  dejado sin fuente.

La página no describe el edificio (ni plantas, ni medidas, ni altura) y no dice hasta cuándo estuvo allí el museo.
Trae una sola imagen, la fachada (archivo `nueva-sede-museo-boliviano.jpg`), **sin autor, fecha ni licencia**: se
miró como referencia para leer las plantas y no se reproduce. Muestra un edificio de **dos plantas**, con la
esquina curva, la puerta en arco en la esquina y el rótulo «MUSEO BOLIVIANO» en lo alto. Ninguna página declara
licencia: de los textos solo se citan frases breves.

El Museo Bolivariano de hoy está desde 1960 en otro edificio, el de Graziano Gasparini junto a la Casa Natal
([Wikipedia](https://en.wikipedia.org/wiki/Bolivarian_Museum)). Qué es hoy el edificio de Pajaritos, y si sigue
en pie, **no se halló**.

## Dónde está: los dos planos DCN

Los números completos están en [`museo-pajaritos-georreferencia.json`](museo-pajaritos-georreferencia.json).
El marco es el de la Universidad (`src/hitos/datos/universidad.js`): +a al este, +b al sur.

| Plano | Qué se ve al sur de la iglesia de San Francisco |
|---|---|
| DCN, **1936** (mosaico base) | La franja entre el rayado de la Universidad y la calle del este va **en blanco** hasta b ≈ 97; solo los unos 8 m junto a la calle de Pajaritos van rayados, de corrido con la Universidad |
| DCN, **1946** (escaneo de 1950 a 0,64 m/px) | La franja entera va **rayada** como edificio público, desde el pie de la iglesia (b ≈ 63 a 64) hasta la calle de Pajaritos (b ≈ 104,5), de corrido con la Universidad y **sin línea entre los dos** |

Que el museo sea esa franja sale de tres cosas que coinciden: la fuente lo pone «al Sur del templo de San
Francisco», en la esquina de Pajaritos; es lo que pasa de blanco a rayado entre los dos planos en ese rincón de la manzana; y la foto pone
la entrada en una esquina. El plano de 1946 no rotula el museo.

## Decisiones

1. **Solo en 1946 con volumen.** El plano de marzo de 1936 deja el solar en blanco y ninguna fuente dice en qué
   estado estaba la obra un mes antes de abrir. En 1936 va el nombre, «Nueva sede del Museo Boliviano», con la
   obra declarada en la nota y en la ficha, y su límite R9.
2. **La franja entera**, de la iglesia a la esquina. Los 8 m del sur ya iban rayados en 1936 y pudieron ser de la
   Universidad; se incluyen porque la entrada de la foto está en una esquina, y queda dicho en `verificar` y en la
   ficha.
3. **El lindero del oeste es el borde de la reserva de la Universidad** (a = 50), no una lectura: el plano de 1946
   no traza línea entre los dos.
4. **El museo empieza donde el plano dibuja el pie de la iglesia** (b = 64), no donde termina la iglesia de este
   mapa (b = 55,2), que es 8,7 m más corta que la del plano. Quedan unos 9 m sin edificio entre las dos, dicho en
   la ficha; alargar el museo para taparlos sería inventarle 9 m.
5. **Dos plantas, 10 m, techo plano**: las plantas son las de la foto; el alto es una estimación, como el de
   otras casas de dos plantas del mapa. La esquina curva, el arco y el relieve de Narváez no se dibujan.
6. **La sede vieja**: en 1936 (marzo) el museo sigue allí y la marca dice «Museo Boliviano»; en 1946, «Antiguo
   Museo Boliviano». Su uso después de la mudanza sigue sin fuente con fecha: solo consta que más tarde fue
   Prefectura.

## Reglas de construcción (specs/13)

- **R13**: la manzana de la Universidad y San Francisco (U1772-0202) está **retirada desde 1889** por esos dos
  hitos (`docs/manzanas-hitos.json`): el museo cae en suelo sin manzana, así que no retira ninguna ni deja ninguna
  a caballo. Un test lo comprueba. No hace falta regenerar los datos publicados.
- **Colisiones**: la planta no cruza la de la iglesia ni su reserva, ni la planta ni la reserva de la Universidad
  (test por ejes separadores). Queda dentro del borde de la manzana del modelo, así que no invade la calzada.
- **R9**: en 1946 la marca cae sobre su hito; en 1936, límite «hito pendiente» con evidencia, motivo y cierre.
- Lo que mide la guardia de todas las épocas va en el PR, antes y después.

## Qué queda abierto

- El estado de la obra en marzo de 1936 (cierre del límite R9 de 1936).
- Una vista de época con licencia, una planta o una altura publicada.
- Qué fue del edificio: hasta cuándo fue museo y si sigue en pie.
- La prueba a mano de una persona.
