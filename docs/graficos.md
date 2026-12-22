# Selector de gráficos de Caracas

[T82.G01.1 · #832](https://github.com/grunch/caracas/issues/832) · [Proyecto #819](https://github.com/grunch/caracas/issues/819)

El selector se lee al abrir la página. La visita normal usa los nuevos acabados, el detalle colonial y las capas de La Torre. La arquitectura por época reside en el paquete de datos y se comparte entre variantes. El nombre interno `experimental` conserva los enlaces anteriores. En la consola del navegador se puede consultar `window.lab.graficos` una vez iniciado el visor.

Los [materiales de la ciudad](superficies.md) se ven en color al entrar. En liviano se conservan los motivos grandes. Mínimo, clásico y los dos comparadores usan el acabado anterior.

| Consulta | `modo` | Piloto colonial |
|---|---|---|
| Sin parámetro | `experimental` | Una capa |
| Valor vacío o desconocido | `clasico` | Apagado |
| `?graficos=clasico` | `clasico` | Apagado |
| `?graficos=experimental` | `experimental` | Una capa |
| `?detallecasas=0` | `experimental` | Apagado |
| `?detallecasas=1` | `experimental` | Una capa |
| `?graficos=experimental&detallecasas=1` | `experimental` | Una capa |
| `?graficos=experimental&detallecasas=1&minimo` | `experimental` | Apagado |

La propiedad `detalleColonial` de la configuración indica si se habilitó la capa. `window.lab.detalleColonial` sigue dando acceso a la instancia o a `null`. El parámetro histórico `detallecasas=1` sigue funcionando también con el clásico explícito. Siempre se aplica el perfil efectivo del visor, incluida una bajada de calidad por pérdida de contexto. Al recargar sin `graficos` se recupera la selección por defecto. La preferencia no se guarda.

## Comprobación

1. Con los datos completos, ejecutar `npm run dev` y abrir la misma vista con las consultas de la tabla. Alternar tinta y color. Comprobar que se conserva el modo elegido y que la cámara y la época siguen respondiendo.
2. Revisar las solicitudes de red y los hijos de `window.lab.scene`. El grupo «Piloto de detalle colonial» aparece una sola vez cuando corresponde. El perfil mínimo evita ambas descargas. Los enlaces del [comparador](torre-piloto.md) y del laboratorio conservan su configuración independiente.
3. Para contrastar imágenes, usar las [capturas de referencia](capturas-referencia.md) con cámara, datos y semilla fijos. Repetir con `--parametros graficos=clasico` y `--parametros graficos=experimental`. Ejecutar el comparador estricto entre las carpetas. Se esperan diferencias en la pátina de las tejas, en los frentes coloniales cercanos y en La Torre en color para 1772 y 1936. Revisar que el perfil de calidad coincida y que no haya avisos, imágenes ausentes ni otras diferencias de parámetros. Si se repite la misma consulta, el código esperado es 0.

```sh
npx vitest run tests/unit/graficos.test.js tests/unit/calidad.test.js
npx playwright test tests/e2e/graficos.spec.js tests/e2e/detalle-colonial.spec.js
```
