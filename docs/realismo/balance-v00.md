# Coste comparado de V00 y la pila

Se construyeron [e05129e0](https://github.com/grunch/caracas/tree/e05129e0) y [721ac3e5](https://github.com/grunch/caracas/tree/721ac3e5) en la misma máquina con los datos completos de `datos-2026-12-30-de0e94a`. Los dos servidores locales usaron gzip. El [informe de V00](coste.md) permite consultar el release anterior. Aquí se mantuvieron los datos constantes para comparar el conjunto de cambios desde V00, incluidas las fases que ya se publicaron.

Chromium 159.0.8154.6 en Linux, ANGLE sobre RTX 2060 y ventana de 1280 × 800. Se midió la entrada habitual a la visita, sin forzar el selector ni la ampliación urbana. Completo, liviano y mínimo son perfiles técnicos del visor. No representan tres dispositivos físicos.

## Reproducción

Con el medidor de la pila, ejecutar tres veces en cada sitio y año, sin opción de perfil, con `--liviano` y con `--minimo`.

```sh
node tests/e2e/medir-rendimiento.mjs "$URL" --gpu --epoca "$AÑO" --salida "$ARCHIVO"
```

Se alternaron los sitios para cada caso, con la pila primero en la segunda vuelta. Las columnas muestran medianas de las tres pasadas. El intervalo entre paréntesis para los tiempos cubre el mínimo y máximo. Cada visita abre un contexto nuevo y el medidor vuelve a cargar el sitio para contar los bytes de la segunda entrada. Hubo otras pruebas de navegador en la misma GPU. Los tiempos tienen valor diagnóstico y no permiten atribuir diferencias pequeñas al código. La VRAM es una estimación de los recursos del visor.

## 1772 · completo

| Métrica | V00 | Pila | Tope |
|---|---:|---:|---:|
| casasMs | 8617 (8364 a 11410) | 9310 (5707 a 9463) | 6000 |
| tareaMasLargaMs | 661 (523 a 718) | 662 (417 a 810) | 500 |
| bytesAlAbrir | 7760465 | 7783071 | 11700000 |
| heapMB | 242 | 228 | 270 |
| triangulosCentro | 1602162 | 1588180 | 2000000 |
| msPorCuadroCentro | 13.4 (10 a 15.6) | 11.6 (8.4 a 14.9) | 16.6 |
| triangulosValle | 1182603 | 1168555 | 1500000 |
| llamadasValle | 145 | 145 | 200 |
| vramGeometriaMB | 310.3 | 309.4 | 320 |
| vramTexturasMB | 180.1 | 180.1 | 175 |
| segunda.pagina | 0 | 0 | — |
| segunda.servicio | 17236 | 17160 | — |

## 1772 · liviano

| Métrica | V00 | Pila | Tope |
|---|---:|---:|---:|
| casasMs | 9271 (9187 a 12894) | 9623 (8213 a 11963) | 6000 |
| tareaMasLargaMs | 563 (503 a 578) | 478 (413 a 736) | 500 |
| bytesAlAbrir | 7760123 | 7782729 | 11700000 |
| heapMB | 273 | 257 | 270 |
| triangulosCentro | 1418732 | 1404750 | 2000000 |
| msPorCuadroCentro | 11.1 (10.8 a 13.2) | 13.2 (9.7 a 14) | 16.6 |
| triangulosValle | 1176633 | 1162585 | 1500000 |
| llamadasValle | 143 | 143 | 200 |
| vramGeometriaMB | 310.3 | 309.4 | 320 |
| vramTexturasMB | 104 | 104 | 175 |
| segunda.pagina | 0 | 0 | — |
| segunda.servicio | 17236 | 17160 | — |

## 1772 · minimo

| Métrica | V00 | Pila | Tope |
|---|---:|---:|---:|
| casasMs | 13319 (8651 a 16840) | 11784 (10048 a 16818) | 6000 |
| tareaMasLargaMs | 508 (416 a 510) | 423 (420 a 596) | 500 |
| bytesAlAbrir | 7419439 | 7428642 | 11700000 |
| heapMB | 61 | 51 | 270 |
| triangulosCentro | 843226 | 836235 | 2000000 |
| msPorCuadroCentro | 6.9 (6.8 a 8.9) | 8.4 (8 a 8.7) | 16.6 |
| triangulosValle | 1076641 | 1069650 | 1500000 |
| llamadasValle | 140 | 139 | 200 |
| vramGeometriaMB | 310.1 | 309.1 | 320 |
| vramTexturasMB | 72.6 | 72.6 | 175 |
| segunda.pagina | 0 | 0 | — |
| segunda.servicio | 17236 | 17160 | — |

## 1946 · completo

| Métrica | V00 | Pila | Tope |
|---|---:|---:|---:|
| casasMs | 9483 (8643 a 12206) | 8860 (6979 a 12753) | 6000 |
| tareaMasLargaMs | 630 (562 a 783) | 593 (468 a 714) | 500 |
| bytesAlAbrir | 7760465 | 7783071 | 11700000 |
| heapMB | 202 | 290 | 380 |
| triangulosCentro | 4074140 | 4064560 | 3900000 |
| msPorCuadroCentro | 19.1 (16.3 a 24.3) | 18.7 (16.6 a 27.1) | 16.6 |
| triangulosValle | 3805404 | 3795860 | 3900000 |
| llamadasValle | 441 | 441 | 420 |
| vramGeometriaMB | 377.6 | 376.7 | 385 |
| vramTexturasMB | 263.2 | 263.2 | 300 |
| segunda.pagina | 0 | 0 | — |
| segunda.servicio | 17236 | 17160 | — |

## 1946 · liviano

| Métrica | V00 | Pila | Tope |
|---|---:|---:|---:|
| casasMs | 9513 (8183 a 11450) | 10138 (6910 a 12005) | 6000 |
| tareaMasLargaMs | 480 (444 a 542) | 442 (430 a 697) | 500 |
| bytesAlAbrir | 7760123 | 7782729 | 11700000 |
| heapMB | 141 | 179 | 380 |
| triangulosCentro | 3266417 | 3256837 | 3900000 |
| msPorCuadroCentro | 16.7 (16.5 a 18.4) | 16.8 (16.2 a 23.9) | 16.6 |
| triangulosValle | 3481398 | 3471854 | 3900000 |
| llamadasValle | 391 | 391 | 420 |
| vramGeometriaMB | 377.6 | 376.7 | 385 |
| vramTexturasMB | 133.8 | 133.8 | 300 |
| segunda.pagina | 0 | 0 | — |
| segunda.servicio | 17236 | 17160 | — |

## 1946 · minimo

| Métrica | V00 | Pila | Tope |
|---|---:|---:|---:|
| casasMs | 12767 (8923 a 12769) | 10115 (8218 a 14195) | 6000 |
| tareaMasLargaMs | 504 (496 a 572) | 377 (339 a 396) | 500 |
| bytesAlAbrir | 7419439 | 7428642 | 11700000 |
| heapMB | 125 | 117 | 380 |
| triangulosCentro | 1704852 | 1700062 | 3900000 |
| msPorCuadroCentro | 10.3 (7.7 a 13) | 8.9 (7.8 a 10.2) | 16.6 |
| triangulosValle | 2984666 | 2979876 | 3900000 |
| llamadasValle | 332 | 333 | 420 |
| vramGeometriaMB | 377.1 | 376.2 | 385 |
| vramTexturasMB | 102.3 | 102.3 | 300 |
| segunda.pagina | 0 | 0 | — |
| segunda.servicio | 17236 | 17160 | — |

## Dictamen de rendimiento

- El primer acceso sumó 22 606 bytes en completo y liviano y 9203 en mínimo frente a V00. La segunda visita mantuvo los bytes de página a cero y el servicio transfirió 76 bytes menos. La geometría estimada bajó entre 0,9 y 1 MiB según el caso. Las texturas se mantuvieron en los valores de la base.
- Las seis medianas de carga de casas superaron 6000 ms en ambas revisiones. También exceden el presupuesto las tareas largas del perfil completo y los 180,1 MiB estimados en texturas en 1772. En 1946 completo se superan los límites de triángulos del centro y de llamadas del valle. Los dos perfiles superiores de 1946 rebasan los 16,6 ms por cuadro en el centro en las dos revisiones.
- Conviene repetir en reposo la subida del heap de 202 a 290 MB en 1946 completo y los aumentos del tiempo de cuadro en 1772 liviano y mínimo. Las tres muestras incluyen espera del navegador y actividad en segundo plano. No permiten separar el coste del visor de las otras pruebas ni medir memoria privada de la GPU.
- Se conservan los topes y queda pendiente autorizar la ampliación automática. Una mediana dentro del presupuesto tampoco acredita el paso por cada calle o una sesión larga en un teléfono.
