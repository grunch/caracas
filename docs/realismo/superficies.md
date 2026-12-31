# Materiales de la plaza

La primera aplicación es la cara larga del listón. La testa queda con su desgaste anterior.
En el visor, abrir `?detalleZona=1` en color con Medio o Alto. Usar
`&sinDetalle=superficies` para comparar desde la misma cámara. La tinta, Hoy, Bajo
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
