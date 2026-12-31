# Materiales de la plaza

La primera aplicación es la cara larga del listón. La testa queda con su desgaste anterior.
En el visor, abrir la visita normal en color con Medio o Alto. Usar
`?sinDetalle=superficies` para comparar desde la misma cámara. La tinta, Hoy, Bajo
y los intervalos sin atlas omiten la lectura local. El muestreador y los niveles
filtrados los proporciona el atlas de la visita. No hay una segunda textura.

## Carta de control

![Cal, teja, madera, piedra y hoja bajo luz frontal y rasante](../capturas/v06/muestras.png)

Cada columna muestra un periodo en sus propios ejes, normalizado al cuadrado.
Arriba la iluminación es frontal y abajo forma unos 11° con el plano.
Es una visualización escalar del mapa con luz de prueba. El visor añade color,
entorno, sombras y reflejo GGX. Repetir con
`node tools/rendimiento/superficies.mjs docs/capturas/v06/muestras.png` y
`TOMA=tabla,lado node tests/e2e/superficies.mjs http://localhost:5481/ /tmp/tomas`.

| Familia | Ejes métricos | Periodo en m | Altura óptica en mm |
|---|---|---|---|
| Cal | frente y altura sobre el pie | 2,8 × 2,8 | 4 |
| Teja | transversal y caída | 2,2 × 3,2 | 18 |
| Madera | ancho y largo del listón | 0,44 × 2,4 | 1,4 |
| Piedra | ejes del jardín | 0,9 × 0,9 | 2 |
| Hoja | ancho y largo | 0,8 × 0,8 | 1 |

Son parámetros de representación, sin atribuir esas medidas a objetos históricos.
Los motivos periódicos propios de `atlas-patrones.js` se generan con semilla fija.
La identidad de la pieza desplaza ambas coordenadas. Se calcula la huella antes de
envolverlas y se descuenta medio texel del nivel más grueso interpolado en cada
borde. La contribución cae a cero entre 0,008 y 0,032 periodos por píxel.

El color sRGB de referencia se convierte a lineal fuera del atlas. El atlas es de
datos lineales RGBA8. R modula el pigmento alrededor de 0,5, G interpola la
rugosidad dentro de los límites del material, B da la pendiente de la normal y A
atenúa una vez la luz indirecta, incluido el reflejo del cielo. Ningún canal mueve
los vértices. El resto de la escena mantiene el muestreo anterior.

## Damero y bordes

El adaptador conserva en las UV los metros de la maqueta antes del giro del
damero. En detalle se omiten las 840 placas oscuras a 18 mm del piso tanto en
color como en el mapa de sombras. La propia base clara recibe el dibujo desde
1911. Los centros impares alternan cada dos metros sobre los mismos ejes. El
contraste tiende al promedio al alejarse y el filete se desvanece antes.
En 1889 solo hay un cambio tenue de brillo en las zonas de paso y contacto con
el borde. El mercado conserva su tierra. La rejilla de otras plazas es independiente.

Las distancias al zócalo del jardín salen de las dos cuñas de cada cuadrante en
`jardineras.poligonos`. El contacto atenúa el cielo junto al borde. El pulido
de las diagonales y la cruz es interpretativo. La terraza, las colisiones y
la altura de apoyo se mantienen. Usar `TOMA=diagonal,paso,salida,borde` y
`EPOCA=1889`, `1911`, `1936` o `1946` con el guion de captura.

## Frentes revocados

En una vivienda, el eje horizontal es el de la pared y la altura se mide
sobre la base de esa casa. La semilla y el largo del frente fijan dos escalas
de variación. El pie se oscurece con un límite irregular y la exposición baja
al acercarse al alero. El relieve de la cal usa la máscara de los huecos y
adornos ya dibujados. Se excluyen medianeras, patios marcados, cubiertas,
galpones, ranchos y frentes modernos. En edificios públicos y eclécticos el
tratamiento deja libres los primeros 80 cm de fábrica.

Para los hitos solo se selecciona el material explícito de cal en caras
verticales. El eje tangente se calcula en el mundo y la altura en el modelo.
Sin una cota de alero fiable se omite esa protección. La prueba usa
`TOMA=frente,vecina,sombra,esquina,regreso` en La Torre. La cámara en sombra
sirve como control de una superficie que no cambia.

## Huecos y carpintería

La fachada ya selecciona tipo y apertura con `rectVano` y la semilla de paño.
`carpinteria.js` coloca jambas, dinteles, rejas y salientes cerca del observador.
El shader de vanos conserva la reja, el marco y el balcón de fondo cuando aún
no llega el volumen. Se interviene después de distinguir la hoja cerrada del
interior y antes de esas tres máscaras. Ninguna pieza nueva sale a la calle.

En Medio la sombra depende de la distancia al dintel y a la jamba. El alféizar
aclara el retorno de la ventana. En Alto la abertura deja ver un segundo plano
oscuro y los lados del postigo. El desplazamiento de la embocadura se limita a
11,5 cm por eje y el segundo plano añade hasta 7 cm. La huella en pantalla
desvanece el conjunto entre 1,8 y 10 cm por píxel. Se respetan las vitrinas,
el tipo de hueco, la tinta y las caras identificadas como interiores o ciegas.

## Retiro de La Torre

El encuentro usa las distancias de la sección existente, sobre los ejes de la
[manzana](../torre-calle.md) y con la [cronología de los firmes](../pavimentos.md).
En 1772 continúa el guijarro de [la calle](../suelo-1772.md) hasta el muro.
Desde 1843 se conserva la acera del visor. En el primer metro se distinguen el pie,
la zona pulida de paso y el borde. La cuneta se dibuja en torno a 1,04 m y el
polvo deja paso a la calzada existente antes de 1,54 m. Los rieles, la reserva
del Hotel Madrid, los ingletes y las rampas mantienen su trazado y cota.

Los anchos de desgaste son interpretativos. La cámara `retiro` mira la sección
desde la calle, `brocal` mira hacia el interior de la manzana y `acceso` se acerca
al encuentro. Para comparar el cruce por año usar `TOMA=acera,cruce,coche`.
