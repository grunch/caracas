# Coste de la supresión de techos (#663)

Reproducir con `node tools/medir-supresion.mjs public/datos /ruta/a/main`.
Base 39853dc, Linux, Node, 295 zonas, entrada descomprimida, un par de calentamiento
y nueve pares alternando cuál versión corre primero. Se compara cada resultado
completo con el de la base. Medianas y extremos en ms. Dos series con otros procesos
activos. Se incluyen ambas por la dispersión.

| Serie | Paquete y techos | Base | Índice |
|---|---|---|---|
|1|Centro 2165|23 (16–51)|25 (12–35)|
|1|Ciudad 20523|263 (152–387)|149 (78–265)|
|2|Centro 2165|19 (16–62)|21 (12–28)|
|2|Ciudad 20523|230 (162–331)|89 (59–151)|

El centro no mejora en esas mediciones. El ahorro es de CPU al completar la ciudad.
No se mide aquí el tiempo hasta el primer gesto ni se extrapola al teléfono.
No se modifican los datos ni se cambian topes. Revertir el commit recupera el recorrido exhaustivo.

SHA-256 de los paquetes comprimidos

- centro `b755a70c072fad3c4634b7981849c5d6237178bb8e798f506a80aad49096a2cf`
- ciudad `630d6c6d3c72d9b3f64cd11320449a9d4181556d7ba5418c1e1be31d6665aeb4`
