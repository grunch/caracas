# Medición de la Gobernación y Fomento (#260)

28-11-2026. `main` `2a40559` (con Carmelitas, #326) en `/disco/dev/caracas-carmelitas-base` frente a la rama
`feat/civiles-260` con esa `main` fusionada. Los dos sirven los mismos datos completos
(`/disco/dev/caracas-datos-sur/public`) con el servidor de desarrollo de Vite (puertos 5256 y 5258), no con el sitio
construido.

`node tests/e2e/medir-rendimiento.mjs http://localhost:PUERTO/ --gpu --epoca 1946 --salida ARCHIVO`, en serie
(main, rama, main, rama). Con GPU (RTX 2060, ANGLE OpenGL), 1280 × 800, **con la máquina muy cargada** (carga media
de 45 a 90 por otros agentes y mis servidores). Los tiempos de carga y de cuadro salieron más del doble que en la
medición de #255, en `main` y en la rama por igual: **sirven para comparar los dos lados entre sí, no como valores
absolutos**.

| Métrica | main (1) | main (2) | rama (1) | rama (2) | Diferencia |
|---|---:|---:|---:|---:|---|
| casasMs | 17.398 | 14.204 | 13.595 | 14.878 | ruido (máquina cargada) |
| tareaMasLargaMs | 736 | 757 | 1.070 | 723 | ruido: una pasada de la rama dio 1.070 y la otra 723 |
| bytesAlAbrir | 29.724.361 | 29.724.361 | 29.824.333 | 29.824.333 | +99.972 (módulos sin empaquetar ni comprimir) |
| heapMB | 273 | 273 | 273 | 273 | ninguna |
| Geometría en JS (MB) | 205,9 | 205,9 | 205,9 | 205,9 | menos de 0,1 |
| Vértices | 5.240.672 | 5.240.672 | 5.242.209 | 5.242.209 | +1.537 |
| triangulosCentro | 8.604.922 | 8.604.922 | 8.605.112 | 8.605.112 | +190 |
| Llamadas (centro / valle / cerca) | 238 / 611 / 151 | 238 / 611 / 151 | 238 / 611 / 151 | 238 / 611 / 151 | ninguna |
| ms por cuadro, centro (mediana / p90) | 25 / 41,9 | 23,7 / 49,8 | 22,4 / 44,7 | 21,5 / 44,2 | dentro del ruido de esta medición, que es grande |
| ms por cuadro, valle | 22,8 / 27,6 | 20,6 / 25,1 | 21 / 25,7 | 18 / 23,1 | ídem |
| ms por cuadro, cerca | 17,1 / 21,5 | 11,6 / 16,8 | 16,6 / 20,1 | 16 / 33,8 | ídem |

- **Ninguna llamada de dibujo de más** en las tres vistas.
- **+190 triángulos en la vista del centro, con 479 de más en los hitos.** El contador por cuadro cuenta la malla de
  los hitos dos veces (serían +958): los 768 de menos los atribuyo a las casas y árboles genéricos que las dos
  reservas esconden en 1946; **no los conté uno por uno**.
- Con esta carga la medición **no permite decir** si el cuadro cambia: las dos pasadas de `main` difieren entre sí
  más que `main` de la rama. No la repetí con la máquina en reposo.
- Los topes de ejecución del presupuesto ya no pasan en `main` con los datos completos: **no se tocaron**.

Triángulos de los hitos (`construirHitos`): Gobernación 62 y Fomento 417; 479 en total. Con `main` hasta #326:
656.498 antes de 1946 y 1.135.871 en total, dentro de los topes de 660.000 y 1.140.000, que no se tocan.

Build (`npx vite build` y `node tools/rendimiento/presupuesto-build.mjs`), con `main` hasta #326: entrada 335,7 kB
y workers 194,4 kB, dentro del tope de 196, que este PR no toca. Con #327 (teatros) y #331 fusionados después de
medir: 338,5 y 195,5 kB, y 656.735 y 1.136.108 triángulos. Quedan 0,5 kB de margen en los workers.

**No se midió**: el sitio construido, una máquina en reposo, un teléfono, ni el render por software.
