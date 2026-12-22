# El agua de 1772, del plano de 1772 (#977)

Hasta aquí el sitio pintaba en 1772 el agua segmentada del plano de 1936: a trozos, y en otro sitio que las calles y
manzanas de 1772. Ahora, dentro de lo que cubre el [Exato mapa](../fuentes/mapas/1772-pares-agi-exato-mapa/ficha.json),
el agua es la que ese plano dibuja.

## De dónde sale cada cosa

| Qué | Fuente | Certeza |
|---|---|---|
| Curso del Guaire, el Caroata, Los Padrones, el Catuche, el Anauco y dos afluentes; laguna del sureste | La franja verde entre orillas negras del plano, seguida por su centro en el original y llevada al mosaico con el calce de calles y manzanas | Plano de 1772; error del calce: rms 18,7 m, p90 21,7 m |
| Entrada y salida de los ríos en el borde del plano, y el norte del Anauco con su afluente | El agua del plano de 1936 | **Inferido** (`procedencia` y `motivo` en el JSON) |
| Ancho: Guaire 12 m, quebradas 6 m, afluentes 4 m | Las medianas y p90 del agua de 1936 (Guaire 9,4 y 13,2 m; Catuche 4,0 y 5,8; Caroata 4,0 y 10,6; Anauco 4,2 y 6,0) | **Inferido**: el plano dibuja unos 28 m para una quebrada, que es una convención gráfica |
| Nombre de Los Padrones | La posición, comparada con el plano de 1889; el de 1772 no lo rotula | Inferido |

El agua usa el mismo calce que las calles y manzanas, y así queda del lado de la calle que el plano le da. Ningún cauce se
corrió ni se estrechó para esquivar una casa: donde un bloque generado lo pisa, el que está mal es el bloque.

Al norte del último control del calce la posición de 1772 no está medida (el Anauco saldría unos 340 m corrido): ahí
rige el cauce de 1936. El plano tampoco dibuja por dónde sale el Guaire al este.

## Cómo llega al sitio

`tools/geo/cauces_1772.py` escribe `tools/geo/referencias/1772-cauces.json` (px del mosaico de 1936): `cauces[].eje`,
`lecho`, `reserva` (el lecho y 2 m a cada orilla: lo que casas y manzanas dejan libre), `agua_1936` (la que queda fuera
del plano), `puentes` y `cruces`. Los polígonos son `[[contorno, ...huecos], …]`, con anillos sin cerrar.

`tools/calles-epoca.mjs` pinta el agua en el canal verde de `calles-1772.png`, que ya se baja al abrir: no hay textura
nueva. El shader la usa solo en la época de esa textura (`uCallesEpoca`) y solo si la ficha dice `agua`; con datos
anteriores el sitio sigue como estaba. En las demás épocas el agua es la de 1936.

`tools/arboles-vias.mjs` quita en 1772 los árboles con el tronco en la reserva (174 de 31.331); en las otras épocas
siguen. `node tools/techos-en-agua-1772.mjs` es la puerta: falla si alguna casa de 1772 tiene 1 m² o más en el agua.

## Relieve

El terreno (Copernicus, unos 30 m, actual) no se tocó. Sobre él todos los cauces bajan de punta a punta:

| Cauce | Cota de entrada → salida (m) | Mayor subida en contra (m) |
|---|---|---|
| Guaire | 883,1 → 870,8 | 2,1 |
| Los Padrones | 1007,6 → 908,6 | 2,8 |
| Anauco | 924,3 → 870,1 | 7,4 |
| Caroata | 958,3 → 878,4 | 8,1 |
| Afluente del poniente | 918,7 → 881,4 | 8,7 |
| Catuche | 1002,9 → 870,9 | 13,8 (vuelta de la Trinidad) |

El relieve **contradice** el curso en la vuelta del Catuche y en trechos cortos del Caroata y el Anauco. Puede ser el
error del calce, el del modelo o los rellenos posteriores; no se puede separar con estas fuentes. Rige el plano.

## Puentes y cruces

El plano dibuja tres puentes, en rojo rayado: uno en el Caroata y dos en Los Padrones. No da medida ni nombre, así que
no se modelan. Siete calles cortan un cauce: dos en esos puentes y cinco sin nada dibujado (el tercer puente no tiene
calle medible). En todos el agua pasa continua y corta la calle. Los ocho casos están en
`specs/reglas/limites-1772.json` (`cruces`). El puente de la Trinidad estaba en obra en 1771–72 y los del Anauco son
posteriores ([evidencia](puentes-quebradas-evidencia.md)).

## Límites

- Casas sobre el agua: las pone el generador de manzanas, que tiene que leer `reserva`.
- El monte de ribera (`crece.png`) sigue el agua de 1936; el cauce viejo se cubre de monte, no se muda el bosque.
- El rótulo del Catuche pasó de estar sobre un tejado, en todas las épocas, a 5 m del cauce de 1772 y del de 1936, sin
  casa debajo en ninguna. El del Anauco se movió por lo mismo.
