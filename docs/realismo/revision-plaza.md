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
