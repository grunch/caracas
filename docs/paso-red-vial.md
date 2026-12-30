# Paso entre casas en la red histórica

[Registro por época](red-vial-temporal.md) · [Vías y estaciones](rieles-evidencia.md) · [Caminos](caminos-avenidas-evidencia.md) · [Ramal de Palo Grande](tranvias-dcn.md)

Al caminar sobre un eje del registro, ¿cuánto camino queda dentro del radio de colisión de una casa o de un hito? El primer uso fue distinguir dos causas en Palo Grande. La línea dibujada se desviaba del centro de la calle, pero ajustar la línea por sí solo dejaba al peatón bloqueado unos 292 m. Hubo que corregir también el recorte de las casas.

## Cómo repetir la medida

Desde la raíz, con los datos completos y los identificadores del registro, ejecutar

```sh
node tools/medir-paso.mjs public/datos electrico:paloGrande
node tools/medir-paso.mjs public/datos camino:catia via:la-guaira:1889:0 salida:sucre-plaza-la-libertad salida:sucre
node tools/medir-paso.mjs public/datos --todos
```

La avenida Sucre está partida en tramos según su ancho. `salida:sucre` mide solo de x 2838 a x 4200. El sector de la Plaza La Libertad, de x 2275 a x 2838, que antes iba bajo ese mismo identificador, es ahora `salida:sucre-plaza-la-libertad`. Para comparar con una medida anterior a esa división hay que pedir los dos.

Cada fila identifica un eje y un año. Se incluyen únicamente etapas existentes con al menos dos puntos y sin exclusión de medida. Si se pide por nombre un eje sin ninguna etapa medible, el comando falla. También rechaza el manifiesto con caja de la muestra de CI. Para un paquete local sin manifiesto corresponde verificar que se generó la ciudad completa.

El programa arma la rejilla del modo a pie en cada época con la vida de los edificios, las supresiones y las plantas en pie. Recorre cada segmento en intervalos iguales de hasta 25 cm, y consulta su punto medio con el radio de colisión del visor. El resultado es una estimación en planta.

- `metros` es la longitud de la línea. `primero` da el primer punto bloqueado del eje en píxeles del mosaico de 1936 o `null` si no lo hay.
- `ocupados` da los metros bloqueados en cada desplazamiento lateral de `offsets`. La primera posición es el eje. Para los tranvías eléctricos del DCN se repite a ambos lados, a 56,85 cm, según la trocha y el ancho gráfico de la cabeza del riel.
- Dos registros pueden compartir calle o representar el mismo corredor con distintos grados de precisión. Las longitudes no se suman. Un paso en altura, un túnel, un patio con una estación, una vía en un recinto cerrado o una referencia con error de calce requieren revisión individual. Una intersección en planta por sí sola no autoriza a quitar una casa.

## Diagnóstico con el paquete del 22 de diciembre

Se usó el [paquete completo](https://github.com/grunch/caracas/releases/tag/datos-2026-12-22-54310c0) y el registro de esta rama con el eje de Palo Grande corregido. Son 653 identificadores distintos y 724 combinaciones de eje y época. Cada fila de la tabla considera solo el eje. Se excluyen las 32 combinaciones que conservan puntos pero están marcadas como no medibles. Los resultados de otras ramas pueden variar al incorporar nuevas líneas al registro.

| Año | Medidos | Sin choque | Con choque |
|---|---:|---:|---:|
| 1772 | 449 | 442 | 7 |
| 1843 | 20 | 14 | 6 |
| 1889 | 20 | 10 | 10 |
| 1911 | 109 | 67 | 42 |
| 1936 | 71 | 35 | 36 |
| 1946 | 55 | 27 | 28 |
| Total | 724 | 595 | 129 |

## Qué revisar en el plano

- En 1772 conviene empezar por los anclajes de `recuperado:fila-camejo` y `recuperado:camejo-doctor-diaz`. La longitud bloqueada estimada es de 200 y 130 m, respectivamente. Hay que comprobar si la línea entre anclajes reproduce el recorrido de la calle.
- Los tramos medibles de Catia y Sabana Grande de 1843, el acceso de 100 m hacia El Valle de ese plano, el camino viejo a La Guaira y el de Petare de 1889 y el tramo de Catia de 1936 dieron paso libre. Esto solo cubre las porciones documentadas. En `salida:vega` hay que revisar unos 194 m en 1936 y 1946.
- En el ferrocarril, el tramo inicial de La Guaira de 1889 da paso libre en 457 m. En `linea:gran-ferrocarril:1911:1` coinciden 483 m y en `via:catia:1936:0`, 523 m en los dos últimos cortes. Separar los sectores a nivel antes de proponer reservas.
- En los tranvías eléctricos, después de Palo Grande conviene comprobar el tramo oeste y la avenida Sur. En 1936 coinciden 154 y 106 m. El calce debe distinguir el centro de la calle de los desvíos del tranvía. Se revisaron después: [las siete líneas anteriores a Sosa](tranvias-dcn.md#las-siete-líneas-anteriores-a-sosa).
- De las 21 combinaciones de salida y año, solo las dos de La Vega encontraron choques sobre el eje. Hay además 28 m en la referencia de la avenida España de Nueva Caracas en cada uno de los dos últimos cortes. Para validar una sección completa se comprueban también los bordes con `tools/medir-corredores.mjs`.

Las observaciones son del modelo generado. La [ficha de Palo Grande](tranvias-dcn.md) documenta el contraste con la imagen histórica, las incertidumbres y la verificación con las casas regeneradas.
