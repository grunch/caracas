# Arco de la Federación: adaptación del estudio Sculta

Origen: [grunch/miraflores, PR #5](https://github.com/grunch/miraflores/pull/5), revisión `5b2094d`. La receta, generador, compilador y GLB original se conservan allí. Para sincronizar, regenerar el estudio y copiar `src/arco-federacion.js` como `src/hitos/arco-federacion-modelo.js`, y `src/arco-federacion-malla.js` con el mismo nombre. El identificador SHA-256 del GLB de origen va en `HUELLA_SCULTA`. No se incorpora Sculta/WASM como dependencia del sitio.

## Qué se sustituye

Solo la parte visual del hito `arco-federacion`. Se conserva el centro `[7568.5,6834.7]`, eje `[0.986,-0.167]`, nacimiento en la época 4 (1911), reserva de 18 × 6,9 m, supresión de árboles y casas, y el paso de 4,6 m. El constructor genérico `arcoDeTriunfo` sigue disponible y no cambia.

El adaptador `arco-federacion-sculta.js` ajusta por tramos las coordenadas del estudio: ancho interior de 8,2→4,6 m, cuerpo 16→12,9 m; arranque, clave, cornisa y ático conservan las cotas del modelo anterior. Las esculturas sobresalen aproximadamente 3,76 m sobre el ático. Es una adaptación interpretativa al calce previo, no un nuevo levantamiento. El frente decorado queda hacia +b, al sur, como la cámara histórica existente.

Los pedestales amplían solo el frente de las colisiones de los dos machones, dentro de la misma reserva; el vano queda abierto. El lienzo común integra las geometrías en la malla de hitos, con sus atributos de vida, tinta/color y apoyo en el relieve. No hay 231 draw calls: los objetos temporales se liberan tras pasarlos al lienzo.

## Calidad y límites

El nivel ciudad usa 231 piezas y 7.592 triángulos; reduce segmentos de esferas, cilindros y tubos respecto del visor de estudio. Conserva las dos mallas evaluadas por Sculta (CSG del cuerpo e inscripción); las primitivas se reconstruyen con Three.js, con distinta triangulación. El motor Sculta no corre en el navegador.

Relieves, heráldica y figuras son esquemáticos. La foto moderna se usa para detalle visual, sin afirmar que documente idéntico acabado en 1911. El reverso se aproxima simétricamente. El modelo previo usaba `MAT.SILLAR`; aquí las juntas están en la geometría y se utiliza `MAT.LISO`, manteniendo el shader histórico común.

## Fuentes

- [MPPC, 27/10/2022](https://www.mincultura.gob.ve/eventos/28-de-octubre-se-inaugura-el-arco-de-la-federacion-en-caracas/): inauguración en 1895, autores y descripción. Publica 22 × 17 m sin método de medición; se conserva el calce anterior en el mapa y se declara la discrepancia.
- [Muago, 30/10/2021, Wikimedia Commons, CC0](https://commons.wikimedia.org/wiki/File:Arco_de_la_Federaci%C3%B3n_3.jpg): referencia visual del estudio; no se distribuye la fotografía ni se usa como textura.
- [Detroit Publishing Co., ca. 1900–1906, Library of Congress, dominio público](https://commons.wikimedia.org/wiki/File:Monument_to_the_Venezuelian_(sic)_Federation,_Caracas,_Venezuela.tif): referencia histórica ya utilizada por el calce anterior, con esculturas y relieves que aquel omitía.
- Plano DCN de 1936 y coordenadas de OSM: se conserva la procedencia documentada en `src/hitos/datos/calvario.js` y `docs/calvario-georreferencia.json`.

## Validación

El test añadido falla contra main porque la coronación anterior no supera 20 m. Las pruebas comprueban una sola instancia, geometría finita, vida desde 1911, ancho libre y colisión en ambos pedestales. Las pruebas previas del constructor genérico y de El Calvario siguen vigentes.

Se ejecutan capturas antes/después con la misma cámara en 1911, medición del build y medición runtime con los mismos datos. Los resultados se adjuntan en esta carpeta de capturas y en la descripción del PR. La prueba a mano de una persona y las revisiones de CodeRabbit/Codex son requisitos pendientes antes de fusionar; las verificaciones de navegador del agente no se presentan como prueba humana.

No cambia el pipeline ni se requiere publicar un nuevo release de datos por este cambio.
