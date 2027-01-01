# Revisión de la Plaza Bolívar de 1911

Base 0b8060f1, muestra datos-2026-12-30-de0e94a, Chromium con GPU.
En la toma a pie de 960 × 600, semilla 1101, el árbol al norte de la cámara
ocultaba la horqueta. Con V07.1 aparece cielo entre los extremos, sin cambiar
la posición del tronco. En V07.2 el contorno deja de ser poligonal pero aún se
distingue el núcleo oscuro bajo el follaje. El porte es interpretativo según
[la foto de 1910](../../fuentes/imagenes/1910-commons-plaza-bolivar/ficha.json).
Los dieciséis ejemplares y sus ochenta grupos son recuentos del modelo.

| Versión | ms por cuadro del centro | MB de geometría | MB de texturas |
| --- | ---: | ---: | ---: |
| main | 11,8 | 117,5 | 180,1 |
| V07.1 | 12,5 | 117,5 | 180,1 |
| V07.2 | 12,7 | 117,5 | 180,1 |

Una pasada de medir-rendimiento con GPU y sin entrada, con otros procesos activos.
Estas vistas generales no miden coste a pie. La textura ya supera 175 MB en la
base. El tiempo de arranque y las tareas largas requieren repetir sin contención.
La proyección de cuatro torsos queda en ensayo con `?detalleZona=1&sombrasPaseo`
hasta medir su coste frente al contacto solo.

Para el banco se debe fijar el reloj a 14 s. A 7 s el visitante 6 todavía se
acerca al asiento. El guion `node tests/e2e/comparar-paseo.mjs URL_BASE URL_RAMA
CARPETA base,alto,bajo,medio` alterna los niveles y conserva las cinco cámaras.
Repetir con `--planos`. Revisar la deriva de ambos pies, manos y prendas al
sentarse, luz del rostro, veta y hierro, huecos de la copa, vanos de La Torre
y contraste en tinta. Guardar la traza de cada pasada junto a las imágenes.

**Dictamen provisional**. Avanzar con el ensayo urbano aislado. Mantenerlo
fuera de la visita ordinaria hasta la segunda revisión visual, la prueba de
pausas y recuperación y la matriz de hardware de V10. El dictamen de publicación
sigue pendiente de esas comprobaciones y de la revisión posterior en main.

## Comparación alternada

Chromium 159 en RTX 2060, semilla 1101, 960 × 600, color en 1911 y muestra del release. Orden de ejecución base, Alto, Bajo y Medio. Se tomaron 60 intervalos de animación por cámara después de los diez primeros. Cada celda indica la mediana y el percentil 90 en milisegundos.

| Cámara | Base | Alto | Bajo | Medio |
|---|---:|---:|---:|---:|
| Banco | 16,2 / 22,3 | 16,0 / 21,8 | 16,6 / 22,7 | 18,5 / 122,9 |
| Paso | 16,3 / 20,5 | 16,5 / 20,4 | 16,6 / 20,2 | 17,4 / 89,2 |
| Perfil | 16,2 / 21,7 | 17,6 / 53,7 | 16,3 / 21,5 | 16,8 / 100,4 |
| La Torre | 15,7 / 22,5 | 16,5 / 25,0 | 16,7 / 22,1 | 18,9 / 156,0 |
| Jardín | 16,7 / 19,8 | 15,8 / 44,7 | 16,4 / 20,3 | 16,5 / 22,8 |

Con varios navegadores activos hay pausas importantes, especialmente en la pasada de Medio. No se puede atribuir la diferencia al perfil. Severidad alta para decidir una promoción. Repetir en orden inverso, con planos y en un equipo en reposo, antes de habilitarla. El guion mide intervalos de animación del navegador. El tiempo GPU requiere instrumentación aparte.

| Aspecto | Resultado en las tomas | Siguiente comprobación |
|---|---|---|
| Marcha y apoyo | El paso de frente y de perfil mantiene los zapatos bajo la figura. La prueba numérica de apoyo a 24, 30 y 60 Hz pasa en ambas tallas | Medir la deriva de la suela dentro de la escena al girar |
| Proporciones | A los 14 s, el ocupante 6 se sienta de perfil, con los antebrazos sobre el regazo | Revisar el contacto de las manos durante toda la transición |
| Materiales | En Alto se separan las tablas y se leen las vetas desde el banco | Repetir a contraluz en pantalla pequeña |
| Fachadas | Se distinguen el retranqueo y los vanos en la vista oblicua | Revisar la esquina con el plano cargado |
| Vegetación | Se lee la bifurcación y se recorta la copa. Quedan núcleos redondos visibles desde el jardín | Evaluar los claros de V09.6 |
| Fidelidad | La imagen de 1910 permite comparar el porte general. No acredita las prendas o la posición exacta de cada figura | Mantener la atribución como interpretación |
| Fluidez | Pendiente por las pausas de la tabla | Repetir la serie prolongada de V10.4 |

[Vista de base](../capturas/v08/banco-base.png) y [vista en Alto](../capturas/v08/banco-alto.png) con las mismas coordenadas. La referencia usa la cámara de captura, sin activar el detalle por zona.

### Segunda pasada con planos

Se invirtió el orden y se repitieron las cinco cámaras con `--planos`. Un primer intento se interrumpió al cerrarse el navegador. La repetición completa produjo los siguientes percentiles 90 en milisegundos.

| Cámara | Medio | Bajo | Alto | Base |
|---|---:|---:|---:|---:|
| Banco | 22,2 | 21,0 | 21,5 | 19,7 |
| Paso | 22,8 | 20,0 | 20,1 | 20,3 |
| Perfil | 19,5 | 20,4 | 19,9 | 20,3 |
| La Torre | 20,3 | 20,2 | 21,3 | 20,2 |
| Jardín | 19,8 | 20,6 | 20,4 | 19,7 |

No se repitieron las pausas de la primera pasada. Cambiaron tanto el orden como la presencia de planos. No es posible determinar cuál de las dos condiciones o qué carga externa explica la diferencia.

## Repetición del 1 de enero de 2027 con datos completos

**Dictamen del piloto.** Mantener el detalle de la plaza de 1911. Al caminar se distinguen mejor el traje, el apoyo al sentarse y las tablas del banco. En la vista oblicua de La Torre apenas se distingue un cambio entre niveles. La [segunda lectura](https://github.com/grunch/caracas/pull/1247#issuecomment-8273649566) encontró un cruce de la pierna con el banco que se había pasado por alto. La [corrección y su verificación](#comprobación-del-giro-corregido) permiten continuar el ensayo por épocas. Esta revisión no valida teléfonos físicos.

Se comparó [la referencia V07](https://github.com/grunch/caracas/tree/36744739) con el [código del ajuste del valle](https://github.com/grunch/caracas/tree/2195dd8a). Se usaron dos compilaciones locales, el release completo `datos-2026-12-30-de0e94a`, Chromium 159 sobre Linux, RTX 2060 y 960 × 600. En ambas se usó la misma semilla 1101 y el reloj de captura, en 1911, a pie y en color. Cada ajuste abrió un contexto nuevo. Las 40 tomas terminaron sin errores registrados. Los paneles de comparación se leyeron sin etiquetas de nivel, en orden mezclado.

Para repetir, servir ambas compilaciones con gzip en los puertos indicados. El primer servidor corresponde a la referencia.

```sh
node tests/e2e/comparar-paseo.mjs http://localhost:5301/ http://localhost:5303/ sin-planos base,alto,bajo,medio
node tests/e2e/comparar-paseo.mjs http://localhost:5301/ http://localhost:5303/ con-planos medio,bajo,alto,base --planos
```

Cada celda indica el p90 de los intervalos de animación en ms, primero sin planos y después con planos. Se descartaron diez intervalos y se midieron los 60 siguientes. Otras pruebas se ejecutaron en paralelo. Para juzgar el coste de dibujo se usa la [medición separada](limites.md#resultado-conjunto).

| Cámara | Base | Bajo | Medio | Alto |
|---|---:|---:|---:|---:|
| Banco | 18,4 / 18,6 | 19,4 / 19,0 | 19,7 / 19,6 | 18,5 / 19,2 |
| Paso | 18,2 / 18,1 | 18,4 / 19,1 | 17,9 / 18,1 | 18,2 / 18,5 |
| Perfil | 18,6 / 18,7 | 18,7 / 18,7 | 19,0 / 17,9 | 18,4 / 18,7 |
| La Torre | 18,6 / 19,1 | 18,0 / 18,3 | 18,6 / 18,5 | 18,1 / 18,6 |
| Jardín | 18,3 / 19,0 | 18,3 / 18,3 | 18,4 / 18,0 | 19,0 / 17,8 |

### Qué se distingue a pie

| Aspecto | Observación y decisión |
|---|---|
| Marcha | De frente y de perfil a 14,22 s, Medio y Alto muestran los brazos y las piernas separados del saco. Se conserva una sola representación del peatón. |
| Apoyo | En el banco a 14 s, los muslos se apoyan en el asiento y los zapatos quedan sobre el suelo en la vista vertical. Para la continuidad entre cuadros véase la [comprobación de las dos representaciones](https://github.com/grunch/caracas/issues/1138#issuecomment-8271969413). |
| Proporciones | En el actor 6 se distinguen las rodillas flexionadas y las manos sobre el regazo. No se observó un cruce claro de la mano con la madera durante las transiciones muestreadas. |
| Materiales | En Medio y Alto se separan las vetas del banco, el borde de las tablas y el herraje. Conservar ambas versiones. |
| Fachada | En La Torre a 7 s se leen los arcos y la profundidad de los vanos en los cuatro ajustes. La comparación no justifica aumentar el detalle de esa fachada. |
| Vegetación | Desde el jardín a 7 s se ven más claros en Alto. En Medio aún destaca el núcleo redondeado bajo las hojas. Observación artística menor para [la tarea de vegetación](https://github.com/grunch/caracas/issues/1158). |
| Fidelidad | El porte se contrasta con la foto de 1910 citada arriba. La posición, identidad y vestuario concreto de los ocupantes son interpretativos. |
| Fluidez | Los p90 estuvieron entre 17,8 y 19,7 ms. El intervalo más largo de las 40 tomas duró 37,2 ms en el banco con planos y nivel Medio. La [prueba sostenida](serie-escritorio.md) cubre los cambios de época. |

### Giro y asiento en pantalla estrecha

En una ventana de escritorio de 390 × 844 se eligió Alto y el techo fue Medio. La primera espera de nivel 2 agotó su plazo. La repetición comprobó el nivel efectivo 1 sin modificar el techo. Se usó `?capture&sinintro&sinsw&pesado&detalleZona=1`, el selector con los parámetros de prueba de `comparar-paseo.mjs`, sin planos. En cada cámara se arrastró la vista de (230, 180) a (230, 238) en seis pasos y se fijó el reloj con `lab.detalleColonial.fijarTiempo(t)`.

- A partir de 12,25 s se observaron doce muestras a intervalos de un sexto de segundo de frente y otras doce de perfil, con las cámaras del guion. El peatón entra en el encuadre lateral por la derecha y mantiene la identidad al avanzar.
- Para el banco, en (−10,16, 21,115) con giro 0,166, se revisaron 26 muestras de 8 a 22,58 s. Se incluyeron el giro, el descenso al asiento, el reposo y la salida. El [vídeo de referencia de V11](../capturas/v11/paseo-1911.mp4) muestra la secuencia del banco desde el segundo 14 en la ventana ancha.

Las tomas laterales permiten detectar cruces visibles. Una serie de fotogramas separados no descarta una intersección entre muestras ni mide la deriva de la suela en centímetros.

### Segunda lectura y hallazgo del giro

Tras la [solicitud de revisión](https://github.com/grunch/caracas/issues/1152#issuecomment-8272027545), un segundo agente examinó las imágenes antes de leer el dictamen de la primera pasada. Comprobó las 40 tomas, los 50 fotogramas estrechos, las dos referencias del banco y el vídeo cada 0,25 s, con cuadros consecutivos en los apoyos y el giro. Contrastó las observaciones con los ocho informes y la fotografía de 1910.

- **P2, geometría.** En el vídeo original, de 15,46 a 16,17 s, el visitante 6 atraviesa la madera con una pierna. Es visible en el cuadro 384, contando desde cero. En la ventana estrecha ocurre a los 10 s de simulación y a los 10,25 s ya se ha despejado. La prueba de [T82.V05.3](https://github.com/grunch/caracas/issues/1137) debe recorrer el giro completo y comprobar la ropa a la altura de las tablas. Repetir el recorrido después de la corrección, conservando la cámara, la hora y la semilla. Bloquear la promoción del ensayo mientras se comprueba.
- **P3, aspecto.** La marcha frontal resulta rígida y el follaje conserva volúmenes redondos, sobre todo en Medio. La fotografía muestra una vegetación más irregular. De perfil, entre los segundos 7 y 9, los apoyos se alternan junto a una misma junta del piso sin deslizamiento sostenido apreciable. Se mantiene la mejora en el traje y las proporciones.

### Comprobación del giro corregido

El [PR #1248](https://github.com/grunch/caracas/pull/1248) conserva los horarios de visita, la reserva y la posición final en el asiento. El visitante da la media vuelta 36 cm antes, a escala de su talla, y retrocede en dos pasos durante 0,9 s. La tela se dobla por la rodilla sobre el borde delantero de la tabla. La validación de obstáculos sigue incluyendo el último tramo.

| Antes | Después |
|---|---|
| ![La tabla corta la pierna](../capturas/v08-giro/antes.png) | ![La pierna queda delante de la tabla](../capturas/v08-giro/despues.png) |

La imagen corresponde a 10 s de simulación en el banco. En el [vídeo corregido](../capturas/v08-giro/paseo-1911.mp4) es el segundo 16. Se repitieron las tres cámaras del vídeo original con los datos completos de `datos-2026-12-30-de0e94a`, Chromium 159 y RTX 2060, a 960 × 600 en Alto. Se partió de la vista a pie con semilla 1101, en color y sin planos. Se arrastró de (624, 180) a (624, 238) en seis pasos. Cada cámara muestra 168 cuadros a 24 fps. Se repitieron también las 50 muestras estrechas en Medio.

Un segundo agente revisó los 504 fotogramas y las muestras estrechas. En el tramo del banco se aprecia el giro en los cuadros 14 a 35, los apoyos alternos en 36 a 57 y el descenso en 58 a 88. Al levantarse y salir no se observó arrastre de zapatos ni un enganche de las manos. El P2 queda resuelto en esta secuencia. Se mantienen las dos observaciones de aspecto de la segunda lectura.

Para reproducir la comprobación geométrica en un clon con las dependencias y Chromium instalados se ejecutan los siguientes comandos.

```sh
npx vitest run tests/unit/personas/asiento.test.js tests/unit/personas/instancias.test.js
node tests/e2e/comprobar-banco.mjs
node tests/e2e/comprobar-banco.mjs --gpu
```

En la base, la pernera del visitante 6 invadía hasta 17,3 cm el borde delantero a la altura de la madera en la prueba unitaria. La prueba WebGL lee los vértices transformados de la prenda a 60 muestras por segundo, desde dos segundos antes de sentarse hasta un segundo después de levantarse. En la versión corregida, las 7748 poses de cada ejecución quedaron fuera del volumen de control, con una tolerancia de 0,01 mm. Se comprobaron Medio y Alto para los visitantes 1, 2, 6 y 9 y una talla adicional de falda (4). Coincidieron los resultados en SwiftShader y la GPU dedicada. Es una prueba sobre piso plano con una orientación de banco. No cubre relieve arbitrario, toda posible interacción entre peatones ni la representación sencilla de Bajo.
