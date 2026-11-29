# En 1936 y 1946 las calles del plano de 1936 parten las manzanas heredadas (R13, mecanismo 3 de #245)

Tercer mecanismo del diagnóstico común del generador ([#245, comentario](https://github.com/grunch/caracas/issues/245#issuecomment-7247734737)):
las manzanas nacen una vez y se heredan intactas, así que la cuadra de un plano viejo seguía entera donde el plano de
1936 dibuja una calle que la cruza. El caso visible es el Teatro Municipal: su cuadra de 1772 (`U1772-0051`) seguía
entera en 1936 y 1946, con el teatro «chico» dentro y casas genéricas sobre la calzada. Los otros dos mecanismos son
[`solar-hitos-manzanas.md`](solar-hitos-manzanas.md) (#404) y [`plazas-manzanas.md`](plazas-manzanas.md) (#412).

## La regla

Es parte de R13 ([`specs/13`](../specs/13-reglas-de-construccion.md)). En los pasos `retiro-1936` y `retiro-1946`,
antes de medir los hitos, `tools/geo/calles_manzanas.py` (`partir_por_calles`) mira cada manzana heredada:

1. **Se parte** la que el núcleo de calzada de las calles del plano de 1936 (`nucleosDeCalzada`: los tramos `en1936`
   de `tramos.json`, 4 m, el ancho que ninguna calle deja de tener) deja en **dos o más partes**. La parte mayor
   conserva el id y las demás llevan `-R<k>` (`recortadaDe`, `id_libre` del mecanismo 1), cada una con su rectángulo.
2. **Una parte es una manzana** si mide 100 m² o más (`PARTE_MINIMA_M2`) y le cabe un círculo de 25 m de diámetro
   (`ANCHO_MINIMO_M`). Lo demás (la astilla, la tira larga y angosta junto al borde) no es el otro lado de una calle
   que cruza la cuadra: es la cuadra del plano viejo corrida por el calce (18,7 m RMS el de 1772, 12,4 m el de
   1843), y no la parte. La calle que solo roza el borde no cambia nada.
3. **La franja deja de ser manzana** (`callesAbiertas` en el informe): la calzada y los restos que no son parte. Los
   árboles heredados de la franja mueren en 1936, y las **casas heredadas con un décimo o más de la huella sobre
   ella** también (`casas_sobre_franjas`, con el `ROCE` de R13; `casasRetiradasPorCalle`). La franja no vuelve: la
   calle es del plano.
4. **Cada parte se mide sola con R13**: la que es de un hito se retira entera, como siempre.
5. **No se parten** las manzanas que levantó el propio plano de 1936 o el de 1946 (`M5-…`, `M6-…`): sus casas son el
   dato. Partir es idempotente: las partes de 1936 llegan a 1946 ya partidas.

### Cómo se llegó a los umbrales

La regla del diagnóstico («se parten por el núcleo de calzada») con los umbrales de los mecanismos 1 y 2 (parte de
25 m² o más; muere la casa con más de la mitad dentro) se midió y se descartó:

| Versión | Manzanas partidas en 1936 | Partes nuevas | Casas heredadas que mueren por la calle | Casas con ≥ 10 % sobre las franjas que siguen en pie |
|---|---:|---:|---:|---:|
| Parte ≥ 25 m², muere la casa con más de la mitad en la franja (medida sobre `main` `5072bca1`) | 119 | 172 (36 de menos de 100 m², la menor de 26) | 27 | 370 |
| Parte ≥ 100 m², muere la casa con ≥ 10 % (decisión del responsable, 29-11-2026) | 94 | 135 | 300 | 0 |
| **Parte ≥ 100 m² y de 25 m de ancho, muere la casa con ≥ 10 %** | **24** | **31** (la menor de 877 m²) | **71** | **0** |

- Con la regla de la mitad, una franja de 4 m no cubre casi nunca media casa: quedaban 370 casas atravesadas en la
  calle. Por eso el décimo.
- Con el décimo y sin el ancho, la regla mataba **frentes enteros**: en `U1772-0140` y `U1772-0160` (13 casas cada
  una) la calle de 1936 no cruza la cuadra, corre unos metros por dentro de su borde (la cuadra de 1772 está corrida
  por el calce), y todas las casas de ese frente caían sobre la franja. Las capturas de abajo lo muestran. El ancho
  de 25 m deja fuera esos casos: una parte más angosta que el error del calce no se distingue de un borde corrido.
  Con 8, 12, 16, 20, 25 y 30 m se parten 69, 55, 40, 31, 24 y 16 manzanas (simulado sobre el mismo `retiro1911`);
  `U1772-0160` solo deja de partirse desde 25 m. El diagnóstico hablaba de 17 manzanas.

## Medición en seco

Los pasos `retiro-1936` y `retiro-1946` corridos sobre **copias** de los intermedios (`/disco/dev/caracas-datos-sur`
no se tocó). **Antes** = `main` con #412 (`066a88e2`, el contenido de `dc005483`; todos los pasos desde `manzanas-1772`; sin el Instituto Anatómico de #408, que entró después y no toca ninguna cuadra partida); **después** = esta rama
sobre el mismo `retiro1911`. De 1772 a 1911 nada cambia (el mecanismo empieza en 1936). Los datos no se publican.

| Época | Manzanas antes | después | Retiradas (R13) antes | después | Casas en pie antes | después | Árboles en pie antes | después | Cruces de la tabla R13 antes | después | Partidas | Casas que mueren por la calle |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1936 | 7.049 | 7.084 | 32 | 34 | 15.248 | 15.189 | 43.250 | 43.208 | 54 | 54 | 24 (31 partes) | 71 |
| 1946 | 10.657 | 10.692 | 56 | 58 | 19.249 | 19.190 | 50.182 | 50.140 | 83 | 83 | 0 | 0 |

- **Las 24 partidas**: 2 de la referencia de 1772 (`U1772-0051`, `U1772-0213`), 3 envolventes de 1772, 8 de 1843,
  9 de 1889 y 2 de 1911. Las más partidas son las cuadras grandes de 1843 al oeste (`U1843-0308-A0` en cinco partes,
  `U1843-0306-A0` en cuatro). Las franjas suman 28.682 m².
- **R13**: ninguna retirada se pierde y se suman dos, las dos partes que son de un hito:
  `U1772-0051-R1` (3.441 m², el Teatro Municipal cubre el 77 %: «ocupa la mayor parte») y `M1889-0034-A0-R1`
  (2.711 m², San José, 72 %). Las dos filas pasan de «chico, dentro de la cuadra entera» a «grande, retirar» sobre su
  parte; el resto de la tabla es idéntico. Con el mínimo de 25 m² se retiraban además tres astillas
  (`U1772-0094-R1`, 38 m², del Palacio Arzobispal; `U1772-0133-R1`, 179 m², de San Agustín; `V1772-36009-0-0-R1`,
  152 m², de El Silencio): con la regla final esas cuadras no se parten y no hay nada que retirar; no cambia nada a
  la vista respecto de `main`.
- **Casas**: 71 heredadas mueren por la calle en 1936 (`casasRetiradasPorCalle`) y 5 más por R13
  (`casasRetiradasPorHito`, 18 → 23: las de las dos partes retiradas). `casasNuevas` de 1936 sube de 9.364 a 9.381:
  el plano de 1936 levanta manzana, con sus casas, en restos que dejaron de ser manzana heredada. En 1946 no muere
  ninguna (`casasNuevas` idéntico, 4.174).
- **Lo que queda sobre la calzada**: en las franjas de las 24 partidas, ninguna casa heredada con un décimo o más
  encima (71 → 0). En toda la ciudad siguen 438 casas heredadas con un décimo o más sobre el núcleo (antes 498): son
  las de las cuadras que la calle solo roza por el borde corrido, que esta regla no toca. El suelo de manzana
  heredada sobre el núcleo baja de 77.847 a 59.070 m². Corregir el borde corrido es otro cambio (mover la cuadra, no
  partirla).
- **Casa Natal**: el borde este de su cuadra (hoy `V1772-36895-0-0`) no se mueve; la fachada leída sigue 9,7 m fuera
  de la manzana, antes y después. `CORRIMIENTO_M` de `src/hitos/datos/casa-natal.js` **se queda en 9,7 m**: este
  mecanismo solo recorta y ese borde tendría que crecer bajo la costura del mosaico. Queda pendiente aparte.
- `pytest tools/geo/tests`: 1.167 passed. `npx vitest run`: 2 failed | 2.647 passed; los dos (`hitos.test.js` «pocos triángulos» e `hitos-palacios.test.js` «malla liviana») fallan igual en `main` con la suite completa en esta máquina, pasan solos y pasan en el CI. No se midió el tiempo por cuadro
  ni los modos a pie, en avión y manejando; falta la prueba de una persona.

## Capturas

Misma cámara, modo color, render con GPU, con los datos de las dos corridas en seco servidos por `vite`
(`tests/e2e/capturas-templos.mjs`, con cuatro cámaras nuevas). Las hice yo con Playwright; no reemplazan la prueba de
una persona.

| Vista | Antes (`main` con #412) | Después |
|---|---|---|
| Teatro Municipal (cámara de San Pablo), 1936, desde arriba: la cuadra del teatro queda sola, separada por la calle del plano, y su hito la retira | ![antes](capturas/calles-1936-manzanas/san-pablo-antes-1936-arriba.webp) | ![después](capturas/calles-1936-manzanas/san-pablo-despues-1936-arriba.webp) |
| Teatro Municipal, 1936, de costado | ![antes](capturas/calles-1936-manzanas/san-pablo-antes-1936-costado.webp) | ![después](capturas/calles-1936-manzanas/san-pablo-despues-1936-costado.webp) |
| Teatro Municipal, 1946, desde arriba | ![antes](capturas/calles-1936-manzanas/san-pablo-antes-1946-arriba.webp) | ![después](capturas/calles-1936-manzanas/san-pablo-despues-1946-arriba.webp) |
| `U1843-0310-A0`, 1936, desde arriba: donde más casas mueren (10). Las calles en curva del plano de 1936 cruzan la cuadra de 1843 y queda una sola casa | ![antes](capturas/calles-1936-manzanas/calle-1936-u1843-0310-antes-1936-arriba.webp) | ![después](capturas/calles-1936-manzanas/calle-1936-u1843-0310-despues-1936-arriba.webp) |
| `U1843-0310-A0`, 1936, de costado | ![antes](capturas/calles-1936-manzanas/calle-1936-u1843-0310-antes-1936-costado.webp) | ![después](capturas/calles-1936-manzanas/calle-1936-u1843-0310-despues-1936-costado.webp) |
| `U1843-0055-A0`, 1936, desde arriba: 8 casas | ![antes](capturas/calles-1936-manzanas/calle-1936-u1843-0055-antes-1936-arriba.webp) | ![después](capturas/calles-1936-manzanas/calle-1936-u1843-0055-despues-1936-arriba.webp) |
| `U1843-0055-A0`, 1936, de costado | ![antes](capturas/calles-1936-manzanas/calle-1936-u1843-0055-antes-1936-costado.webp) | ![después](capturas/calles-1936-manzanas/calle-1936-u1843-0055-despues-1936-costado.webp) |
| Regresión: Teatro Municipal, 1911, desde arriba (idéntica: el mecanismo empieza en 1936) | ![antes](capturas/calles-1936-manzanas/san-pablo-antes-1911-arriba.webp) | ![después](capturas/calles-1936-manzanas/san-pablo-despues-1911-arriba.webp) |
| Regresión: `U1772-0140`, 1936, desde arriba (idéntica: la calle solo roza el borde corrido) | ![antes](capturas/calles-1936-manzanas/calle-1936-u1772-0140-antes-1936-arriba.webp) | ![después](capturas/calles-1936-manzanas/calle-1936-u1772-0140-despues-1936-arriba.webp) |

La versión descartada (parte de 100 m² o más, sin el ancho de 25 m), en las mismas vistas: el frente entero muere.

| Vista | Antes | Versión descartada |
|---|---|---|
| `U1772-0140`, 1936, desde arriba | ![antes](capturas/calles-1936-manzanas/calle-1936-u1772-0140-antes-1936-arriba.webp) | ![descartada](capturas/calles-1936-manzanas/calle-1936-u1772-0140-descartada-1936-arriba.webp) |
| `U1772-0160`, 1936, desde arriba | ![antes](capturas/calles-1936-manzanas/calle-1936-u1772-0160-antes-1936-arriba.webp) | ![descartada](capturas/calles-1936-manzanas/calle-1936-u1772-0160-descartada-1936-arriba.webp) |

## Qué dibuja el plano de 1936 donde queda el hueco más grande

`U1843-0310-A0` (12.303 m², 11 casas genéricas heredadas) es la cuadra que queda más vacía: mueren 10 casas y a la
vista queda un descampado con una calle en curva y un solo cuerpo. El recorte del plano DCN de 1936 en ese lugar, con
la cuadra de 1843 en azul, las franjas en rojo y las partes en verde:

![plano de 1936](capturas/calles-1936-manzanas/plano-1936-u1843-0310.webp)

El plano dibuja ahí **una línea a trazos negros y blancos que cruza la cuadra de lado a lado (por el símbolo, una
vía; no leí la leyenda), la calle en curva y terreno en blanco**; lo edificado (el beige) es el 15 % de la cuadra y
está en los bordes norte y sur, donde asoman las manzanas vecinas de 1936 (junto a los rótulos «El Martillo» y «Palo
Grande»), más unas pocas construcciones chicas sueltas. No hay ninguna cuadra de frentes continuos alrededor de un
patio: esa es la cuadra de 1843 que el generador seguía heredando. **El hueco es lo que el
plano dibuja**; lo que sobraba eran las casas heredadas. La medida de lo edificado según el plano (píxeles beige del
mosaico dentro de cada cuadra) en las 24 partidas va de 8 % (`U1843-0010-A0`) a 84 % (`V1772-37555-0-0`); la cuadra
del Teatro tiene 72 % y `U1843-0055-A0`, 27 %. Las de menos de un cuarto edificado son tres (`U1843-0010-A0`,
`M4-0541-A0` y `U1843-0310-A0`): cuadras heredadas que en 1936 ya no eran cuadras. Retirarlas o encogerlas a lo que
el plano edifica sería otra regla (R7: lo edificado sigue al plano), no esta.

## Lo que no resuelve

- Las cuadras corridas por el calce, que la calle de 1936 pisa por el borde sin cruzarlas: 438 casas heredadas
  siguen con un décimo o más sobre el núcleo de calzada. Pide mover o encoger la cuadra, no partirla.
- Los huecos que dejan las casas que mueren: `U1843-0310-A0` queda casi vacía. Nada dice qué se levantó ahí en 1936
  fuera de lo que el plano dibuja (y eso ya lo trae la ciudad de 1936).
- Las manzanas que R13 devuelve en 1946 (cuando su hito ya no está) no pasan por esta regla.
- El borde este de la cuadra de la Casa Natal (`CORRIMIENTO_M`).
