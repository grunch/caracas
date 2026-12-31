# Comprobación de producción del proyecto #1101

## Versión observada el 31 de diciembre de 2026 UTC

[Pages](https://github.com/grunch/caracas/actions/runs/52886046734/job/163731690377) registró un despliegue exitoso de `0b8060f134013a7367be8526f4bb4144768b62b4`. La URL del README redirigió a [caracas.city](https://caracas.city/) con HTTP 200 y el módulo `assets/main-DwTRMApx.js`. El [manifiesto](https://caracas.city/datos/manifiesto.json) coincidió byte a byte con la copia completa de `datos-2026-12-30-de0e94a`, con 19.959 techos y 113.499 árboles. Su SHA-256 fue `189d07bb2eb26b46487f5f881202172a840206167914ef743a4798901cc42f9a`.

Durante la revisión se publicó [el cambio del aviso sin WebGL](https://github.com/grunch/caracas/actions/runs/52904510209/job/163789893213), SHA `36fbf2577992f2445451b4c5aa18f975b675421c`. Se repitieron las 144 combinaciones en `assets/main-C8gn88h0.js`. El manifiesto mantuvo el mismo SHA-256 y no hubo errores de página. Los dos despliegues observados son anteriores a la integración de esta pila. El [plan](../../specs/07-plan-de-implementacion.md) mantiene el estado y los PR por tarea.

| Fase | Evidencia local | Dictamen |
|---|---|---|
| V00 a V06 | Trabajo previo en la rama base | Conservar las referencias y repetir al integrar |
| V07 | Pares a cámara fija en la plaza | Proyección de sombras solo en ensayo |
| V08 | El recorrido de 1911 pasó en Chromium con GPU a 960 × 640 y en orientación vertical simulada. Se corrigió el seguimiento del ocupante del banco | [Revisión del piloto](revision-plaza.md) pendiente de segunda revisión |
| V09 | Con datos completos pasaron el viaje de ida y vuelta del vestuario y la matriz de 42 casos | Mantener la ampliación fuera de la visita habitual |
| V10 | [Guardias y equipos](limites.md) | Faltan teléfonos físicos, gráfica integrada y series comparables sin carga concurrente |
| V11 | El cambio de compilación manual a apagada mantuvo la elección Medio, la cámara y 1911 en Chromium con caché previa | No certificar aún el despliegue de la pila |

### Coste y pruebas de la pila

El [balance con V00](balance-v00.md) reúne 36 mediciones de 1772 y 1946 con el mismo release. La apertura aumentó 22 606 bytes en el perfil completo. En 1946 completo el centro registró 18,7 ms por cuadro frente a 19,1 ms en V00. Ambos rebasan el presupuesto de 16,6 ms. Mantener el ensayo urbano separado del inicio habitual.

Pasaron las 6310 pruebas de Vitest tras corregir el cupo del mercado, las 1530 de pytest y los presupuestos del build en las 25 ramas. En la primera corrida de Playwright sobre la GPU dedicada, las dos comparaciones del mercado y una de materiales dieron diferencias de píxeles. Las tres pasaron con la configuración normal. La repetición completa tras compactar la caché, anterior al ajuste del mercado y de las pruebas por software, empleó esa configuración para `hitos`, `superficies` y `capturas-referencia`, y la RTX 2060 para los demás archivos. Pasaron 309 casos y se omitió uno. Se comprobó por separado que `rendimiento.spec.js` omite la comparación sin trabajador por el tamaño de la ciudad completa. El mismo caso pasó en la muestra con el navegador habitual y con GPU.

En [la tanda del PR #1228](https://github.com/grunch/caracas/actions/runs/52898119974/job/163769096479), el recorrido a pie agotó siete minutos en el renderizado por software. La traza llegó a la vista actual. Se conservaron las comprobaciones del recorrido y se redujo el búfer de dibujo, con los controles de interacción y las capturas a resolución completa en otras pruebas. En la muestra local el recorrido de V10.2 pasó en 3,1 minutos y la versión final en 2,3 minutos. Las pruebas locales no sustituyen la CI y el triaje de cada PR.

La [serie de movimiento sostenido](serie-escritorio.md) distingue la ronda inicial, la corrección del observador de contactos y el control con la versión propuesta.

## Correspondencia del plan con GitHub

Corte del 31 de diciembre de 2026 UTC. Se cotejaron los 55 identificadores de tarea con el título de su hoja, el enlace desde su PR y el estado de ese PR. Los números de cada fila siguen el orden de las tareas de la fase, desde la primera. El enlace de cada fase integrada lleva a su revisión conjunta. Para el resto lleva al seguimiento pendiente de integración.

| Fase | PR por tarea | Estado de los PR | Alcance de la revisión |
|---|---|---|---|
| [V00](https://github.com/grunch/caracas/issues/1102#issuecomment-8234975102) | [#1169](https://github.com/grunch/caracas/pull/1169), [#1170](https://github.com/grunch/caracas/pull/1170), [#1173](https://github.com/grunch/caracas/pull/1173), [#1174](https://github.com/grunch/caracas/pull/1174) | Integrados | Escena de referencia reproducida. Quedaron excesos de memoria. |
| [V01](https://github.com/grunch/caracas/issues/1103#issuecomment-8235029753) | [#1175](https://github.com/grunch/caracas/pull/1175), [#1176](https://github.com/grunch/caracas/pull/1176), [#1190](https://github.com/grunch/caracas/pull/1190), [#1178](https://github.com/grunch/caracas/pull/1178) | Integrados | Perfiles y ayuda revisados antes del cambio de inicio de #1206. |
| [V02](https://github.com/grunch/caracas/issues/1104#issuecomment-8235039944) | [#1179](https://github.com/grunch/caracas/pull/1179), [#1181](https://github.com/grunch/caracas/pull/1181), [#1182](https://github.com/grunch/caracas/pull/1182), [#1185](https://github.com/grunch/caracas/pull/1185) | Integrados | Frenada comprobada en plano. Faltan pendientes y vistas simultáneas de cada lugar. |
| [V03](https://github.com/grunch/caracas/issues/1105#issuecomment-8237132254) | [#1180](https://github.com/grunch/caracas/pull/1180), [#1183](https://github.com/grunch/caracas/pull/1183), [#1186](https://github.com/grunch/caracas/pull/1186), [#1189](https://github.com/grunch/caracas/pull/1189) | Integrados | Bancos y faroles revisados para el piloto de 1911. |
| [V04](https://github.com/grunch/caracas/issues/1106#issuecomment-8239916930) | [#1192](https://github.com/grunch/caracas/pull/1192), [#1193](https://github.com/grunch/caracas/pull/1193), [#1194](https://github.com/grunch/caracas/pull/1194), [#1195](https://github.com/grunch/caracas/pull/1195), [#1196](https://github.com/grunch/caracas/pull/1196) | Integrados | Articulación aprobada para continuar el piloto. |
| [V05](https://github.com/grunch/caracas/issues/1107#issuecomment-8241154485) | [#1198](https://github.com/grunch/caracas/pull/1198), [#1202](https://github.com/grunch/caracas/pull/1202), [#1200](https://github.com/grunch/caracas/pull/1200), [#1201](https://github.com/grunch/caracas/pull/1201) | Integrados | Acceso, bancos y conversaciones comprobados en conjunto. |
| [V06](https://github.com/grunch/caracas/issues/1108#issuecomment-8241914018) | [#1203](https://github.com/grunch/caracas/pull/1203), [#1204](https://github.com/grunch/caracas/pull/1204), [#1205](https://github.com/grunch/caracas/pull/1205), [#1207](https://github.com/grunch/caracas/pull/1207), [#1208](https://github.com/grunch/caracas/pull/1208) | Integrados | Materiales y aberturas aprobados para la prueba de la plaza. |
| [V07](https://github.com/grunch/caracas/issues/1109) | [#1211](https://github.com/grunch/caracas/pull/1211), [#1212](https://github.com/grunch/caracas/pull/1212), [#1213](https://github.com/grunch/caracas/pull/1213), [#1214](https://github.com/grunch/caracas/pull/1214), [#1215](https://github.com/grunch/caracas/pull/1215) | Abiertos | Proyección local en ensayo. Revisar contactos una vez integrado. |
| [V08](https://github.com/grunch/caracas/issues/1110) | [#1216](https://github.com/grunch/caracas/pull/1216), [#1217](https://github.com/grunch/caracas/pull/1217), [#1218](https://github.com/grunch/caracas/pull/1218), [#1219](https://github.com/grunch/caracas/pull/1219) | Abiertos | Piloto aislado. Repetir las transiciones de calidad en main. |
| [V09](https://github.com/grunch/caracas/issues/1111) | [#1220](https://github.com/grunch/caracas/pull/1220), [#1221](https://github.com/grunch/caracas/pull/1221), [#1222](https://github.com/grunch/caracas/pull/1222), [#1223](https://github.com/grunch/caracas/pull/1223), [#1224](https://github.com/grunch/caracas/pull/1224), [#1225](https://github.com/grunch/caracas/pull/1225), [#1226](https://github.com/grunch/caracas/pull/1226) | Abiertos | Cobertura de seis épocas en ensayo. Repetir el mercado con el cupo liviano. |
| [V10](https://github.com/grunch/caracas/issues/1112) | [#1227](https://github.com/grunch/caracas/pull/1227), [#1228](https://github.com/grunch/caracas/pull/1228), [#1229](https://github.com/grunch/caracas/pull/1229), [#1230](https://github.com/grunch/caracas/pull/1230), [#1231](https://github.com/grunch/caracas/pull/1231) | Abiertos | Sin aprobación para extender Automático a otros equipos. |
| [V11](https://github.com/grunch/caracas/issues/1113) | [#1232](https://github.com/grunch/caracas/pull/1232), [#1233](https://github.com/grunch/caracas/pull/1233), [#1234](https://github.com/grunch/caracas/pull/1234), [#1235](https://github.com/grunch/caracas/pull/1235) | Abiertos | Reversión verificada en una copia. Falta comprobar el despliegue de la pila. |

En V05, #1200 y #1201 se incorporaron a la rama que se integró mediante #1202. Se comprobó que los árboles de `d6bec523f` y `ee4765a83` coinciden. La [hoja de conversaciones](https://github.com/grunch/caracas/issues/1138) sigue abierta, aunque su código está en la rama principal. Las otras 29 hojas de V00 a V06 estaban cerradas. Ninguna de las 25 hojas de V07 a V11 tenía revisión posterior en la rama principal.

### Fallos corregidos durante la revisión

Se ajustaron la orientación de las hojas, la detección de movimiento real de la cámara, la recuperación del nivel permitido, la pausa del tranvía, la liberación de recursos de las figuras y el observador del primer contacto. También se comprobó la recuperación de la caché al regresar la red. No se amplió la activación habitual de #1206.

La prueba de vestuario falló en [#1230](https://github.com/grunch/caracas/actions/runs/52898138763/job/163768874704) y [#1232](https://github.com/grunch/caracas/actions/runs/52898160856/job/163774960407). El mercado ocupaba las ocho plazas del perfil liviano por orden de fila. [La corrección de V09.1](https://github.com/grunch/caracas/pull/1220) conserva los puestos más próximos. En 1843, con la misma cámara y semilla, el contador de contactos pasó de cero a cuatro. Con la muestra, la prueba pasó en SwiftShader en V09.1 y en SwiftShader y GPU en V11 sin ampliar la espera. También pasaron los diez ciclos de entrada y salida, las comprobaciones de pérdida de contexto y la matriz de cobertura con renderizado por software.

La prueba de diez vueltas agotó seis minutos en [#1228](https://github.com/grunch/caracas/actions/runs/52910501425/job/163807304648) y [#1230](https://github.com/grunch/caracas/actions/runs/52910517606/job/163808842653). En la traza de #1230 se completaron ocho vueltas. Al agrupar los cambios de cámara y perfil apareció un aumento de geometrías. Al inspeccionar la escena se identificaron baldosas de hitos que el visor sube durante las pausas. La prueba [completa esa cola antes de medir](https://github.com/grunch/caracas/commit/656f49e8), dibuja a un cuarto de resolución por eje y conserva el plazo. En V10.2 y V11.4 con la muestra y SwiftShader tardó 91 s por ejecución. En ambas hubo 111 geometrías en cada una de las primeras cinco salidas y 104 en cada una de las cinco posteriores al viaje a 1843 y vuelta a 1911. Las diez salidas dieron cero bytes de detalle, cero lotes de la zona y cero contactos.

En una [tanda posterior de #1228](https://github.com/grunch/caracas/actions/runs/52918733624/job/163834053924) el viaje de vestuario llegó a guardar cinco vistas antes del límite de ocho minutos. Se redujo el dibujo a un cuarto por eje y se omitió la pasada de sombras en esa prueba. Se conservaron la cámara, las nueve vistas, las comprobaciones de prendas y contactos y el plazo. Con SwiftShader limitado a cuatro núcleos se completó el viaje en 120 s en V10.2 y 121 s en V11.4. Las imágenes de revisión de los PR se obtuvieron por separado a resolución completa.

## Comprobación tras integrar

Registrar el SHA desplegado y repetir con navegador limpio y con caché de la versión anterior. Recorrer los seis años con las cuatro preferencias, alternar color, tinta y hoy y regresar a la plaza. Guardar cámara y tiempo de simulación, pares y vídeos de los pies en marcha, parada y asiento. Contrastar con V00 la plaza, La Torre, mercado, estación, periferia y valle. Repetir en cada equipo la serie de tres visitas de cinco minutos por condición y las diez entradas y salidas. Adjuntar defectos, corrección y segunda prueba en cada hoja antes del dictamen del proyecto. La retirada se reproduce según la [guía de activación](activacion.md).

## Recorrido de referencia ejecutado antes de integrar

Se abrió el sitio desplegado en Chromium 159 con GPU dedicada, 960 × 600 y entrada omitida. Se inició un contexto nuevo y se repitió la visita en una segunda pestaña del mismo contexto. Se comprobaron las cuatro preferencias del selector en color, tinta y hoy. Fueron 72 combinaciones por visita, sin errores de página. En Bajo, tinta y hoy la zona marcó cero. El guion adelantó la ola de cada año. Esta comprobación no mide la duración de la transición ni la velocidad de descarga.

| Año | Cámara |
|---|---|
| 1772 | Mercado a pie |
| 1843 | La Torre a pie |
| 1889 | Estación desde el mapa |
| 1911 | Banco de la Plaza Bolívar a pie |
| 1936 | La Pastora desde el mapa |
| 1946 | Valle |

Una visita caliente aquí indica que se reutilizó el contexto del navegador, sin suponer que cada petición fue atendida desde la caché.

### Siete encuadres de V00 a la propuesta local

Se reconstruyó [V00](https://github.com/grunch/caracas/tree/e05129e0) con el mismo release completo de datos de esta prueba. En [la línea base original](coste.md) el release era distinto. La columna de producción muestra `0b8060f1`. La tercera columna de imágenes corresponde al código de [V11.3](https://github.com/grunch/caracas/tree/721ac3e5) con las correcciones de revisión. Las tres visitas se hicieron en Chromium 159 con la misma RTX 2060 a 960 × 600, semilla 1101, modo color y movimiento reducido. Se adelantó la ola. Se fijaron 14 s donde el visor lo admite.

En el sitio público y en la pila se eligió Alto con perfil completo simulado. La primera prueba se descartó porque la protección de `capture` limitó la visita a Bajo. En ambas se actualizó el selector con `params: new URLSearchParams('pesado')` antes de elegir Alto y se comprobó `nivelDetalle.efectivo`. Se usó `?sinintro&capture&pesado&sinsw&detalleZona=1&semillaPaseo=1101`. El ensayo local añadió `&ensayoEpocas&sombrasPaseo`. En V00 aún no había selector. Estas imágenes no describen la elección automática de un teléfono.

| Lugar | V00 | Sitio publicado | Pila en ensayo | Nivel de zona publicado → local |
|---|---|---|---|---|
| Mercado · 1772 | ![Mercado en v00](../capturas/v11/v00-mercado.png) | ![Mercado en pages](../capturas/v11/pages-mercado.png) | ![Mercado en pila](../capturas/v11/pila-mercado.png) | 2 → 2 |
| La Torre · 1843 | ![La Torre en v00](../capturas/v11/v00-torre.png) | ![La Torre en pages](../capturas/v11/pages-torre.png) | ![La Torre en pila](../capturas/v11/pila-torre.png) | 2 → 2 |
| Caño Amarillo · 1889 | ![Caño Amarillo en v00](../capturas/v11/v00-estacion.png) | ![Caño Amarillo en pages](../capturas/v11/pages-estacion.png) | ![Caño Amarillo en pila](../capturas/v11/pila-estacion.png) | 0 → 2 |
| Plaza Bolívar · 1911 | ![Plaza Bolívar en v00](../capturas/v11/v00-plaza.png) | ![Plaza Bolívar en pages](../capturas/v11/pages-plaza.png) | ![Plaza Bolívar en pila](../capturas/v11/pila-plaza.png) | 2 → 2 |
| La Pastora · 1936 | ![La Pastora en v00](../capturas/v11/v00-pastora.png) | ![La Pastora en pages](../capturas/v11/pages-pastora.png) | ![La Pastora en pila](../capturas/v11/pila-pastora.png) | 0 → 2 |
| Conducción · 1936 | ![Conducción en v00](../capturas/v11/v00-coche.png) | ![Conducción en pages](../capturas/v11/pages-coche.png) | ![Conducción en pila](../capturas/v11/pila-coche.png) | 2 → 2 |
| Valle · 1946 | ![Valle en v00](../capturas/v11/v00-valle.png) | ![Valle en pages](../capturas/v11/pages-valle.png) | ![Valle en pila](../capturas/v11/pila-valle.png) | 0 → 0 |

La toma de la plaza permite distinguir el cambio de copa sobre el banco y la presencia del ocupante. En la estación y La Pastora el nivel local cambia a 2 pero el contador de geometría y tablas adicionales marcó cero. Las panorámicas no acreditan un cambio en las personas. El [par a pie de la estación](https://github.com/grunch/caracas/pull/1222) muestra el cambio desde el andén. En el valle el ensayo bajó a cero y liberó los recursos medidos. Las 21 tomas terminaron sin errores de página.

Para repetirlas, usar las cámaras siguientes en el orden de la tabla. Los pares de posición son x y z en metros. Los ángulos son radianes. El mapa usa distancia y elevación después del giro.

| Escena | Cámara inicial |
|---|---|
| Mercado | A pie desde (−2, 6), giro 0,61 |
| La Torre | A pie desde (65, −47), giro −0,559. La rejilla corrigió la posición a (64,293, −46,293) en las tres visitas |
| Estación | Mapa desde (−998, −138), giro −0,17, distancia 40, elevación 0,32 |
| Plaza | A pie desde (−10,16, 21,11), giro 0,167 |
| La Pastora | Mapa desde (−438, −798), giro 0, distancia 55, elevación 0,51 |
| Conducción | Mapa desde (0, −50), giro 1,5, distancia 60, elevación 0,9. Pulsar Manejar |
| Valle | Mapa desde (0, 0), giro 0, distancia 2500, elevación 1 |

En 1936 se fotografió el coche detenido y se mantuvo W durante 1,8 s. El desplazamiento fue de 4,91, 5,00 y 5,00 m respectivamente, sin cambiar de rumbo. Es una comprobación del arranque en ese tramo. No se midió toda la red vial.

### Registro visual de la versión propuesta

[Vídeo de la visita local en 1911](../capturas/v11/paseo-1911.mp4), 960 × 600, semilla 1101, color y Alto. Son 504 capturas del lienzo a 24 muestras por segundo de simulación. El reloj avanza en pasos fijos. Este vídeo permite revisar poses y apoyos, sin representar la cadencia de un dispositivo.

| Segundo | Acción y cámara |
|---|---|
| 0 a 7 | Aproximación, parada, giro y salida de frente |
| 7 a 14 | Misma secuencia de perfil |
| 14 a 21 | El ocupante del banco se sienta y permanece en el asiento |

La prueba de apoyo de `node tools/rendimiento/apoyos.mjs` compara las dos tallas a 24, 30 y 60 Hz. Las seis series cumplen el umbral de 5 mm en la prueba geométrica. Queda contrastar la discontinuidad y el deslizamiento en coordenadas de la escena en las demás condiciones de V00.
