# Congreso Nacional: los dos arcos laterales

Corrección solicitada por el responsable del proyecto al comparar el estudio de Miraflores con las fotografías del edificio. El modelo anterior cerraba el ala oeste con un bloque continuo; el arco este tenía un remate curvo. Se sustituyen por dos portadas de medio punto con frontón triangular, arquivolta y jambas almohadilladas. El paso occidental atraviesa también las galerías y la cubierta: no es una puerta pintada sobre un muro.

## Evidencia y alcance

- [Arco oeste del Palacio Federal Legislativo](https://commons.wikimedia.org/wiki/File:Arco_oeste_del_Palacio_Federal_Legislativo.jpg), JuanJavierTG, 16 de agosto de 2013, CC BY-SA 3.0. Consultada visualmente; no se incorpora la foto al sitio. Confirma el paso abovedado, el frontón triangular y las molduras.
- [Palacio Federal Legislativo, IAM Venezuela](https://iamvenezuela.org/2017/06/palacio-federal-legislativo/), 20 de junio de 2017. Fecha la incorporación de los arcos de ambos lados en 1881. Se cita la página sin redistribuir texto ni fotos.
- Vista aérea NE conservada en el estudio [grunch/miraflores](https://github.com/grunch/miraflores), `recursos/congreso/14407977-4632652c.jpg`: comparación visual de ambas portadas; autor/fecha/licencia no establecidos. No se publica ni se copia. También muestra diferencias entre cubiertas planas occidentales y rojas orientales; no se fuerza una simetría completa de la manzana.

La elevación de ambas portadas se genera con la misma función; su profundidad sigue la crujía respectiva. Las dimensiones y molduras son aproximaciones visuales, no medidas verificadas. La corrección nace en 1889 y persiste en 1911, 1936 y 1946 mediante la vida del cuerpo neoclásico. El convento de 1772/1843 permanece igual; no se introduce la cúpula dorada moderna.

## Integración y comprobación

Se trasladan únicamente los bloques de los arcos y del ala oeste al modelo adaptado de Caracas. Se conservan los grupos de cúpula y palmas, la separación por vidas, el mapeo bilineal a las esquinas, los materiales del lienzo y el apoyo en la terraza. No cambian el suelo, las reservas, la supresión de casas ni los datos del pipeline. No se necesita regenerar el release.

`tests/unit/capitolio-laterales.test.js` falla en main por la ausencia del arco occidental; comprueba elevaciones equivalentes y rayos a altura peatonal sin obstrucciones en ambos pasos. Estas pruebas de geometría no acreditan por sí solas la navegación completa a pie.

Capturas reproducibles de las seis épocas y tinta: `node tests/e2e/capturas-capitolio-laterales.mjs URL DIRECTORIO`. Se recorren todas las épocas y se conservan capturas representativas (1772 oeste, 1936 ambos lados y 1946 tinta). Comparación con iguales cámaras y datos en `docs/capturas/capitolio-laterales/{antes,despues}`. Mediciones del script de rendimiento en `docs/mediciones/capitolio-laterales/`.

El medidor general `tools/geo/reglas_mapa.py` referido por la especificación no existe en esta base. No se atribuye una medición R1–R12 a este cambio. La geometría nueva queda dentro de la huella previa y utiliza el mismo calce; las capturas y las pruebas existentes cubren la regresión disponible. La prueba manual de una persona queda pendiente en el PR.

## Resultados de validación

Base `3fa26f15`, mismo equipo y datos completos, `vite preview` en 5298/5297. `medir-rendimiento.mjs --gpu` detectó NVIDIA RTX 2060; ambas corridas abren en 1772 (valor predeterminado del medidor). La máquina compartida estaba muy cargada: los tiempos no representan rendimiento en reposo y ambas ramas incumplen los mismos topes de tiempo/descarga. No se aumentó ningún presupuesto.

| Medida | main | Corrección | Tope |
|---|---:|---:|---:|
| Casas listas (ms) | 32236 | 27377 | 6000 |
| Tarea más larga (ms) | 1164 | 945 | 500 |
| Bytes al abrir | 12756491 | 12756490 | 12200000 |
| Heap (MB) | 179 | 202 | 270 |
| Triángulos centro | 5330781 | 5334069 | 5400000 |
| ms/cuadro centro | 22.4 | 22.3 | 16.6 |
| JS de entrada (kB gzip) | 344.0 | 344.0 | 346 |
| Workers (kB gzip) | 281.2 | 281.4 | 283 |

El cuerpo neoclásico suma **1644 triángulos** por las dos portadas y sus relieves (la diferencia del render es 3288 contando pasadas). El conjunto de hitos mide **714630** antes de 1946 y **1195083** en total, por debajo de los topes existentes 715000/1196000. El convento mantiene sus conteos exactos.

- Miraflores: 103 pruebas aprobadas, compilación y vistas de ambos lados en cuatro épocas aprobadas.
- Caracas: **15 pruebas aprobadas** en `hitos-capitolio.test.js` y `capitolio-laterales.test.js`; el test nuevo dio **3 fallos en main** antes de implementar. Compilación y presupuesto de build aprobados.
- Se recorrieron seis épocas y ambos laterales, además de tinta en 1946, en main y en la rama: **0 errores de página**; las capturas fueron inspeccionadas.
- La suite completa de Vitest se interrumpió tras tiempos agotados bajo carga; la prueba de presupuesto general de `hitos-palacios.test.js` tiene un límite interno de 15 s y también agotó su tiempo al repetirla. Se verificaron sus dos límites de triángulos directamente con `construirHitos` (JSON adjunto), sin cambiar ni el test ni sus topes.
- Python se interrumpió con **159 pruebas aprobadas**; Playwright general se interrumpió durante el arranque. No se presentan estas suites como completas: quedan pendientes en CI junto con la prueba manual y las revisiones de los bots.
