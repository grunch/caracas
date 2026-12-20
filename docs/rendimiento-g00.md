# Cuánto cuesta dibujar La Torre antes del piloto

T82.G00.6 · [#825](https://github.com/grunch/caracas/issues/825) · [Proyecto #819](https://github.com/grunch/caracas/issues/819) · 20 de diciembre de 2026

**Prioridad para el laboratorio.** Probar primero las variantes de friso, teja y luz del [estudio de La Habana](estudio-habana.md) con los recursos actuales. En la cámara intermedia de 1936, los árboles aportan 2.171.580 triángulos de color y 592.600 de sombra, el **66,3 %** de 4.167.881 en escritorio. Las casas suman 506.801 entre ambos pases. Esto mide trabajo geométrico. Para atribuir tiempo a una categoría hay que medir con esa categoría activada y desactivada.

## Qué representan las columnas

- **E36** y **E72** son escritorio en calidad completa, con la escena en 1936 y 1772. **M36** es la emulación de teléfono en calidad liviana en 1936. La página siempre empieza en 1772. La selección del año ocurre después de medir el arranque.
- Tres corridas independientes por columna. Las tablas muestran la mediana y entre paréntesis el mínimo y máximo cuando difieren. Para el p90 se resume el percentil de cada corrida. Se conservan los valores extremos en las [nueve corridas](mediciones/g00/corridas.md). Son muestras pequeñas en un equipo compartido.
- No se midieron un teléfono físico, el perfil mínimo ni SwiftShader. La emulación conserva la GPU de escritorio. Los tiempos incluyen la espera al dibujo y la sincronización con la GPU. No se aislaron milisegundos de GPU por pase.

## Cuándo se puede mover el mapa

| Hito (ms) | E36 | M36 | E72 |
| --- | ---: | ---: | ---: |
| Centro sin bienvenida | 1.842 (1.730–2.032) | 16.439 (16.420–16.461) | 1.854 (1.779–2.088) |
| Todas las casas | 5.148 (5.049–5.235) | 50.083 (49.984–50.116) | 5.258 (5.255–5.385) |
| Tarea más larga al abrir | 362 (360–364) | 1.195 (1.188–1.197) | 368 (353–381) |
| Centro con bienvenida | 1.753 (1.743–1.853) | 16.761 (16.757–16.779) | 1.794 (1.732–1.872) |
| Primer cuadro tras el gesto | 4,4 (2,8–16,7) | 21,6 (21,3–24,1) | 19,1 (13,6–19,8) |
| Ciudad completa con bienvenida | 4.844 (4.783–5.037) | 55.201 (55.184–55.283) | 5.083 (4.918–5.277) |

El centro se puede mover mientras sigue llegando la ciudad. Para evaluar un nuevo material, comprobar tanto la primera interacción como el coste posterior. Las tareas largas de la visita sin bienvenida incluyen cuatro segundos de reposo después de los hitos. Las de la visita con bienvenida terminan al finalizar el arrastre.

| Tráfico (bytes) | E36 | M36 | E72 |
| --- | ---: | ---: | ---: |
| Al poder mover el centro sin bienvenida | 7.197.507 | 1.820.617 (1.819.117–1.828.117) | 7.197.507 |
| Al abrir sin bienvenida | 7.422.946 | 7.422.604 | 7.422.946 |
| Con bienvenida al completar la ciudad | 7.795.890 | 7.795.548 | 7.795.890 |
| Caché, página | 0 | 0 | 0 |
| Caché, servicio | 13.708 | 13.708 | 13.708 |

La primera visita abre `?sinintro&sinsw`. El contador «al abrir» incluye peticiones de fondo hasta el fin del reposo. Otra visita en frío, con bienvenida y `?sinsw`, mide el primer gesto. Para la caché se abre `?sinintro` con el servicio habilitado y se vuelve a abrir. El medidor separa el tráfico de la página de la revalidación que hace el servicio y no informa el tiempo de arranque en caliente.

| Cambio a 1936 | E36 | M36 |
| --- | ---: | ---: |
| Datos (ms) | 507 (501–518) | 3.273 (3.265–3.309) |
| Fin de ola (ms) | 5.104 (4.264–5.443) | 6.697 (6.661–6.727) |
| Bytes adicionales | 3.047.001 | 935.296 (928.492–941.296) |

Los dos tiempos del cambio cuentan desde la selección del año. Los bytes corresponden a la ventana hasta que termina la ola. En escritorio el archivo más grande de esa ventana fue `plano/suelo-manzanas-modernas.webp` (2.363.324 bytes en E36-1). El perfil liviano pidió la versión de 2k (597.256 bytes en M36-1).

## Cuánto cuesta moverse

| Serie | Vista | Mediana (ms) | p90 (ms) | Llamadas | Triángulos |
| --- | ---: | ---: | ---: | ---: | ---: |
| E36 | centro | 8,4 (8,3–8,6) | 26 (25–215,8) | 342 | 3.402.442 |
| E36 | valle | 9,8 (9,2–11) | 10,3 (10–11,7) | 464 | 3.188.520 |
| E36 | cerca | 8,7 (8,2–9,1) | 12,8 (11,2–13,6) | 232 | 3.563.043 |
| E36 | torre_aerea | 8,1 (7,9–9,1) | 9,1 (8,5–10,5) | 176 | 4.053.567 |
| E36 | torre_oblicua | 8,7 (8,6–8,7) | 10,6 (10–10,6) | 208 | 4.201.912 |
| E36 | torre_intermedia | 10,1 (9,2–10,7) | 11,1 (9,9–11,3) | 225 | 4.167.881 |
| M36 | centro | 16,1 (14,7–16,8) | 17,3 (16–19,7) | 219 | 2.668.221 |
| M36 | valle | 18 (16,9–18,2) | 19,1 (18,1–19,5) | 242 | 2.294.398 |
| M36 | cerca | 16,6 (16,4–17,2) | 17,3 (17,3–18,9) | 208 | 3.389.134 |
| M36 | torre_aerea | 14,5 (14,2–15,3) | 15,2 (15,1–16) | 138 | 3.522.946 |
| M36 | torre_oblicua | 14,9 (14,7–16,4) | 15,7 (15,3–17,6) | 156 | 3.904.503 |
| M36 | torre_intermedia | 15 (14,4–15,9) | 15,7 (15,3–17) | 166 | 3.907.974 |
| E72 | centro | 6,1 (5,7–6,3) | 6,7 (6,7–7,2) | 164 | 1.663.168 |
| E72 | valle | 7,1 (7–7,3) | 8 (7,6–8,1) | 146 | 1.235.350 |
| E72 | cerca | 6,8 (6,8–6,9) | 7,5 (7,5–7,9) | 123 | 2.093.197 |
| E72 | torre_aerea | 6,2 (5,8–6,9) | 6,8 (6,1–7,2) | 105 | 2.609.343 |
| E72 | torre_oblicua | 6,9 (6,8–7) | 7,3 (7,2–7,3) | 118 | 2.687.808 |
| E72 | torre_intermedia | 6,3 (6,2–6,3) | 6,7 (6,5–6,7) | 124 | 2.671.290 |

Cada vista orbital gira 0,002 radianes por paso durante 40 cuadros. El medidor espera el dibujo con `readPixels` y suma las llamadas y triángulos de los pases en otro cuadro con giro de 0,1 radianes. El centro se mide primero. En E36 uno de sus p90 llegó a 215,8 ms. Esa variación merece una repetición con el equipo en reposo antes de atribuirla al motor. La vista llamada `cerca` sigue a 420 m.

### Qué pasa al bajar a la calle y volver al mapa

En [tres tramos por serie](mediciones/g00/calle.md) desde el mismo punto, la mediana de los p90 a pie fue de 6,5 ms en E72, 10,1 ms en E36 y 14,7 ms en M36. Tras cada regreso se recuperó el recuento de triángulos y llamadas de la vista intermedia. Los contadores de geometrías y texturas de Three.js al final de cada tramo fueron estables dentro de cada serie. Tres tramos cortos no descartan fugas a largo plazo.

La tercera vuelta móvil contó 88 llamadas a pie frente a 163 en las dos anteriores. La distancia al soltar la tecla varió y el medidor de calle permite reutilizar sombras. No se aisló la causa. Para comparar presupuestos de geometría, usar la cámara orbital fija con sombras actualizadas.

## Memoria y margen para G01 y G13

| Memoria (MiB) | E36 | M36 | E72 |
| --- | ---: | ---: | ---: |
| Heap JS | 228 (215–242) | 78 (65–82) | 202 (202–215) |
| Texturas | 234,8 | 93,8 | 168,6 |
| Geometría | 301,7 | 301,7 | 301,5 |
| Total GPU estimado | 536,5 | 395,5 | 470,1 |

La [estimación de memoria de vídeo](../tools/rendimiento/movil-lib.mjs) suma texturas y geometría alcanzables. Quedan fuera costes internos del controlador. El heap es una muestra de JavaScript. La lectura se hace después de elegir época, antes de los recorridos.

| Serie | Indicador | Valor | Meta | Tope | Margen mínimo | Excesos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| E72 | casasMs | 5.258 (5.255–5.385) | 5.000 | 6.000 | 615 | 0 |
| E72 | tareaMasLargaMs | 368 (353–381) | 200 | 500 | 119 | 0 |
| E72 | bytesAlAbrir | 7.422.946 | 8.000.000 | 11.700.000 | 4.277.054 | 0 |
| E72 | heapMB | 202 (202–215) | 250 | 270 | 55 | 0 |
| E72 | triangulosCentro | 1.663.168 | 2.000.000 | 2.000.000 | 336.832 | 0 |
| E72 | msPorCuadroCentro | 6,1 (5,7–6,3) | 16,6 | 16,6 | 10,3 | 0 |
| E72 | triangulosValle | 1.235.350 | 1.500.000 | 1.500.000 | 264.650 | 0 |
| E72 | llamadasValle | 146 | 200 | 200 | 54 | 0 |
| E72 | vramGeometriaMB | 301,5 | 200 | 320 | 18,5 | 0 |
| E72 | vramTexturasMB | 168,6 | 150 | 175 | 6,4 | 0 |
| E36 | casasMs | 5.148 (5.049–5.235) | 5.000 | 6.000 | 765 | 0 |
| E36 | tareaMasLargaMs | 362 (360–364) | 200 | 500 | 136 | 0 |
| E36 | bytesAlAbrir | 7.422.946 | 8.000.000 | 11.700.000 | 4.277.054 | 0 |
| E36 | heapMB | 228 (215–242) | 250 | 270 | 28 | 0 |
| E36 | triangulosCentro | 3.402.442 | 2.000.000 | 2.000.000 | -1.402.442 | 3 |
| E36 | msPorCuadroCentro | 8,4 (8,3–8,6) | 16,6 | 16,6 | 8,0 | 0 |
| E36 | triangulosValle | 3.188.520 | 1.500.000 | 1.500.000 | -1.688.520 | 3 |
| E36 | llamadasValle | 464 | 200 | 200 | -264 | 3 |
| E36 | vramGeometriaMB | 301,7 | 200 | 320 | 18,3 | 0 |
| E36 | vramTexturasMB | 234,8 | 150 | 175 | -59,8 | 3 |

**Cómo leer los límites.** El margen mínimo es el tope menos la peor de las tres corridas. «Excesos» cuenta las que rebasan el tope. Las claves proceden del [presupuesto vigente](../tools/rendimiento/presupuesto.json). Las duraciones se expresan en ms y las claves MB usan MiB. La meta es el objetivo de mejora. El tope es el límite que usa la prueba. El medidor aplica los generales de 1772 a 1936 porque solo 1946 tiene sus propios valores. Ninguna cifra del presupuesto cambió.

- **Escritorio, 1772.** Se respetan los diez topes en las tres corridas. Quedan 6,4 MiB hasta el de texturas y 18,5 MiB hasta el de geometría. Ya se exceden las metas de texturas, geometría, casas listas y tarea más larga. El margen frente a un tope no es una asignación de memoria para nuevas funciones.
- **Escritorio, 1936.** Las tres corridas superan los límites generales de triángulos del centro y del valle, llamadas del valle y memoria de texturas. Son excesos presentes en la base. Comparar en G01 con el mismo año, cámara, perfil y paquete. Empezar con cambios que no aumenten los cuatro contadores. Mantener la comparación con los topes y aislar cualquier aumento adicional.
- **Liviano emulado, 1936.** No hay topes móviles en el medidor. El margen admisible queda sin determinar. Las texturas ahorran 141 MiB frente al escritorio, pero la geometría ocupa los mismos 301,7 MiB. El centro responde con unos 1,82 MB recibidos de 7,42 MB al abrir. Diferir el detalle local y medir el trabajo que entra durante el gesto. En G13 repetir en hardware móvil real antes de decidir límites o habilitar el cambio por defecto.
- **Control de regresiones.** Alternar la base y la variante en al menos tres pares con la misma cámara, repetir el paseo y guardar el intervalo además de la mediana. Si el p90 cambia mucho entre corridas, repetir sin otras cargas antes de atribuir el aumento al cambio. Comprobar la descarga de detalle tras salir de la cuadra, incluyendo el perfil mínimo. Las [seis épocas](mediciones/g00/corridas.md#comprobación-adicional-en-las-seis-épocas) tienen una primera medición de escritorio. La Torre llega a 4.850.130 triángulos en 1946. Para 1843, 1889, 1911 y 1946 faltan series repetidas.

## Cómo repetir

Se midió [main en 600358304](https://github.com/grunch/caracas/tree/600358304fafd41a54aa1f2e7ec65156cf0c3d81) con el [paquete completo datos-2026-12-20-7925089](https://github.com/grunch/caracas/releases/tag/datos-2026-12-20-7925089) de 140 archivos. Su manifiesto cuenta 20.561 techos y 113.392 árboles. Las cámaras de [#824](https://github.com/grunch/caracas/issues/824) se fijaron durante su desarrollo con la escena `la-torre` (U1772-0095) de `tools/capturas-referencia-lib.mjs`, SHA-256 `3c4ace3bf12c760a661e7f6b169f7c980e6bfa5c9a2a5bdb0bc8b7d12ee790e2`. Los valores de abajo permiten repetir la prueba aunque cambie ese archivo.

- Pop!_OS 24.04 LTS, Ryzen 7 4800H, 31 GiB de RAM visibles, RTX 2060 con ANGLE y OpenGL ES 3.2. Node 24.9.0, Playwright 1.65.1 y Chromium Headless Shell 159.0.8154.6. GPU habilitada, sin límite de cuadros ni sincronización vertical.
- Servidor local HTTP/1.1 con compresión. Escritorio de 1280 × 800 sin limitar la red. [Emulación](../tools/rendimiento/movil-lib.mjs) táctil de 390 × 844 a 3× con CPU ralentizada 4×, latencia de 562,5 ms, 1.474,56 kb/s de bajada y 675 kb/s de subida. El sitio limita la resolución interna en liviano. El freno de red de la pestaña no garantiza la misma latencia para el servicio de caché.

En una copia limpia de esa revisión, con el puerto libre y reclamado, ejecutar en la raíz del proyecto. Se usó `npm run datos:bajar` cuando ese paquete era el último. Instalar los datos una sola vez. Si la etiqueta indicada sigue siendo la más reciente, usar `npm run datos:bajar`. Si hay una más nueva, instalar el archivo `datos.tar.gz` de la etiqueta indicada en la copia limpia. El bloque común solo verifica los datos instalados y se detiene ante cualquier diferencia.

```sh
set -e
npm ci
npx playwright install chromium
echo '64157fde9cae953134ebce3b2031a206682e83b5ae9ec333a00e4f00a4806092  public/datos/manifiesto.json' | sha256sum -c -
mkdir -p .cache/g00
node -e 'for (const [ruta, suma] of Object.entries(require("./public/datos/manifiesto.json").archivos)) console.log(suma + "  " + ruta)' > .cache/g00/sumas
sha256sum --quiet -c .cache/g00/sumas
npm run build &&
node tools/rendimiento/servir.mjs dist --puerto 4385
```

En otra terminal, con el mismo directorio, correr las series una tras otra. El [medidor](../tests/e2e/medir-rendimiento.mjs) agrega las tres cámaras a centro, valle y cerca.

```sh
mkdir -p .cache/g00
cat > .cache/g00/vistas.json <<'JSON'
{
  "torre_aerea": {
    "x": 136.80176221983493,
    "z": -96.09731339043674,
    "dist": 600,
    "yaw": -0.9618462494418691,
    "pitch": 1.45
  },
  "torre_oblicua": {
    "x": 136.80176221983493,
    "z": -96.09731339043674,
    "dist": 420,
    "yaw": -0.9618462494418691,
    "pitch": 0.62
  },
  "torre_intermedia": {
    "x": 136.80176221983493,
    "z": -96.09731339043674,
    "dist": 160,
    "yaw": -0.9618462494418691,
    "pitch": 0.35
  }
}
JSON
for serie in escritorio-1936 movil-1936 escritorio-1772
do
  set --
  if [ "$serie" = movil-1936 ]; then set -- --movil; fi
  for i in 1 2 3
  do
    node tests/e2e/medir-rendimiento.mjs http://localhost:4385/ --gpu "$@" \
      --epoca "${serie#*-}" --vistas .cache/g00/vistas.json \
      --salida ".cache/g00/$serie-$i.json" || exit 1
  done
done
```

La [medición adicional de calle](mediciones/g00/calle.md) usa el mismo sitio y parte de esas cámaras. No altera los resultados del medidor estándar.
