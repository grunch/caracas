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
| «Cuatro metros franceses de altura»; pedestal de sienita de «fondo negro, con puntos granitoides blancos», con el escudo de armas en alto relieve por detrás | J. L. Meyer, 1869, en [Salvador](https://www.colesp.org/images/pdfs/biblio/recursos/salvador1.pdf) |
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
- **El escudo de atrás**: las cornucopias, los ramos y la cinta salen de las fotos, donde se ve de canto. Los campos de
  dentro no se ven en ninguna: siguen el escudo nacional de hoy, y el de 1874 pudo ser distinto.
- **Los colgantes de los lados de la placa** y las partes del bronce que ninguna foto muestra.
- **Que mire al sur**: deducido de las fotos de época con la Catedral detrás.
- **El dorado de las letras**: se ve en las fotos de hoy; no se encontró desde cuándo.
- La foto de 1874 muestra una verja baja alrededor, que ya no está en las de ~1880: no se modela.

## Cómo se muestra

| Versión | Hasta | Triángulos | Baja |
|---|---|---|---|
| Silueta, con los demás hitos | toda la ciudad | 1.400 y el pedestal en piezas simples | va en el JS de los hitos |
| `media.pak` | 340 m (190 en calidad liviana) | 14.500 | 143 KiB |
| `cerca.pak` y `normales.webp` | 75 m (32 en liviana) | 84.000 | 991 y 632 KiB |

Las distancias son para la lente de la ciudad; con otra se miden por lo que ocupa en pantalla. En calidad mínima se queda la
silueta. Lo demás se pide al acercarse, nunca al abrir. `uEstatua` esconde la silueta (marcada con `ESTATUA_LEJOS` en
`aHito.z`) en el mismo cuadro en que aparece la otra. Si una descarga falla, se queda la versión anterior.

El relieve fino va horneado en normales en el marco de la estatua, y cada vértice sabe cuánto cielo ve: ahí se junta la
pátina verdosa. En tinta, el bronce y el granito se rayan como lo demás.
