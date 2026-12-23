# Cocheras de tranvía (#570)

Las líneas de tranvía de 1889 (`tranvias-1889`) y de 1911 (`tranvias-1911`) ya corrían por el mapa sin el lugar donde se
guardaban los coches. Este cambio levanta las dos cocheras que un plano de su época dibuja y una fuente con enlace
nombra. Lecturas, coordenadas y búsquedas sin resultado: [`cocheras-tranvia-georreferencia.json`](cocheras-tranvia-georreferencia.json).
Hitos en `src/hitos/datos/cocheras-tranvia.js`, marcas en `src/cocheras-tranvia-datos.js`, fichas en
`src/cocheras-tranvia-fichas.js`, test en `tests/unit/cocheras-tranvia.test.js`.

## Qué se levanta

| Época | Hito | Lo dibuja | Lo nombra | Planta | Modelo |
|---|---|---|---|---|---|
| 1889 | `tranvias-bolivar` | Mestre, bloque rosado n.º 40 | lista de edificios del mismo plano: «40 Tranvías Bolívar» | 34 × 40 m (1.360 m²), leída sobre el trazo | dos naves de una planta con la cumbrera hacia la calle y un portón en cada testero |
| 1911 | `tranvias-electricos-cochera` | Razetti, mancha roja sin número al norte de la avenida Este | Morrison: oficinas y cobertizos «en el costado norte de la Av. Este esquina Av. Vollmer» | la mancha, 2.028 m² | oficinas de dos plantas sobre la avenida, portón de coches al oeste, patio y nave detrás |

### 1889: Tranvías Bolívar

El plano de Mestre cuenta «cinco líneas de tranvías que van á los extremos de la ciudad» y numera en su lista de
edificios «39 Tranvías de Caracas» y «40 Tranvías Bolívar». El 40 es un bloque rosado sobre la calle que sale al este,
por donde pasa la línea de trazo y punto que #274 digitalizó (la esquina más cercana queda a 8,9 m de su eje). Morrison da al Tranvía Bolívar la
línea de la Plaza Bolívar a la estación de La Guaira (1885) y su extensión a la del Central (1886): es la línea que pasa
por delante.

El plano solo da la planta. Las dos naves, los portones, el alto de 6 m y el techo son una lectura del tipo, no de una
fuente, y así lo dicen el `verificar` del hito y las dudas de la marca y la ficha. Las caballerizas no se dibujan: el
plano no separa ningún cuerpo y ninguna fuente las describe.

### 1911: Tranvías Eléctricos de Caracas

La leyenda de edificios públicos de Razetti (n.º 1 a 55, leída en el original) no tiene ningún tranvía. Pero el plano
pinta de rojo, sin número, un edificio al norte de la avenida Este, al este de la calle que sube al norte. Morrison
ubica ahí las oficinas y la cochera de la empresa:

> TEC construyó su edificio de oficinas y los cobertizos para los carros en el costado norte de la Av. Este esquina
> Av. Vollmer [ver mapa]. Los tranvías entraban por los portones de la izquierda para llegar al depósito ubicado atrás.

Su mapa (csm2) marca el depósito («depot») en ese lugar, entre la avenida Fuerzas Armadas y la estación del Central,
y publica una foto del patio y la cochera de la *Revista Técnica* del MOP de abril de 1911: el edificio ya estaba en
pie el año del plano. La única mancha roja de ese costado es esta, así que se le asigna. Hasta ahora el hito de la
Cervecería Nacional decía que ese cuerpo rojo «no se modela porque la leyenda no lo asigna»; ese texto ya apunta a la
cochera.

La disposición (oficinas de dos plantas sobre la avenida, portón a la izquierda, patio y una nave alta detrás) es la
de la cita y la de la postal y la foto que publica Morrison. Esas imágenes no tienen licencia identificada: se miraron
como referencia y no se reproducen. Las medidas de cada cuerpo y las alturas son estimadas.

### La Cervecería

El hito `cerveceria-nacional` (solo 1911) está al sur de la avenida; la cochera de 1911, al norte. El test comprueba que
no se cruzan, y que ninguna de las dos cocheras se cruza con otro hito de su época. El n.º 40 de 1889 cae en parte
donde el calce de 1911 pone la cervecería, pero no conviven: la cervecería nace en 1911 y el n.º 40 muere ese año.

## Reglas de construcción (specs/13)

- **R2**: las plantas quedan fuera del lecho del tranvía (más de 4 m de su eje), en la acera de la calle que dibuja su
  plano (test).
- **R9**: cada marca vive solo en la época de su hito y cae dentro de su planta; no hace falta ningún límite.
- **R11**: 1889 y 1911, las épocas de los planos que las dibujan. Desde 1936 no hay hito (ver abajo).
- **R13**: medido con `tools/hitos-manzanas-tabla.mjs` sobre los informes de retiro del release
  `datos-2026-12-05-5d5bf49` (las dos filas nuevas, en `docs/manzanas-hitos.json`):
  - 1889, `tranvias-bolivar` sobre `U1843-0203-A0`: «a caballo», ocupa el 13 % de la manzana y tiene el 71 % dentro:
    **se conserva** la manzana y el solar del hito queda sin casas ni árboles (`solarCompleto`).
  - 1911, `tranvias-electricos-cochera` sobre `M4-0280-A0`: «grande», el 78 % de la manzana: **se retira entera** al
    regenerar los datos. Hasta entonces el visor ya suprime sus casas y árboles con el solar del hito.
- **Techos bajo hitos** (`node tools/techos-bajo-hitos.mjs`): antes, 0 pares hito-época con casas debajo (125 plantas,
  331 pares); después, 0 (127 plantas, 333 pares).

## Lo que no se encontró (límites)

- **El n.º 39, Tranvías de Caracas.** Se recorrieron las 73 manchas rosadas de más de 100 m² del plano de 1889 calzado y
  ninguna lleva el 39. La línea de esa empresa iba a Palo Grande, fuera de la hoja: la cochera pudo estar ahí, pero
  ninguna fuente consultada lo dice. Hace falta una fuente que la ubique o un plano de 1882–1906 que cubra Palo Grande.
- **1936 y 1946.** Morrison dice que el depósito de la avenida Este funcionó hasta poco antes del cierre de 1947, pero el
  plano DCN de 1936 dibuja esa cuadra como edificado corriente sin rótulo de tranvías, y el mapa de esas épocas sale de
  ese plano. No hay hito ni marca. Razetti en 1919 («Oficina Tranvías Eléctricos.—Av. E., Puente Anauco a Paradero», n.º 56) y el
  plano pictórico de Sosa de 1936-1937 («Plantas y Oficinas de los Tranvías Eléctricos», 19-J) confirman que seguía en
  la avenida Este, pero no dan un contorno que se pueda llevar al DCN (enlaces en [tranvias-dcn](tranvias-dcn.md)).
- **Ramales a las cocheras.** Ni Mestre ni Razetti dibujan desvíos de la línea hacia los edificios: no se dibujan.
- **Caballerizas de 1889.** Sin cuerpo separado en el plano ni descripción en las fuentes.

## Fuentes

| Fuente | Enlace | Qué se tomó |
|---|---|---|
| Plano de Mestre, 1889 (BnF, copia en Commons) | <https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg> | el bloque n.º 40 y la lista de edificios |
| Plano de Razetti, 1911 (Princeton) | <https://maps.princeton.edu/catalog/princeton-05741v14j> | la mancha roja y la leyenda sin tranvías |
| Allen Morrison, «Los tranvías de Caracas» | <https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html> | la ubicación de las oficinas y la cochera, la disposición y la foto de 1911 |
| Allen Morrison, mapa de las líneas | <https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/csm2.html> | el depósito junto a la avenida Vollmer |
| Hannia Gómez, «Primera fila» (2019) | <http://hanniagomez.blogspot.com/2019/03/primera-fila.html> | el edificio de los Tranvías Bolívar en la esquina de La Cervecería (en las dudas, sin plano que lo confirme) |
