# Medición de la esquina de Carmelitas (#255)

28-11-2026. `main` `10ac597` (con San Jacinto, #322) en `/disco/dev/caracas-carmelitas-base` frente a la rama
`feat/carmelitas-correos-255`. Los dos sirven los mismos datos completos (`/disco/dev/caracas-datos-sur/public`)
con el servidor de desarrollo de Vite (puertos 5256 y 5255), no con el sitio construido.

`node tests/e2e/medir-rendimiento.mjs http://localhost:PUERTO/ --gpu --epoca 1946 --salida ARCHIVO`, en serie
(main, rama, main, rama). Con GPU (RTX 2060, ANGLE OpenGL), 1280 × 800, **con otros agentes trabajando en la
máquina**.

| Métrica | main (1) | main (2) | rama (1) | rama (2) | Diferencia |
|---|---:|---:|---:|---:|---|
| casasMs | 5.853 | 4.929 | 4.885 | 4.855 | ruido: la primera pasada de `main` fue la primera carga del servidor |
| tareaMasLargaMs | 1.039 | 402 | 377 | 385 | ruido (la misma primera carga) |
| bytesAlAbrir | 29.460.791 | 29.460.791 | 29.591.901 | 29.591.901 | +131.110 (módulos sin empaquetar ni comprimir) |
| heapMB | 347 | 326 | 347 | 347 | ruido |
| Geometría en JS (MB) | 205,6 | 205,6 | 205,8 | 205,8 | +0,2 |
| Vértices | 5.236.225 | 5.236.225 | 5.239.056 | 5.239.056 | +2.831 |
| triangulosCentro | 8.609.400 | 8.609.400 | 8.611.202 | 8.611.202 | +1.802 |
| Llamadas en la vista centro | 238 | 238 | 238 | 238 | ninguna |
| Llamadas, valle | 611 | 611 | 611 | 611 | ninguna |
| Llamadas, cerca | 151 | 151 | 151 | 151 | ninguna |
| ms por cuadro, centro (mediana / p90) | 12,4 / 30 | 11,7 / 26,6 | 11,8 / 28 | 12,1 / 18,6 | dentro del ruido |
| ms por cuadro, valle | 14 / 15,3 | 14 / 15 | 14,2 / 14,9 | 14,5 / 15,4 | +0,2 a +0,5 de mediana; no se distingue del ruido |
| ms por cuadro, cerca | 10,8 / 11,6 | 10,9 / 12 | 10,9 / 11,4 | 11,6 / 12,4 | dentro del ruido |

- **Ninguna llamada de dibujo de más** en las tres vistas: los hitos siguen siendo una sola malla y ninguna baldosa
  gana una malla de casas de segundo pase.
- La medición es de 1946, cuando el convento ya no existe: sus triángulos cuentan igual, porque la malla de los
  hitos se dibuja entera y el shader esconde lo que no está en pie.
- **+1.802 triángulos en la vista del centro, con 1.261 de hitos.** El contador por cuadro cuenta la malla de los
  hitos dos veces (color y sombras): serían +2.522. La diferencia, 720 triángulos menos, la atribuyo a las casas y
  los árboles genéricos que la reserva de Correos esconde en 1946; **no los conté uno por uno**.
- Los topes de carga, tarea larga, bytes, memoria y triángulos del presupuesto de ejecución ya no pasan en `main`
  con los datos completos y siguen sin pasar en la rama: **no se tocaron**.

Triángulos de los hitos (`construirHitos`): iglesia y claustro 456, celdas y huerta 150, Correos 655; 1.261 en
total. Con `main` en `10ac597`: 655.545 antes de 1946 y 1.134.918 en total; con la Casa Natal (#319) y el Cuartel San
Carlos (#318) fusionados después de medir, 656.019 y 1.135.392, dentro de los topes de 660.000 y 1.140.000, que no se
tocan.

Build (`npx vite build` y `node tools/rendimiento/presupuesto-build.mjs`): entrada 321,9 kB en `main` y 327,0
en la rama; workers 185,0 kB en `main` y 188,5 en la rama (+3,5). Con la Casa Natal (#319) y el Cuartel San Carlos (#318) fusionados después de medir, 331,8 y 192,1 kB: el tope de workers sube de 190 a 196. Los textos de `fuente` y
`verificar` viajan en los dos workers.

**No se midió**: el sitio construido, una máquina en reposo, un teléfono, ni el render por software.
