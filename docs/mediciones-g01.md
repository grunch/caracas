# Laboratorio gráfico de Caracas · G01

## Coste de la ruta pública

Comparé #838 (`28831c971`) y el laboratorio con la biblioteca de materiales (`a2063ee2c`). Sin activar `?laboratorio=1` ni el piloto de balcones. No incluye el gestor de texturas o la integración posterior del nivel de detalle en la maqueta. Compilé en directorios aislados y comprobé los dos SHA en el JS servido, la respuesta gzip y las 139 sumas del manifiesto de `datos-2026-12-20-7925089`. El presupuesto del build pasa en ambos. JS inicial 257,6 → 257,8 kB gzip (tope 258), workers 292,8 (316), servicio 2,9 (3), mayor bloque de fichas 16,6 (20).

Tres pares alternados de `node tests/e2e/medir-rendimiento.mjs <url> --gpu --epoca 1772`. Chromium en RTX 2060, 1280 × 800. Mediana (mínimo–máximo) o valor constante. Duraciones en ms, memoria en MiB.

| Indicador | #838 | Laboratorio | Tope |
|---|---:|---:|---:|
| casasMs | 6136 (5720–7088) | 5782 (5248–6116) | 6000 |
| tareaMasLargaMs | 387 (383–648) | 391 (379–392) | 500 |
| bytesAlAbrir | 7423005 | 7423187 | 11700000 |
| heapMB | 202 | 202 (190–202) | 270 |
| triangulosCentro | 1663168 | 1663168 | 2000000 |
| msPorCuadroCentro | 6 (5,8–6,2) | 6,2 (6,2–7,3) | 16,6 |
| triangulosValle | 1235350 | 1235350 | 1500000 |
| llamadasValle | 146 | 146 | 200 |
| vramGeometriaMB | 301,5 | 301,5 | 320 |
| vramTexturasMB | 168,6 | 168,6 | 175 |

Base · Superan el tope las corridas 1 (casasMs = 7088), 1 (tareaMasLargaMs = 648), 2 (casasMs = 6136).

Rama · Superan el tope las corridas 1 (casasMs = 6116).

El cambio de transferencia al abrir es de +182 bytes. Solicitudes 91 → 91.

## Movimiento y memoria por perfil

Usé el [método G00](rendimiento-g00.md) y el [recorrido de calle](mediciones/g00/calle.md). E72 y E36 son escritorio completo en 1772 y 1936. M36 es liviano en móvil emulado (390 × 844, DPR 3, ralentización 4× de CPU, red 4G lenta). N36 añade el mínimo de escritorio en 1936 con `&minimo`. G00 carece de N36. El mínimo también se activa como liviano internamente.

Para G00 se indica la mediana de tres corridas por vista orbital. Para cada SHA de esta comparación se usa una corrida por perfil y año, 40 cuadros por vista y tres tramos a pie en la misma sesión. Para 1772 en escritorio se suman las tres corridas estándar del presupuesto a las orbitales. En calle se informa la mediana de los tres tramos en cada caso. Los tiempos son sensibles a la carga compartida y las llamadas a pie a la reutilización de sombras y al desplazamiento al soltar W.

| Serie | Versión | Centro p90 / llamadas | Valle p90 / llamadas | Calle p90 / llamadas | Heap | VRAM geometría / texturas | Calle, geometrías / texturas |
|---|---|---:|---:|---:|---:|---:|---:|
| E72 | G00 | 6,7 / 164 | 8 / 146 | 6,5 / 131 | 202 | 301,5 / 168,6 | 434 / 18 |
| E72 | #838 | 6,8 / 164 | 8 / 146 | 6,5 / 131 | 202 | 301,5 / 168,6 | 434 / 18 |
| E72 | Laboratorio | 7,6 / 164 | 7,8 / 146 | 6,5 / 131 | 202 | 301,5 / 168,6 | 434 / 18 |
| E36 | G00 | 26 / 342 | 10,3 / 464 | 10,1 / 243 | 228 | 301,7 / 234,8 | 496 / 25 |
| E36 | #838 | 26,7 / 342 | 12,3 / 464 | 10 / 243 | 202 | 301,7 / 234,8 | 496 / 25 |
| E36 | Laboratorio | 26 / 342 | 10,2 / 464 | 10,2 / 243 | 202 | 301,7 / 234,8 | 496 / 25 |
| N36 | #838 | 6,6 / 134 | 9,9 / 367 | 6,3 / 140 | 54 | 301,5 / 85,4 | 485 / 18 |
| N36 | Laboratorio | 6,4 / 134 | 9,8 / 367 | 6,3 / 140 | 51 | 301,5 / 85,4 | 485 / 18 |
| M36 | G00 | 17,3 / 219 | 19,1 / 242 | 14,7 / 163 | 78 | 301,7 / 93,8 | 473 / 19 |
| M36 | #838 | 17,3 / 219 | 18,9 / 242 | 14,6 / 163 | 69 | 301,7 / 93,8 | 473 / 19 |
| M36 | Laboratorio | 18,2 / 219 | 19,8 / 242 | 16,5 / 163 | 73 | 301,7 / 93,8 | 473 / 19 |

La estimación de VRAM y la lectura del heap son previas al recorrido. Las dos últimas cifras son contadores de Three.js al salir de cada tramo y se presenta el intervalo si varían. Los p90 están en milisegundos por cuadro con sincronización de GPU. El móvil sigue usando la GPU de escritorio. No se midió un teléfono físico. El presupuesto general se calibra en 1772 y los excesos conocidos de 1936 se describen en G00.

### Repetición de la medición móvil

Tras añadir la recuperación de WebGL, se repitió M36 en orden alternado. La mediana del p90 de los tres tramos a pie fue de 16,3 y 15,7 ms con la base de #838 y de 15,5 y 15,6 ms con la rama (58f547a8e). En ambas versiones se registraron 163, 163 y 88 llamadas en los sucesivos tramos. El aumento de la primera pareja no se reprodujo a pie. El p90 del centro sí subió en estas dos parejas, de 16,6 y 15,8 ms a 17,7 y 17,2 ms. Se conserva esta diferencia para contrastarla al incorporar materiales a la ciudad. El arranque ordinario no descarga la maqueta.
