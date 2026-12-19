# Casas de 1772 fuera de la calzada (#799)

Hallazgo de la auditoría de 1772 (#800): en esquinas del oeste y del sur, casas genéricas de 1772 entraban en la
calle que dibuja el suelo del sitio. Ocho casos señalados (A a H en el issue), todos en envolventes `V1772` («parcelas
visibles»).

## Por qué pasaba

El paso `retiro-1772` genera las casas de cada manzana (`casasDeManzana`) y después las recorta contra el `limite`
de la manzana (`recortar_y_arbolar`, `tools/geo/manzanas_completas.py`). Ese límite viene de la envolvente de la
cuadra, que en las orillas llega hasta el eje de la calle de 1772. El suelo, en cambio, dibuja la calle con los
tramos medibles de `tools/geo/referencias/1772-calles-1936.json` y un núcleo de 4 m (`NUCLEO_M` de
`tools/calles-epoca-lib.mjs`, el que ninguna calle de 1772 deja de tener según la fase 3 de
[08](../specs/08-auditoria-y-correccion-1772.md)). Nada comparaba las casas con ese núcleo.

## Qué cambia

- `recortar_y_arbolar` recibe la calzada (el núcleo de esos tramos, `calzada_de_ejes`) y recorta cada casa contra
  `limite − calzada`; cada casa conserva el trozo mayor fuera de la calle, y los árboles tampoco se siembran ahí.
  El límite de la manzana no cambia: recortarlo partía las tiras de solar de hitos (como `U1772-0204`, al oeste de
  la Plaza Mayor).
- La manzana anota `recorteCalzadaM2` y el resumen del paso lo suma (`recorteCalzada`).
- `tools/techos-en-calzada-1772.mjs` (con su lógica en `tools/techos-en-calzada-1772-lib.mjs`) es la puerta de R2
  para 1772 sobre los datos servidos: techo de cada casa en pie en 1772, con los hitos puestos, sobre el núcleo de
  calzada; sale con 1 desde 1 m² (el `AREA_MINIMA_M2` de la fase 3).

No hay dato histórico nuevo: el núcleo de 4 m es el inferido de la fase 3 y los ejes son los que ya dibuja el sitio.

## Medición

Los pasos desde `epocas` corridos en `main` y en la rama sobre copias de los intermedios (sin publicar):

| Medida | `main` | rama |
|---|---|---|
| Casas de 1772 con techo en el núcleo de calzada (`techos-en-calzada-1772`) | 16 (243 m²) | 0 |
| Manzanas con casas recortadas por la calzada | — | 16 (351 m² de huella) |
| Casas por época (`auditar-manzanas-1772`): 1578 / 1772 / 1843 / 1889 / 1911 / 1936 | 65 / 3.125 / 4.103 / 4.610 / 5.632 / 16.031 | 65 / 3.121 / 4.104 / 4.611 / 5.633 / 16.030 |
| Pares hito-época con casas debajo (`techos-bajo-hitos`) | 4 | 4 |
| Árboles huérfanos (`arboles-bajo-hitos`) | 0 | 0 |
| Choques a pie (`medir-corredores`), rutas que cambian | `vega` en 1936 y 1946: 113 | 112 |

Las cifras de la rama incluyen los PRs de abajo de la pila (#797 y #798): la plazuela de San Pablo quita nueve casas en
1772. 1578 no cambia (sha256 de casas y árboles idénticos). Las demás épocas cambian porque las casas de 1772 siguen en
pie después con la huella recortada; ninguna puerta empeora (R12).

## Capturas

1772, desde arriba, en la misma cámara (antes: `main` regenerado; después: la pila regenerada). Las dos mitades en
`docs/capturas/calzadas-1772-799/`.

| Caso | Antes | Después |
|---|---|---|
| A (−742, 1025) | ![antes A](capturas/calzadas-1772-799/antes-A-cen.webp) | ![después A](capturas/calzadas-1772-799/despues-A-cen.webp) |
| B (−1114, 707) | ![antes B](capturas/calzadas-1772-799/antes-B-cen.webp) | ![después B](capturas/calzadas-1772-799/despues-B-cen.webp) |
| D (−672, 629) | ![antes D](capturas/calzadas-1772-799/antes-D-cen.webp) | ![después D](capturas/calzadas-1772-799/despues-D-cen.webp) |

## Lo que queda

- La calle del suelo es más ancha que el núcleo (el campo de distancia llega a 10 m): una casa puede seguir
  asomando sobre el borde pintado de la calle sin entrar en los 4 m del núcleo. Ensanchar el núcleo pide la
  medida del ancho de calle de 1772 (R4, pendiente de F0), que no hay.
- Los datos publicados cambian solo al regenerar y publicar (`npm run datos`, `datos:publicar`).
