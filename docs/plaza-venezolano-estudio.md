# Plaza El Venezolano: integración del estudio de seis épocas

Tarea: T82.PSJ8. [PR de integración #661](https://github.com/grunch/caracas/pull/661). Base: `e2ca9ae62`. Estudio y modelos: [PR #3 de grunch/miraflores](https://github.com/grunch/miraflores/pull/3). [Investigación con 18 entradas bibliográficas y límites](https://github.com/grunch/miraflores/blob/feat/plaza-el-venezolano/docs/plaza-venezolano-investigacion.md).

La plaza ya estaba implementada en las seis épocas. Esta integración incorpora las mejoras del estudio a ese hito y conserva su georreferencia, reloj, monumento, pilas, plantas, supresiones y colisiones. No añade otro modelo encima ni carga GLB.

## Correspondencia por épocas

| Índice | Año | Resultado |
|---|---|---|
| 1 | 1772 | Plazuela abierta de tierra; sin reloj ni pila posterior |
| 2 | 1843 | Plaza de tierra y reloj; sin pila de 1845 |
| 3 | 1889 | Plaza B pavimentada, pasajes de tierra, baranda, India y reloj; huella de estatua como en la base |
| 4 | 1911 | Contorno junto al mercado, pavimento mineral, estatua repuesta y reloj |
| 5 | 1936 | Mismo conjunto; mesones con frutas individuales y jaulas abiertas al pie del monumento |
| 6 | 1946 | Frutas individuales y jaulas abiertas en el noreste; estatua y reloj conservados |

El visor de Miraflores permite comparar el estado de 1889 con la estatua anterior al derribo de octubre. La línea de tiempo de Caracas conserva su decisión previa de representar la huella: el año del plano no determina el mes.

## Evidencia y decisiones

- Pavimentación y baranda en 1883: [Roldán Esteva-Grillet](https://tropicoabsoluto.com/2025/03/19/estropicios-en-san-jacinto/). Mosaico hacia 1895: [transcripción de Billiken, 26-12-1925](https://cuandovenezuelaestababiengobernada.blogspot.com/2016/04/el-nuevo-pavimento-de-la-plaza-bolivar.html), sin cotejo del original. Tono mineral `0xcbc3b0` interpretativo; no se inventan patrón, módulo ni color histórico exactos. El pasaje no queda pavimentado por inferencia.
- Jaulas y pajareros: [foto publicada por FAC](https://fundaayc.com/2024/06/09/sabia-usted-117/) y [recuerdos e imágenes reproducidos por Caracas en Retrospectiva](https://urbanoycotidiano.wordpress.com/2014/05/28/un-paseo-por-el-mercado-de-san-jacinto-y-la-plaza-el-venezolano-de-1900-1950/). Barrotes y medidas son tipológicos; no se agrega ninguna fotografía ni textura al sitio. Se mantienen las ubicaciones interpretativas ya documentadas.
- Pila pétrea: [Landaeta Rosales, 1907](https://archive.org/details/estatuasypilasan00land) sí describe columna cuadrada y platón. Se corrige la afirmación contraria; sigue fuera del modelo porque corresponde a 1845–1879, entre los años seleccionados.
- Derribo de la estatua: el día 25 de Wikipedia difiere del 26 en la [Cámara de Caracas](https://camaradecaracas.com/la-camara-caracas-y-sus-historias/por-aqui-pasaron/plaza-de-san-jacinto/). La ficha dice octubre de 1889 y declara la diferencia. Los decretos de 1882 y 1893 se distinguen de las inauguraciones de 1883 y 1894.

## Implementación

`src/hitos/plaza-venezolano-jaulas.js` es copia idéntica del generador puro del estudio, con atribución AGPL-3.0-or-later. Devuelve piezas con centro y tamaño, sin dependencias. El adaptador `jaula` conserva el pintor recibido, su vida y rasante. El nivel de ciudad reduce la jaula a tablas y postes abiertos: seis piezas. Omite tapas internas de postes pegadas a tablas: **56 triángulos por jaula**, frente a 12 del bloque previo. No crea materiales, draw calls ni transparencias independientes.

`src/hitos/datos/plaza-venezolano.js` separa la plaza B de sus pasajes para darles acabados distintos. El suelo continúa triangulado y apoyado por `sueloDeCapa`. Las coordenadas y reservas no cambian; no hay que regenerar ni publicar datos.

Las jaulas ocupan 0,5 × 0,36 m como máximo, se reducen al apilarse y no crean colisión nueva. Las caras eliminadas están contra las tablas, no en las paredes visibles. La estatua, mesones y jaulas suman 3.952 triángulos en la geometría acumulada de las etapas, por debajo del presupuesto actualizado de 4.000 para ese conjunto.

## Comprobaciones y revisión humana

El primer commit añade dos pruebas que fallan en la base: jaula cerrada (24 vértices) y suelo moderno color tierra. La implementación añade pruebas de contornos/materiales y conserva las guardias de plantas y reloj. Los tests anteriores que exigían un solo suelo en 1889 se actualizan para distinguir plaza y pasaje.

Los renders comparativos en `docs/capturas/plaza-venezolano-estudio/` usan cámaras idénticas en base y rama, para 1936 y 1946, tinta y color. El informe de rendimiento debe leerse con su muestra de datos y modo de render; no afirma tiempos de GPU si se usó SwiftShader.

Prueba humana pendiente: abrir la plaza en 1772, 1843, 1889, 1911, 1936 y 1946; comprobar paso libre, contornos, reloj y monumento; acercarse a las jaulas; alternar tinta/color. Las comprobaciones automatizadas del agente no sustituyen una prueba realizada por una persona, según CONTRIBUTING.md. El PR se abre como borrador mientras queda esa revisión.

## Resultados reproducibles

[Informe de validación, comparación de rendimiento y capturas](capturas/plaza-venezolano-estudio/README.md). Las 4597 pruebas unitarias se verificaron con suite completa (4595 aprobadas, dos fallos de presupuesto) y repetición de los tres archivos afectados tras ajustar los topes (74/74 aprobadas). Pasan cuatro E2E específicos y el presupuesto del build. La suite E2E completa y la revisión humana quedan pendientes; los incumplimientos de rendimiento preexistentes se documentan con las dos mediciones.

Las frutas solicitadas para Caracas reproducen las dos hileras de ocho elipsoides verdes y ocres del estudio, con 24 triángulos por pieza. Se sustituye la losa uniforme de fruta: coste neto +1.620 triángulos en nueve mesones, sin nuevas llamadas de dibujo. Cantidades, especies, colores y disposición son interpretativos; se conserva la evidencia de venta de frutas y las posiciones existentes. La guardia de hitos nacidos antes de 1946 pasa de 739.000 a 741.000 y la global pasa de 1.219.000 a 1.221.000 triángulos para admitir ese incremento explícito.
