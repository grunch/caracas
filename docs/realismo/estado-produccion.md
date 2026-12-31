# Comprobación de producción del proyecto #1101

## Versión observada el 31 de diciembre de 2026 UTC

[Pages](https://github.com/grunch/caracas/actions/runs/52886046734/job/163731690377) registró un despliegue exitoso de `0b8060f134013a7367be8526f4bb4144768b62b4`. La URL del README redirigió a [caracas.city](https://caracas.city/) con HTTP 200 y el módulo `assets/main-DwTRMApx.js`. El [manifiesto](https://caracas.city/datos/manifiesto.json) coincidió byte a byte con la copia completa de `datos-2026-12-30-de0e94a`, con 19.959 techos y 113.499 árboles. Su SHA-256 fue `189d07bb2eb26b46487f5f881202172a840206167914ef743a4798901cc42f9a`.

La comprobación anterior identifica la base. El despliegue observado todavía no incluye esta pila. El [plan](../../specs/07-plan-de-implementacion.md) mantiene el estado y los PR por tarea.

| Fase | Evidencia local | Dictamen |
|---|---|---|
| V00 a V06 | Trabajo previo en la rama base | Conservar las referencias y repetir al integrar |
| V07 | Pares a cámara fija en la plaza | Proyección de sombras solo en ensayo |
| V08 | El recorrido de 1911 pasó en Chromium con GPU a 960 × 640 y en orientación vertical simulada. Se corrigió el seguimiento del ocupante del banco | [Revisión del piloto](revision-plaza.md) pendiente de segunda revisión |
| V09 | Con datos completos pasaron el viaje de ida y vuelta del vestuario y la matriz de 42 casos | Mantener la ampliación fuera de la visita habitual |
| V10 | [Guardias y equipos](limites.md) | Faltan teléfonos físicos, gráfica integrada y series comparables sin carga concurrente |
| V11 | El cambio de compilación manual a apagada mantuvo la elección Medio, la cámara y 1911 en Chromium con caché previa | No certificar aún el despliegue de la pila |

## Comprobación tras integrar

Registrar el SHA desplegado y repetir con navegador limpio y con caché de la versión anterior. Recorrer los seis años con las cuatro preferencias, alternar color, tinta y hoy y regresar a la plaza. Guardar cámara y tiempo de simulación, pares y vídeos de los pies en marcha, parada y asiento. Contrastar con V00 la plaza, La Torre, mercado, estación, periferia y valle. Repetir en cada equipo la serie de tres visitas de cinco minutos por condición y las diez entradas y salidas. Adjuntar defectos, corrección y segunda prueba en cada hoja antes del dictamen del proyecto. La retirada se reproduce según la [guía de activación](activacion.md).

### Recorrido de referencia ejecutado antes de integrar

Se abrió el sitio desplegado en Chromium 159 con GPU dedicada, 960 × 600 y entrada omitida. Se inició un contexto nuevo y se repitió la visita en una segunda pestaña del mismo contexto. Se comprobaron las cuatro preferencias del selector en color, tinta y hoy. Fueron 72 combinaciones por visita, sin errores de página. En Bajo, tinta y hoy la zona marcó cero. El guion adelantó la ola de cada año. Esta comprobación no mide la duración de la transición ni la velocidad de descarga.

| Año | Cámara |
|---|---|
| 1772 | Mercado a pie |
| 1843 | La Torre a pie |
| 1889 | Estación desde el mapa |
| 1911 | Banco de la Plaza Bolívar a pie |
| 1936 | La Pastora desde el mapa |
| 1946 | Valle |

El recorrido al volante de 1936 y el contraste con V00 siguen pendientes para la certificación. Una visita caliente aquí indica que se reutilizó el contexto del navegador, sin suponer que cada petición fue atendida desde la caché.

### Registro visual de la versión propuesta

[Vídeo de la visita local en 1911](../capturas/v11/paseo-1911.mp4), 960 × 600, semilla 1101, color y Alto. Son 504 capturas del lienzo a 24 muestras por segundo de simulación. El reloj avanza en pasos fijos. Este vídeo permite revisar poses y apoyos, sin representar la cadencia de un dispositivo.

| Segundo | Acción y cámara |
|---|---|
| 0 a 7 | Aproximación, parada, giro y salida de frente |
| 7 a 14 | Misma secuencia de perfil |
| 14 a 21 | El ocupante del banco se sienta y permanece en el asiento |

La prueba de apoyo de `node tools/rendimiento/apoyos.mjs` compara las dos tallas a 24, 30 y 60 Hz. Las seis series cumplen el umbral de 5 mm en la prueba geométrica. Queda contrastar la discontinuidad y el deslizamiento en coordenadas de la escena en las demás condiciones de V00.
