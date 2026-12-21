# Detalle gráfico por baldosa

T82.G01.5 · [#836](https://github.com/grunch/caracas/issues/836) · [Proyecto #819](https://github.com/grunch/caracas/issues/819)

En la variante experimental, las superficies básicas siguen disponibles mientras llega el atlas. Cada categoría decide cuándo vale la pena montar su acabado de cerca. El perfil mínimo conserva solo la base. El selector, la capa de balcones y los umbrales clásicos de `src/calidad.js` siguen siendo independientes.

## Límites iniciales del laboratorio

| Categoría | Completo, alcance (m) | Tamaño mínimo (px) | Cupo | Liviano, alcance (m) | Tamaño mínimo (px) | Cupo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Friso | 120 | 8 | 4 | 60 | 16 | 2 |
| Teja | 180 | 6 | 4 | 90 | 12 | 2 |
| Madera | 75 | 12 | 3 | 35 | 24 | 1 |
| Pavimento | 90 | 10 | 3 | 45 | 20 | 1 |
| Follaje | 100 | 10 | 2 | 50 | 20 | 1 |

El cupo cuenta pares de baldosa y pase por categoría, incluidas las solicitudes en vuelo. Como máximo se admiten 16 pares en completo, siete en liviano y cero en mínimo. Los límites son hipótesis de trabajo. La teja admite mayor alcance para conservar el ritmo de las cubiertas en vistas oblicuas. La madera requiere más píxeles para distinguir la veta. Al follaje se le asigna un cupo bajo por el peso de los árboles en la [medición de G00](rendimiento-g00.md). No se alteran los presupuestos de rendimiento del visor.

La distancia se mide desde la cámara hasta la superficie más próxima de la esfera, en metros de mundo. El tamaño del rasgo se estima como `metros × altoPx × zoom / (2 × tan(fovVertical / 2) × distancia)`. La distancia mínima para la división es 1 cm. Es una aproximación conservadora para una pieza cercana. Conviene usar la esfera del lote de detalle para evitar sobreestimar el tamaño de las piezas en una baldosa grande. La visibilidad de las mallas sigue a cargo del visor.

Para entrar deben cumplirse los dos umbrales. Una vez dentro, la baldosa permanece hasta superar el alcance en un 20 % o caer por debajo del 80 % del tamaño mínimo. Por ejemplo, el friso en completo entra a 120 m con al menos 8 px y sale al superar 144 m o bajar de 6,4 px. Cuando se agota el cupo ganan las baldosas cercanas. Las que ya estaban dentro reciben un descuento del 10 % en la distancia de ordenación para evitar que dos vecinas se alternen a cada cuadro. Los empates se resuelven por la clave de baldosa y pase.

## Ciclo de vida

1. Crear `crearNiveles({ perfil, texturas, cambiar, detalleColonial })` con el perfil efectivo, el gestor de texturas de G01.4 y el indicador del piloto colonial. La función `cambiar(baldosa, activa, textura)` aplica o retira el acabado y solicita el próximo cuadro. La función recibe `null` al salir o si la categoría prescinde del atlas.
2. Registrar cada lote con `agregar({ id, pase, esfera, tramos, categoria, metros, textura, piloto })`. Tomar `id`, `pase`, `esfera` y `tramos` de la baldosa de casas, ajustando su esfera al relieve en metros de mundo. Una muestra aislada puede proporcionar `centro: [x, y, z]`, `radio`, `nace` y `muere` en lugar de esfera y tramos. Usar la escala de repetición de la pieza para `metros` y la clave del atlas para `textura`. Las entradas duplicadas del centro se ignoran. Marcar con `piloto: true` solo las piezas que la capa colonial ya aporta y separarlas del resto del lote.
3. Invocar `actualizar({ camara, altoPx, epocas: [desde, hasta] })` con la cámara principal de perspectiva, la altura de vista en píxeles y los índices de época del visor. Una transición entre dos épocas conserva los tramos vivos en cualquier punto de la ola según `seVeEntre`. Al terminar la ola, usar el índice de destino en ambas posiciones.
4. Al retirar una baldosa usar `quitar(id, pase)`, o `quitar(id, pase, categoria)` para una sola categoría. Para cerrar toda la capa usar `liberar()`. Se puede consultar `estado()` para verificar que no quedan fichas activas ni pendientes.

El gestor de niveles conserva la solicitud mientras el acabado sea necesario. En el cambio de baldosa devuelve las referencias antiguas después de adquirir las nuevas, de modo que un atlas común sigue en memoria. El consumidor debe quitar su textura del material al recibir la baja y dejar la destrucción del recurso en manos del gestor de texturas. Si la carga falla, la superficie conserva la base y la siguiente entrada puede reintentar. Una respuesta tardía jamás monta el detalle de una visita anterior.

## Comprobación

Ejecutar `npx vitest run tests/unit/graficos-niveles.test.js tests/unit/baldosas.test.js tests/unit/calidad.test.js`. Las pruebas cubren los dos sentidos de los umbrales, zoom, oscilación, cupos, cambio de época, llegada repetida del centro, carga tardía y vuelta al valle.

Para contrastar el coste urbano, repetir el [protocolo de G00](rendimiento-g00.md) en ambas ramas con los mismos datos y cámaras. Comparar llamadas, p90 y memoria por perfil. G00 no incluye una corrida en mínimo, así que para ese perfil hace falta medir también la rama base.
