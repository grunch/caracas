# Capturas de referencia de Caracas

[T82.G00.5 · #824](https://github.com/grunch/caracas/issues/824) · [Proyecto #819](https://github.com/grunch/caracas/issues/819)

| La Torre en 1772 | El mismo encuadre en 1936 |
|---|---|
| ![Vista de calle en 1772](capturas/capturas-referencia/1772-color-la-torre-a-pie.png) | ![Vista de calle en 1936](capturas/capturas-referencia/1936-color-la-torre-a-pie.png) |

Este par muestra el cambio de época en el visor clásico. El [manifiesto del par](capturas/capturas-referencia/manifiesto.json) es un extracto de la corrida de 144 tomas. Para evaluar una modificación del visor, repetir **el mismo año** en cada rama.

## Repetir el experimento

Usar el paquete completo `datos-2026-12-20-7925089` y la revisión `600358304` como referencia. Preparar los datos según [la guía del proyecto](../README.md), compilar con `npm run build` y servir el resultado en una terminal con `node tools/rendimiento/servir.mjs dist --puerto 4385`. Ejecutar los guiones desde la rama con las herramientas. El campo `revision` identifica el checkout del guion. Si se sirve otro árbol, registrar también su revisión aparte.

```sh
capturar() {
  node tests/e2e/capturas-referencia.mjs --url http://localhost:4385/ \
    --gpu --ancho 960 --alto 600 --semilla 1 --perfil completo "$@"
}
capturar --carpeta test-results/base --modos color,tinta
capturar --carpeta test-results/matriz --escenas todas --camaras oblicua --modos color
capturar --carpeta test-results/hoy --escenas la-torre --años 1946 --camaras intermedia --modos hoy
```

La selección inicial incluye La Torre (U1772-0095), U1772-0080 y U1772-0205. Las cámaras orbitales parten de 600, 420 y 160 m de distancia al objetivo. A pie se usa el paseo del visor, con ojos a 1,6 m y campo de 60°. El [catálogo de escenas](../tools/capturas-referencia-lib.mjs) recoge las excepciones del valle, el origen de las coordenadas, las fechas de existencia y las filas de la matriz que requieren una prueba distinta. Las escenas fuera de su época quedan con motivo y sin PNG.

El guion fija el azar antes de iniciar la página, desactiva movimiento, introducción y service worker, y espera la ola, el plano correspondiente, las casas, los árboles, los hitos y la red en reposo. Guarda la cámara leída del visor, el modo, la época efectiva, el perfil, el tamaño, el navegador, la identificación de datos y el estado de carga. Para revisar la interfaz añadir `--interfaz`. Para medir otra configuración usar `--perfil liviano` o `--perfil minimo`. Omitir `--gpu` usa software. Mantener el mismo entorno para comparar píxeles.

## Verificar la repetición y los fallos

```sh
for corrida in a b
do
  capturar --carpeta "test-results/$corrida" --escenas la-torre --años 1772,1946 --modos color
done
node tests/e2e/capturas-referencia-comparar.mjs test-results/a test-results/b \
  --diferencias test-results/cambios
capturar --carpeta test-results/fallo --escenas la-torre --camaras oblicua \
  --años 1772 --modos color --sin-recurso '**/plano/1772/**'
```

El último comando debe salir con código 3 y registrar el plano ausente. Los fallos de red quedan acumulados en la página para evitar falsos positivos de carga completa. Aislar cada fallo simulado en un proceso nuevo. Revisar los avisos de vacío a ojo porque se basan en la distribución de píxeles. Una ejecución interrumpida puede salir con código 1 y carecer de manifiesto. Usar directorios nuevos y leer solo los PNG enumerados.

El comparador exige parámetros y píxeles idénticos por defecto. Devuelve 1 ante diferencias o tomas defectuosas. Pinta los cambios en rojo si se proporciona una carpeta. Para explorar variaciones entre controladores, `--tolerancia` fija la diferencia permitida por canal (0 a 255) y `--fraccion` la proporción de píxeles que pueden excederla (0 a 1). Declarar ambas en el informe si se usan.

## Resultado del 20 de diciembre de 2026

Chromium 159.0.8154.6, RTX 2060, perfil completo, 960 × 600 y DPR 1. Color y tinta dieron 144 PNG sin avisos (6 épocas × 3 escenas × 4 cámaras × 2 modos). La matriz oblicua produjo 47 PNG y 7 casos sin aplicación. Hoy en 1946 produjo una toma completa. Las dos corridas de La Torre coincidieron en las ocho vistas con cero píxeles distintos. Playwright comprobó el plano de 1946 y la detección del de 1772 ausente. Estos resultados miden repetibilidad en este entorno. La fidelidad histórica requiere cotejar cada imagen con sus fuentes.
