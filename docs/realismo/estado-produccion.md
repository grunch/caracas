# Comprobación de producción del proyecto #1101

## Entrega de las seis épocas

El alcance de [V10](https://github.com/grunch/caracas/issues/1112#issuecomment-8281738398) se limita a Chromium de escritorio en Linux con NVIDIA GeForce RTX 2060 reconocida, al menos 8 GiB declarados y techo natural Alto. En ese perfil, [Gráficos](activacion.md) admite las figuras articuladas en las seis épocas sin opciones de ensayo. Entrar en color y elegir Medio o Alto. En 1772 y 1843 conviene caminar hacia las mesas del mercado. En el cierre de V11 el umbral de carga era de 100 píxeles. Para la configuración actual consultar [Control del detalle cercano](activacion.md).

En los demás equipos se conserva el inicio de #1206 y el piloto de 1911. La diferencia de vestuario desde 1889 también existe en las figuras sencillas. El [ensayo](https://caracas.city/?detalleZona=1&ensayoEpocas) sigue disponible dentro de los límites del dispositivo. La [matriz](equipos.md) identifica la excepción acordada para teléfonos y GPU integrada. La emulación táctil no certifica esos equipos.

### Activación y reversión

- [#1253](https://github.com/grunch/caracas/pull/1253) fijó el alcance de escritorio. [#1254](https://github.com/grunch/caracas/pull/1254) sustituyó la autorización de toda la compilación por una decisión local. Se reutiliza la identificación de WebGL, sin guardar hardware ni enviar telemetría. [#1255](https://github.com/grunch/caracas/pull/1255) aplicó la cobertura a las personas, la zona y las superficies. La proyección de sombras locales sigue siendo optativa.
- Se descartó promover automáticamente a Alto en el perfil medido. Automático empieza en Bajo y sube como máximo a Medio tras cinco ventanas válidas de tres segundos. El ahorro de datos impide la subida. La elección manual conserva los límites de memoria. Las [trazas de presión y recuperación](https://github.com/grunch/caracas/issues/1166#issuecomment-8272019278) incluyen marcha estable a 30 fps y caída a Bajo.
- En [0681e069](https://github.com/grunch/caracas/issues/1113#issuecomment-8283776160), las visitas de un minuto a producción pasaron de Bajo a Medio en 24,116 y 24,126 segundos en frío y caliente. El cambio entre Alto, Bajo y Medio conservó la cámara y la época. La ampliación se probó por separado.
- En copias locales del código de #1255 se sirvieron sucesivamente una compilación manual, la habitual y otra apagada desde el mismo origen. La segunda conservó la elección Medio y una visita nueva abrió en Bajo. En la última desapareció el selector y se conservó la preferencia sin solicitar zona, instancias ni espera. El [guion](../../tests/e2e/revertir-detalle.mjs) vuelve a fijar año y cámara al abrir. En el sitio público la salida inmediata es elegir Bajo. Para retirar el módulo completo se necesita publicar la [compilación apagada](activacion.md).

### Comparación reproducible de las ramas

Chromium 159, Linux, RTX 2060, datos completos, 1280 × 800, color y movimiento reducido. El [guion de aceptación](../../tests/e2e/visita-validada.mjs) recorrió los seis años y volvió a 1843 en cada compilación. Se usaron las mismas cámaras a pie y los mismos controles. En Bajo las siete imágenes coincidieron píxel a píxel. Las cifras corresponden al encuadre de cada prueba, no a toda la ciudad.

| Zona | Antes | Después |
|---|---|---|
| Automático en 1911 | ![Inicio anterior en Alto](../capturas/perfil-paseo/antes-panel.png) | ![Inicio gradual en Bajo](../capturas/perfil-paseo/despues-panel.png) |
| Mercado en 1772, Alto | ![Figuras sencillas del mercado](../capturas/seis-epocas/antes.png) | ![Personas articuladas del mercado](../capturas/seis-epocas/despues.png) |

Para revisar la marcha se conservan las [cuatro secuencias sobre el terreno](marcha.md) y el [vídeo del banco corregido](../capturas/v08-giro/paseo-1911.mp4). En las paradas de las figuras sencillas el mayor salto medido fue 4,91 mm y la deriva fue nula a la precisión de las matrices. En la [revisión del banco](revision-plaza.md) se corrigió el cruce de la pierna con la tabla. Estas mediciones tienen el alcance de las poses y cámaras indicadas en cada prueba.

### Coste de la ampliación

El [balance con V00](balance-v00.md) conserva el punto de partida. Con el mismo release, #1254 añadió 1038 bytes de apertura y #1255 otros 131. En las pruebas del medidor de ambas ramas no cambiaron los triángulos ni la estimación de memoria gráfica. Los tiempos son de Chromium 159 en Linux con RTX 2060. Los [límites](limites.md) permanecen vigentes.

| Medición | Base | Rama |
|---|---:|---:|
| #1254 · centro de 1946, 40 cuadros, seis visitas | 12,65 ms | 13,45 ms |
| #1254 · mismo giro, doce bloques de cien cuadros | 11,05 ms | 10,90 ms |
| #1255 · centro de 1772, 24 bloques de cien cuadros | 8,10 ms | 8,40 ms |
| #1255 · centro de 1946, 24 bloques de cien cuadros | 11,30 ms | 11,55 ms |

Se indica la mediana de los p50 por bloque o visita, con el promedio de los dos valores centrales para muestras pares. En 1772 el p90 de los bloques de #1255 pasó de 8,95 a 9,70 ms (+8,4 %). En 1946 pasó de 13,60 a 13,30 ms. Los bloques sostenidos usan el [método del giro](limites.md) con una sola página cada vez. En la comparación de ramas cambia también el programa del suelo. No se aisló el coste de ese fragmento.

El heap de 1772 superó el tope de 270 MB en tres de seis visitas de #1255 y una de seis de su base. Los máximos fueron 273 MB en ambas. Las medianas fueron 265 y 235 MB respectivamente. Tras recoger basura en tres visitas por versión, V8 informó de 22 a 22,3 millones de bytes usados en la página. La lectura posterior a la recolección no sustituye a la del medidor. Se conservan los picos y el aumento del p90 como límites de la validación. La alternativa para reducir el coste del paseo es Bajo.

### Sitio publicado tras #1255

El 1 de enero de 2027 UTC [Pages](https://github.com/grunch/caracas/actions/runs/53161120417) sirvió [f9596400](https://github.com/grunch/caracas/commit/f959640001bd3ad1ed636de57d4111b42a3c9ada) mediante `main-CuyQA_fK.js`. El [manifiesto](https://caracas.city/datos/manifiesto.json) coincidió byte a byte con el [release completo](https://github.com/grunch/caracas/releases/tag/datos-2026-12-30-de0e94a). SHA-256 `189d07bb2eb26b46487f5f881202172a840206167914ef743a4798901cc42f9a`.

Se repitió la [matriz de cámaras](#matriz-de-144-combinaciones-en-producción) a 960 × 600 sin parámetros de detalle. Seis años, cuatro ajustes, tres modos y dos visitas dieron 144 combinaciones sin errores de página. En esas cámaras estacionarias Automático quedó en Bajo. En tinta, hoy y Bajo la zona quedó en cero. El perfil de Chromium que había abierto #1254 conservó Medio, las cachés de aplicación y datos y el acceso al selector. Alternar Alto, Bajo y Medio mantuvo la cámara y 1911.

En dos visitas de un minuto caminando en color a 1280 × 800 con el mismo escritorio, Automático pasó de Bajo a Medio a los 24,11 s en frío y 15,07 s en caliente. El p90 fue de 19,1 y 18,9 ms, con dos pausas largas por visita. Los resultados de cinco minutos se detallan en la [serie de escritorio](serie-escritorio.md#visita-habitual-en-las-seis-épocas).

| Figuras articuladas visibles | 1772 | 1843 | 1889 | 1911 | 1936 | 1946 | Vuelta a 1843 |
|---|---:|---:|---:|---:|---:|---:|---:|
| #1254 · Alto, cámara fija | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| #1255 · Medio, cámara fija | 2 | 2 | 1 | 1 | 1 | 1 | 2 |
| #1255 · Alto, cámara fija | 2 | 2 | 1 | 1 | 1 | 1 | 2 |
| #1255 · Bajo, cámara fija | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| #1255 · Alto, a tres metros con el reloj en marcha | 3 | 3 | 1 | 1 | 2 | 1 | 3 |

En la cámara fija se usó movimiento reducido en la URL habitual con `?sinintro`. En el acercamiento a tres metros se eligió al ocupante visible más próximo. Repetir este último recorrido con el enlace de ensayo dio los mismos siete conteos. Las once tomas de control con `capture`, reloj a 14 s, semilla 1101 y Alto simulado coincidieron con las de #1254. Este control reproduce la cobertura anterior.

#### Regreso a los encuadres de V00

Con las [cámaras de referencia](#capturas-de-referencia-previas-a-la-integración) se repitieron los encuadres en [el sitio](https://caracas.city/) con Alto efectivo, 960 × 600, semilla 1101, color y movimiento reducido. Se adelantó la ola sin fijar el reloj de captura. La diferencia es el promedio absoluto de los tres canales RGB por píxel, dividido por 255, frente a las imágenes de V00. Incluye los cambios de pose y del instante de la toma. Una cifra alta no mide calidad.

| Lugar | Diferencia | Bytes de detalle |
|---|---:|---:|
| Mercado | 0,671 % | 157 176 |
| La Torre | 0,881 % | 0 |
| Estación | 2,270 % | 0 |
| Plaza | 5,045 % | 300 530 |
| La Pastora | 0,275 % | 0 |
| Conducción | 2,468 % | 140 000 |
| Valle | 0,024 % | 0 |

En el mercado se distinguen los ocupantes frente a los puestos. La panorámica de la estación y la vista de La Pastora no necesitaron lotes cercanos. En la plaza, el banco está vacío al inicio del movimiento reducido. Para comprobar la acción de sentarse se usó la secuencia animada. El coche recorrió 4,90 m al mantener W durante 1,8 s. El valle liberó los recursos de zona.

#### Revisión e integración

La [CI de #1254](https://github.com/grunch/caracas/actions/runs/53149802420) pasó antes de fusionar. La fusión de #1255 canceló la tanda 2 de la [CI del PR](https://github.com/grunch/caracas/actions/runs/53156403487). Se repitió la tanda y se comprobó por separado la [CI sobre el árbol integrado](https://github.com/grunch/caracas/actions/runs/53161120428). Las ocho tandas del PR y las ocho de main terminaron en verde. El árbol de `4b9f7e5b` coincide con el de `f9596400`.

En las dos ramas pasaron 6382 y 6384 pruebas de Vitest respectivamente, 1530 de pytest en cada una y 310 de Playwright con datos completos por rama. El único caso omitido en cada una, la comparación sin trabajador, pasó aparte en la muestra de 1 km². En Playwright se usó SwiftShader para hitos, superficies y capturas de referencia y la RTX 2060 en el resto. Los controles de accesibilidad se repitieron en Chromium, Firefox y WebKit.

La [relación de los 55 PR originales](#correspondencia-del-plan-con-github) conserva la revisión por fase al cierre de cada corte. El [plan](../../specs/07-plan-de-implementacion.md) añade los PR de seguimiento. Las [pruebas posteriores a la activación](https://github.com/grunch/caracas/issues/1166#issuecomment-8285650115) completan la revisión de V11.2. La excepción de dispositivos físicos se aplica a V10 y V11. Las cifras de esta entrega corresponden al escritorio identificado arriba.

## Verificación de 190a2abd en producción

El 1 de enero de 2027 UTC, [Pages](https://github.com/grunch/caracas/actions/runs/53130532556) publicó [190a2abd](https://github.com/grunch/caracas/commit/190a2abd4d78ba189a36067c129315fd2ad80830). El módulo servido por [caracas.city](https://caracas.city/) fue `main-DjLOeSP5.js`. El manifiesto coincidió byte a byte con el [release completo](https://github.com/grunch/caracas/releases/tag/datos-2026-12-30-de0e94a) identificado abajo.

En 190a2abd se mantenía el piloto habitual de 1911. Para ver personas articuladas en las seis épocas, abrir el [ensayo](https://caracas.city/?detalleZona=1&ensayoEpocas), elegir Alto, entrar en color y caminar hasta estar a unos tres metros de una persona. El vestuario cambia desde 1889 aunque la figura siga siendo simple. El selector respeta el límite del equipo.

### Pruebas del sitio publicado

- Chromium 159 en Linux con RTX 2060. Se repitieron las [144 combinaciones](#matriz-de-144-combinaciones-en-producción) sin errores. En este equipo Automático mantuvo Alto. En tinta, vista actual y Bajo el nivel de la zona quedó en cero.
- En el contexto que conservaba Medio se pudo pasar por Alto, Bajo y Medio sin alterar la cámara ni el año. Se reutilizaron las cachés de aplicación y de datos. En la visita al banco se observaron 0, 221 336 y 300 530 bytes de detalle en Bajo, Medio y Alto. Los tres regresaron a cero en el valle.
- En los [siete encuadres cercanos](#personas-en-alto), la visita habitual dio 0, 0, 0, 1, 0, 0 y 0 figuras articuladas. El ensayo dio 3, 3, 1, 1, 2, 1 y 3 en el mismo orden. Los conteos corresponden a la pantalla en ese instante, con el reloj en marcha.
- Entre `f37761c9` y `190a2abd`, ocho de las once tomas de control coincidieron píxel a píxel. Cambiaron la pendiente de Caño Amarillo y dos vistas lejanas con 20 y 154 píxeles distintos de 576 000. Las dos vistas del centro de 1946 no cambiaron.

### Comprobaciones que completan el primer informe

| Tarea | Resultado y alcance |
|---|---|
| Marcha | [Frente y perfil de cuatro paradas](marcha.md#figuras-simples-en-el-terreno-de-la-visita) con las figuras simples. El mayor salto fue de 4,91 mm y la deriva horizontal fue nula a la precisión de las matrices. |
| Banco y conversaciones | La [segunda lectura](https://github.com/grunch/caracas/issues/1152#issuecomment-8277834960) detectó una pierna que cruzaba la tabla. Se corrigió en [#1248](https://github.com/grunch/caracas/pull/1248) y se comprobaron 7748 poses por ejecución. Se repitieron las [conversaciones](https://github.com/grunch/caracas/issues/1138#issuecomment-8271969413) y el [cambio de época en las seis acciones](https://github.com/grunch/caracas/issues/1107#issuecomment-8280626146). |
| Estación | La [repetición de las 22 tomas](https://github.com/grunch/caracas/issues/1155#issuecomment-8279774617) confirmó la altura de paso del viajero bajo el alero, con los capiteles alineados. |
| Rendimiento | [#1246](limites.md) ahorró 48 MiB estimados en texturas de sombra. La [serie de escritorio](serie-escritorio.md) detectó dos pausas durante el primer paso de 1911 a 1946 en cada visita, también en Bajo. |
| Accesibilidad | [Orca 49.4, zoom al 200 % y movimiento reducido](https://github.com/grunch/caracas/issues/1162#issuecomment-8271993979). La [prueba de foco](https://github.com/grunch/caracas/issues/1162#issuecomment-8279298457) detectó la regresión inducida y pasó al retirarla en Chromium, Firefox y WebKit. El tacto fue simulado. |

### Promoción gradual y reversión en una copia

Con el código de `190a2abd` se generaron cuatro compilaciones locales mediante `npm run build`. Para las tres primeras se fijó `VITE_DETALLE` a `manual`, `gradual` y `apagado`, sin validar el perfil. En la cuarta se usaron `VITE_DETALLE=gradual` y `VITE_PERFIL_VALIDADO=1` solo para el ensayo en la RTX 2060. Esta última bandera afecta a toda la compilación. No se activó en Pages.

El [ensayo con caché previa](../../tests/e2e/revertir-detalle.mjs) usó un mismo origen local en el puerto 5301. Se guardó Medio en la versión manual y se conservó al pasar a gradual. El contexto nuevo empezó en Bajo. Con la mejora apagada se conservó la preferencia. El guion volvió a seleccionar 1911 y a colocar la cámara a pie en (−8,5, 29) en cada apertura. Se comprobó que esa vista se podía repetir. No se midió la persistencia de la cámara ni del año al recargar. Desapareció el selector y no se solicitaron los módulos de zona, instancias ni espera, incluso con `detalleZona=1`.

Se ejecutó `node tests/e2e/uso-sostenido.mjs http://localhost:5301/ resultados auto 3 300` sobre la cuarta compilación. Chromium 159, 1280 × 800, color, ensayo de épocas, memoria y GPU detectadas por el navegador. Un primer inicio se interrumpió al cerrarse Chromium. Se repitieron las seis visitas completas desde cero. No hubo errores de página. Las 370 lecturas de la temperatura de la GPU cada cinco segundos, incluidos los arranques, dieron de 45 a 56 °C.

Los tiempos se expresan en ms. La llegada a Medio se mide desde el inicio del recorrido y el primer contacto desde la navegación. Los percentiles corresponden al intervalo entre cuadros. El recuento sobre 33,34 ms incluye las pausas mayores de 250 ms. Los bytes son el máximo de detalle observado en la zona durante la ruta.

| Vuelta | Caché | A Medio | Primer contacto | p50 | p90 | p99 | p90 inicial | p90 final | >33,34 | Pausas | Bytes |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | fría | 27060 | 42093 | 16,7 | 19 | 21,3 | 18,9 | 19 | 29 | 2 | 312806 |
| 1 | caliente | 24115 | 31420 | 16,7 | 19,1 | 21,3 | 19 | 19,1 | 32 | 2 | 312806 |
| 2 | fría | 15082 | 29537 | 16,7 | 19,1 | 21,3 | 18,9 | 19,2 | 28 | 2 | 312806 |
| 2 | caliente | 24099 | 31270 | 16,7 | 19,1 | 21,4 | 18,9 | 19 | 29 | 2 | 312806 |
| 3 | fría | 15053 | 30141 | 16,7 | 19,1 | 21,3 | 18,9 | 19,1 | 31 | 2 | 312806 |
| 3 | caliente | 24090 | 31258 | 16,7 | 19,1 | 21,3 | 19 | 19,1 | 30 | 2 | 312806 |

En las seis visitas Automático empezó en Bajo, subió a Medio una sola vez y permaneció ahí con techo Alto. Las doce pausas coincidieron con el primer cambio de 1911 a 1946. Esta ventana incluye la recolocación de la cámara. En la [serie anterior](serie-escritorio.md) se observaron dos pausas en esa misma ventana incluso en Bajo. La [prueba con intervalos sintéticos](https://github.com/grunch/caracas/issues/1166#issuecomment-8272019278) cubre la caída sostenida, los 30 fps y la recuperación.

Como control, se repitieron los primeros 36 s en las versiones manual y gradual sin validar, tres veces por versión con caché fría y caliente. Automático se mantuvo en Bajo durante las doce visitas. La zona registró cero bytes de detalle en todas las muestras. En Bajo el observador omite la medición del primer contacto. Los p90 fueron de 18,7 a 18,9 ms en la versión manual y de 18,6 a 18,8 ms en la gradual sin validar. Estas visitas cortas comprueban el arranque.

### Estado de las fases

Tras [#1250](https://github.com/grunch/caracas/pull/1250) y [#1251](https://github.com/grunch/caracas/pull/1251), [Pages](https://github.com/grunch/caracas/actions/runs/53135616662) sirvió `main-CNNGwswy.js` en `2b9139b2`. Se comprobó que el manifiesto y el código del visor no habían cambiado desde `190a2abd`. Los 55 PR originales están integrados y 51 de sus 55 tareas están cerradas. Las revisiones de seguimiento se enlazan aparte de la tabla original.

| Fases | Última comprobación |
|---|---|
| [V00](https://github.com/grunch/caracas/issues/1102#issuecomment-8277921769) y [V01](https://github.com/grunch/caracas/issues/1103#issuecomment-8277922662) | Referencias, límites y selector |
| [V02](https://github.com/grunch/caracas/issues/1104#issuecomment-8280623645) y [V03](https://github.com/grunch/caracas/issues/1105#issuecomment-8280624403) | Pisadas, geometría de bancos y faroles |
| [V04](https://github.com/grunch/caracas/issues/1106#issuecomment-8280625283) y [V05](https://github.com/grunch/caracas/issues/1107#issuecomment-8280626146) | Vestuario, transición de las figuras y ocupación |
| [V06](https://github.com/grunch/caracas/issues/1108#issuecomment-8280627088) y [V07](https://github.com/grunch/caracas/issues/1109#issuecomment-8280628028) | Calle hacia La Torre, materiales, copas y luz |
| [V08](https://github.com/grunch/caracas/issues/1110#issuecomment-8277835974) y [V09](https://github.com/grunch/caracas/issues/1111#issuecomment-8280629469) | Segunda revisión de la plaza y cobertura de seis épocas en ensayo |

**Decisión de publicación.** Se conserva el inicio habitual de #1206 y la alternativa Bajo. El perfil gradual se probó en una copia. No se habilita en el sitio para toda la población a partir de una sola GPU. En V10 faltan [los controles en los navegadores de iOS y Android](https://github.com/grunch/caracas/issues/1162) y [las mediciones en un teléfono modesto, uno reciente y una GPU integrada](https://github.com/grunch/caracas/issues/1163#issuecomment-8280630338). En V11 siguen abiertas [la activación gradual en producción](https://github.com/grunch/caracas/issues/1166) y [la certificación final](https://github.com/grunch/caracas/issues/1168). Las cifras de la RTX 2060 y la emulación táctil no cubren esos equipos.

## Resultado del 31 de diciembre de 2026 UTC

Los 55 PR de las tareas se integraron. [Pages](https://github.com/grunch/caracas/actions/runs/53049408823) publicó [4ca5a1fe](https://github.com/grunch/caracas/commit/4ca5a1fed70558e3b424a46d5eb262011d7a086c) y [caracas.city](https://caracas.city/) sirvió `assets/main-l6FQFxNk.js`. El [manifiesto](https://caracas.city/datos/manifiesto.json) coincidió byte a byte con la copia completa de [datos-2026-12-30-de0e94a](https://github.com/grunch/caracas/releases/tag/datos-2026-12-30-de0e94a), con 19.959 techos y 113.499 árboles. Su SHA-256 fue `189d07bb2eb26b46487f5f881202172a840206167914ef743a4798901cc42f9a`.

**Recomendación en ese corte**

Mantener el piloto habitual de 1911 y el [ensayo de seis épocas](https://caracas.city/?detalleZona=1&ensayoEpocas) por separado. En ese momento quedaban pendientes la segunda [revisión de la plaza](revision-plaza.md), la comprobación con lector de pantalla y Safari móvil y las [mediciones en teléfonos físicos y gráfica integrada](limites.md). No extender Automático ni cerrar el [proyecto](https://github.com/grunch/caracas/issues/1101) con estas pruebas de escritorio.

El [despliegue posterior de 065b8299](https://github.com/grunch/caracas/actions/runs/53055190749) cambió el nombre del módulo a `main-C9ZUafFH.js`. Se comprobó que `src/`, `public/`, `index.html`, el archivo de dependencias fijadas y el manifiesto publicado se mantuvieron iguales. Las cifras y tomas siguientes identifican la versión en que se midieron.

### Personas en Alto

En 4ca5a1fe, [el visor limitaba las articulaciones a 1911](https://github.com/grunch/caracas/blob/4ca5a1fe/src/graficos/habitantes.js#L194). En 1889 ya cambia [el atuendo de algunos peatones](../../src/graficos/figuras.js#L12). Elegir Alto permite ver más detalle dentro de la cobertura de cada época. Para probar la ampliación, abrir el ensayo, elegir Alto y color y acercarse a pie a los ocupantes de la plaza o el mercado. La carga se inicia cuando [una figura visible alcanza 100 píxeles de altura](https://github.com/grunch/caracas/blob/4ca5a1fe/src/graficos/habitantes.js#L302).

En producción, Chromium 159 con RTX 2060, 1280 × 800 y Alto efectivo, se contaron las figuras articuladas visibles con la cámara a unos tres metros de un ocupante. Se adelantó la ola y el reloj siguió en marcha. Los números dependen del encuadre y del instante.

| Visita | 1772 | 1843 | 1889 | 1911 | 1936 | 1946 | Vuelta a 1843 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Habitual | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| Ensayo | 3 | 3 | 1 | 1 | 1 | 1 | 3 |

### Coste y pruebas de la pila

El [balance con V00](balance-v00.md) reúne 36 mediciones de 1772 y 1946 con el mismo release. La apertura aumentó 22 606 bytes en el perfil completo. En 1946 completo el centro registró 18,7 ms por cuadro frente a 19,1 ms en V00. Ambos rebasan el presupuesto de 16,6 ms. Mantener el ensayo urbano separado del inicio habitual.

La [CI de #1242](https://github.com/grunch/caracas/actions/runs/53044168134) completó los 13 trabajos, incluidas ocho tandas E2E. El árbol de `cd759c40` probado coincide con el de `4ca5a1fe`. En local pasaron 6359 pruebas de Vitest y 1530 de pytest. Con datos completos pasaron 309 casos de Playwright y se omitió uno. Se usó el renderizado habitual por software en `hitos`, `superficies` y `capturas-referencia`, donde la GPU dedicada había dado tres diferencias de píxeles en la revisión previa, y la RTX 2060 en los demás archivos. La comparación sin trabajador de `rendimiento.spec.js` se omite por el tamaño de la ciudad completa. Pasó por separado en la muestra de 1 km² con el navegador habitual y con GPU.

En [la tanda del PR #1228](https://github.com/grunch/caracas/actions/runs/52898119974/job/163769096479), el recorrido a pie agotó siete minutos en el renderizado por software. La traza llegó a la vista actual. Se conservaron las comprobaciones del recorrido y se redujo el búfer de dibujo, con los controles de interacción y las capturas a resolución completa en otras pruebas. En la muestra local el recorrido de V10.2 pasó en 3,1 minutos y la versión final en 2,3 minutos. Las pruebas locales no sustituyen la CI y el triaje de cada PR.

La [serie de movimiento sostenido](serie-escritorio.md) distingue la ronda inicial, la corrección del observador de contactos y las repeticiones del código publicado. En la última serie de 24 visitas, terminada el 1 de enero de 2027 UTC, el intervalo mediano fue de 16,7 ms y hubo dos pausas mayores de 250 ms en cada visita. Automático mantuvo Alto en la RTX 2060.

## Correspondencia del plan con GitHub

Corte del 1 de enero de 2027 UTC. Se cotejaron los 55 identificadores de tarea con el título de su hoja, el enlace desde su PR y el estado de ese PR. Los números de cada fila siguen el orden de las tareas de la fase, desde la primera. El [plan](../../specs/07-plan-de-implementacion.md) enlaza las hojas y cada fase de la tabla enlaza su revisión conjunta.

| Fase | PR por tarea | Estado de los PR | Alcance de la revisión |
|---|---|---|---|
| [V00](https://github.com/grunch/caracas/issues/1102#issuecomment-8234975102) | [#1169](https://github.com/grunch/caracas/pull/1169), [#1170](https://github.com/grunch/caracas/pull/1170), [#1173](https://github.com/grunch/caracas/pull/1173), [#1174](https://github.com/grunch/caracas/pull/1174) | Integrados | Escena de referencia reproducida. Quedaron excesos de memoria. |
| [V01](https://github.com/grunch/caracas/issues/1103#issuecomment-8235029753) | [#1175](https://github.com/grunch/caracas/pull/1175), [#1176](https://github.com/grunch/caracas/pull/1176), [#1190](https://github.com/grunch/caracas/pull/1190), [#1178](https://github.com/grunch/caracas/pull/1178) | Integrados | Perfiles y ayuda revisados antes del cambio de inicio de #1206. |
| [V02](https://github.com/grunch/caracas/issues/1104#issuecomment-8235039944) | [#1179](https://github.com/grunch/caracas/pull/1179), [#1181](https://github.com/grunch/caracas/pull/1181), [#1182](https://github.com/grunch/caracas/pull/1182), [#1185](https://github.com/grunch/caracas/pull/1185) | Integrados | Frenada comprobada en plano. [Pendiente y vistas simultáneas comprobadas después](marcha.md#figuras-simples-en-el-terreno-de-la-visita). |
| [V03](https://github.com/grunch/caracas/issues/1105#issuecomment-8237132254) | [#1180](https://github.com/grunch/caracas/pull/1180), [#1183](https://github.com/grunch/caracas/pull/1183), [#1186](https://github.com/grunch/caracas/pull/1186), [#1189](https://github.com/grunch/caracas/pull/1189) | Integrados | Bancos y faroles revisados para el piloto de 1911. |
| [V04](https://github.com/grunch/caracas/issues/1106#issuecomment-8239916930) | [#1192](https://github.com/grunch/caracas/pull/1192), [#1193](https://github.com/grunch/caracas/pull/1193), [#1194](https://github.com/grunch/caracas/pull/1194), [#1195](https://github.com/grunch/caracas/pull/1195), [#1196](https://github.com/grunch/caracas/pull/1196) | Integrados | Articulación aprobada para continuar el piloto. |
| [V05](https://github.com/grunch/caracas/issues/1107#issuecomment-8241154485) | [#1198](https://github.com/grunch/caracas/pull/1198), [#1202](https://github.com/grunch/caracas/pull/1202), [#1200](https://github.com/grunch/caracas/pull/1200), [#1201](https://github.com/grunch/caracas/pull/1201) | Integrados | Acceso, bancos y conversaciones comprobados en conjunto. |
| [V06](https://github.com/grunch/caracas/issues/1108#issuecomment-8241914018) | [#1203](https://github.com/grunch/caracas/pull/1203), [#1204](https://github.com/grunch/caracas/pull/1204), [#1205](https://github.com/grunch/caracas/pull/1205), [#1207](https://github.com/grunch/caracas/pull/1207), [#1208](https://github.com/grunch/caracas/pull/1208) | Integrados | Materiales y aberturas aprobados para la prueba de la plaza. |
| [V07](https://github.com/grunch/caracas/issues/1109#issuecomment-8254468953) | [#1211](https://github.com/grunch/caracas/pull/1211), [#1212](https://github.com/grunch/caracas/pull/1212), [#1213](https://github.com/grunch/caracas/pull/1213), [#1214](https://github.com/grunch/caracas/pull/1214), [#1215](https://github.com/grunch/caracas/pull/1215) | Integrados | Contactos revisados a cámara fija. Proyección local en ensayo. |
| [V08](https://github.com/grunch/caracas/issues/1110#issuecomment-8258617015) | [#1216](https://github.com/grunch/caracas/pull/1216), [#1217](https://github.com/grunch/caracas/pull/1217), [#1218](https://github.com/grunch/caracas/pull/1218), [#1219](https://github.com/grunch/caracas/pull/1219) | Integrados | El cambio de calidad conserva año y cámara. [Giro corregido tras la segunda revisión](revision-plaza.md). |
| [V09](https://github.com/grunch/caracas/issues/1111#issuecomment-8264453750) | [#1220](https://github.com/grunch/caracas/pull/1220), [#1221](https://github.com/grunch/caracas/pull/1221), [#1222](https://github.com/grunch/caracas/pull/1222), [#1223](https://github.com/grunch/caracas/pull/1223), [#1224](https://github.com/grunch/caracas/pull/1224), [#1225](https://github.com/grunch/caracas/pull/1225), [#1226](https://github.com/grunch/caracas/pull/1226) | Integrados | Seis épocas en ensayo. Mercado revisado tras corregir el cupo liviano. |
| [V10](https://github.com/grunch/caracas/issues/1112#issuecomment-8269663492) | [#1227](https://github.com/grunch/caracas/pull/1227), [#1228](https://github.com/grunch/caracas/pull/1228), [#1229](https://github.com/grunch/caracas/pull/1229), [#1230](https://github.com/grunch/caracas/pull/1230), [#1231](https://github.com/grunch/caracas/pull/1231) | Integrados | Sin aprobación para extender Automático a otros equipos. |
| [V11](https://github.com/grunch/caracas/issues/1113#issuecomment-8269663897) | [#1232](https://github.com/grunch/caracas/pull/1232), [#1233](https://github.com/grunch/caracas/pull/1233), [#1234](https://github.com/grunch/caracas/pull/1234), [#1235](https://github.com/grunch/caracas/pull/1235) | Integrados | Producción y caché verificadas. Reversión local comprobada. Certificación pendiente. |

En V05, #1200 y #1201 se incorporaron a la rama que se integró mediante #1202. Se comprobó que los árboles de `d6bec523f` y `ee4765a83` coinciden. Antes de las comprobaciones adicionales de este informe, GitHub marcaba 47 hojas cerradas y ocho abiertas. Estas últimas corresponden a [conversaciones](https://github.com/grunch/caracas/issues/1138), [revisión de la plaza](https://github.com/grunch/caracas/issues/1152), [memoria](https://github.com/grunch/caracas/issues/1160), [accesibilidad](https://github.com/grunch/caracas/issues/1162), [equipos](https://github.com/grunch/caracas/issues/1163), [presupuestos](https://github.com/grunch/caracas/issues/1164), [promoción automática](https://github.com/grunch/caracas/issues/1166) y [certificación](https://github.com/grunch/caracas/issues/1168). El estado de integración del PR y el dictamen de cada fase se registran por separado.

### Fallos corregidos durante la revisión

Se ajustaron la orientación de las hojas, la detección de movimiento real de la cámara, la recuperación del nivel permitido, la pausa del tranvía, la liberación de recursos de las figuras y el observador del primer contacto. También se comprobó la recuperación de la caché al regresar la red. No se amplió la activación habitual de #1206.

La prueba de vestuario falló en [#1230](https://github.com/grunch/caracas/actions/runs/52898138763/job/163768874704) y [#1232](https://github.com/grunch/caracas/actions/runs/52898160856/job/163774960407). El mercado ocupaba las ocho plazas del perfil liviano por orden de fila. [La corrección de V09.1](https://github.com/grunch/caracas/pull/1220) conserva los puestos más próximos. En 1843, con la misma cámara y semilla, el contador de contactos pasó de cero a cuatro. Con la muestra, la prueba pasó en SwiftShader en V09.1 y en SwiftShader y GPU en V11 sin ampliar la espera. También pasaron los diez ciclos de entrada y salida, las comprobaciones de pérdida de contexto y la matriz de cobertura con renderizado por software.

La prueba de diez vueltas agotó seis minutos en [#1228](https://github.com/grunch/caracas/actions/runs/52910501425/job/163807304648) y [#1230](https://github.com/grunch/caracas/actions/runs/52910517606/job/163808842653). En la traza de #1230 se completaron ocho vueltas. Al agrupar los cambios de cámara y perfil apareció un aumento de geometrías. Al inspeccionar la escena se identificaron baldosas de hitos que el visor sube durante las pausas. La prueba [completa esa cola antes de medir](https://github.com/grunch/caracas/commit/656f49e8), dibuja a un cuarto de resolución por eje y conserva el plazo. En V10.2 y V11.4 con la muestra y SwiftShader tardó 91 s por ejecución. En ambas hubo 111 geometrías en cada una de las primeras cinco salidas y 104 en cada una de las cinco posteriores al viaje a 1843 y vuelta a 1911. Las diez salidas dieron cero bytes de detalle, cero lotes de la zona y cero contactos.

En una [tanda posterior de #1228](https://github.com/grunch/caracas/actions/runs/52918733624/job/163834053924) el viaje de vestuario llegó a guardar cinco vistas antes del límite de ocho minutos. Se redujo el dibujo a un cuarto por eje y se omitió la pasada de sombras en esa prueba. Se conservaron la cámara, las nueve vistas, las comprobaciones de prendas y contactos y el plazo. Con SwiftShader limitado a cuatro núcleos se completó el viaje en 120 s en V10.2 y 121 s en V11.4. Las imágenes de revisión de los PR se obtuvieron por separado a resolución completa.

En la [segunda comprobación de V09](https://github.com/grunch/caracas/issues/1111#issuecomment-8267334857) se revisó el fallo de #1226. Tras la integración, [la tanda de cobertura](https://github.com/grunch/caracas/actions/runs/53030916686/job/164207775371) agotó el plazo en GitHub. [#1241](https://github.com/grunch/caracas/pull/1241) redujo el búfer de dibujo de la prueba en CI y amplió el plazo. Se conservó la matriz de 42 casos. La prueba pasó con la muestra local por software y en la CI de #1242.

## Comprobación tras integrar

Se guardó un perfil de Chromium 159 a 1280 × 800 con Medio y el servicio de caché activo en [b23ee991](https://github.com/grunch/caracas/actions/runs/53039723333) (`main-C8a8Sp5J.js`). Se reabrió ese perfil en la misma URL con `?sinintro` tras el despliegue. Cargó `main-l6FQFxNk.js` y conservó Medio con las cachés `caracas-app-v1` y `caracas-datos-v1`. Pasar por Alto, Bajo y Medio mantuvo 1911 y la cámara a pie en (−9,88, 18,83).

Con compilaciones locales del mismo árbol y un único origen se pasó de manual a gradual sin validación y después a apagado. En las dos primeras una sesión nueva arrancó en Bajo. Al apagar se conservó la elección Medio guardada, la cámara y 1911, sin selector ni peticiones de los módulos del detalle. También se volvió a recorrer la plaza sin red tras una primera visita conectada. La [retirada](activacion.md) se probó fuera del sitio público.

Tras la integración pasaron 115 pruebas unitarias dirigidas y nueve pruebas E2E con datos completos en Chromium. Incluyeron diez entradas y salidas, pérdida de contexto, módulo ausente, ahorro de datos, cambio de época y regreso al valle. Se probó el selector por separado en Firefox y WebKit con Playwright, tacto simulado, teclado, texto al 200 % y almacenamiento bloqueado. El servidor de desarrollo agotó los observadores de archivos al recorrer el directorio de trabajo. Se repitieron ambas pruebas en una copia limpia de la revisión publicada, sin avisos. La comprobación con el lector de pantalla de un dispositivo sigue pendiente.

### Matriz de 144 combinaciones en producción

Se abrió el sitio desplegado en Chromium 159 con GPU dedicada, 960 × 600 y entrada omitida. Se inició un contexto nuevo y se repitió la visita en una segunda pestaña del mismo contexto. Se comprobaron las cuatro preferencias del selector en color, tinta y hoy. Fueron 72 combinaciones por visita, sin errores de página. Las 144 combinaciones cargaron el mismo módulo y la época esperada. Automático eligió Alto en esta máquina. En Bajo, tinta y hoy la zona marcó cero. El guion adelantó la ola de cada año. Esta comprobación no mide la duración de la transición ni la velocidad de descarga.

| Año | Cámara |
|---|---|
| 1772 | Mercado a pie |
| 1843 | La Torre a pie |
| 1889 | Estación desde el mapa |
| 1911 | Banco de la Plaza Bolívar a pie |
| 1936 | La Pastora desde el mapa |
| 1946 | Valle |

Una visita caliente aquí indica que se reutilizó el contexto del navegador, sin suponer que cada petición fue atendida desde la caché.

### Siete encuadres tras el despliegue

Se repitieron las siete cámaras de la tabla siguiente en producción con y sin las dos opciones del ensayo. Las 14 tomas se completaron sin errores de página. Al comparar el ensayo desplegado con las capturas locales de la última columna de imágenes coincidieron píxel a píxel mercado, La Torre, estación, La Pastora y valle. En plaza y conducción la diferencia absoluta media normalizada fue del 0,13 % y 0,27 % respectivamente. En la plaza se ve el ocupante del banco, y desde la estación y La Pastora siguen sin cargarse figuras cercanas en la toma amplia. El coche recorrió 5,00 m en la visita habitual y 4,99 m en el ensayo.

### Capturas de referencia previas a la integración

Se reconstruyó [V00](https://github.com/grunch/caracas/tree/e05129e0) con el mismo release completo de datos de esta prueba. En [la línea base original](coste.md) el release era distinto. La columna de producción muestra `0b8060f1`. La tercera columna de imágenes corresponde al código de [V11.3](https://github.com/grunch/caracas/tree/721ac3e5) con las correcciones de revisión. Las tres visitas se hicieron en Chromium 159 con la misma RTX 2060 a 960 × 600, semilla 1101, modo color y movimiento reducido. Se adelantó la ola. Se fijaron 14 s donde el visor lo admite.

En el sitio público y en la pila se eligió Alto con perfil completo simulado. La primera prueba se descartó porque la protección de `capture` limitó la visita a Bajo. En ambas se actualizó el selector con `params: new URLSearchParams('pesado')` antes de elegir Alto y se comprobó `nivelDetalle.efectivo`. Se usó `?sinintro&capture&pesado&sinsw&detalleZona=1&semillaPaseo=1101`. El ensayo local añadió `&ensayoEpocas&sombrasPaseo`. En V00 aún no había selector. Estas imágenes no describen la elección automática de un teléfono.

| Lugar | V00 | Producción anterior · 0b8060f1 | Pila en ensayo | Nivel de zona anterior → local |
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

### Registro visual anterior a la corrección del banco

El [vídeo de la segunda revisión](../capturas/v08-giro/paseo-1911.mp4) sustituye a esta secuencia para evaluar el giro. Se conserva el original para reproducir el cruce con la madera.

[Vídeo de la visita local en 1911](../capturas/v11/paseo-1911.mp4), 960 × 600, semilla 1101, color y Alto. Son 504 capturas del lienzo a 24 muestras por segundo de simulación. El reloj avanza en pasos fijos. Este vídeo permite revisar poses y apoyos, sin representar la cadencia de un dispositivo.

| Segundo | Acción y cámara |
|---|---|
| 0 a 7 | Aproximación, parada, giro y salida de frente |
| 7 a 14 | Misma secuencia de perfil |
| 14 a 21 | El ocupante del banco se sienta y permanece en el asiento |

La prueba de apoyo de `node tools/rendimiento/apoyos.mjs` compara las dos tallas a 24, 30 y 60 Hz. Las seis series cumplen el umbral de 5 mm en la prueba geométrica. La [serie sobre terreno](marcha.md#figuras-simples-en-el-terreno-de-la-visita) comprueba la discontinuidad y la deriva en cuatro paradas de figuras simples.
