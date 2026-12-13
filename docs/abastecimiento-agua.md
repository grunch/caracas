# El abastecimiento de agua (#596)

[#596](https://github.com/grunch/caracas/issues/596): el sitio no distinguía el depósito del acueducto en El Calvario
del paseo, ni explicaba cómo se captaba, guardaba y repartía el agua antes de Macarao. Son dos fases del servicio y
no una misma red: hasta 1876 la ciudad bebía del Catuche; desde 1876, del acueducto de Macarao, con su estanque de
distribución en El Calvario.

Este cambio dibuja el **estanque de El Calvario** (hito, marca y ficha) y deja el **inventario de las obras del
Catuche** por fuente, fecha y confianza, sin dibujarlas: ninguna tiene una forma o un lugar que se pueda poner en el
mapa sin inventar.

## Lo que se dibuja: el estanque del acueducto en El Calvario

Hito `estanque-calvario` ([`src/hitos/datos/estanque-calvario.js`](../src/hitos/datos/estanque-calvario.js)): agua a
ras en 1889 y 1911, cubierta neutra en 1936 y 1946, con **el contorno de cada plano**
(1889, 1911, 1936 y 1946), leído con [`tools/geo/estanque_calvario.py`](../tools/geo/estanque_calvario.py). Marca
«Estanque del acueducto» ([`src/agua-datos.js`](../src/agua-datos.js)) y ficha con un texto por época
([`src/agua-fichas.js`](../src/agua-fichas.js)). Método, lecturas y cifras en
[`estanque-calvario-georreferencia.json`](estanque-calvario-georreferencia.json).

| Época | Plano | Lo que dibuja | Cómo se lee | Área | Error |
|---|---|---|---|---:|---|
| 1889 | Mestre ([Commons](https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg), dominio público) | «Estanque»: depósito en V en líneas azules, brazo oeste corto en gancho, brazo suroeste largo; sigue un canal de una línea al suroeste | a ojo, rejilla de 10 m, calce local del cerro (semejanza) | 2.411 m² | residuo 3,3 m en la punta este; 15,1 m dejándola fuera |
| 1911 | Razetti ([Princeton](https://maps.princeton.edu/catalog/princeton-05741v14j), «No Known Copyright») | «ESTANQUE», letra B: relleno azul verdoso con borde negro, en V, con el brazo oeste largo | a ojo, calce local del cerro (afín) | 3.821 m² | residuo 0,7 m en la punta este; **108 m** dejándola fuera |
| 1936 | DCN ([archive.org](https://archive.org/details/WCWdb_18053)) | el depósito en V en líneas azules, sin rótulo | su azul, cerrado y relleno | 3.655 m² | el del mosaico (RMS 1,2 m) |
| 1946 | DCN de 1950 ([archive.org](https://archive.org/details/WCWdb_18051)) | el mismo, con borde gris | a ojo sobre el plano remuestreado | 2.698 m² | calce del plano (RMS 2,1 m); su brazo oeste cae unos 10 m al norte del de 1936 |

Se recortan 13,2 m² (1936) y 11,9 m² (1946) que caían en una manzana de la época, al pie del brazo suroeste; nada en
el paseo. La marca va en (6920, 7255), dentro del contorno de las cuatro épocas.

**Decisiones (sin fuente que las resuelva, tomadas por delegación):**

- **Nace en 1889**, no en 1876: es la época del primer plano que lo dibuja; el de 1843 es anterior a la obra.
- **Un contorno por época**, aunque se parezcan: el de 1889 tiene otra forma, y copiar el de 1936 hacia atrás sería
  perpetuar un contorno sin fuente. No se sabe si el estanque se amplió entre 1889 y 1911 o si es el dibujo.
- **Agua a ras, sin muros ni hondura**: la foto de hacia 1878 (Molina 2010, fig. 9) muestra un borde de mampostería,
  pero no permite medirlo, y ninguna fuente da la profundidad ni el nivel del agua.
- **El canal de una línea** que sigue del brazo suroeste en 1889 no se dibuja: no se sabe si es desagüe o conducción.

### La cubierta de El Calvario Bajo ([#635](https://github.com/grunch/caracas/issues/635))

La foto de hacia 1878 de Molina (fig. 9) respalda la fase abierta. Para la segunda fase hay dos testimonios.

- [Douglas Hernández Mantellini, *El Acueducto de Caracas*, p. 102](https://es.scribd.com/document/855051298/ACUEDUCTO-DE-CARACAS-libro-de-Douglas-Hernandez-final),
  según la lectura recogida en el issue, fecha la ampliación y cubierta de concreto armado entre 1919 y 1921.
  Los 3.925 m² citados corresponden a la obra. No se usaron para modificar las áreas de los planos.
- [Alfredo Figueroa, *Élite*, 16 de marzo de 1935, transcripción](https://juanvicentegomezpresidente.blogspot.com/2019/02/acueductos-de-caracas-construccion-y.html)
  describe los depósitos protegidos de la intemperie y reproduce el texto de una placa que fecha la inauguración
  el 19 de julio de 1921. Quedan por cotejar el ejemplar original y la placa. No se reproducen imágenes de estas fuentes.

En 1936 se representa la cubierta documentada en 1935. En 1946 su continuidad es probable. El desplazamiento de
unos 10 m en el brazo oeste entre los planos del DCN puede deberse al calce. Cada modelo conserva el trazado de
su año. El azul del escaneo se conserva en el plano y no determina el material de la superficie en 3D.

La superficie gris es provisional. Sigue el relieve con una separación gráfica de 80 cm para que la pendiente
no la atraviese en el codo de la V. El agua conserva los 15 cm de separación originales. Se desconocen la cota, el perímetro
exacto y el acabado de la cubierta. Se mantienen la exclusión de árboles por época y los caminos del paseo.

## Las fuentes del estanque

| Hecho | Qué dice | Fuente | Certeza |
|---|---|---|---|
| 1873–1876: la obra | «en 1873 se inicia y en 1876 se pone en funcionamiento el Acueducto de Macarao, cuyo estanque de distribución se emplaza en el cerro El Calvario» (cita a Caraballo 1985 y Cunill Grau 1987, que no se leyeron) | Luis Enrique Molina, «Arqueología de un suburbio de Caracas, Venezuela», *Anales del Museo de América* 18 (2010), pp. 124-147, p. 134: <https://dialnet.unirioja.es/descarga/articulo/3792929.pdf> | alta |
| 1875: el «gran Estanque» | «Las aguas han venido constantemente al <Paseo Guzmán Blanco>, y han servido para el riego de su hermosa arboleda» «y para los trabajos de mampostería del gran Estanque» | Memoria y Cuenta del Ministerio de Obras Públicas de 1876, transcrita en la cronología de Río Guaire: <https://www.rioguaire.org/lt-1812-1875> (la página atribuye el comentario a la Memoria de 1874 y la cita a la de 1876) | media: no se leyó la Memoria |
| hacia 1878: la foto | «Fotografía datada hacia 1878, donde se observa el estanque de distribución del Acueducto de Caracas y la estatua de Guzmán Blanco» (Biblioteca Nacional de Venezuela) | Molina (2010), fig. 9, p. 143 | alta para que existía; la foto no se reproduce (derechos sin verificar) |
| la ermita | una capilla de 1765 «desapareció con la construcción en ese lugar del estanque del acueducto de Macarao, en 1873» | Molina (2010), p. 131, según Zawisa (1988), que no se leyó | media |
| el lago y el riego | «an artificial lake that worked as a central aqueduct for the capital»; «The tanks received water from the Macarao River» | *CCS Guía de arquitectura*, ficha 47 «Parque El Calvario»: <https://guiaccs.com/en/obras/el-calvario-park/> | media (sin fecha ni cita) |
| hoy | «el Estanque de Almacenamiento del antiguo Acueducto Macarao-Caracas», junto a la estatua de Bolívar | Molina (2010), p. 134 | alta |

No se leyeron: la *Gaceta Oficial* 38.383 que cita el issue (p. 27 del PDF, sobre Macarao) y el plano MOP de
acueductos de 1938 que reproduce la [Fundación Arquitectura y Ciudad](https://fundaayc.com/2022/02/13/algo-mas-sobre-la-postal-no-294/):
es de 1938 y no se usa como prueba de 1936 ni de 1946.

## Lo que no se dibuja: las obras del Catuche

Antes de Macarao, la ciudad bebía del Catuche: «Los caraqueños beben el agua del río Katuche» (Miguel María Lisboa,
1866) y, en 1840, en verano «disminuye mucho el río Catuche», «llegando a secarse enteramente el acueducto»; las dos
citas, en la [cronología de Río Guaire](https://www.rioguaire.org/lt-1812-1875). Cada obra, por separado:

| Obra | Fecha | Dónde | Fuente | Confianza | Por qué no se dibuja |
|---|---|---|---|---|---|
| La quebrada Catuche | siempre | el cauce que el sitio pinta en todas las épocas (máscara de 1936) | los planos de 1772 a 1946 | alta | ya está: es agua, no una obra; su procedencia por época es la de `src/hidrografia-epocas.js` (#595) |
| «u Estanque de Agua» | 1843 | una construcción ochavada con un vacío al centro, al norte del casco, entre el camino de La Guaira y el Catuche; **fuera del calce de 1843**, sin posición en el mosaico | leyenda del plano de Jesurún (1843); [`issue-267-equipamientos.md`](issue-267-equipamientos.md) | media (la letra se lee en el ejemplar con sello) | sin posición: el calce de 1843 empieza en y 4136 |
| «38 Acueducto de Catuche» | 1889 | un rectángulo de doble línea, relleno como los edificios, de unos 22 × 41 m, en (8052–8116, 4227–4317) del mosaico, entre el camino viejo de La Guaira («la Represa») y el Catuche | leyenda «Explicaciones» del plano de Mestre (cotejada en [`issue-267-equipamientos.md`](issue-267-equipamientos.md)), calce p90 13,1 m | alta para el nombre y el lugar; **la forma y la función** (caja, depósito, represa) no se saben | el dibujo no dice qué es ni cuán alto; sin fuente que lo describa |
| un rectángulo azul verdoso con «6» | 1911 | hacia (7960–8020, 4200–4280) del mosaico, unos 50 m al oeste del 38 de 1889, junto a «S. Vicente» | plano de Razetti | **baja**: no se leyó el 6 de la leyenda | puede ser la misma obra (el azul dice agua), pero sin la leyenda no se afirma |
| La Caja de Agua | colonial (sin fecha) | da nombre a la esquina «de la caja de agua» (1843), «Caja de Agua» (1936), hacia (8838, 5583); Razetti la usa de dirección: «37 Cuartel del Cuño.—N. 4.—Caja de Agua» | leyenda de 1843 (`specs/auditoria-1843/leyenda.json`), plano DCN de 1936, plano de Razetti | alta para el nombre de la esquina; **la obra no se ubicó** | el nombre no da la forma ni el lugar exacto. La esquina y El Cuño los lleva #604 |
| Las conducciones | — | — | el estudio «Torrentes domesticados» que cita el issue no se pudo leer: el enlace lleva a otro artículo («En el nombre del Rey…») | — | ninguna conducción comprobada; no se inventan tuberías |

**No se confunden:** la Caja de Agua (esquina y obra colonial sin ubicar), la quebrada (el agua), el «Estanque de
Agua» de 1843 (fuera del calce), el 38 de 1889 (con lugar, sin forma conocida) y el estanque de Macarao (dibujado)
son cinco cosas distintas, cada una con su fecha y su confianza en la tabla.

## Para retomar

- Leer el 6 de la leyenda de Razetti y la Memoria del MOP de 1876: si el 6 es el depósito del Catuche y alguna fuente
  da su forma, el 38 y el 6 pueden entrar como hito, con su vida.
- Hallar el estudio «Torrentes domesticados» (o el que describe las conducciones cerámicas) y cotejarlo con el plano
  de Jesurún antes de ubicar cualquier obra colonial.
- Una vista del estanque con licencia permitiría dibujar su borde de mampostería.

## Capturas, `main` contra la rama

El sitio construido de cada uno con los datos del release vigente, en color, con «Nombres» y la misma cámara
(`CAMINOS_GPU=1 node tests/e2e/capturas-estanque-calvario.mjs <url> <carpeta> antes|despues`).

| | `main` | rama |
|---|---|---|
| 1889 | ![1889 en main: la ladera oeste de El Calvario sin el estanque](capturas/abastecimiento-agua/estanque-antes-1889.webp) | ![1889 en la rama: el estanque en V como agua, con su marca](capturas/abastecimiento-agua/estanque-despues-1889.webp) |
| 1911 | ![1911 en main](capturas/abastecimiento-agua/estanque-antes-1911.webp) | ![1911 en la rama: el estanque de Razetti, con el brazo oeste largo](capturas/abastecimiento-agua/estanque-despues-1911.webp) |
| 1936 | ![1936 en main](capturas/abastecimiento-agua/estanque-antes-1936.webp) | ![1936 en la rama: el estanque del plano DCN](capturas/abastecimiento-agua/estanque-despues-1936.webp) |
| 1946 | ![1946 en main](capturas/abastecimiento-agua/estanque-antes-1946.webp) | ![1946 en la rama: el estanque del plano de 1946](capturas/abastecimiento-agua/estanque-despues-1946.webp) |
| 1889, tinta | ![1889 en tinta en main](capturas/abastecimiento-agua/estanque-antes-1889-tinta.webp) | ![1889 en tinta en la rama](capturas/abastecimiento-agua/estanque-despues-1889-tinta.webp) |
