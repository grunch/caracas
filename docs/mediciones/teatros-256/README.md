# Medición de los teatros (#256)

28-11-2026. `main` `3bfcdb9` (con la Casa Natal, #319) en `/disco/dev/caracas-carmelitas-base` frente a la rama
`feat/teatros-256` antes de fusionar #318. Los dos sirven los mismos datos completos
(`/disco/dev/caracas-datos-sur/public`) con el servidor de desarrollo de Vite (puertos 5256 y 5257), no con el sitio
construido.

`node tests/e2e/medir-rendimiento.mjs http://localhost:PUERTO/ --gpu --epoca 1946 --salida ARCHIVO`, en serie
(main, rama, main, rama). Con GPU (RTX 2060, ANGLE OpenGL), 1280 × 800, **con la máquina muy cargada**: otros
agentes y tres servidores de desarrollo míos corriendo. Los tiempos de carga y de cuadro salieron más del doble
que en la medición de #255 de una hora antes, en `main` y en la rama por igual: **sirven para comparar los dos
lados entre sí, no como valores absolutos**.

| Métrica | main (1) | main (2) | rama (1) | rama (2) | Diferencia |
|---|---:|---:|---:|---:|---|
| casasMs | 12.529 | 14.888 | 14.154 | 12.420 | ruido (máquina cargada) |
| tareaMasLargaMs | 751 | 790 | 726 | 729 | ruido |
| bytesAlAbrir | 29.540.187 | 29.540.187 | 29.604.497 | 29.604.497 | +64.310 (módulos sin empaquetar ni comprimir) |
| heapMB | 273 | 273 | 273 | 273 | ninguna |
| Geometría en JS (MB) | 205,6 | 205,6 | 205,7 | 205,7 | +0,1 |
| Vértices | 5.236.911 | 5.236.911 | 5.237.546 | 5.237.546 | +635 |
| triangulosCentro | 8.608.134 | 8.608.134 | 8.607.748 | 8.607.748 | −386 |
| Llamadas (centro / valle / cerca) | 238 / 611 / 151 | 238 / 611 / 151 | 238 / 611 / 151 | 238 / 611 / 151 | ninguna |
| ms por cuadro, centro (mediana / p90) | 18,7 / 29,7 | 22,1 / 48,9 | 22,8 / 57,6 | 22,1 / 41,1 | dentro del ruido de esta medición, que es grande |
| ms por cuadro, valle | 25,5 / 30,9 | 18,1 / 23,4 | 19,8 / 23,4 | 20,8 / 25 | ídem |
| ms por cuadro, cerca | 18,7 / 23,5 | 16,7 / 20,5 | 16,9 / 22,8 | 15 / 19,1 | ídem |

- **Ninguna llamada de dibujo de más** en las tres vistas.
- **−386 triángulos en la vista del centro, con 237 de más en los hitos.** El contador por cuadro cuenta la malla de
  los hitos dos veces (serían +474): los 860 de menos los atribuyo a las casas y árboles genéricos que la reserva
  del teatro esconde en 1946; **no los conté uno por uno**.
- Con esta carga, la medición **no permite decir** si el cuadro cambia: las dos pasadas de `main` difieren entre sí
  más que `main` de la rama. No la repetí con la máquina en reposo.
- Los topes de ejecución del presupuesto ya no pasan en `main` con los datos completos: **no se tocaron**.

Triángulos de los hitos (`construirHitos`): el Teatro Nacional, 237. Con `main` hasta #318: 654.995 antes de 1946
y 1.134.368 en total, dentro de los topes de 660.000 y 1.140.000, que no se tocan.

Build (`npx vite build` y `node tools/rendimiento/presupuesto-build.mjs`), con `main` hasta #318 fusionada: entrada
329,8 kB y workers 189,7 kB, dentro del tope de 190, que este PR no toca. Antes de fusionar #318, la rama medía
327,9 y 188,5. Con #326 (Carmelitas) fusionada después, que sube ese tope a 196: 334,7 y 193,3 kB, y 656.256 y 1.135.629 triángulos.

**No se midió**: el sitio construido, una máquina en reposo, un teléfono, ni el render por software.
