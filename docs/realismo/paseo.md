# El paseo por la plaza de 1911

Esta es una coreografía de prueba sobre el modelo del jardín. Las rutas, los
turnos y el reparto son decisiones de animación. Los bancos y el pavimento
proceden del [modelo documentado](../../src/hitos/datos/plaza-bolivar.js).
No se atribuyen estas acciones a personas históricas.

En una visita a pie o en coche por la zona de detalle, cuatro de las doce
personas de la plaza tienen un recorrido de ida y vuelta. Cada una parte de
una entrada a 33 m del centro, recorre el paseo longitudinal y gira hacia
el frente de un banco. El ramal transversal se detiene a 75 cm de la tabla.
La semilla 1101 escoge un banco por eje y sentido. Los tramos se preparan al
crear la visita. Se valida cada recorrido completo con la rejilla de la época,
incluidos los extremos, a intervalos de hasta 8 cm. Cuando cambia la rejilla
se revisa la ruta antes de dibujar. Sin información de paso queda el reparto
original. Si una planta tardía interrumpe un ramal activo, se retira ese
recorrido para no transportar al paseante a través del obstáculo.

## Repetir las tomas

Servir la compilación con los datos del proyecto y ejecutar
`node tests/e2e/vida-plaza.mjs http://localhost:5481/ salida alto 960 0,3,4,5,6,8`.
El último argumento indica segundos del reloj de captura. El script abre
el piloto en color y recorre tres cámaras locales. Guarda por toma una
imagen y un JSON con el reloj, la cámara, los actores visibles y el recuento
de figuras articuladas. Se puede repetir con `bajo` para la referencia o
con `medio 390` para comprobar el encuadre estrecho.
