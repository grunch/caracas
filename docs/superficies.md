# Materiales de las viviendas de Caracas

[Fase 4 del proyecto #819](https://github.com/grunch/caracas/issues/819) · [Selector de gráficos](graficos.md) · [Diversidad arquitectónica](diversidad.md)

## Dónde mirar

En [Caracas](https://caracas.city/) elige **color** y acércate al centro. En 1772, desde la calle que mira a la torre de la Catedral, sigue la línea del zócalo bajo las rejas. La cal se oscurece al pie de la pared y las gotas se concentran bajo el alféizar. En 1936, sube la cámara sobre los patios al sur de la plaza. Las tejas varían de una casa a otra y las azoteas tienen juntas y una franja más clara junto al frente.

El [modo clásico](https://caracas.city/?graficos=clasico) conserva la distribución de las mismas casas y desactiva también los efectos anteriores del piloto. Para aislar **solo** la fase 4 hay que usar las capturas del PR, con las mejoras de la fase 3 en ambos lados.

### La Torre en 1772

| Antes de la fase 4 | Con los materiales de la fase 4 |
|---|---|
| [![Calle y Catedral en color antes del cambio](capturas/g04/antes-torre-1772.webp)](capturas/g04/antes-torre-1772.webp) | [![El mismo frente con cal, zócalos y teja por parcela](capturas/g04/listo-torre-1772.webp)](capturas/g04/listo-torre-1772.webp) |

En el [PR #878](https://github.com/grunch/caracas/pull/878) se compararon 57 pares en color y 26 en tinta, con cámara y datos iguales en cada par. Cambiaron 52 en color. Las cuatro tomas de la estación de Caño Amarillo y la vista de La Pastora en 1772 conservaron el aspecto anterior. Las 26 tomas de tinta coincidieron píxel por píxel. La [CI de la entrega](https://github.com/grunch/caracas/actions/runs/50938498641) completó las cinco tandas de navegador.

En Chromium con una RTX 2060, la mediana de seis mediciones del centro pasó de 6,25 a 6,6 ms por cuadro y las casas estuvieron listas en 5,59 s frente a 5,35 s. La descarga inicial creció 3593 bytes. En ambas revisiones siguen pendientes la meta de 5 s para las casas y el tope de 500 ms para la tarea más larga. Los detalles de la emulación móvil, la caché del controlador y las pruebas de color de la plaza figuran en el PR.

## Cómo se dibuja

Se reutilizan las coordenadas en metros, el estilo, la cubierta y la semilla de la vivienda. Los efectos se calculan en el mismo programa de la ciudad. No hay fotografías en la descarga, texturas nuevas, pasadas adicionales ni cambios en las parcelas, los patios o las reservas de hitos.

| Tareas | Regla de dibujo |
|---|---|
| G04.1–2 | [Cal y desgaste](../src/shader/superficies.js) combina paños de enlucido, grano, decoloración, desconchados y salpicaduras. La luz del muro modula la humedad. La altura y la distancia a cornisa y ventanas localizan los rastros. |
| G04.3 | En las pérdidas de friso se sugiere adobe en casas coloniales, caña en las orillas, ladrillo en las republicanas y galpones, piedra en edificios públicos y eclécticos, cemento en modernos y mampostería irregular en el resto. El rancho conserva la distinción previa de chapa y bahareque. |
| G04.4 | El [tejado](../src/shader/techo.js) mantiene la separación entre cobijas de 0,24 m y la hilada de 0,38 m. El tono de cocción de la casa modula cuánto se ven las reparaciones, manchas y cumbreras. Al alejarse se pierde primero el contraste de cada teja. |
| G04.5 | El zinc varía por chapa, con solapes y manchas hacia la caída. La losa lleva juntas y humedad junto al frente. En las azoteas la segunda coordenada mide desde el frente del lote y el largo de la pendiente es cero. No se deducen los demás bordes de un polígono irregular. |
| G04.6–7 | Los [vanos](../src/shader/vanos.js) conservan el ancho y la altura del estilo. La veta sigue la tabla o tablilla. Los [adornos](../src/shader/acabado-vanos.js) añaden brillo local a rejas y barandas, y bandas de luz a las vidrieras. Los reflejos son aproximaciones fijas, sin otra cámara. |
| G04.8 | La paleta de manzana se matiza por parcela. La cal clara cede parte del tono a ocres, rosados, verdes y azules suaves conforme avanza la época. La intensidad decrece gradualmente entre 240 y 1100 m de la plaza. Son parámetros artísticos, sin límites históricos de barrios. |

El tamaño del píxel en el muro o faldón decide qué detalles se funden. El canal del grabado conserva sus máscaras. Los edificios singulares conservan sus materiales propios. En la consola, `lab.ciudad.material.defines.SUPERFICIES` indica el perfil compilado.

- **2** en la visita completa en color.
- **1** en liviano, sin el grano fino, las salpicaduras pequeñas ni las fibras individuales.
- **0** en mínimo, clásico, laboratorio y comparador de La Torre.

El visor espera hasta cinco segundos por el módulo local de adornos. Si falla, mantiene la posición y tamaño de los huecos, la carpintería básica, las cubiertas y la navegación. En esa visita faltan los adornos del módulo y se usa el perfil 0. Al recargar se intenta de nuevo.

## Fuentes y alcance

Código y patrones originales del proyecto Caracas, diciembre de 2026, [AGPL v3](../LICENSE). Las siguientes referencias se consultan por su contenido. No se incorporan imágenes ni fragmentos de los originales. Los colores, la mezcla de fábricas y el estado de conservación de cada solar son hipótesis visuales. Ninguna vista autoriza a asignar una obra concreta a una dirección.

| Lugar y referencia | Qué permite interpretar | Derechos y confianza |
|---|---|---|
| Caracas, [John Thomas, 1839](../fuentes/imagenes/1839-commons-vista-de-caracas/ficha.json) | Contraste entre techos de tierra cocida y paredes claras. Para 1772 se extrapola con cautela. | Dominio público según Commons. Media para el conjunto, baja para el tono exacto. |
| Calle de Caracas, [estampa atribuida a 1843](../fuentes/imagenes/1843-banesco-calle-de-caracas/ficha.json), autor y calle por confirmar | Ritmo de puertas, rejas y cornisas. El material de las rejas es incierto. | Licencia desconocida. Media para el ritmo, baja para el material. |
| Caracas hacia Caño Amarillo, [panorámica de 1900–1906](../fuentes/imagenes/1903-commons-panoramica-de-caracas/ficha.json), Detroit Publishing Co., atribuida a Juan José Benzo | Convivencia de techos de teja y cubiertas de chapa en el entorno ferroviario. | Dominio público según Commons. Media. |
| [La Pastora](../fuentes/imagenes/1930-facebook-calle-real-la-pastora/ficha.json) y [calle comercial con tranvía](../fuentes/imagenes/1930-pinterest-calle-comercial-con-tranvia/ficha.json), hacia 1930, autoría sin confirmar | Zócalos, ventanas altas y frentes comerciales. Los reflejos y los colores son interpretativos. | Licencias desconocidas. Media para las proporciones y baja para la localización de la segunda calle. |
| Venezuela, Academia Nacional de la Ingeniería y el Hábitat, Gonzalo J. Morales, [Boletín 1, junio de 2001, p. 95](https://acading.org.ve/wp-content/uploads/2023/02/BOLETIN_1.pdf#page=95) y Alfredo Cilento Sarli, [trabajo de 2015, Boletín 30, p. 305](https://acading.org.ve/wp-content/uploads/2023/02/BOLETIN_30.pdf#page=305) | Contexto sobre teja, tierra, bahareque, cal y canto y la incorporación del concreto. | Sin licencia de reutilización verificada. Referencia de técnicas constructivas, confianza baja para la asignación por estilo. |

Véanse el [catálogo](../fuentes/imagenes/README.md) y la [matriz de La Torre](referencias-visuales.md). La fotografía en blanco y negro se usa para formas y contrastes.

## Comprobación reproducible

1. Construir las dos revisiones con los mismos datos. Usar el [procedimiento de capturas](capturas-referencia.md), 1120 × 700, semilla 819, perfil completo, las seis épocas y los dos modos.
2. Para el centro usar x −65, z 194, distancia 305, giro 0,49 e inclinación 0,54. Para los patios, x −85, z 158, distancia 70, giro 0,5 e inclinación 0,58. Para La Torre a pie, x 64, z −87 y giro −2,7. Comparar las paredes en sombra y al sol con la Catedral, la plaza y las cubiertas que los rodean.
3. Ejecutar `npx vitest run tests/unit/superficies.test.js` y `npx playwright test superficies.spec.js graficos.spec.js`. La prueba de píxeles compara los tres perfiles con WebGL 2 y comprueba la tinta, la pérdida de detalle a distancia, el borde de la azotea y la variación por zona y época.
