# El Calvario: capilla de Lourdes y Arco de la Federación (#251)

Tarea T82.CAL del plan, para el [issue #251](https://github.com/grunch/caracas/issues/251). En `main` (`82f4cd1`)
El Calvario eran dos marcas sin hito: «Paseo de El Calvario» y «Arco de la Federación», esta con una coordenada de
Wikipedia redondeada al segundo.

## Qué se hizo y qué no

**No hay estudio en Miraflores** (ni `src/patrimonio-*.js`, ni `docs/prioridades/`, ni `entregables/`). Con el
criterio de los hitos por época ya fusionados (#318, #320…), se instaló lo que tiene **planta en un plano y
volumen en una fuente**:

- la **capilla de Lourdes**, desde 1889: planta del plano DCN de 1936, 9 m de muro según la guía CCS;
- el **Arco de la Federación**, desde 1911: planta del plano DCN de 1936, alturas por proporción sobre la foto de
  hacia 1903 (dominio público, ya en `fuentes/imagenes/`).

**El paseo, como suelo, con el trazado de cada plano** (#436): una losa de 15 cm que sigue el cerro
(`src/hitos/datos/calvario-paseo.js`, trazado por `tools/geo/calvario_paseo.py`, cifras y método en
`docs/calvario-paseo-georreferencia.json`):

- **1889**, el plano de Mestre: los caminos y la explanada, los jardines y el abanico de la escalinata. El cerro está
  mal calzado en ese plano: se lleva al mosaico con una semejanza ajustada a cuatro puntos del cerro (residuos de 3
  a 4 m; dejando uno fuera, de 5 a 15 m).
- **1911**, el plano de Razetti: los caminos y la explanada (el papel sin el rayado del cerro) y el abanico del este.
  También corrido (la capilla, 25 m): una afín ajustada a los mismos cuatro puntos los deja a 0,4–6,8 m (la
  semejanza, a 9–14 m). Dejando uno fuera, la afín de los otros tres yerra 11,6 y 14,0 m en la capilla y el viaducto,
  pero 179 y 108 m en la escalinata y el estanque: es inestable lejos de sus puntos.
- **1936**, el DCN: solo los jardines (su verde) y las escalinatas (el abanico rotulado «Escalinatas» y dos rayados
  chicos). Los caminos no: el plano los traza con líneas grises sin relleno, iguales a los bordes de los taludes.
- **1946**, el DCN: los caminos blancos sobre el amarillo del parque y el abanico del este.

No se modelan las terrazas en alzado, las balaustradas, las estatuas ni el lago del acueducto. Tampoco hay nada que dibujar en 1772 ni en
1843: el plano de 1772 pone una cruz en la cima, sin edificio, y el de 1843 no dibuja nada en el lugar.

La lectura de los planos, con las coordenadas, está en [`calvario-georreferencia.json`](calvario-georreferencia.json).

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Arturo Almandoz Marte, «Retratos, hitos y bastidores: obras públicas e impresiones viajeras en la Caracas guzmancista, I», *El Archivo*, 15-4-2021: <https://elarchivo.org/retratos-hitos-y-bastidores-obras-publicas-e-impresiones-viajeras-en-la-caracas-guzmancista-i/> | Paseo inaugurado en 1873, diseño de Luciano y Eleazar Urdaneta; capilla de Lourdes de Hurtado Manrique, de 1883; estatua de Guzmán Blanco junto a la capilla («El Manganzón»); viaducto de hierro de 134 × 8 m, de 1886 | Fuente secundaria: no cita documento para El Calvario. No da medidas de la capilla ni del paseo |
| *CCS Guía de arquitectura*, ficha 48 «Capilla Nuestra Señora de Lourdes» (créditos del sitio: Iván González Viso, Federico Vegas y María Isabel Peña; página actual, sin fecha): <https://guiaccs.com/en/obras/nuestra-senora-de-lourdes-chapel/> | Neogótica; «dos volúmenes unidos»; unos 20 m de largo, 14 m de ancho en el crucero y 9 m de alto desde el piso de la nave; campanario de planta cuadrada con aguja sobre cúpula poligonal; cornisa con pináculos; dos fachadas simétricas con acceso | Describe el edificio **actual** (restaurado en 2010), sin fechar sus partes. El título de la ficha dice «1896» |
| Ídem, ficha 47 «Parque El Calvario»: <https://guiaccs.com/en/obras/el-calvario-park/> | Incorporado a la ciudad por Guzmán Blanco en 1873; escalinata de 110 peldaños; terrazas escalonadas, balaustradas, plazoletas; lago artificial que servía al acueducto (agua del Macarao); capilla (1885), arco (1895) | No fecha las terrazas ni la escalinata. Da **1885** para la capilla, contra el 1896 de la ficha 48 |
| Wikipedia, «Arco de la Federación»: <https://es.wikipedia.org/wiki/Arco_de_la_Federación> | Inaugurado el 28 de octubre de 1895 por Joaquín Crespo; atribuido a Hurtado Manrique y Chataing; restaurado en 2010 | Terciaria. Cita a Veloso Saad (1976) y a Schael (1985), **que no se leyeron**. No da medidas |
| Fundación Arquitectura y Ciudad, «Algo más sobre la postal n.º 279», 3-10-2021: <https://fundaayc.com/2021/10/03/algo-mas-sobre-la-postal-no-279/> | Arco de 1895, entre las primeras obras de Chataing con Hurtado Manrique | Mención breve; sus imágenes no se usan (derechos sin verificar) |
| Foto «Monument to the Venezuelian (sic) Federation», Detroit Publishing Co., hacia 1900–1906; Library of Congress det.4a05488; **dominio público** según Commons: <https://commons.wikimedia.org/wiki/File:Monument_to_the_Venezuelian_(sic)_Federation,_Caracas,_Venezuela.tif> (en el repo: `fuentes/imagenes/1903-commons-arco-de-la-federacion`) | El arco de frente: un vano de medio punto entre dos machones, cornisa con «FEDERACION», ático, grupo escultórico, dos figuras al pie; el Ávila y la ciudad por el vano | Una sola vista, frontal: no da el fondo ni una escala. De ella salen solo proporciones |
| OpenStreetMap, nodo 2303138554 «Arco de la Federación» (10.5060759, −66.9210080), © OpenStreetMap contributors, ODbL 1.0: <https://www.openstreetmap.org/node/2303138554> | La posición actual del arco, para identificar el símbolo sin rótulo del plano de 1936 | Un punto, no una huella |
| Planos del catálogo (`fuentes/mapas/`): 1772, Jesurún 1843, Mestre 1889, Razetti 1911, DCN 1936 y 1946 | Presencia, nombre y contorno por época | Ver la tabla de etapas |
| Fotos actuales de la capilla en Commons: «Capilla Nuestra Señora de Lourdes (Parte posterior).JPG» y «(Lateral izquierdo).JPG», Edprada, 28-9-2013, CC BY-SA 3.0; «Capilla de Lourdes, Frontal…png», Alexrosales5577, 14-9-2014, CC BY 4.0; «…Caracas 01.jpg», Luvilu67, 24-3-2016, CC BY-SA 4.0 | Dónde va la aguja (sobre la cabecera) y su proporción con el muro | **Fotos actuales**: no prueban el aspecto antiguo. Solo consultadas; no entran al paquete de fotos |

Las dos fichas de la guía CCS y la página de El Archivo se leyeron a través de un resumen automático de cada página
(no se copió su texto): las cifras de la capilla se cotejaron con el plano.

EcuRed (<https://www.ecured.cu/Arco_de_la_Federaci%C3%B3n>) dice que el arco fue reconstruido en su sitio y
reinaugurado en 1997, y da un decreto de febrero de 1895 con Evaristo Padillo y Chataing como constructores: no
se cotejó con otra fuente y no entra en las fichas. No hallé ninguna medida publicada del arco ni vista de la
capilla anterior a 1946 con licencia identificada.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 | Cerro al oeste de la ciudad, con una cruz en la cima (hacia el píxel 7160, 6975); ningún edificio | Plano de 1772 | alta | marca «El Calvario»; sin hito |
| 1843 | La leyenda trae la letra T «El Calvario» entre iglesias y capillas; en el lugar de la capilla de 1936 el dibujo no pone nada | Plano de Jesurún de 1843 (`specs/auditoria-1843/leyenda.json`); calce 12,4 m RMS | alta el nombre; el lugar de esa capilla **no se ubicó** | marca; sin hito |
| 1873 | Se inaugura el paseo (diseño de los hermanos Urdaneta) | Almandoz (2021); guía CCS, ficha 47 | media | — (no hay época entre 1843 y 1889) |
| 1883, 1885 o 1896 | Capilla de Lourdes, de Hurtado Manrique | Almandoz (2021): 1883 · guía CCS, ficha 47: 1885 · ficha 48: 1896 | **en disputa** | — |
| 1886 | Viaducto de hierro hasta la capilla (el Viaducto Unión de los planos) | Almandoz (2021) | media | no se modela |
| 1889 | «Paseo El Calvario»; «Nª Srª de Lourdes», templo XIII, unos 25 m al norte del lugar de 1936; caminos, jardines redondos, escalinata en abanico | Plano de Mestre de 1889; calce 7,6 m RMS | alta la presencia y el nombre; baja la posición | **capilla** con la huella de 1936; el paseo, como suelo con calce local (#436) |
| 28-10-1895 | Inauguración del Arco de la Federación | Wikipedia (cita a Veloso Saad, 1976, y Schael, 1985, no leídos); FAC (2021) | media | — |
| hacia 1903 | El arco en pie, con sus esculturas, en el borde norte del cerro | Foto de Detroit Publishing (1900–1906) | alta | — |
| 1911 | «EL CALVARIO», «PASEO INDEPENDENCIA»; capilla en rojo (n.º 14); «TUNEL»; **no dibuja el arco** | Plano de Razetti de 1911 | alta para lo que dibuja | capilla y **arco** (por la fecha de 1895 y la foto, no por el plano) |
| 1936 | «Paseo Independencia»; «CAPILLA DEL CALVARIO» con nave, crucero y cabecera; doble rectángulo sin rótulo donde OSM pone el arco; escalinata; calle El Túnel | Plano DCN de 1936 | alta | igual; **de aquí salen las dos plantas** |
| 1946 | «EL CALVARIO»; la capilla y el doble rectángulo en el mismo lugar | Plano DCN de 1946 | alta | igual que 1936 |

## Decisiones interpretativas

1. **El arco es el doble rectángulo sin rótulo del plano de 1936.** El plano no lo nombra. Se lo identifica porque
   el nodo de OpenStreetMap cae a 6 m de su centro, el plano de 1946 repite el símbolo y la foto de hacia 1903 lo
   muestra en el borde norte del cerro, mirando al Ávila. Como control del calce, el extremo sur del Viaducto
   Unión según OSM cae a 3 m del que dibuja el plano. La marca anterior, con la coordenada de Wikipedia, quedaba
   31 m al sureste, sobre la calle El Túnel.
2. **El cuerpo del arco mide 12,9 m: el rectángulo de adentro.** El de afuera (18 × 6,9 m) se toma por el
   basamento con los pedestales de las figuras, y es lo que el hito reserva. Es una elección (certeza baja): con
   12,9 m las figuras del pie miden unos 3 m; con 18 m pasarían de 4 y el arco, de 25 m.
3. **Alturas del arco por proporción.** Sobre la foto: clave del vano a 0,81 del ancho, cornisa a 1,04, cima del
   ático a 1,40 (18,1 m). El **fondo** (4,5 m) no tiene fuente: la foto es frontal y el plano da 2 m y 6,9 m.
4. **El arco está en 1911 aunque Razetti no lo dibuja.** La fecha de 1895 y la foto de 1900–1906 lo dan en pie;
   el plano de 1911 es esquemático en el cerro. No está en 1889.
5. **La capilla nace en 1889 con la huella de 1936.** Mestre la dibuja y la nombra en 1889, 25 m al norte: más
   que su calce. Se lleva hacia atrás la planta de 1936 **sin prueba de que no cambió**, y la ficha de 1889 lo
   dice. La fecha de 1896 de la guía CCS no puede ser la de la primera capilla; no se sabe si es de una reforma.
6. **La capilla es una envolvente.** Tres cuerpos de 9 m con techo plano (las fotos actuales muestran cornisa, no
   tejado) y la aguja sobre la cabecera. Sin ojivas, rosetones, pináculos, contrafuertes ni color.
7. **Fachada de la capilla al norte**, por el pórtico que el plano de 1936 dibuja de ese lado, hacia el viaducto.
   El origen del hito va en la cabecera, que es el lado alto de la cuesta, para que los muros bajen al terreno.

## Tolerancias

- Contornos: lectura a ojo, ±1 px (0,5 m) por vértice. El plano de 1936 respecto del terreno, sin medir aquí; el
  control con OSM da 3 a 6 m.
- Capilla: el modelo es recto y simétrico; los brazos del crucero del plano están corridos 2 m entre sí. Las
  esquinas del modelo caen a menos de 1,5 m de las leídas (test). La guía CCS da 20 × 14 m; el plano, 16,5 (18
  con el pórtico) × 13,5 m.
- Arco: ±2,5 m en el ancho (la duda entre los dos rectángulos), que arrastra ±3,5 m en la cima.
- Aguja de la capilla: 7,5 m sobre el muro, por fotos de 2013 a 2016; sin medida.

## R13: los hitos y las manzanas

Medido con `medirHitos` (`tools/hitos-manzanas.mjs`) contra los informes de retiro de los datos completos
(`caracas-datos-sur`, solo lectura), en las seis épocas:

| Época | Cruces de la capilla | Cruces del arco | Manzanas que se retiran por ellos |
|---|---|---|---|
| 1772 a 1946 | ninguno | ninguno | ninguna |

Los dos están en el cerro, fuera de toda manzana del modelo. Además, sobre `ciudad.pak` y los dos `arboles*.bin`
publicados: la reserva **no esconde ninguna casa ni ningún árbol** en ninguna época (0 y 0). La casa más cercana
al arco queda a 5 m de su basamento. No hay manzana propia contra la que medir un límite; el camino que el plano
dibuja pasa por el vano, como en la foto.

**Este PR no regenera los datos publicados** ni necesita hacerlo: no cambia ninguna manzana, casa ni árbol.

## Rendimiento

Los dos hitos van en la malla única de los hitos: **ninguna llamada de dibujo más**. Suman 319 triángulos (203 la
capilla, 116 el arco): con `main` hasta #329, 657.054 hasta 1936 y 1.136.427 con 1946, dentro de los topes
(660.000 y 1.140.000). Como la reserva no esconde casas ni árboles, no cambia la vida de ninguna casa vecina.
En el build suman 2,5 kB de workers (las dos definiciones y la parte `arcoDeTriunfo`) y unos 3,5 kB al abrir
(fichas y marcas): medido 342,3 / 198,2 kB con `main` hasta #329; el tope de workers queda en 200 (lo medido
más 2 kB).

`node tests/e2e/medir-rendimiento.mjs <url> --gpu --epoca 1946`, una pasada por lado, datos completos, servidor
de desarrollo (informes en [`mediciones/calvario-251/`](mediciones/calvario-251)): las llamadas no cambian (238 en
el centro, 611 en el valle, 151 de cerca), los vértices pasan de 5.237.841 a 5.238.510 y los triángulos de la
vista del centro, de 8.603.120 a 8.603.758 (+638: los 319 de los dos hitos, que se dibujan también en la pasada
de sombras). Los tiempos no sirven para comparar: la máquina tenía una carga media de 45 a 70.

## Qué queda abierto de #251

- **El paseo**: los trazados de 1889, 1911 y 1946 están dibujados como suelo, y de 1936 los jardines y las
  escalinatas (#436). Faltan los caminos de 1936, que ese plano no distingue de los taludes, las terrazas en alzado,
  la escalinata con sus peldaños (110 según la guía CCS) y las estatuas, que no tienen medidas.
- **Medidas del arco** y una vista lateral o posterior; el grupo escultórico y las figuras.
- **Una vista de la capilla anterior a 1946 con licencia**, para la fachada, la aguja y el color; y resolver su
  fecha (1883, 1885 o 1896).
- La **capilla o ermita de «El Calvario»** de la leyenda de 1843 (letra T): no se ubicó en el dibujo.
- El año del cambio de nombre a **Paseo Independencia** (el plano de 1911 ya lo escribe).
- El **lago del acueducto** y sus estanques (guía CCS): el plano de 1889 dibuja agua al oeste de la cima; sin
  fuente que lo describa.
- El **estudio en Miraflores** del arco y del paseo, si aparecen las fuentes.
