# Control del detalle cercano

En la barra, abrir **Gráficos** (nombre accesible «Calidad gráfica»). Elegir con las flechas o tocar una opción. **Listo** o Escape cierran el panel. El cambio se aplica al elegirlo. La preferencia queda en `caracas:detalle`, versión 1, si el navegador permite guardar. El estado del diálogo explica el nivel efectivo. Volver a Bajo conserva año y cámara.

- Bajo mantiene la visita base. Medio y Alto permiten respectivamente hasta 6 y 12 figuras articuladas en la zona. Los [límites](limites.md) distinguen coste lógico y memoria de vídeo.
- Con ahorro de datos, Automático usa Bajo. Si falta memoria, se pierde el contexto o la vista está restringida, el nivel efectivo puede quedar por debajo de la elección. En equipos con renderizado por software se mantiene la base.
- En el [escritorio validado](equipos.md), Automático arranca en Bajo y puede subir a Medio. Alto se elige manualmente. En el resto sigue vigente el inicio de #1206, en Alto donde lo permite el equipo. Las nuevas ventanas cuentan tres segundos de movimiento válido cerca de la zona. La pausa, la carga y el cambio de época cortan la serie. Las rachas de dos ventanas lentas y cinco holgadas permiten bajar y subir respectivamente. Una elección manual deja de seguir estas rachas.

## Dónde ver las personas articuladas

En el [perfil validado](equipos.md) se ven en **1772, 1843, 1889, 1911, 1936 y 1946** sin parámetros de ensayo. Seleccionar color y Medio o Alto, entrar a pie en el mercado de 1772 o 1843 o en la plaza de los años posteriores y acercarse a unos tres metros. Comprobar el nivel activo en Gráficos. La carga comienza cuando una persona visible alcanza 100 píxeles de alto. El valle libera el detalle.

En los demás equipos se conserva el piloto de **1911**. Desde **1889** algunos peatones ya llevan traje y sombrero oscuro en la representación sencilla. El [ensayo de las seis épocas](https://caracas.city/?detalleZona=1&ensayoEpocas) permite probar la ampliación dentro del límite del equipo. Las sombras locales siguen siendo optativas.

Para comprobar el despliegue en el escritorio medido, ejecutar `node tests/e2e/visita-validada.mjs http://localhost:5301/ capturas`. El guion comprueba las figuras y los límites en Medio, Alto y Bajo y vuelve a 1843. Para comparar, servir por separado la compilación de [#1254](https://github.com/grunch/caracas/pull/1254) con los mismos datos y pasar su URL al guion actual. Si se sirve en el puerto 5302, ejecutar `node tests/e2e/visita-validada.mjs http://localhost:5302/ capturas-anteriores piloto`. El argumento `piloto` cambia lo que comprueba el guion. La cobertura depende de la versión servida.

## Despliegue de prueba

La decisión se toma en cada visita con la información local de Chromium y el nombre de GPU que WebGL ya da al visor. No se guarda el hardware ni se envía telemetría. Si falta la identificación se conserva el inicio anterior. Para comprobar la promoción, recorrer la plaza en color. Se necesitan cinco ventanas consecutivas de tres segundos con imagen nítida y p90 inferior a 20 ms. El reposo interrumpe el recuento.

En una copia, compilar con `VITE_DETALLE=manual npm run build` para que Automático conserve Bajo. Con `VITE_DETALLE=gradual` todos empiezan en Bajo y solo puede subir el perfil validado. La antigua bandera global `VITE_PERFIL_VALIDADO` ya no habilita equipos. Sin variables se aplica el despliegue local. Para medirlo en la visita normal usar `node tests/e2e/uso-sostenido.mjs http://localhost:5301/ resultados auto,bajo,medio,alto 3 300 habitual`.

Para retirar la zona completa, compilar con `VITE_DETALLE=apagado`. Repetir `node tests/e2e/revertir-detalle.mjs carpeta-manual carpeta-apagado PUERTO` con dos salidas de Vite en carpetas distintas. El ensayo mantiene el origen, vuelve a navegar y verifica la elección guardada. La retirada requiere recibir la página nueva. Un equipo sin red puede seguir mostrando la copia anterior.

Para aislar un problema usar `?detalleZona=0`, o habilitar la zona con la cobertura del equipo mediante `?detalleZona=1` y añadir `&sinDetalle=hojas`, `&sinDetalle=personas` o `&sinDetalle=superficies`. En el escritorio validado se mantienen las seis épocas. En los demás equipos añadir `&ensayoEpocas` para ampliar la cobertura. Usar `&sombrasPaseo` para la proyección experimental. Explorar en color, a pie. Comparar el mismo banco a los 14 s en 1911. Consultar `lab.nivelDetalle`, `lab.ventanasDetalle()` y `lab.detallePlaza()` en la consola. El registro es local. La [revisión de la plaza](revision-plaza.md) recoge la comparación con la base.

## Mantenimiento

1. Para una prenda, revisar primero [las referencias](../../fuentes/imagenes/README.md). Separar los rasgos documentados de la interpretación. Ajustar el reparto por año en `src/graficos/figuras.js`, el volumen en `personas/siluetas.js` y los tonos en `personas/vestuario.js` dentro de ese directorio. Mantener la semilla, el orden de las personas y la prueba de ida y vuelta de `vestuario.spec.js`. Los colores son interpretativos.
2. Para ajustar un mueble, revisar el nivel de la pieza en `src/hitos/plaza-bolivar-modelo.js`, la marca de zona en `plaza-bolivar.js` y los apoyos en `src/graficos/personas/asiento.js`. Verificar banco ocupado y vacío, Bajo y Alto, y la plaza anterior al jardín. No añadir el mueble al generador de la ciudad si ya pertenece al hito.
3. Instalar con `npm ci` usando el archivo de bloqueo de la versión revisada y bajar el release con `npm run datos:bajar`. Ejecutar las [mediciones por nivel](limites.md). Comparar visitas nuevas y repetidas sin mezclar equipos. Los tiempos por software y la emulación de pantalla pequeña no validan un teléfono.

Las formas y materiales se generan en el navegador sin descargar escaneos nuevos. La [ficha de la plaza de 1910](../../fuentes/imagenes/1910-commons-plaza-bolivar/ficha.json) conserva la procedencia de la referencia. Consultar las fichas de [mapas](../../fuentes/mapas) y [datos](../../fuentes/datos) para las licencias por fuente. El relieve, las posiciones de espera y los tonos de la ropa son aproximaciones del modelo.
