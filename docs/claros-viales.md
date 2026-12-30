# Claros viales: las calles del plano que una manzana tapaba (#269, #270, #275)

El sitio hereda manzanas de una época a otra. A veces una heredada cae sobre una calle o un camino que el plano de esa
época sí dibuja. Un **claro** es la franja leída en el plano: el generador abre las manzanas que la pisan, no pone
casas ni árboles encima, y solo en las épocas que se indican.

Los datos están en `tools/geo/referencias/claros-viales.json` (cada uno con su motivo y su evidencia) y el código en
`tools/claros-viales.mjs`. Usa el mismo recorte que las plazas (`tools/geo/plazas_manzanas.py`), con dos diferencias:
vale aunque la manzana solo roce la franja, y conserva el resto si mide al menos 25 m².

| Claro | Épocas | Qué abre | Evidencia |
|---|---|---|---|
| `camino-la-vega-1843` | 1843 | `V1772-06557-08312` y `V1772-06449-08089`, que pisaban 651 y 66 m² de una banda de 8 m | La banda blanca del plano de Jesurún, dentro del recorte calzado: 292 m |
| `camino-viejo-la-guaira-1889` | 1889 | `U1843-0011-A0`, entera | El doble trazo sigue hasta y 4300, junto a «la Represa», con papel vacío a los lados |
| `sur-ocho` | 1936 y 1946 | Las manzanas y casas sobre la «Sur Ocho» | 75 perfiles, 11,9 m de mediana |
| `sucre-cutira` | 1936 y 1946 | Tres roces de casas con la franja de la avenida | 32 perfiles, 11,75 m de mediana |
| `sucre-el-nacimiento` | 1936 y 1946 | La casa de `M5-04194-04806` que entraba hasta 4 m en la avenida entre x 4201 y x 4221 | Las dos líneas de fachada en x 4198 y x 4243 |
| `sucre-diego-de-losada` | 1936 y 1946 | La tira de casas sobre la mitad norte de la avenida | La línea media entre fachadas |

## Las Tinajitas: la causa era el eje

El frente que faltaba y la tira de casas en medio de la calle tenían la misma causa. El eje de la red de hoy va de 4 a
9 m al norte del de 1936, y la reserva de ±3,5 m de `vectorizar.py` borraba con él el frente del norte. La avenida se
centra ahora en la del plano (`centrar` en `tools/geo/referencias/1936-calles.json`).

## Límite: otras heredadas de 1889

Cerca de `U1843-0011-A0` hay otras cuatro, `U1843-0008` a `0010` y `0012`, que el plano de 1889 tampoco dibuja. No pisan
el camino y siguen. No es un caso local: 97 de las 478 manzanas de 1889 tienen menos del 5 % de su suelo sobre lo
edificado en ese plano. Quitarlas es otra decisión (qué hacer donde un plano calla), no un error de vialidad.

## Lo medido en las seis épocas

Antes, los datos publicados el 23-12-2026 (`datos-2026-12-23-4f1e7cc`). Después, la regeneración con todos los claros,
incluidas las ocho calles del tranvía de 1936 ([`tranvias-dcn.md`](tranvias-dcn.md)).

| Época | Manzanas | Suelo de manzanas (m²) | Casas | Techo (m²) |
|---|---:|---:|---:|---:|
| 1772 | 251 → 251 | sin cambio | 2.480 → 2.480 | sin cambio |
| 1843 | 394 → 395 | −716 | 3.473 → 3.472 | −754 |
| 1889 | 478 → 478 | −3.509 | 4.097 → 4.091 | −3.548 |
| 1911 | 849 → 849 | −1.008 | 5.139 → 5.134 | −735 |
| 1936 | 7.390 → 7.387 | −4.063 | 15.553 → 15.531 | −1.781 |
| 1946 | 10.800 → 10.794 | −4.305 | 19.271 → 19.244 | −2.083 |

1843 suma una manzana porque el camino de La Vega parte en dos `V1772-06557-08312`. Esa apertura y la salida de
`U1843-0011-A0` pasan a las épocas siguientes por herencia. En 1911 las manzanas que dibuja Razetti
(`M4-07721-03916-A0` y `M4-07551-04226-A0`) ocupan ese suelo. Una casa nueva de la primera, de 132 m² en (7694, 4546),
pisaba 2,4 m del eje del tranvía de La Pastora en 1936 y 1946. El eje se centró después en la
calle y un claro recorta la casa en esas dos épocas ([`tranvias-dcn.md`](tranvias-dcn.md#las-siete-líneas-anteriores-a-sosa)). En 1936 y 1946
cambian además la «Sur Ocho», la Sucre, las manzanas vecinas a Las Tinajitas y las calles del tranvía.

Techo bajo las franjas que dibuja el visor, en 1936 y en 1946: «Sur Ocho», de 1.063,9 a 0 m²; la Sucre en Las
Tinajitas, de 171,7 a 0 m²; la Sucre entre x 2838 y x 4580, de 33 a 0 m². `tools/medir-corredores.mjs` da 0 choques en
el eje y en los dos bordes de todas las franjas.

### Las doce calles del tranvía que faltaban

Antes, `main` (7c8e41cb4) regenerado el 30-12-2026. Después, la rama con los mismos derivados y los doce claros de
[las siete líneas anteriores a Sosa](tranvias-dcn.md#las-siete-líneas-anteriores-a-sosa).

| Época | Manzanas | Suelo de manzanas (m²) | Casas | Techo (m²) |
|---|---:|---:|---:|---:|
| 1772 | 247 → 247 | sin cambio | 2.476 → 2.476 | sin cambio |
| 1843 | 391 → 391 | sin cambio | 3.468 → 3.468 | sin cambio |
| 1889 | 474 → 474 | sin cambio | 4.087 → 4.087 | sin cambio |
| 1911 | 845 → 845 | sin cambio | 5.130 → 5.130 | sin cambio |
| 1936 | 7.383 → 7.389 | −2.820 | 15.527 → 15.523 | −3.742 |
| 1946 | 10.791 → 10.796 | −2.568 | 19.241 → 19.235 | −2.909 |

Hay más manzanas porque algunos claros parten en dos la que cruzaban. Las ciudades, los árboles y los informes de 1772 a 1911
salen idénticos byte a byte.

`main` regenerado tiene menos casas que los datos publicados (2.480, 3.472, 4.091, 5.134, 15.531 y 19.244): cuatro menos por
época, y tres en 1946. Es de cambios ya fusionados después de publicarlos, no de estos claros.
