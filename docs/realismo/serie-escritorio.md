# Movimiento sostenido en escritorio

Chromium 159.0.8154.6, NVIDIA GeForce RTX 2060, Linux, 1280 × 800, datos completos de datos-2026-12-30-de0e94a, Vite con la pila local hasta V11.2, inicio habitual y ensayo por épocas, antes de las seis correcciones de revisión y de la reducción de tamaño del servicio de caché. La página alternó marcha, giros y cambios entre 1911 y 1946. Se hicieron tres repeticiones con un contexto nuevo por ajuste y una segunda visita en el mismo contexto. Había otros navegadores y compilaciones activos. Los intervalos de animación incluyen carga de CPU y esperas del navegador. No equivalen al tiempo de dibujo de la GPU.

## Cinco minutos por visita

Los percentiles son intervalos en ms. Los dos últimos percentiles corresponden al primer y último minuto. Las pausas duran más de 250 ms. La última columna es el máximo de bytes del detalle leído al soltar cada tecla. El primer nivel corresponde a la primera muestra tras elegir el ajuste. La prueba no fuerza el perfil de hardware.

| Elección | Visita | Vuelta | Efectivo | p50 | p90 | p99 | p90 inicial | p90 final | Pausas | Bytes |
|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| alto | caliente | 1 | alto | 16.7 | 20.8 | 32.2 | 19.4 | 25.2 | 3 | 466784 |
| alto | fría | 1 | alto | 16.7 | 19.5 | 22.6 | 19.5 | 19.6 | 2 | 466784 |
| alto | caliente | 2 | alto | 16.6 | 20.3 | 54.2 | 20.1 | 20.3 | 2 | 466784 |
| alto | fría | 2 | alto | 16.6 | 20.7 | 66.7 | 21.1 | 20.4 | 2 | 466784 |
| alto | caliente | 3 | alto | 16.7 | 19.8 | 24.1 | 20 | 19.7 | 3 | 466784 |
| alto | fría | 3 | alto | 16.7 | 20.2 | 24.6 | 19.9 | 20.5 | 3 | 466784 |
| auto | caliente | 1 | alto → medio → bajo | 17.5 | 26.7 | 118.9 | 28.2 | 24.5 | 21 | 466784 |
| auto | fría | 1 | alto → medio | 18 | 25.7 | 53.2 | 27.7 | 25 | 10 | 466784 |
| auto | caliente | 2 | alto | 16.6 | 20.3 | 27.5 | 19.8 | 20.1 | 2 | 466784 |
| auto | fría | 2 | alto → medio | 16.8 | 23.3 | 66.4 | 31.4 | 21.8 | 9 | 328178 |
| auto | caliente | 3 | alto → medio → bajo | 16.6 | 20.4 | 70.2 | 20 | 20.1 | 2 | 466784 |
| auto | fría | 3 | alto → medio | 16.6 | 20.4 | 61.9 | 20.2 | 20.7 | 3 | 466784 |
| bajo | caliente | 1 | bajo | 17.4 | 23.8 | 36.4 | 24.3 | 23.8 | 7 | 0 |
| bajo | fría | 1 | bajo | 17 | 23.8 | 54.6 | 21.5 | 23.2 | 5 | 0 |
| bajo | caliente | 2 | bajo | 16.6 | 20.6 | 49.8 | 21.4 | 20.7 | 4 | 0 |
| bajo | fría | 2 | bajo | 16.6 | 20 | 59.8 | 19.9 | 20 | 2 | 0 |
| bajo | caliente | 3 | bajo | 16.7 | 19.2 | 21.6 | 19 | 19.1 | 2 | 0 |
| bajo | fría | 3 | bajo | 16.7 | 19.7 | 38.3 | 20 | 19.5 | 3 | 0 |
| medio | caliente | 1 | medio | 16.6 | 21.9 | 62.8 | 25.6 | 20.8 | 4 | 312806 |
| medio | fría | 1 | medio | 17.6 | 24.8 | 67.7 | 28 | 24.7 | 11 | 312806 |
| medio | caliente | 2 | medio | 16.6 | 20.8 | 34.1 | 20.6 | 20.7 | 2 | 312806 |
| medio | fría | 2 | medio | 16.6 | 20.9 | 28.4 | 20.5 | 21.2 | 5 | 312806 |
| medio | caliente | 3 | medio | 16.7 | 19.3 | 21.8 | 19.1 | 19.3 | 2 | 312806 |
| medio | fría | 3 | medio | 16.7 | 19.3 | 21.9 | 19.2 | 19.3 | 2 | 312806 |

No hubo errores de página en las 24 visitas. Bajo mantuvo cero bytes de detalle y los tres ajustes manuales conservaron su nivel. Automático descendió al menos una vez en cinco de las seis visitas. Esta cifra corresponde al algoritmo anterior a la revisión, bajo carga concurrente.

## Corrección de la medición inicial

En la primera versión del guion, elegir el ajuste después de llegar a la plaza atribuía a Bajo una figura del nivel anterior durante el primer cuadro. Las series de cinco minutos anteriores sirven para estudiar el movimiento después de elegir. Se descartó su tiempo hasta la primera figura y no se comparó su arranque entre perfiles. El guion corregido prepara la preferencia antes de cargar el sitio y conserva la elección en la segunda visita. Repetir con `node tests/e2e/uso-sostenido.mjs URL carpeta auto,bajo,medio,alto 3 300`.

En la comprobación corta de 20 segundos por visita con el guion corregido se registró el primer contacto observado desde el comienzo de la navegación. Incluye la preparación de la cámara de 1911 y el cambio de año.

| Elección | Caché | Primer contacto observado en ms |
|---|---|---:|
| alto | caliente | 9412 |
| alto | fría | 13726 |
| auto | caliente | 23100 |
| auto | fría | 21613 |
| bajo | caliente | Sin figuras |
| bajo | fría | Sin figuras |
| medio | caliente | 23809 |
| medio | fría | 24045 |

## Control tras corregir el visor y el guion

Se repitió Automático con el código de [V11.3](https://github.com/grunch/caracas/tree/81f7d360), el release completo y la misma GPU. Se usó la compilación de Vite con los valores de inicio habituales. El guion activa el ensayo por épocas, omite la entrada y fija la preferencia antes de navegar. Para repetir, ejecutar `node tests/e2e/uso-sostenido.mjs URL carpeta auto 1 300`. Se dejaron terminar las otras pruebas locales de navegador antes de iniciar estas dos visitas de cinco minutos. Se registró el primer contacto desde el comienzo de la navegación, antes de colocar la cámara. Una repetición por caché permite comprobar el guion pero no fijar nuevos umbrales.

| Visita | Primer contacto en ms | Niveles | p50 | p90 | p99 | p90 inicial | p90 final | Pausas | Bytes máx. |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| caliente | 6333 | alto | 16.7 | 19.3 | 21.9 | 19.2 | 19.4 | 2 | 466784 |
| fría | 7201 | alto | 16.7 | 19.3 | 21.8 | 19.4 | 19.4 | 2 | 466784 |

En las dos visitas se mantuvo Alto y no hubo errores de página. Se registraron 29 intervalos superiores a 33,34 ms en frío y 26 al repetir. Las dos pausas de cada visita se produjeron en el primer minuto. Cambiaron el código y la carga del equipo entre las dos series, por lo que no se puede atribuir la diferencia a una sola corrección.

## Dictamen

Conservar los umbrales actuales. La variabilidad de la carga de fondo impide atribuir una pausa al nivel de detalle. Repetir sin tareas concurrentes y medir teléfonos físicos y gráfica integrada antes de extender la activación. No se midieron temperatura, consumo eléctrico ni uso de memoria privada de la GPU.
