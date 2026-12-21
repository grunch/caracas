# La Habana de 1870 y el piloto de La Torre

T82.G00.4 · [#823](https://github.com/grunch/caracas/issues/823) · [Proyecto #819](https://github.com/grunch/caracas/issues/819) · 20 y 21 de diciembre de 2026

**Primera prueba propuesta.** Mantener las mismas casas, hora y cámara de U1772-0095. Cambiar por separado la variación del friso, la mezcla de las tejas y la dirección del sol. Solo después agregar volumen a los marcos y aleros. Así se puede distinguir qué mejora las vistas medias y cuánto cuesta el detalle que se aprecia a pie.

## Qué se pudo verificar

Se inspeccionaron los archivos públicos de [La Habana](https://cubaresearchproject.com/all-databases/1870-list-of-names-of-business-owners-and-addresses-in-old-havana/?city=1&tier=high) y la [explicación del directorio](https://cubaresearchproject.com/es/all-databases/1870-list-of-names-of-business-owners-and-addresses-in-old-havana). Se midieron los tamaños de cinco recursos de superficie. La [comprobación en vivo](#comprobación-en-vivo) distingue lo observado de las condiciones extraídas del código. No se midieron fotogramas ni consumo real de GPU del sitio cubano.

| Recurso público | Identificación de la descarga (primeros 16 caracteres del SHA-256) | Qué buscar |
|---|---|---|
| [Escena](https://cubaresearchproject.com/assets/scene-BDwNKtmG.js) | `d7a0a977f57e9c9e` | `vFacade`, `uPlasterDetail`, `STREET_LEVEL`, `passesFor`, `renderProfile` |
| [Calidad](https://cubaresearchproject.com/assets/tiers-BtOcmFmM.js) | `4f417caf380c5f5d` | `pixelRatio`, `textureMax`, `shadowMapSize` |
| [Datos base](https://cubaresearchproject.com/havana-1870/scene.json) | `e844ebecb594b802` | 4.584 entradas en `buildings`, 494 en `roads`. No equivalen a viviendas históricas verificadas ni a los techos del paquete de Caracas. |

Los nombres de los módulos pueden cambiar al publicar. Si cambian, seguir las importaciones del módulo HavanaCity desde el HTML y volver a comprobar las condiciones. [Caracas en esta revisión](https://github.com/grunch/caracas/tree/600358304fafd41a54aa1f2e7ec65156cf0c3d81) usa los datos completos `datos-2026-12-20-7925089`. Para el método histórico de La Torre consultar [la ficha de la esquina](esquina-la-torre.md).

### Cuatro rutas del código

| Cámara prevista | Alta | Baja |
|---|---|---|
| Oblicua, con comercios y cubiertas | El material común atenúa la fachada entre 220 y 900 m y parte del detalle entre 50 y 140 m. El tope de píxeles por punto es 2. | El mismo material aéreo puede conservar detalle. El tope es 1,5 y el renderizador apaga las sombras aunque la tabla de calidad reserve un tamaño. |
| A pie, mirando un local | A una altura de cámara de hasta 4 m cambia el material. En locales elegibles se abre un hueco a menos de 32 m. La selección de edificios próximos usa un radio de 320 m. | A esa altura se usa una variante simplificada de tiendas y el radio se reduce a 134 m. Comprobar el cambio con la misma tienda. |

- **Detalle local.** Sin objetivo de inspección, la carpintería se habilita con la cámara por debajo de 48 m. La búsqueda filtra por orientación y radio de 39 m, con más piezas dentro de 19 m y selección de locales dentro de 24 m. Al inspeccionar un objetivo hay otro criterio hasta 255 m. Son distancias distintas del radio de selección de edificios.
- **Coste de imagen.** En alta, el mapa de sombras llega a 4096 y el reflejo a 1024. Con lado menor de 600 píxeles bajan a 2048 y 512. El espejo se desactiva en baja y cuando la altura de cámara alcanza 245 m. Un plano de agua reflejante puede requerir volver a dibujar la escena.
- **Efectos que no se deben dar por activos.** Hay módulos importables de composición, corrección de color y SMAA. En esta revisión `passesFor` devuelve la configuración sin oclusión, LUT ni SMAA, que selecciona dibujo directo. El renderizador configura ACES y exposición 1,09. La existencia de las opciones en la tabla no acredita que se ejecuten esos pases.
- **Alturas.** Las probabilidades iniciales de uno, dos y tres pisos para comercio y residencia difieren. Después intervienen área, plazas y excepciones. Para Caracas conservar las fuentes y la historia de sus parcelas. No trasladar los porcentajes del algoritmo cubano.

## Coste comprobable de materiales

Descargas individuales de [friso](https://cubaresearchproject.com/havana-1870/surfaces/white_plaster_02_diff_1k.webp), [detalle](https://cubaresearchproject.com/havana-1870/surfaces/building_detail_1k.webp), [adoquín](https://cubaresearchproject.com/havana-1870/surfaces/cobblestone_floor_08_diff_1k.webp), [madera](https://cubaresearchproject.com/havana-1870/surfaces/weathered_planks_diff_1k.webp) y [normales de madera](https://cubaresearchproject.com/havana-1870/surfaces/weathered_planks_nor_gl_1k.webp). Todos fueron WebP de 1024 × 1024. Para repetir, guardar cada respuesta con `curl -fsSL`, comprobar dimensiones con `file` y contar bytes con `wc -c`.

| Friso | Detalle | Adoquín | Madera | Normales | Total |
|---:|---:|---:|---:|---:|---:|
| 222.816 B | 259.840 B | 229.230 B | 69.752 B | 54.514 B | 836.152 B |

Si los cinco se expandieran a RGBA8 con mipmaps completos, ocuparían unos 26,7 MiB (5 × 1024² × 4 × 4/3 bytes). A 512² serían 6,7 MiB. Son escenarios de memoria, no tráfico inicial ni una medida de residencia simultánea. La madera se solicita al activar la carpintería. El piloto debe partir de un único mapa de datos compartido y medir el margen antes de añadir otro. Obtener materiales de origen con licencia verificable o generarlos. Ningún archivo de La Habana se incluye en Caracas.

### Cómo separar grano y desgaste en La Torre

El material cubano consulta el verde de `uPlasterDetail` a dos escalas y el azul de `uBuildingDetail` para formar parches en una de sus variantes. Son lecturas del programa. Su número efectivo depende del camino que toma el fragmento. [La fachada de Caracas](../src/shader/fachada.js) ya calcula paños, pisos, semilla por pared y metros por píxel. Incluye salpicaduras en el zócalo colonial. Para la prueba se puede partir de `fachadaEn` y conservar su salida temprana para paredes lejanas.

| Variante propia | Qué se mantiene fijo | Coste incremental previsto |
|---|---|---|
| A · Referencia | Material actual sin cambios | 0 |
| B · Desgaste bajo alféizares | Mismos vanos y semilla. Modular una mancha existente por la distancia al borde del vano | Aritmética de fragmento, sin nuevas texturas, mallas ni llamadas |
| C · Añadir grano independiente a B | Misma máscara, un mapa propio de datos RGBA8 de 512², coordenadas en metros | Una lectura adicional cerca y 1,33 MiB con mipmaps si reside el mapa completo |

Revisar el color de dos paños contiguos, girar la cámara y comprobar que la tinta coincida con A. Comparar bytes, llamadas y p90 con [las mediciones de referencia](rendimiento-g00.md). Si B y C se distinguen solo al caminar, cargar el mapa al acercarse y liberarlo al salir del área. Si C no mejora la lectura, descartar el recurso. Las estimaciones deben contrastarse con el programa compilado antes de adoptar una variante.

## Matriz de decisiones para G01–G11

| Técnica observada en el código | Aplicación en Caracas | Coste y alternativa móvil | Prueba que decide |
|---|---|---|---|
| Grano fino, parches de cal, manchas bajo huecos y zócalos | G04.1–2. Extender [la textura de paredes](../src/shader/fachada.js) con humedad ligada a cada vano y semilla de parcela. Aprovechar funciones existentes. | Lecturas por fragmento. En liviano usar un canal compartido, en mínimo conservar zócalo procedural. | Dos fachadas vecinas a 160 m y a pie. Deben variar sin rayas verticales ni manchas que se muevan con la cámara. |
| Variación de cubiertas y pretiles según lote | G03 y G04.4. Conservar la paleta base. Comparar el factor 0,18 de [techo](../src/shader/techo.js) con 0,45 y 0,70 en el laboratorio. | Cambiar un factor reutiliza el cálculo. Mantener atenuación por píxel en todos los perfiles. | Girar cámara a 600, 420 y 160 m. Descartar valores con vibración o que apaguen el tono de terracota. |
| Balcones, portones y locales cercanos | G05 y G08. Extender [el piloto de #212](../specs/15-detalle-colonial-piloto.md) con datos de los vanos, piezas fusionadas y prioridad a frentes visibles. Respetar la vida del edificio. | Más vértices, sombras y subidas de buffers. Omitir barrotes finos en liviano y dibujar el vano en mínimo. | Entrar, salir y regresar a la esquina. Sin duplicar rejas ni conservar piezas de 1936 en 1772. Registrar p90 y memoria tras volver. |
| Pavimentos diferenciados y aceras | G06. Usar las secciones acreditadas en #269 y [el campo de calles](../src/shader/calles.js). Mantener tierra como reserva. | Una máscara adicional compite por muestreadores. Reutilizar la distancia y simplificar juntas en móvil. | Seguir el borde en una intersección y una pendiente. Comparar anchura y libre paso contra la base. |
| Follaje con textura recortada | G07. Mantener anclas y copas simples de [árboles](../src/arboles.js) en la distancia. Probar grupos de hojas solo cerca. | Sobrepintado y sombras de hojas. Sustituir por copa simple según píxeles en móvil. | Medir llamadas, triángulos y p90 en plaza y valle. Revisar bordes y sombras al alejarse. |
| Luz direccional, niebla y respuesta tonal | G09. Compartir el vector solar y aislar el efecto de las sombras de contacto de #796. | Reutilizar la luz existente antes de añadir pases de pantalla. En mínimo probar sin sombras. | Comparar paredes al sol y en sombra con exposición fija y sin cambio de tinta. |
| Agua con reflejo selectivo | G11. Empezar por normales en el cauce comprobado y limitar la animación a agua visible. | Un reflejo planar añade otra vista. En móvil preferir color y normales, estáticos en mínimo. | Revisar bajo un puente, desde la ribera y desde el valle. El coste del espejo debe desaparecer al alejarse. |

### Primera prueba de iluminación en Caracas

[La paleta de manzana](../src/manzanas/paleta.js) usa una dirección fija para la componente directa. [La luz de escena](../src/luz.js) orienta el mapa de sombras según azimut 233° y elevación 38°. El ángulo entre las dos direcciones es **13,77°**. Es una diferencia calculada. Para atribuirle un cambio visible, mantener el mapa de sombras y variar únicamente la dirección de la componente directa en el laboratorio.

```sh
node --input-type=module <<'JS'
import { SOL, vectorSol } from './src/luz.js'
const a = vectorSol(SOL)
const b = [-65, 100, 45]
const coseno = a.reduce((s, x, i) => s + x * b[i], 0) / Math.hypot(...b)
console.log(Math.acos(coseno) * 180 / Math.PI)
JS
```

## Comprobación en vivo

20 de diciembre de 2026, UTC. Chromium 159.0.8154.6 con Playwright, 1280 × 800, DPR 1, WebGL2 sobre ANGLE GL y GeForce RTX 2060. Los prefijos SHA-256 de las respuestas de escena, perfiles y datos coincidieron con la tabla inicial. Las huellas de las imágenes identifican esta ejecución. Las animaciones y la carga pueden cambiar los píxeles al repetirla. Las capturas se conservan fuera del sitio.

### Primera comprobación del 20 de diciembre

Se usó el encuadre inicial y el acceso directo **Obispo** para fijar un punto reproducible junto al reloj y los toldos, entre Cuba y Mercaderes. El encuadre sustituye el recorrido propuesto desde Plaza de Armas. Se anotaron el perfil visible, la posición del uniforme `cameraPosition` cuando se pudo leer y las dimensiones de las vistas de dibujo. Las coordenadas están en el espacio local de La Habana.

| Perfil y hora | Evidencia visible | Comprobación técnica | SHA-256 del PNG, 16 caracteres |
|---|---|---|---|
| [Alta, aérea](https://cubaresearchproject.com/all-databases/1870-list-of-names-of-business-owners-and-addresses-in-old-havana/?city=1&tier=high) · 18:53:45 | Bahía a la derecha. Se distinguen crujías, patios, tejados rojizos y terrazas claras. Los puntos de negocio se agrupan por calle. | HIGH en el selector. Lienzo de 1280 × 800. | `6db9fa8647b0c8a2` |
| Alta, a pie · 18:54:51 | El reloj sobresale a la izquierda. Bajo los toldos rojos y azules se ven arcos de colores, huecos con mostrador, balcones, sombras y juntas irregulares en el adoquín. | Posición (140,98 / 1,46 / −299,65). Dos programas de fachada con `uPlasterDetail` y `STREET_LEVEL` usaron sombras PCF. | `c7f5c207bfafe236` |
| [Baja, aérea](https://cubaresearchproject.com/all-databases/1870-list-of-names-of-business-owners-and-addresses-in-old-havana/?city=1&tier=low) · 18:56:13 | La solicitud de inicio de sesión cubrió la escena antes de poder contrastar las cubiertas. | El selector indicaba LOW y el lienzo medía 1173 × 733. La diferencia de resolución no permite deducir por sí sola qué efectos estaban activos. | Sin toma comparable |
| Baja, a pie | La solicitud de acceso interrumpió la primera visita. | No se pudo observar el material en uso. | Sin toma |

Al avanzar con W durante 1,65 s y retroceder con S el mismo tiempo, la posición pasó por (143,18 / 1,46 / −300,38) y volvió a (141,61 / 1,46 / −299,86). El borde del toldo oculta más cielo, el reloj queda recortado en el margen izquierdo y la tienda derecha gana profundidad aparente. El suelo conserva la escala de las juntas. Las dos vistas usaron la variante de calle durante todo el tramo. La prueba no permite asignar una distancia exacta al cambio de material. Huellas de ida y vuelta a las 18:55:05 y 18:55:08 UTC, `15c8b210b5bc4db0` y `ff5fad7d1b849dff`.

Para contrastar las observaciones se registraron los programas activados por `useProgram`, sus definiciones en `shaderSource` y el `VIEWPORT` de las llamadas de dibujo durante una muestra de medio segundo. En alta a pie hubo dibujos a 4096² y 1024² además de la vista principal. Los tamaños concuerdan con sombra y reflexión en el código. Por sí solos no prueban la contribución de un reflejo a la imagen de la calle. Tampoco se atribuye el relieve a un pase de oclusión ambiental.

### Comparación del 21 de diciembre de 2026

Se completaron las cuatro vistas con Playwright y Chromium 159.0.8154.6 en el mismo equipo (GeForce RTX 2060, ANGLE GL, WebGL2, ventana de 1280 × 800 y DPR 1). Las cuatro respuestas compartían la misma [escena](https://cubaresearchproject.com/assets/scene-7mRLqO9D.js) (`cf7eeaf0dc13a07b`) y [perfiles](https://cubaresearchproject.com/assets/tiers-DDDEsBsX.js) (`d62bce0c2c13ee81`). Cambiaron ambos módulos respecto al día 20. El [archivo de datos](https://cubaresearchproject.com/havana-1870/scene.json) mantuvo la huella `e844ebecb594b802`. Se volvieron a comprobar en el código las condiciones de sombra, la variante de calle y los radios de 134 y 320 m.

Para repetir, abrir el mapa en [alta](https://cubaresearchproject.com/all-databases/1870-list-of-names-of-business-owners-and-addresses-in-old-havana/?city=1&tier=high) o [baja](https://cubaresearchproject.com/all-databases/1870-list-of-names-of-business-owners-and-addresses-in-old-havana/?city=1&tier=low). Esperar a que el selector 3D indique HIGH o LOW. Para la toma aérea dejar terminar el vuelo. Para la peatonal elegir **Obispo** en la barra del mapa 3D y comprobar el perfil sobre el reloj. El directorio 2D también muestra Obispo y conduce a otra pantalla. Se usó la vista previa pública y se detuvo la observación al aparecer la solicitud de acceso.

| Toma y hora UTC | Lienzo WebGL | Vistas de dibujo observadas en 500 ms | Programa de fachada en uso | SHA-256 del PNG, prefijo |
|---|---|---|---|---|
| Aérea alta · 18:11:07 | 1280 × 800 | 1280 × 800 y 4096² | Con sombras PCF | `ff6cc2bc20f49268` |
| Aérea baja · 18:08:04 | 1173 × 733 | 1173 × 733 | Sin definición de sombras | `d8ee954faee1d068` |
| Obispo alta · 18:10:44 | 1280 × 800 | 1280 × 800, 4096² y 1024² | Dos programas con `STREET_LEVEL` y PCF | `874d93f97f29b5f6` |
| Obispo baja · 18:09:27 | 1280 × 800 | 1280 × 800 | Un programa sin `STREET_LEVEL` ni definición de sombras | `8a270c541c20fa98` |

- **Vista aérea.** La cámara principal coincidió en (60 / 1320 / 1180). En ambas se distinguen patios, cubiertas rojizas y la bahía a la derecha. El lienzo de baja tuvo menos píxeles que el de alta.
- **Obispo.** La cámara principal coincidió en (140,98 / 1,46 / −299,65). En baja permanecen el reloj, los toldos, los escaparates y las juntas del adoquín. En alta se aprecia más variación en el friso y el sombreado. En esta toma ambos lienzos tienen la misma resolución. El selector de calidad también cambia el programa con el que se dibuja la fachada.
- **Alcance.** Se identificaron los programas mediante `vFacade` y `uPlasterDetail` al dibujar. En baja el código usa una variante propia para la calle. La ausencia de la definición `STREET_LEVEL` en esa variante es compatible con ver tiendas. Los tamaños de los pases secundarios son indicios y por sí solos no prueban cuánto aportó el reflejo. Los transeúntes se mueven y las capturas no están sincronizadas entre perfiles.

### Qué trasladar a Caracas

En la vista general se distinguen sobre todo las formas de las cubiertas y la proporción de patio. A pie resultan visibles el espesor del vano, el solape de piezas y la textura a escala humana. Probar primero vanos con profundidad y un pavimento continuo en una calle documentada de La Torre. Mantener fijas la hora y la cámara. Medir su coste por separado y conservar el modo tinta. La [auditoría de WebGL2](motor-grafico.md) encontró 16 de 16 unidades de textura de fragmento garantizadas en el programa de ciudad. Reutilizar canales o separar el material de proximidad antes de añadir un mapa. No trasladar los toldos, comercios o pavimentos cubanos sin respaldo caraqueño.
