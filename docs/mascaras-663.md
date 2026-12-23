# Ensayo de resolución para el suelo

El visor conserva su máscara de 2048 píxeles. En el perfil liviano se ve más difusa la ribera del Guaire al reducir el suelo a 1024 y la mejora a 4096 está desactivada. La pérdida podría durar toda la visita. Las capturas siguientes muestran la misma vista en 1936.

| 2048, publicada | 1024, ensayo |
| --- | --- |
| ![Guaire en 1936 a 2048](capturas/mascaras-663/mascaras-663-antes-5.webp) | ![Guaire en 1936 a 1024](capturas/mascaras-663/mascaras-663-despues-5.webp) |

## Repetición

Desde la raíz con las clases y los patios de la misma generación de datos que el paquete descargado, ejecutar en dos terminales.

```sh
npx vite --host 127.0.0.1 --port 5492 --strictPort
```

```sh
mkdir -p .cache/mascaras
node tools/rendimiento/comparar-mascaras.mjs fuentes/derivados/1936 .cache/mascaras
node tests/e2e/medir-mascaras.mjs http://127.0.0.1:5492 .cache/mascaras
```

El primer script genera los dos tamaños por separado con el generador de producción. Comprueba la identidad byte a byte de la variante de 2048 con la descargada. El segundo sustituye solo la petición de suelo de cada pestaña, comprueba el tamaño activo y guarda 24 capturas de las seis épocas en color y tinta. El visor mantiene rótulos y campos de manzanas. No hay que sustituir archivos en public.

## Resultados con el paquete del 22 de diciembre de 2026

El control coincidió con el paquete. El WebP de 2048 ocupa 1.375.266 bytes y el de 1024 ocupa 535.100. Ahorrar 840.166 bytes en esa petición cuesta contraste. Interpolé linealmente cada canal de 1024 en los centros de la cuadrícula de 2048 sin multiplicar por el alfa, que representa las manzanas. Con un umbral diagnóstico de 128 sobre 255, conté los valores que pasan de arriba a abajo del umbral (pérdidas) y de abajo a arriba (altas). El error absoluto medio incluye toda la hoja.

| Campo | Puntos de referencia ≥ 128 | Pérdidas | Altas | Error medio |
| --- | ---: | ---: | ---: | ---: |
| Agua | 32.441 | 24.173 | 772 | 2,20 |
| Vegetación | 348.921 | 17.010 | 6.859 | 3,36 |
| Edificado | 170.265 | 45.729 | 27.108 | 7,39 |
| Manzana | 351.838 | 41.417 | 20.680 | 7,76 |
| Aproximación a patios | 150.438 | 26.679 | 9.794 | 3,51 |

El último campo resta vegetación y edificado a la manzana y limita el resultado a cero por abajo. Los conteos describen muestras de textura. El shader mezcla valores continuos y otros campos, así que el porcentaje de pérdidas no mide superficie de agua desaparecida en el visor.

En Chromium con GPU de escritorio, modo liviano, ventana de 960 × 620 y sombras apagadas, la cámara apunta a (9050, 9530) con distancia 290, inclinación 1,35 y giro 0,1. La comparación aísla la máscara de suelo. Para estudiar una promoción por distancia faltaría medir el costo de descargar ambos tamaños, sobre todo en caché fría y en teléfonos físicos. Este ensayo no mide latencia ni activa una variante de producción.
