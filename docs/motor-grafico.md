# Del paquete de ciudad al cuadro de WebGL2

[T82.G00.1 · #820](https://github.com/grunch/caracas/issues/820) · [Proyecto #819](https://github.com/grunch/caracas/issues/819) · 20 de diciembre de 2026

**Para G01 quedan cero unidades de textura de fragmento garantizadas en el material de la ciudad.** El programa usa 16 en los tres perfiles, incluido el mínimo. Una textura extra en ese programa puede funcionar aquí y dejar de enlazar donde el límite sea 16. Empezar con cálculos sobre datos existentes. Antes de añadir un atlas, liberar una unidad, reutilizar canales compatibles o separar el detalle en un programa exclusivo de cercanía y medir sus llamadas.

## Ruta de dibujo

```mermaid
flowchart TD
    P[ciudad-centro.pak y ciudad.pak] --> B[Reparto por baldosas y workers]
    B --> C[Casas por vida y pase]
    C --> M[Material compartido]
    S[Suelo, calles, patios y planos] --> M
    H[Hitos por época] --> E[Escena]
    A[Árboles por instancia] --> E
    M --> E
    E --> D[Profundidad desde el sol si toca renovar sombras]
    D --> V[Color o tinta desde la cámara]
    E --> V
    V --> F[Acabado en pantalla]
```

| Ruta | Qué se dibuja | Consecuencia para el piloto |
|---|---|---|
| [Pedido](../src/ciudad-pedido.js), [worker](../src/ciudad-trabajador.js), [casas](../src/casas.js) | Se construye geometría por partes y se eligen rangos de índices por época. El [vértice](../src/shader/vertice.js) decodifica la historia, coloca sobre el relieve y controla la aparición. | Conservar la identidad de la casa al sustituir la carga del centro y al cambiar de época. La sexta posición del historial se comparte entre 1936 y 1946. |
| [Material de ciudad](../src/material.js), [fachada](../src/shader/fachada.js), [techo](../src/shader/techo.js) | El programa combina geometría con detalle calculado por fragmento. La tinta usa trazos y cobertura media al alejarse. El color usa la superficie iluminada. | El detalle de vanos depende del tamaño en píxeles. Probar grano y desgaste sin desplazar los trazos ni el borde de sombra. |
| [Suelo](../src/shader/suelo.js), [calles](../src/shader/calles.js), [plano](../src/shader/plano.js) | La misma pareja de shaders contiene las ramas de suelo, campos de calles, plano y casas. Los uniformes activos se cuentan al enlazar, incluso cuando se ve una pared. | Un condicional de distancia o el modo tinta no libera una unidad. Eliminar una lectura exige comprobar el programa enlazado. |
| [Hitos](../src/hitos.js) y [árboles](../src/arboles.js) | Tienen programas propios de escena y de profundidad. El follaje usa instancias. No heredan automáticamente los cambios del material de la ciudad. | Separar sus pases al comparar. Más hojas también pueden encarecer el mapa de sombras. |
| [Sombra](../src/shader/sombra.js), [acabado](../src/acabado.js) y [fragmento de pantalla](../src/shader/acabado.js) | El mapa solar puede reutilizarse. La tinta raya la sombra y el color modula la luz. El pase final usa color y profundidad para contorno, contacto, bruma y grano según los ajustes. | Aislar el contacto de [#796](https://github.com/grunch/caracas/issues/796) de la sombra proyectada antes de introducir otra oclusión. |

## Paleta colonial

La condición `vPaleta > 0.5` en techo mezcla el color de la teja con solo el 18 % del color detallado. En paredes y cubiertas con esa paleta, el [cálculo de iluminación](../src/manzanas/paleta.js) reemplaza el color con sol, mantiene el factor de sombra y aplica ACES con exposición 1,05. El vector fijo normalizado (−65, 100, 45) se desvía 13,77° del de [la escena](../src/luz.js). Los tests de la biblioteca reproducen el cálculo. Probar la dirección de luz y el factor de teja por separado en color y verificar que la tinta conserve sus trazos.

## Límites y coste por perfil

En la RTX 2060, el contexto ofreció 32 unidades por etapa, 64 combinadas, 16 atributos y 31 vectores de interpolación. SwiftShader ofreció los mismos cuatro límites. El lado máximo de textura fue 32.768 y 8.192 respectivamente. El [mínimo de OpenGL ES 3.0](https://registry.khronos.org/OpenGL/specs/es/3.0/es_spec_3.0.pdf) usado por la [biblioteca](../tools/rendimiento/motor-lib.mjs) es 16 unidades por etapa, 32 combinadas, 16 atributos y 15 vectores. El ensayo del mínimo es una comparación de los activos contra esas cotas más casos de 16 y 17 unidades. No se dispuso de una GPU limitada físicamente a 16.

| Programa en completo, 1936 | Atributos activos | Texturas de vértice | De fragmento | Margen de fragmento a 16 |
|---|---:|---:|---:|---:|
| Ciudad y suelo | 9 | 1 | 16 | 0 |
| Hitos | 7 | 1 | 1 | 15 |
| Árboles | 5 | 1 | 1 | 15 |
| Profundidad de casas, hitos y árboles | 9 / 7 / 5 | 1 | 0 | 16 |
| Trenes | 5 | 0 | 0 | 16 |
| Acabado | 1 | 0 | 2 | 14 |
| Básico sin uso atribuido | 1 | 0 | 0 | 16 |

Las 16 unidades de fragmento de la ciudad se reparten en 13 nombres. El arreglo `uFino` ocupa cuatro. El relieve usa otra unidad en el vértice. La cuenta de atributos indica variables activas, no ranuras de matrices. Las filas estimadas de interpolación tampoco equivalen a una medida del empaquetado del controlador. La instrumentación enlaza de nuevo ambos shaders con un prefijo en los uniformes de vértice. Así mantiene los cálculos que solo alimentan al fragmento, como la luz interpolada, y distingue los uniformes compartidos. Para ciudad y suelo se estiman 39 filas sin empaquetar en vértice y 64 en fragmento en los tres perfiles de la RTX 2060.

| Perfil | Programas | Referencias de textura / UUID únicos inspeccionados | Sombra / pares de contacto | Dibujos centro tinta / color | En color, cambios de programa / enlaces de textura / llamadas uniform |
|---|---:|---:|---:|---:|---:|
| Completo | 9 | 23 / 13 | 4096 / 8 | 299 / 335 | 7 / 5 / 150 |
| Liviano | 9 | 23 / 13 | 2048 / 4 | 262 / 289 | 7 / 5 / 139 |
| Mínimo | 5 | 20 / 12 | 0 / 0 | 115 / 131 | 4 / 4 / 58 |
| SwiftShader, completo solicitado | 6 | 20 / 12 | 0 / 4 | 115 / 131 | 4 / 4 / 58 |

Los enlaces son llamadas `bindTexture` en un cuadro ya calentado. El inventario recorre uniformes de ciudad, hitos, árboles y acabado. Las referencias compartidas se deduplican por UUID. La tabla de programas incluye los enlazados antes de la traza, aunque no se usen en ese cuadro.

En el centro en color con perfil completo se contaron 204 dibujos de sombra, 130 de escena y uno de pantalla. La mediana de 20 cuadros con sombra renovada fue 2,5 ms de envío en JS y 7,8 ms hasta leer un píxel. Con el mapa reutilizado fue 1,4 y 4,9 ms. En liviano, los totales fueron 6,4 y 5,1 ms. En mínimo, sin ese pase, 4,5 y 4,2 ms. Incluyen la instrumentación. El coste de cambiar material se aproxima por llamadas y enlaces. No se aisló su tiempo en GPU. La corrida por software, con solo dos cuadros, se usa para verificar rutas y límites. Las cifras de la escena dependen también de la presencia de trenes, el encuadre y la carga de fondo.

## Reproducción

[main 600358304](https://github.com/grunch/caracas/tree/600358304fafd41a54aa1f2e7ec65156cf0c3d81), [datos completos](https://github.com/grunch/caracas/releases/tag/datos-2026-12-20-7925089), Chromium 159, 1280 × 800 a 1×, Ryzen 7 4800H, RTX 2060 con ANGLE GL. Con el build de esa revisión servido en un puerto reclamado, ejecutar el [guion](../tests/e2e/auditar-motor.mjs) de esta rama. El JSON incluye los tres encuadres en tinta y color, uniformes y traza por pase. Con `--fuentes directorio` se guardan los shaders para inspección.

```sh
npx vitest run tests/unit/motor-lib.test.js
mkdir -p .cache/motor
# En otra terminal, desde la revisión medida, después de npm run build
# node tools/rendimiento/servir.mjs dist --puerto 4385
for perfil in completo liviano minimo
do
  node tests/e2e/auditar-motor.mjs http://localhost:4385/ --gpu --perfil "$perfil" --epoca 1936 --cuadros 20 --salida ".cache/motor/$perfil.json" || exit 1
done
node tests/e2e/auditar-motor.mjs http://localhost:4385/ --perfil completo --epoca 1936 --cuadros 2 --salida .cache/motor/software.json
```

Antes de interpretar el resultado, verificar el renderizador y el perfil efectivo en `equipo`, y que no haya `errorPorEtapa` en los programas. Si falla el enlace auxiliar, el informe usa el total del programa como cota conservadora. Para G01, medir por separado los materiales de detalle y rechazar una variante que necesite una unidad adicional en ciudad sin liberar otra.
