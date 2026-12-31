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
el piloto en color y recorre siete cámaras locales. Guarda por toma una
imagen y un JSON con el reloj, la cámara, los actores visibles y el recuento
de figuras articuladas. Se puede repetir con `bajo` para la referencia o
con `medio 390` para comprobar el encuadre estrecho.

## Encuentros

En la cámara `cruce`, a los 269, 270 y 271 segundos, dos visitantes
se apartan sin cambiar su vestuario, talla ni cadencia. La identidad se
elige antes de la visita mediante el índice estable del reparto. La prueba
de parejas compara sus combinaciones de ropa, talla y ritmo. Se puede limitar
el guion con `TOMA=cruce`. Las capturas evalúan la separación objetivo en el
instante solicitado. Al caminar se limita la corrección a 65 cm/s y se comprueba
el suelo de la posición resultante. No se cambia el rumbo de los pies.

Ejecutar `node tools/rendimiento/paseo.mjs` para repetir 50 encuentros por
escenario, en los dos órdenes, durante 600 s a 30 Hz. Un solape es una
distancia entre centros menor de 50 cm. Un retraso es una desviación
longitudinal mayor de 1 mm. En el pasillo la franja útil para los centros
es de 68 cm. Si una obstrucción no deja margen para dos personas, se reduce
el desvío y se mantiene el avance por la ruta validada. No se garantiza una
separación mínima en un paso físicamente insuficiente.

## Usar un banco

El acceso es ahora un punto de paso. El ramal sigue hasta dejar los talones
delante de la tabla. El movimiento termina a 0,43 veces la escala corporal
del centro del asiento. El banco fija el apoyo a la altura de la tabla y la
flexión dura 1,2 s tanto al sentarse como al incorporarse. Cada puesto queda
reservado desde el giro de entrada hasta despejar el ramal. Prima el ocupante
actual y, en llegadas simultáneas, el índice menor. Al retirar la ruta, cambiar
de época o desmontar la escena se eliminan las reservas.

Con la semilla inicial, seguir al actor 6 en las cámaras `lado` y `banco`.
En los segundos 7, 9, 11, 13, 21 y 23 se ven aproximación, giro, flexión,
descanso, incorporación y salida. En el segundo 28 ya se aleja del puesto.
Bajo conserva el ciclo en curso con la geometría sencilla. Al comenzar una
visita en Bajo se conserva el recorrido anterior sin cargar el piloto.

## Conversaciones y pausa

Las dos parejas mantienen un metro entre centros fuera de los ejes de paso.
Para repetir las tomas desde ambos lados, usar las semillas 1101 y 1102.

```sh
for semilla in 1101 1102; do
  SEMILLA=$semilla TOMA=pareja,reverso,tertulia,tertulia-reverso \
    node tests/e2e/vida-plaza.mjs http://localhost:5481/ salida-$semilla alto 960 0,3,6,8
done
```

El guion fija también `semillaPaseo` en la URL. Cada par comparte un turno
con dos silencios. Al hablar se eleva la mano derecha. La mirada, respiración
y transferencia de peso tienen fases propias. En una captura el tiempo sólo
cambia al fijarlo de nuevo. Al ocultar la pestaña o activar el movimiento
reducido se congela el reloj. Volver a la escena conserva la postura. La
animación deja de pedir cuadros al llegar a 16 s sin cambiar de vista.
