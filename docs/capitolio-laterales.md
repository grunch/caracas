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
