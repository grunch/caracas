# Validación del estudio en Caracas

Base `e2ca9ae62`; rama `feat/estudio-plaza-venezolano`. Datos locales idénticos, build de producción, época 1936, 1280×800, NVIDIA RTX 2060 (`--gpu`). Informes completos: [antes](rendimiento-antes.json), [después](rendimiento-despues.json). Una corrida por versión, con otra carga en la máquina: los tiempos son observaciones, no una mejora atribuible al cambio.

| Métrica | Base | Rama |
|---|---:|---:|
| casasMs | 11295 | 5516 |
| tareaMasLargaMs | 5040 | 368 |
| bytesAlAbrir | 12823179 | 12823326 |
| heapMB | 190 | 202 |
| triangulosCentro | 3322298 | 3323178 |
| msPorCuadroCentro | 10.4 | 8.6 |
| triangulosValle | 3098651 | 3099531 |
| llamadasValle | 430 | 430 |
| vramGeometriaMB | 293.8 | 294 |
| vramTexturasMB | 234.7 | 234.7 |

Los límites de bytes, triángulos, llamadas del valle y texturas ya se exceden en la base; permanecen pendientes y no se elevan aquí. El cambio suma 880 triángulos renderizados en 1936 (440 de geometría y su pasada de sombras), mantiene las 430 llamadas del valle y añade 0,2 MB estimados de geometría GPU. Las plantas y colisiones son idénticas en las seis épocas: [comparación determinista](geometria.json).

Build gzip: entrada 257,4 → 257,4 kB; trabajadores 297,0 → 297,5 kB. Se ajusta únicamente el tope de trabajadores de 297 a 298 kB, con el incremento declarado; `presupuesto-build.mjs` pasa.

- Unitarias: **332 archivos, 4596 pruebas aprobadas** (`npm test -- --maxWorkers=2`).
- Navegador: **4 aprobadas**, `plaza-venezolano.spec.js` y `san-jacinto.spec.js`, Chromium GPU, un worker, 28,8 s. Comprueban visibilidad por época y fichas, sin errores de shader.
- Build aprobado. Aviso existente de chunks mayores de 500 kB.
- Capturas: 12 antes y 12 después; 1936/1946, cenital/calle/estatua, tinta/color. Inspección visual del agente; no sustituye revisión humana.
- La ejecución inicial de toda la suite E2E se interrumpió tras un timeout al caminar y la terminación del servidor: 4 pasaron, 1 falló, 2 interrumpidas, 211 sin ejecutar. La suite completa no queda certificada por esta entrega; las cuatro pruebas específicas posteriores sí pasan sobre el build estable.
- Prueba humana de recorrido en seis épocas pendiente. PR en borrador.
