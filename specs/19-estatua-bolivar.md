# La estatua ecuestre de Bolívar

El monumento del centro de la Plaza Bolívar, desde 1889 hasta 1946: el bronce de Adamo Tadolini, el pedestal con sus
inscripciones, la placa del frente y el escudo de atrás. Reemplaza al monumento de cajas y cilindros que tenía la plaza.
Pedido del responsable (12-2026), con ocho fotos suyas como referencia.

El código está en `src/estatua/` (de cerca) y `src/hitos/estatua-bolivar.js` (de lejos); el modelo lo arma
`tools/estatua/` (ver su [README](../tools/estatua/README.md)).

## Qué dicen las fuentes

| Dato | Fuente |
|---|---|
| Mide 4 m, es réplica de la de Lima y sigue donde se inauguró | [Biblioteca Nacional de Venezuela](https://www.bnv.gob.ve/?p=20164) |
| La de **Lima**, el modelo: 8.000 kg y «cuatro metros franceses de altura» | J. L. Meyer, cónsul en Viena, 23-6-1869, en Salvador, [p. 11 del PDF](https://www.colesp.org/images/pdfs/biblio/recursos/salvador1.pdf#page=11) |
| «En la faz del pedestal que corresponde a la espalda de la estatua se fijará en alto relieve el escudo nacional de Venezuela». No dice cuál de los que ha tenido el país | Decreto n.º 1775, del 18-11-1872, art. 3 (*Leyes y Decretos de Venezuela*, t. 5, p. 153), en Salvador, [p. 16 del PDF](https://www.colesp.org/images/pdfs/biblio/recursos/salvador1.pdf#page=16) |
| La piedra del pedestal: una muestra de sienita «de fondo negro, con puntos granitoides blancos», que mandó desde Europa el comisionado Juan Röhl | *La Opinión Nacional*, 22-11-1872, p. 3, en Salvador, [p. 16 del PDF](https://www.colesp.org/images/pdfs/biblio/recursos/salvador1.pdf#page=16) |
| El pedestal mide 3,5 m, tiene dos gradas y lo hizo E. Ackermann, de Weißenstadt | [Cámara de Caracas](https://camaradecaracas.com/la-camara-caracas-y-sus-historias/ocurrio-aqui/la-plaza-bolivar-de-caracas/) |
| Se decretó el 18-11-1872 y se inauguró el 7-11-1874 | Landaeta Rosales, [*Grandes honores acordados al Libertador*](https://archive.org/details/grandeshonoresac00land) (1900), p. 13 |
| La inscripción del oeste nombraba a Guzmán Blanco; la de hoy la reemplazó en 1888, así que vale para 1889 | *Élite*, 24-7-1933, en [esta transcripción](http://juanvicentegomezpresidente.blogspot.com/2019/04/estatua-de-bollvar-en-caracas.html) |
| La de Lima mide 445 × 178 × 465 cm | [*Monumentos en el Bicentenario*, I](https://www.scribd.com/document/666880453/Libro-Monumentos-en-El-Bicentenario-Volumen-I) (solo se leyó el extracto del buscador) |

## De dónde sale la forma

La posición de la cámara se calculó en 16 fotos: siete del responsable y nueve libres de Wikimedia Commons, de la estatua
de Caracas y de la de Lima, que es el mismo modelo y enseña el lado izquierdo y la espalda. Un modelo de imagen a 3D
([TripoSG](https://github.com/VAST-AI-Research/TripoSG), licencia MIT), corrido en local, propuso el volumen, y esas fotos
lo corrigieron: el contorno coincide entre el 91 y el 93 % en las cuatro que se midieron. El pelo del jinete se grabó con el
claroscuro de dos fotos de Lima, y el yelmo y las guirnaldas de la placa, con el de una del responsable. Las fotos sirvieron para medir y esculpir: **ninguna viaja en el sitio** como textura.

| Foto libre | Autor y licencia |
|---|---|
| [Caracas, lado derecho completo](https://commons.wikimedia.org/wiki/File:EstatuaEcuestreSimonBolivarPlazaBolivar.JPG) | Omerta-ve, CC BY-SA 3.0 |
| [Caracas, lado derecho casi ortogonal](https://commons.wikimedia.org/wiki/File:Estatua_ecuestre_de_Sim%C3%B3n_Bol%C3%ADvar_en_la_plaza_Bol%C3%ADvar_de_Caracas.jpg) | Muago, CC0 |
| [Caracas, tres cuartos delantero derecho](https://commons.wikimedia.org/wiki/File:Estatua_El_Libertador_en_Plaza_Bol%C3%ADvar_Caracas_%282007%29.jpg) | Jove, dominio público |
| [Caracas, contrapicado delantero derecho](https://commons.wikimedia.org/wiki/File:Bolivar-plaza-caballo-caracas.JPG) | Omerta-ve, CC BY-SA 4.0 |
| [Caracas, placa del frente (solo para leerla)](https://commons.wikimedia.org/wiki/File:Caracas,_centro_%282003%29_04.jpg) | LBM1948, CC BY-SA 4.0 |
| [Caracas, lado derecho algo delantero](https://commons.wikimedia.org/wiki/File:Statue_of_Bolivar,_Caracas_LCCN2014680208.jpg) | Bain News Service, dominio público |
| [Lima, lado izquierdo y espalda (pelo)](https://commons.wikimedia.org/wiki/File:2017_Lima_-_Estatua_de_Sim%C3%B3n_Bol%C3%ADvar_en_el_Congreso_de_la_Rep%C3%BAblica.jpg) | Felipe Restrepo Acosta, CC BY-SA 4.0 |
| [Lima, tres cuartos delantero derecho (pelo)](https://commons.wikimedia.org/wiki/File:Statue_of_Bolivia_%28i.e.,_Simon_Bolivar%29_LCCN2016821694.jpg) | National Photo Company Collection, dominio público |
| [Lima, lado derecho casi ortogonal](https://commons.wikimedia.org/wiki/File:Peru._Statue_of_Bolivar,_Lima_LCCN2016820921.jpg) | National Photo Company Collection, dominio público |
| [Lima, tres cuartos delantero derecho en 1868](https://commons.wikimedia.org/wiki/File:Lima._Statue_of_Bolivar_LCCN2006679744.jpg) | Miscellaneous Items in High Demand, PPOC, Library of Congress, dominio público |

Las letras del pedestal se trazan con Roboto Slab (licencia Apache 2.0), que se parece a las del original.

### Aproximado o sin verificar

- **La escala**: ± 5 %. No hay una medición publicada de la escultura de Caracas; se partió de los 4 m.
- **El dibujo del escudo de atrás**: el tipo y el lema están documentados en 1911 y el contorno se ve de canto en las fotos.
  Lo de dentro es una reconstrucción ([más abajo](#el-escudo-de-atrás)).
- **El fondo del tambor de atrás**: en las fotos desde el oeste el granito llega unos 13 cm más al norte que en el modelo. El
  escudo va donde lo ponen las fotos, así que aquí sobresale del tambor más de lo que debería. El pedestal no se tocó.
- **Los colgantes de los lados de la placa** y las partes del bronce que ninguna foto muestra.
- **Que mire al sur**: deducido de las fotos de época con la Catedral detrás.
- **El dorado de las letras**: se ve en las fotos de hoy; no se encontró desde cuándo.
- La foto de 1874 muestra una verja baja alrededor, que ya no está en las de ~1880: no se modela.

## El escudo de atrás

El pedestal lleva **el escudo de 1836, con el lema «Libertad»**, en las cuatro épocas que tienen estatua (issue #1236). Lo dijo
José Gil Fortoul en el Senado el 15 de mayo de 1911, hablando de este mismo relieve: «no es el de 1863 con su lema de “Dios y
Federación” sino el de 1836 con su lema de “Libertad”» (*Historia constitucional de Venezuela*, reproducido en Parra, [*Símbolos
de Patria*, p. 35 del PDF](https://www.paedica.com.ve/wp-content/uploads/2014/03/S%C3%ADmbolos-de-Patria.pdf#page=35)).

Es un relieve de bronce, no un emblema que se actualiza: que una ley cambiara el escudo nacional no prueba que alguien cambiara la
pieza. Por eso hay una sola malla, y el año de la escena no elige el blasón.

| Año | En el pedestal | Certeza | En qué se apoya | Escudo nacional de ese año (solo contexto) |
|---|---|---|---|---|
| 1772 | nada: no hay estatua | alta | el monumento es de 1874 | no existe: época colonial |
| 1843 | nada: no hay estatua | alta | el monumento es de 1874 | el de 1836, «Libertad» |
| 1889 | 1836, «Libertad» | media | continuidad hacia atrás desde 1911 | el de 1863–1864, «Dios y Federación» |
| **1911** | **1836, «Libertad»** | **alta** para el tipo y el lema; el detalle es interpretativo | el testimonio de ese año | el de 1905, «Dios y Federación» |
| 1936 | 1836, «Libertad» | media-baja | continuidad: no se halló que lo cambiaran | el de 1930, «EE. UU. de Venezuela» |
| 1946 | 1836, «Libertad» | media-baja | la misma continuidad | el de 1942, «EE. UU. de Venezuela» |

La tabla, con la fuente de cada fila, está en [`tools/estatua/escudo-1836.json`](../tools/estatua/escudo-1836.json). De ahí saca
el generador los textos y las espigas, y los tests comprueban que cada figura quede del lado que dice. Si aparece una prueba de
que el relieve se cambió, se agrega otro para las épocas que siguen a ese cambio: hoy el generador se detiene si alguna pide uno
que no sea el de 1836.

### Qué está probado y qué no

El decreto del 20 de abril de 1836 pide «un manojo de mieses, que tendrá tantas espigas cuantas sean las provincias», «armas y
pabellones enlazados con una corona de laurel», un «caballo indómito blanco», el símbolo de la abundancia y «una rama de laurel y
una palma» con tres leyendas ([*Recopilación*, t. I, p. 260](https://cidep.online/files/recopilacion/tomo-01-1830-1840.pdf#page=261)).
No dice cómo se dibuja cada cosa. Para eso se siguió el boceto de Ker Porter.

| | Ker Porter, 1836 ([lámina 18](https://bibliofep.fundacionempresaspolar.org/media/1377832/ii-los-geos%C3%ADmbolos-del-poder-venezolano.pdf#page=6)) | Loza de la [Fundación John Boulton](https://fundacionjohnboulton.org/el-congreso-de-la-republica-decreta-el-escudo-nacional/), sin fecha | En el relieve | Prueba |
|---|---|---|---|---|
| Cuarteles | dos arriba y uno abajo, que sube en arco | igual | igual; el arco, a la altura que se adivina en la foto | el reparto, el decreto; el arco, la lámina |
| Mieses | arriba a la izquierda de quien mira; 13 espigas en abanico, atadas, con el pie abierto | arriba a la izquierda; no se cuentan | 13 espigas en abanico | reconstruido: una por cada [provincia de 1832](https://cidep.online/files/recopilacion/tomo-01-1830-1840.pdf#page=134). Nadie las ha contado en el bronce |
| Trofeos | arriba a la derecha: dos banderas, dos sables y una corona | arriba a la derecha: astas y un paño | dos banderas, dos sables y la corona de laurel | reconstruido: no se sabe cuántas armas lleva ni cuáles |
| Caballo | al trote hacia la derecha, con la cabeza vuelta | corre hacia la derecha | como en la lámina | reconstruido: el decreto no fija la postura. En los textos de historia el de 1836 va [«de izquierda a derecha del observador»](https://www.paedica.com.ve/wp-content/uploads/2014/03/S%C3%ADmbolos-de-Patria.pdf#page=30); fue el de 1863 el que lo puso al revés |
| Cintas | el lema bajo la punta y una leyenda a cada lado, con cola de golondrina | igual | igual; la altura y el resalte, medidos en las fotos | «Libertad», documentado; las dos fechas, reconstruidas del decreto |
| Ramos | laurel a la izquierda y palma a la derecha, con los cabos cruzados | igual | los de las fotos | observado de canto |
| Cornucopias | cruzadas, con las puntas enroscadas | igual | las de las fotos | observado de canto |

Hay un tercer dibujo de la época, pequeño, en la portada del [*Atlas* de
Codazzi](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~20057~590073:Title-Page--Atlas-fisico-y-politico), de Carmelo
Fernández (1840). Confirma dónde va cada cosa y que el caballo corre hacia la derecha. Pero lo pone a galope y mirando al frente, y
la división de los cuarteles es recta: en eso el relieve sigue la lámina 18. Ninguno de los tres dibujos se copia en el
repo; los derechos que declara cada fuente están en la configuración.

Va en bronce, sin los colores del decreto ni letras doradas, porque nada dice que el relieve los llevara.

**Lo que se volvió a medir.** Dos fotos enseñan el escudo de canto: una del responsable, desde el nordeste, y la de Muago, desde el
oeste. En ellas la cara del escudo es curva como el tambor, y el lema cuelga en una cinta propia, más afuera que las de los lados.
El ancho, la punta y las cornucopias siguen donde estaban, con 1 a 3 cm de diferencia. La cara sale hasta 5 cm más por el centro, y
por abajo el conjunto termina unos 4 cm más arriba. Lo hundido de los cuarteles es una estimación.

### Lo que se buscó

- **Fotos de la parte de atrás entre 1874 y 1946.** No apareció ninguna, tampoco del Archivo Fotografía Urbana ni de Lessmann. Las
  de `fuentes/imagenes/` (1874, ~1880, ~1900, 1910 y 1915–1920) lo enseñan de canto o no lo enseñan. La otra
  [placa de Bain](https://commons.wikimedia.org/wiki/File:Statue_of_Bolivar,_Caracas_LCCN2014680208.jpg), sin fecha, tiene el mismo
  perfil que las fotos de hoy.
- **Expedientes de restauración.** Nada en línea de Fundapatrimonio, del Archivo General de la Nación ni de la Biblioteca Nacional.
  Se buscó en la web, no en sus salas.
- **Descripciones.** No hablan del relieve ni Landaeta Rosales (*Grandes honores*, 1900, y *Estatuas y pilas*) ni las fichas del
  [IAM](https://iamvenezuela.org/2015/07/estatua-ecuestre-de-simon-bolivar-adamo-tadolini-1874/), la Biblioteca Nacional y la
  Cámara de Caracas. El escudo que modeló Eloy Palacios en 1874 es otro: el del frontón del Capitolio.
- **En contra de la continuidad.** Nada. Tampoco hay una prueba directa a favor en 1889, 1936 ni 1946.

Lo que más ayudaría es una foto de frente del relieve. Una de hoy serviría para leer las cintas y contar las espigas, aunque no para
fecharlas.

## Cómo se muestra

| Versión | Hasta | Triángulos | Baja |
|---|---|---|---|
| Silueta, con los demás hitos | toda la ciudad | 1.400 y el pedestal en piezas simples | va en el JS de los hitos |
| `media.pak` | 340 m (190 en calidad liviana) | 14.400 | 137 KiB |
| `cerca.pak` y `normales.webp` | 75 m (32 en liviana) | 83.800 | 997 y 632 KiB |

Las distancias son para la lente de la ciudad; con otra se miden por lo que ocupa en pantalla. En calidad mínima se queda la
silueta. Lo demás se pide al acercarse, nunca al abrir. `uEstatua` esconde la silueta (marcada con `ESTATUA_LEJOS` en
`aHito.z`) en el mismo cuadro en que aparece la otra. Si una descarga falla, se queda la versión anterior: sin la de cerca, el
escudo se ve con sus figuras y sin letras; con la silueta, es un paño de bronce liso.

El relieve fino va horneado en normales en el marco de la estatua, y cada vértice sabe cuánto cielo ve: ahí se junta la
pátina verdosa. En tinta, el bronce y el granito se rayan como lo demás.
