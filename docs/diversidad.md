# Cómo cambian las casas de Caracas entre 1772 y 1946

La [auditoría inicial](auditoria-viviendas.md) localizó la pérdida del estilo al sustituir las huellas por solares de manzana. El paso `diversidad` aplica [el generador original](../tools/geo/estilos.py) a los solares que quedan después del último retiro. La identidad de cada registro, la semilla, la vida, la planta, las alas, el patio y las 36 combinaciones de paleta se conservan. El visor comparte esta historia entre tinta y color.

## Cómo ver los cambios

En [Caracas](https://caracas.city/) elige 1936 en la línea de tiempo y acerca la cámara a la Plaza Bolívar. Busca los edificios de varios pisos y las azoteas entre los tejados del centro. Al retroceder a 1772 predominan las casas bajas de teja. Se pueden comparar [las mismas manzanas en 1936](https://github.com/grunch/caracas/pull/867) y [los acabados a pie en La Torre en 1772](https://github.com/grunch/caracas/pull/868) con la cámara fija.

La visita normal activa los detalles. El [modo clásico](https://caracas.city/?graficos=clasico) sirve para comparar los acabados y comparte los edificios del [paquete de la fase 3](https://github.com/grunch/caracas/releases/tag/datos-2026-12-21-c00660c). Las cuatro capas de La Torre se muestran en color en 1772 y 1936. El perfil mínimo prescinde del detalle opcional.

## Qué se infiere

- Las [referencias de Caracas](../fuentes/imagenes/README.md) muestran los aleros y la escala baja, las fachadas con pretil, la arquitectura de fin de siglo y las calles comerciales. Se conservan las reglas originales de distancia a la plaza, posición de esquina, superficie, proporciones, edad y semilla. Los radios de influencia y las probabilidades son decisiones del modelo. No conocemos la fachada exacta de cada casa.
- En 1772 se conservan los altos existentes. A partir de 1843 el mismo solar puede ganar pisos y cambiar su frente. Una reforma de fachada conserva la altura de piso de la estructura si se mantiene la misma etapa geométrica. Una nueva etapa puede cambiar la cubierta y los pisos. Los aleros del detalle colonial terminan al reformarse el frente.
- El eje comercial sigue la vía de la plaza al Teatro Municipal. La influencia de las parroquias se estima con la distancia a la plaza hasta 1100 m. Más allá rigen las reglas residenciales y de las afueras. Para los galpones se requieren proporciones de nave al nacer y una estación abierta o la proximidad a los [recintos industriales documentados](../src/hitos/datos/industria.js) en su corte. El radio de 100 m es interpretativo.
- Para 1946 se toma la distribución de 1936 y se ensaya una reforma adicional en el eje comercial. La [foto de Gradillas a Sociedad de 1950](../fuentes/imagenes/1950-commons-gradillas-a-sociedad/ficha.json) es posterior. Se usa como indicio de tendencia con confianza baja, sin trasladar pisos ni edificios concretos. Autor desconocido, colección Pozueta. La declaración de dominio público de Commons es dudosa. No se incorpora la imagen.
- La fachada y su ritmo dependen del estilo y la semilla. La paleta colonial deja paso a los acabados originales al reformarse. Se conservan los edificios públicos y los hitos con modelo propio. Un patio permanece abierto incluso bajo cubierta plana.
- El vuelo es un límite en centímetros. Se examinan las redes de 1772 y 1936 y los solares vecinos coetáneos. Se reserva el núcleo de cuatro metros de la calzada, se reparte la separación entre vecinos y se dejan cinco centímetros de margen. El máximo es 30 cm. Sin red próxima o en las nuevas parcelas de los cortes intermedios queda en cero. El pretil oculta el vuelo. El límite positivo no implica que todo el alero resulte visible.

## Qué se midió

Registros en pie después de la supresión por hitos, en el paquete completo. La base es `datos-2026-12-20-7925089`. Antes había un estilo y una cubierta en cada corte. El total por año permanece igual. Las cantidades describen la reconstrucción.

| Año | En pie | Estilos ahora | Dos o más pisos antes | Ahora | Teja | Azotea | Zinc | Con margen de vuelo |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1772 | 3123 | 1 | 12 | 12 | 3123 | 0 | 0 | 5 |
| 1843 | 4107 | 3 | 12 | 268 | 4107 | 0 | 0 | 5 |
| 1889 | 4614 | 5 | 12 | 392 | 4612 | 0 | 2 | 5 |
| 1911 | 5639 | 7 | 9 | 654 | 5520 | 107 | 12 | 5 |
| 1936 | 16039 | 9 | 9 | 1669 | 14183 | 629 | 1227 | 193 |
| 1946 | 19669 | 9 | 9 | 1807 | 16912 | 700 | 2057 | 226 |

En 1936, a 350 m de la plaza, 124 de 416 registros tienen al menos dos pisos. En toda la ciudad 14370 de 16039 mantienen uno. En 1946 cambian 18 fachadas de solares que continúan desde 1936 antes de la supresión. Los 20561 registros conservan vértices, marcos, alas, semillas, vida y paleta. Se compararon los paquetes y el informe de las 190 plantas de hitos. Persisten los cuatro pares de planta y época del Gran Hotel Caracas en 1911 y 1936 que ya arrojaba la base. Ningún caso nuevo. En 1772 no hay techos con un metro cuadrado o más en el núcleo de calzada de los 438 tramos medibles.

El paquete nuevo tiene SHA-256 `7118e823f236a583972476815b58d0691cc34d2181bf737ecbeeb070d138ec6d`. Reempacarlo a partir de la última salida produce el mismo archivo. El centro tiene 2134 registros y la muestra 1563. Para los seis valores iniciales de época, `baldosasDistintas` dio cero diferencias entre cada paquete y su centro, tanto en la ciudad completa como en la muestra. También se comparó la muestra con el recorte directo de la ciudad completa.

## Reproducción

Con los derivados del último retiro y del mosaico disponibles, ejecutar los pasos de `diversidad`, `empacar` y recorte del centro de [datos-pasos](../tools/datos-pasos.mjs). Para la medición de esta entrega se reutilizaron los derivados cuyo último retiro reproduce el paquete de referencia byte a byte. Se comprobaron las etapas intermedias guardadas. No se volvió a vectorizar el mapa.

```sh
npm run datos -- --verificar
node tools/auditar-viviendas.mjs --version local --derivados fuentes/derivados
node tools/techos-en-calzada-1772.mjs
node tools/techos-bajo-hitos.mjs
.venv/bin/python -m pytest tools/geo/tests/test_diversidad.py -q
npx vitest run tests/unit/diversidad.test.js tests/unit/historia-1946.test.js
```

Para la comparación visual, en color y perfil completo a 1120 × 700, recorrer las seis épocas con la vista orbital `{x:-65,z:194,dist:305,yaw:0.49,pitch:0.54}`. A pie en La Torre usar `{x:64,z:-87,yaw:-2.7}` en 1772 y 1936.
