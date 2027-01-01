# Alcance de la validación del paseo

## Decisión de V10

El alcance acordado para [#1101](https://github.com/grunch/caracas/issues/1101) se limita al equipo disponible. La aprobación para iniciar en Bajo y subir automáticamente hasta Medio se circunscribe a Chromium de escritorio en Linux con GeForce RTX 2060 reconocida, al menos 8 GiB declarados y techo natural Alto. Alto queda a elección de quien visita. El ahorro de datos impide el ascenso automático.

En el corte de V10 (`6c327713`) esta aprobación solo permite una copia controlada en el equipo medido. La antigua bandera `VITE_PERFIL_VALIDADO` afectaba a toda la compilación y `techoGradual` no distinguía sistema, navegador ni GPU. Mantener la publicación anterior hasta que el [despliegue](activacion.md) pueda reconocer localmente el perfil aprobado.

| Entorno | Evidencia | Decisión |
|---|---|---|
| Linux, Chromium 159, RTX 2060 | [24 recorridos](serie-escritorio.md) y [seis visitas con promoción gradual](estado-produccion.md#promoción-gradual-y-reversión-en-una-copia) | Admitir el despliegue gradual en este perfil. |
| Firefox 159 y WebKit 27.2 de Playwright en Linux | [Controles y foco](https://github.com/grunch/caracas/issues/1162#issuecomment-8279298457) | Mantener el inicio anterior. No se midió la promoción. |
| Android modesto o reciente, Safari en iOS, GPU integrada | Sin verificación física | Excepción de alcance para el cierre. Conservar las protecciones y la cobertura previa. |
| Otros equipos o identificación incompleta | Sin evidencia para ampliar | Mantener el comportamiento de #1206. |

## Controles y recuperación

La [prueba de accesibilidad](https://github.com/grunch/caracas/issues/1162#issuecomment-8271993979) incluyó teclado, tacto simulado, almacenamiento bloqueado y texto al 200 % en los tres motores. En Chromium se comprobó además el zoom del navegador al 200 %. Al elegir Alto con techo Medio, Orca 49.4 anunció la opción y el nivel efectivo. Escape devolvió el foco al botón. Se inspeccionó el texto previo al sintetizador. No se evaluó la inteligibilidad del audio.

Al activar movimiento reducido en la plaza se mantuvieron las poses de siete actores y 22 aves. Al simular la ocultación de la página desaparecieron los peatones visibles y al regresar se reanudó la marcha. Se comprobó la sensibilidad del [test del selector](../../tests/e2e/selector-accesible.spec.js) forzando el foco en Alto y restaurando después el foco de la opción elegida. La [revisión de V10](https://github.com/grunch/caracas/issues/1112#issuecomment-8269663492) cubre también la pérdida de contexto y los errores de carga.

## Límites de la decisión

En las seis visitas de cinco minutos con promoción, Automático subió una vez a Medio entre 15,05 y 27,06 s de recorrido. Las dos pausas largas por visita coinciden con el primer cambio de 1911 a 1946 y se observaron también en Bajo. El intervalo mediano de 16,7 ms no garantiza 60 cuadros por segundo. Se mantienen los [presupuestos](limites.md) y la alternativa Bajo.

Para ampliar la cobertura, repetir los controles en el dispositivo, comprobar la recuperación y registrar [tres pares de visitas de cinco minutos por ajuste](uso-sostenido.md), con caché fría y caliente. Documentar versión, datos, nivel efectivo, percentiles y pausas. La emulación táctil y las mediciones de escritorio no certifican un teléfono.

### Cómo medir en un teléfono físico

El guion de escritorio abre Chromium a 1280 × 800. En el teléfono, usar el navegador real con su pantalla nativa y la inspección remota de Android o el inspector web de Safari. Registrar la versión del sitio y del navegador, el tamaño y el ahorro activo. Empezar cada par con los datos del sitio borrados y volver a abrir la misma URL para la visita caliente. Usar el mismo ajuste en ambas. Anotar si para elegirlo hubo que cargar primero otro nivel.

En color, caminar y girar en la plaza en tramos de tres segundos y alternar 1911 y 1946 cada treinta segundos durante cinco minutos. Registrar los intervalos entre llamadas a `requestAnimationFrame` con `performance.now()` en la propia página. Guardar localmente las marcas de cada cambio de año, `lab.nivelDetalle`, `lab.ventanasDetalle()` y `lab.detallePlaza()` al final de cada tramo. Exportar al terminar y calcular p50, p90 y p99, p90 del primer y último minuto y número de intervalos por encima de 250 ms. Anotar interrupciones, pérdida de contexto y posibles efectos del inspector. Conservar esta serie manual separada de la automatizada.
