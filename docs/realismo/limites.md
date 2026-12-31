# Límites de detalle por visita

En un cuadro estable se cuentan lotes instanciados de personas, individuos visibles, hojas y bytes adicionales de geometría y animación. No se suma otra vez el atlas compartido. La cifra tampoco incluye la memoria privada del controlador de vídeo. El límite de llamadas solo cubre los lotes de personas en una pasada de color.

| Nivel | Lotes | Personas | Hojas | MiB |
|---|---:|---:|---:|---:|
| Bajo | 0 | 0 | 0 | 0 |
| Medio | 4 | 6 | 400 | 2 |
| Alto | 4 | 12 | 1760 | 6 |

Ejecutar `npx vitest run tests/unit/limites-detalle.test.js` y `npx playwright test paseo-detalle` con datos. El segundo prueba también la descarga inicial en Bajo y la liberación al volver al valle. Para tiempos usar el sitio compilado y `node tests/e2e/uso-sostenido.mjs URL carpeta auto,bajo,medio,alto 3 300`. Anotar SHA, release, resolución, controlador, navegador, temperatura y carga de fondo. Comparar los percentiles del primer y último minuto por caché y revisar las pausas por separado.

| Equipo y navegador | Evidencia disponible | Recomendación para ampliar |
|---|---|---|
| Chromium con RTX 2060 | Recorridos de plaza y épocas, medición puntual | Solo ensayo hasta repetir en reposo |
| Chromium por software | Lógica y límites | Bajo |
| Android modesto y reciente | Pendiente en equipos físicos | Bajo |
| Safari móvil | Pendiente en equipo físico | Bajo |
| Gráficos integrados y otros navegadores de escritorio | Sin serie térmica | Bajo |

Los recorridos con capacidades simuladas prueban el cambio de nivel. No acreditan fluidez. El selector existente de #1206 mantiene su política durante la evaluación. Conservar la ampliación por épocas fuera del inicio común. Si aumenta el coste, desactivar las familias por separado y repetir la misma cámara antes de asignar la causa.
