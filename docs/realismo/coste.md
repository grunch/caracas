# Coste inicial por perfil

La base de código es e05129e0, con el release completo datos-2026-12-30-76f9f5f.
Se midió la compilación de producción servida con gzip en localhost. Chromium 159.0.8154.6
con NVIDIA GeForce RTX 2060 mediante ANGLE, ventana de 1280 × 800. Tres contextos nuevos
por año y perfil, con repetición de visita y caché del sitio. No equivale a un teléfono.

Son mediciones exploratorias. Hubo actividad concurrente, incluidas pruebas de navegador.
Se descarta la ejecución interrumpida de liviano en 1946 y se repite desde cero. No utilizar
estos tiempos para promover automáticamente un equipo. Contrastar con corridas aisladas.

## Reproducción

Hacen falta dos checkouts con sus dependencias, porque el instrumento de movimiento con perfiles es posterior
a la base:

- **El sitio medido**, en `e05129e0` con los datos completos de ese release: `npx vite build` y
  `node tools/rendimiento/servir.mjs dist --puerto 5265`.
- **El instrumento**, en `031bb7e9e` o posterior: todos los `node tests/e2e/…` de esta hoja. En `e05129e0`,
  `medir-movimiento.mjs` ignora el perfil sin avisar y mide siempre el completo, con 90 cuadros por vista.

En otra terminal, desde el checkout del instrumento:

```sh
set -e
mkdir -p .cache/referencia
for vuelta in 1 2 3; do
  for perfil in completo liviano minimo; do
    opcion=""
    if [ "$perfil" != completo ]; then opcion="--$perfil"; fi
    for epoca in 1772 1946; do
      node tests/e2e/medir-rendimiento.mjs http://localhost:5265/ --gpu $opcion --epoca "$epoca" --salida ".cache/referencia/$perfil-$epoca-$vuelta.json"
    done
  done
done
```

## Lectura

El margen es el tope vigente menos la mediana de las tres corridas. Un valor negativo
indica exceso. El tiempo de cuadro es la mediana en el centro. La VRAM es una estimación
del inventario, no una lectura del controlador. Segunda visita separa los bytes de página
y los del service worker.

## 1772 · completo

| Métrica | 1 | 2 | 3 | Mediana | Tope | Margen |
|---|---:|---:|---:|---:|---:|---:|
| casasMs | 9114 | 10914 | 14450 | 10914 | 6000 | -4914 |
| tareaMasLargaMs | 574 | 690 | 707 | 690 | 500 | -190 |
| bytesAlAbrir | 7759477 | 7759477 | 7759477 | 7759477 | 11700000 | 3940523 |
| heapMB | 82 | 202 | 179 | 179 | 270 | 91 |
| triangulosCentro | 1602164 | 1602164 | 1602164 | 1602164 | 2000000 | 397836 |
| msPorCuadroCentro | 11.9 | 7.4 | 11.4 | 11.4 | 16.6 | 5.2 |
| triangulosValle | 1182604 | 1182604 | 1182604 | 1182604 | 1500000 | 317396 |
| llamadasValle | 145 | 145 | 145 | 145 | 200 | 55 |
| vramGeometriaMB | 310.3 | 310.3 | 310.3 | 310.3 | 320 | 9.7 |
| vramTexturasMB | 180.1 | 180.1 | 180.1 | 180.1 | 175 | -5.1 |
| Primer plano (ms) | 2197 | 1747 | 2184 | 2184 | — | — |
| Primera baldosa (ms) | 3725 | 3354 | 4442 | 3725 | — | — |
| Centro listo (ms) | 3870 | 3736 | 4750 | 3870 | — | — |
| Primer cuadro tras arrastrar (ms) | 8 | 8.3 | 32.6 | 8.3 | — | — |
| Llamadas del centro | 171 | 170 | 170 | 170 | — | — |
| Centro p90 (ms) | 14.1 | 9.8 | 14.1 | 14.1 | — | — |
| Tareas largas | 12 | 15 | 18 | 15 | — | — |
| Segunda visita, página (B) | 0 | 0 | 0 | 0 | — | — |
| Segunda visita, servicio (B) | 17237 | 17237 | 17237 | 17237 | — | — |

## 1772 · liviano

| Métrica | 1 | 2 | 3 | Mediana | Tope | Margen |
|---|---:|---:|---:|---:|---:|---:|
| casasMs | 10166 | 12420 | 11778 | 11778 | 6000 | -5778 |
| tareaMasLargaMs | 4187 | 886 | 655 | 886 | 500 | -386 |
| bytesAlAbrir | 7759135 | 7759135 | 7759135 | 7759135 | 11700000 | 3940865 |
| heapMB | 290 | 82 | 257 | 257 | 270 | 13 |
| triangulosCentro | 1418734 | 1418734 | 1418734 | 1418734 | 2000000 | 581266 |
| msPorCuadroCentro | 6.9 | 15.9 | 9.9 | 9.9 | 16.6 | 6.7 |
| triangulosValle | 1176634 | 1176634 | 1176634 | 1176634 | 1500000 | 323366 |
| llamadasValle | 143 | 143 | 143 | 143 | 200 | 57 |
| vramGeometriaMB | 310.3 | 310.3 | 310.3 | 310.3 | 320 | 9.7 |
| vramTexturasMB | 104 | 104 | 104 | 104 | 175 | 71 |
| Primer plano (ms) | 5117 | 1741 | 1656 | 1741 | — | — |
| Primera baldosa (ms) | 6169 | 3619 | 3485 | 3619 | — | — |
| Centro listo (ms) | 6322 | 4098 | 3892 | 4098 | — | — |
| Primer cuadro tras arrastrar (ms) | 19.8 | 7.5 | 18.8 | 18.8 | — | — |
| Llamadas del centro | 135 | 135 | 135 | 135 | — | — |
| Centro p90 (ms) | 7.9 | 22.2 | 11.6 | 11.6 | — | — |
| Tareas largas | 8 | 16 | 14 | 14 | — | — |
| Segunda visita, página (B) | 0 | 0 | 0 | 0 | — | — |
| Segunda visita, servicio (B) | 17237 | 17237 | 17237 | 17237 | — | — |

## 1772 · minimo

| Métrica | 1 | 2 | 3 | Mediana | Tope | Margen |
|---|---:|---:|---:|---:|---:|---:|
| casasMs | 23840 | 18934 | 25178 | 23840 | 6000 | -17840 |
| tareaMasLargaMs | 5470 | 611 | 736 | 736 | 500 | -236 |
| bytesAlAbrir | 7418451 | 7418451 | 7418451 | 7418451 | 11700000 | 4281549 |
| heapMB | 43 | 48 | 38 | 43 | 270 | 227 |
| triangulosCentro | 843227 | 843227 | 843227 | 843227 | 2000000 | 1156773 |
| msPorCuadroCentro | 7.9 | 8.9 | 7.4 | 7.9 | 16.6 | 8.7 |
| triangulosValle | 1076642 | 1076642 | 1076642 | 1076642 | 1500000 | 423358 |
| llamadasValle | 139 | 139 | 139 | 139 | 200 | 61 |
| vramGeometriaMB | 310.1 | 310.1 | 310.1 | 310.1 | 320 | 9.9 |
| vramTexturasMB | 72.6 | 72.6 | 72.6 | 72.6 | 175 | 102.4 |
| Primer plano (ms) | 6852 | 1570 | 2318 | 2318 | — | — |
| Primera baldosa (ms) | 8890 | 4189 | 6214 | 6214 | — | — |
| Centro listo (ms) | 9443 | 4554 | 6909 | 6909 | — | — |
| Primer cuadro tras arrastrar (ms) | 23.9 | 9.1 | 19.4 | 19.4 | — | — |
| Llamadas del centro | 74 | 74 | 74 | 74 | — | — |
| Centro p90 (ms) | 10.5 | 12.9 | 9.5 | 10.5 | — | — |
| Tareas largas | 14 | 12 | 16 | 14 | — | — |
| Segunda visita, página (B) | 0 | 0 | 0 | 0 | — | — |
| Segunda visita, servicio (B) | 17237 | 17237 | 17237 | 17237 | — | — |

## 1946 · completo

| Métrica | 1 | 2 | 3 | Mediana | Tope | Margen |
|---|---:|---:|---:|---:|---:|---:|
| casasMs | 6277 | 6527 | 14651 | 6527 | 6000 | -527 |
| tareaMasLargaMs | 411 | 451 | 658 | 451 | 500 | 49 |
| bytesAlAbrir | 7759477 | 7759477 | 7759477 | 7759477 | 11700000 | 3940523 |
| heapMB | 307 | 307 | 273 | 307 | 380 | 73 |
| triangulosCentro | 4074187 | 4074187 | 4074187 | 4074187 | 3900000 | -174187 |
| msPorCuadroCentro | 18 | 30 | 25.6 | 25.6 | 16.6 | -9 |
| triangulosValle | 3805424 | 3805424 | 3805424 | 3805424 | 3900000 | 94576 |
| llamadasValle | 441 | 441 | 441 | 441 | 420 | -21 |
| vramGeometriaMB | 377.6 | 377.6 | 377.6 | 377.6 | 385 | 7.4 |
| vramTexturasMB | 263.2 | 263.2 | 263.2 | 263.2 | 300 | 36.8 |
| Primer plano (ms) | 1388 | 1392 | 2351 | 1392 | — | — |
| Primera baldosa (ms) | 2345 | 2240 | 4771 | 2345 | — | — |
| Centro listo (ms) | 2477 | 2418 | 5130 | 2477 | — | — |
| Primer cuadro tras arrastrar (ms) | 18.7 | 36.4 | 19.4 | 19.4 | — | — |
| Llamadas del centro | 336 | 336 | 337 | 336 | — | — |
| Centro p90 (ms) | 22 | 49.5 | 51.4 | 49.5 | — | — |
| Tareas largas | 9 | 10 | 17 | 10 | — | — |
| Segunda visita, página (B) | 0 | 0 | 0 | 0 | — | — |
| Segunda visita, servicio (B) | 17237 | 17237 | 17237 | 17237 | — | — |

## 1946 · liviano

| Métrica | 1 | 2 | 3 | Mediana | Tope | Margen |
|---|---:|---:|---:|---:|---:|---:|
| casasMs | 15529 | 16010 | 15265 | 15529 | 6000 | -9529 |
| tareaMasLargaMs | 660 | 714 | 816 | 714 | 500 | -214 |
| bytesAlAbrir | 7759135 | 7759135 | 7759135 | 7759135 | 11700000 | 3940865 |
| heapMB | 326 | 159 | 169 | 169 | 380 | 211 |
| triangulosCentro | 3266464 | 3266464 | 3266464 | 3266464 | 3900000 | 633536 |
| msPorCuadroCentro | 14.7 | 18.3 | 20.7 | 18.3 | 16.6 | -1.7 |
| triangulosValle | 3481418 | 3481418 | 3481418 | 3481418 | 3900000 | 418582 |
| llamadasValle | 391 | 391 | 391 | 391 | 420 | 29 |
| vramGeometriaMB | 377.6 | 377.6 | 377.6 | 377.6 | 385 | 7.4 |
| vramTexturasMB | 133.8 | 133.8 | 133.8 | 133.8 | 300 | 166.2 |
| Primer plano (ms) | 2201 | 1919 | 2128 | 2128 | — | — |
| Primera baldosa (ms) | 4889 | 4372 | 4611 | 4611 | — | — |
| Centro listo (ms) | 5225 | 5141 | 4971 | 5141 | — | — |
| Primer cuadro tras arrastrar (ms) | 86 | 28.9 | 21.5 | 28.9 | — | — |
| Llamadas del centro | 237 | 236 | 236 | 236 | — | — |
| Centro p90 (ms) | 19.8 | 31.6 | 24.6 | 24.6 | — | — |
| Tareas largas | 19 | 17 | 19 | 19 | — | — |
| Segunda visita, página (B) | 0 | 0 | 0 | 0 | — | — |
| Segunda visita, servicio (B) | 17237 | 17237 | 17237 | 17237 | — | — |

## 1946 · minimo

| Métrica | 1 | 2 | 3 | Mediana | Tope | Margen |
|---|---:|---:|---:|---:|---:|---:|
| casasMs | 16995 | 17701 | 17425 | 17425 | 6000 | -11425 |
| tareaMasLargaMs | 720 | 740 | 609 | 720 | 500 | -220 |
| bytesAlAbrir | 7418451 | 7418451 | 7418451 | 7418451 | 11700000 | 4281549 |
| heapMB | 117 | 117 | 48 | 117 | 380 | 263 |
| triangulosCentro | 1704879 | 1704879 | 1704879 | 1704879 | 3900000 | 2195121 |
| msPorCuadroCentro | 7.4 | 10.8 | 10.6 | 10.6 | 16.6 | 6 |
| triangulosValle | 2984686 | 2984686 | 2984686 | 2984686 | 3900000 | 915314 |
| llamadasValle | 332 | 332 | 332 | 332 | 420 | 88 |
| vramGeometriaMB | 377.1 | 377.1 | 377.1 | 377.1 | 385 | 7.9 |
| vramTexturasMB | 102.3 | 102.3 | 102.3 | 102.3 | 300 | 197.7 |
| Primer plano (ms) | 1195 | 1645 | 2002 | 1645 | — | — |
| Primera baldosa (ms) | 3855 | 4655 | 4632 | 4632 | — | — |
| Centro listo (ms) | 4132 | 5294 | 5183 | 5183 | — | — |
| Primer cuadro tras arrastrar (ms) | 12.6 | 13.4 | 7.4 | 12.6 | — | — |
| Llamadas del centro | 110 | 110 | 110 | 110 | — | — |
| Centro p90 (ms) | 9.7 | 15.4 | 15.2 | 15.2 | — | — |
| Tareas largas | 13 | 16 | 14 | 14 | — | — |
| Segunda visita, página (B) | 0 | 0 | 0 | 0 | — | — |
| Segunda visita, servicio (B) | 17237 | 17237 | 17237 | 17237 | — | — |

## Desplazamientos

Se registraron 149 intervalos entre 150 dibujos por vista en Chromium a 1280 × 720. Cada celda de tiempos es la mediana de los tres percentiles independientes en ms. La columna de reposo enumera los dibujos durante un segundo tras 1,5 s de espera. El guion indica ausencia de medición. Los niveles forzados conservan la misma GPU.

Desde el checkout del instrumento, con el sitio de `e05129e0` servido como en [Reproducción](#reproducción):

~~~sh
for perfil in completo liviano minimo; do
  node tests/e2e/medir-movimiento.mjs http://localhost:5265/ ".cache/mov-$perfil" 3 "$perfil"
done
~~~

### Perfil completo

Programas al final de cada visita 20, 20, 20. Máximo de uniformes de muestreo activos por programa 17, 17, 17 con límite combinado 64. Tiempo en llamadas de compilación del hilo principal 1.1, 1.7, 0.9 ms. La compilación diferida del controlador queda fuera de esa cifra.

| Año | Trayecto | p50 | p90 | p99 | p99 mín.–máx. | Reposo |
|---|---|---:|---:|---:|---:|---:|
| 1772 | centro | 16.7 | 18 | 22.9 | 18.7–26.9 | 0, 0, 0 |
| 1772 | valle | 16.6 | 17.5 | 19.8 | 19.1–20 | 0, 0, 0 |
| 1772 | cerca | 16.6 | 17.9 | 19.5 | 19.2–20 | 0, 0, 0 |
| 1772 | hoy | 17.7 | 23.1 | 29.8 | 26.4–35.9 | — |
| 1772 | caminar | 16.7 | 18.3 | 31.7 | 18.9–34.2 | — |
| 1772 | manejar | 16.7 | 18.5 | 20.4 | 20.1–26.6 | — |
| 1772 | volar | 16.7 | 18 | 20.1 | 18.7–20.4 | — |
| 1946 | centro | 16.7 | 19.7 | 26.5 | 26.3–46.9 | 0, 0, 0 |
| 1946 | valle | 16.8 | 20.3 | 25.1 | 22.8–33.3 | 3, 3, 0 |
| 1946 | cerca | 16.6 | 18.1 | 21.1 | 20.7–23.6 | 0, 0, 0 |
| 1946 | hoy | 22.8 | 31.3 | 36.7 | 33.6–45.6 | — |
| 1946 | caminar | 16.6 | 18.4 | 32.1 | 26.9–33.1 | — |
| 1946 | manejar | 16.7 | 18.9 | 23.3 | 22.1–44.8 | — |
| 1946 | volar | 16.7 | 18.6 | 21 | 19.9–30.2 | — |

### Perfil liviano

Programas al final de cada visita 19, 19, 19. Máximo de uniformes de muestreo activos por programa 17, 17, 17 con límite combinado 64. Tiempo en llamadas de compilación del hilo principal 3.8, 2.0, 0.7 ms. La compilación diferida del controlador queda fuera de esa cifra.

| Año | Trayecto | p50 | p90 | p99 | p99 mín.–máx. | Reposo |
|---|---|---:|---:|---:|---:|---:|
| 1772 | centro | 16.7 | 18.3 | 23.3 | 19.8–25.5 | 0, 0, 0 |
| 1772 | valle | 16.7 | 17.2 | 19.4 | 19–19.5 | 0, 0, 0 |
| 1772 | cerca | 16.7 | 18.2 | 21 | 20.7–21.5 | 0, 0, 0 |
| 1772 | hoy | 18.7 | 24.4 | 30.7 | 27–32.2 | — |
| 1772 | caminar | 16.7 | 18.5 | 22.1 | 21–28 | — |
| 1772 | manejar | 16.6 | 18.8 | 23.4 | 20.7–26.6 | — |
| 1772 | volar | 16.7 | 17.6 | 21 | 20.5–21.6 | — |
| 1946 | centro | 16.6 | 19.8 | 30.6 | 21.2–31 | 0, 0, 0 |
| 1946 | valle | 16.7 | 18.8 | 23.6 | 22.7–27.7 | 0, 0, 0 |
| 1946 | cerca | 16.6 | 18.3 | 23 | 21–23.9 | 0, 0, 0 |
| 1946 | hoy | 21.5 | 25.8 | 38.1 | 29.1–42.1 | — |
| 1946 | caminar | 16.7 | 18.2 | 24.8 | 20.3–26.7 | — |
| 1946 | manejar | 16.7 | 19.4 | 27.4 | 18.8–34.2 | — |
| 1946 | volar | 16.7 | 18 | 20.7 | 20.3–21.3 | — |

### Perfil minimo

Programas al final de cada visita 9, 9, 9. Máximo de uniformes de muestreo activos por programa 17, 17, 17 con límite combinado 64. Tiempo en llamadas de compilación del hilo principal 1.1, 0.6, 0.1 ms. La compilación diferida del controlador queda fuera de esa cifra.

| Año | Trayecto | p50 | p90 | p99 | p99 mín.–máx. | Reposo |
|---|---|---:|---:|---:|---:|---:|
| 1772 | centro | 16.7 | 17.3 | 18.9 | 18.9–19.3 | 0, 0, 0 |
| 1772 | valle | 16.7 | 17.3 | 19.2 | 19.1–19.4 | 0, 0, 0 |
| 1772 | cerca | 16.7 | 17.5 | 18.9 | 18.8–23.4 | 0, 0, 0 |
| 1772 | hoy | 17.3 | 22 | 25.7 | 24.6–28 | — |
| 1772 | caminar | 16.7 | 17.2 | 19.3 | 18.1–19.4 | — |
| 1772 | manejar | 16.7 | 17.8 | 19.9 | 19.5–20.9 | — |
| 1772 | volar | 16.7 | 17.4 | 18.8 | 18.1–19.1 | — |
| 1946 | centro | 16.7 | 17.7 | 19.9 | 19.8–20.5 | 0, 0, 0 |
| 1946 | valle | 16.7 | 17.5 | 21.6 | 19.2–23 | 0, 0, 0 |
| 1946 | cerca | 16.7 | 17.5 | 19.1 | 18.3–19.6 | 0, 0, 0 |
| 1946 | hoy | 16.9 | 19.5 | 22.8 | 21.9–36 | — |
| 1946 | caminar | 16.7 | 17.8 | 20.4 | 19.4–22.8 | — |
| 1946 | manejar | 16.7 | 17.9 | 20.3 | 19.8–20.4 | — |
| 1946 | volar | 16.7 | 17.1 | 18.9 | 18.7–19.8 | — |

### Dictamen provisional

Los tiempos de carga de esta máquina tienen dispersión y hay excesos en la base. En particular, el perfil completo de 1772 ya consume más texturas de lo presupuestado. Mantener desactivadas por defecto las ampliaciones hasta repetir en condiciones aisladas y comprobar otros equipos. El segundo de observación registra dibujos en completo 1946 valle. Repetir tras estabilizar la red y discriminar actividad tardía de un bucle persistente antes de exigir reposo al piloto.
