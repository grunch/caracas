# Buscar una vía en su época

Las líneas se construyen en un marco común centrado en la plaza Bolívar. El buscador usaba ese origen para 17 resultados. Por ejemplo, buscar Avenida Sucre en 1936 llevaba a la Catedral, a casi tres kilómetros del punto de visita en Catia.

Se conserva el marco para construir la geometría. Cada destino de `src/buscador/destinos-viales.js` identifica un punto para mirar un tramo. El cartel indica «Ubicación aproximada» y dice si aparece en el corte elegido. Estos puntos se excluyen de las referencias que usa la prosa para ubicar casas y esquinas. La búsqueda trabaja con el índice local, incluso cuando no se descargan los alias.

## Qué comprobar

| Corte | Consulta | Píxel del mosaico de 1936 |
|---|---|---|
| 1772 | Plaza Bolívar | 8964,25 · 6834,5 |
| 1843 | Camino de Catia | 6883,6 · 5480,3 |
| 1889 | Líneas de tranvía de caballos (1889) | 7878 · 7826 |
| 1911 | Carretera de La Guaira | 5450 · 5200 |
| 1936 | Avenida Sucre | 3200 · 4602 |
| 1946 | Avenida San Martín | 5300 · 9060,25 |

Repetir «Vía del Ferrocarril Central» en cada época desde 1889. El destino cambia de Mestre a Razetti y de Razetti a la DCN. La misma traza de 1936 sigue en 1946 por continuidad inferida. Al cambiar de año con un alfiler colocado se conserva el punto que se estaba mirando. Repetir la consulta selecciona la variante de ese año.

## Procedencia y límites

- [Caminos de 1843](caminos-1843.md) y [1889](caminos-1889.md). Se conservan los dos destinos de Jesurún y se usan las dos marcas de Mestre. La prueba exige que el punto siga en el camino tras los cortes por agua.
- [Avenidas y salidas](corredores.md). Diez ejes con la vida de la franja. La plazoleta de San Martín lleva al área entre el contorno exterior y el hueco. La consulta no cambia la sección de una vía.
- [Ferrocarriles y tranvías](rieles-evidencia.md). El punto pertenece al eje representado. No localiza una parada ni acredita una fecha de servicio. En particular, la traza de 1889 del Gran Ferrocarril corresponde a obras. Los [ramales de la DCN](tranvias-dcn.md) se reconstruyeron por itinerarios. El punto común se elige en la vía de Vargas para no prolongar El Paraíso en 1946.
- Se conservan los errores de calce de cada plano y las [dudas sobre El Valle](camino-valle-270.md). Ningún punto nuevo actúa como control geográfico ni modifica los paquetes.

Las fichas de [Mestre](../fuentes/mapas/1889-bnf-mestre/ficha.json), [Razetti](../fuentes/mapas/1911-princeton-plano-de-caracas-razetti/ficha.json), [DCN 1936](../fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1/ficha.json) y [DCN 1946](../fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn/ficha.json) recogen las procedencias y licencias conocidas. Los dos últimos registros tienen la licencia sin determinar.

Ejecutar `npx vitest run tests/unit/destinos-viales.test.js` para contrastar los puntos con las polilíneas que usa el modelo sin añadirlas al código de entrada.
