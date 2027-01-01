# Procedimiento para las visitas sostenidas

Compilar con la ciudad completa y servir la carpeta de Vite. Anotar el equipo, el navegador, el SHA, el release de datos y si hay otras cargas. Ejecutar `node tests/e2e/uso-sostenido.mjs URL carpeta auto,bajo,medio,alto 3 300 habitual` para medir el sitio sin opciones de ensayo. Sustituir el último argumento por `ensayo` para reproducir las series anteriores. Si se omite, se usa el ensayo. Cada archivo lleva la ruta, el ajuste, la vuelta y el estado de caché, por ejemplo `habitual-auto-1-fria.json`. Reservar más de dos horas para las 24 visitas. Cada perfil abre un contexto nuevo y repite en otra página del mismo contexto. El informe separa percentiles, pausas, cambios de nivel, memoria por zona y los minutos primero y último.

## Control del arranque

Se observó una figura al inicio de Bajo en un guion que pulsaba el control después de cargar la plaza. Era el primer cuadro heredado de Automático. El guion actual prepara la preferencia de la visita fría antes de cargar los módulos. En caliente lee la preferencia que ya estaba almacenada. Los techos se obtienen del navegador real.

Prueba corta en Chromium 159.0.8154.6 con RTX 2060, Linux, 1280 × 800 y datos completos de datos-2026-12-30-de0e94a. Se probaron ambas visitas de 20 segundos en los cuatro perfiles. Ninguna de las ocho produjo errores de página. Bajo mantuvo cero bytes de detalle en las dos visitas. El observador del primer contacto solo consulta el contador en los niveles efectivos Medio y Alto. El tiempo hasta la primera figura cuenta desde el inicio de la navegación e incluye la preparación de la cámara.

## Interpretación

Los intervalos entre callbacks de animación incluyen trabajo del navegador y esperas del sistema. Hay que separar el tiempo GPU y controlar la carga antes de calibrar umbrales. Se reservan para el informe de V11.4 las series de cinco minutos con cambio explícito de perfil tras llegar a la plaza. Esas series comparan el movimiento posterior a la elección. Se descarta su primera muestra de contactos para comparar la carga inicial. Mantener los límites actuales hasta repetir en equipos integrados y teléfonos físicos.
