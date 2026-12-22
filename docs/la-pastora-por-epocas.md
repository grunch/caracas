# La Pastora por épocas (#969)

El hito `la-pastora` tenía en todas las épocas, desde 1772, la iglesia de dos torres con cúpula. Ese edificio se
terminó en 1889 o 1890. Ahora hay tres edificios en el mismo lugar, uno por etapa documentada. Los datos están en
`src/hitos/datos/la-pastora.js` y las comprobaciones, en `tests/unit/la-pastora.test.js`.

## Qué dice cada fuente

| Fuente | Qué dice | Alcance |
| --- | --- | --- |
| Plano de Caracas de 1772 (`fuentes/mapas/1772-pares-agi-exato-mapa`) | Dibuja una iglesia con su cruz al norte de la ciudad, junto al Catuche, y deja blanco el espacio que tiene delante, al sur. No la nombra. | Presencia y lugar aproximado |
| Plano de Agüero y Barrios, 1775 (`fuentes/mapas/1775-pares-agi-aguero-barrios`) | «14. Temp. de la Pastora» en la leyenda. | Nombre y presencia. Leído en la copia del repositorio; la página de PARES respondió 403 al consultarla |
| [La Prensa de Lara](https://laprensadelara.com/nacionales/devocion-divina-pastora-en-caracas/) | Empezada en 1743, inaugurada el 30 de abril de 1745. Martí «la describió de tres naves con arcos de ladrillos, con dos órdenes de columnas y tirantes cubiertos de tejas», con «tres puertas que miraban al sur». En 1812 «el techo se desplomó». | Paráfrasis de prensa: no se vio el tomo de Martí. No menciona torre |
| [Unceín Tamayo, Boletín de la ANH 269, 1985](https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/1985/vol68/no269/10.pdf) | «En 1772 era capellán el licenciado don Salvador Bello»; «en la nave del Evangelio tenían su altar». | Culto en 1772; compatible con las tres naves |
| [Carmen Michelena](https://carmen-michelena.blogspot.com/2012/12/el-terremoto-de-caracas-de-1812-dos.html) | Construida entre 1742 y 1745; «derruida casi totalmente» en 1812; reconstruida entre 1878 y 1890. | Cronología |
| [Ferdinand Bellermann, «Kirche La Pastora in Caracas», 1842](https://search.smb.museum/object/obj-1401080), SZ Bellermann 115 | Dibujo a lápiz: una torre con cúpula al oeste, arcos y muros sin techo, y delante, al este, una capilla baja de teja con una cruz sobre un pedestal. | Kupferstichkabinett, Berlín. Public Domain Mark 1.0 |
| [Bellermann, estudio al óleo, 1842–1845](https://search.smb.museum/object/obj-1401379), SZ Bellermann 175 | La torre a la izquierda, el muro largo y un cuerpo más alto con techo a dos aguas al otro extremo. | Public Domain Mark 1.0 |
| [Historia de la parroquia](http://lapastoracss.blogspot.com/p/blog-page.html) y [de la iglesia](https://lapastoracss.blogspot.com/p/iglesia-de-la-pastora-de-css.html) | Capilla de bahareque después de 1812; reconstrucción desde 1835; obra «concluida en diciembre de 1889». | Blog local, sin documento a la vista |
| [El Estímulo](https://elestimulo.com/terremoto-en-venezuela/2026-07-25/iglesias-de-caracas/) | «Destruida por el terremoto de 1812, su estructura actual fue inaugurada en 1890». | Prensa |

## Qué se dibuja

| Época | Documentado | Inferido |
| --- | --- | --- |
| 1772 | Tres naves, teja, tres puertas al sur | Planta de 34 × 18 m y alturas, el frontón y las columnas de la fachada (son los de la pieza común `temploDeNaves`). Sin torre: ninguna fuente consultada la menciona, y eso no prueba que no la hubiera |
| 1843 | Torre única al oeste, dos arcos sin techo, capilla baja delante, cruz en su pedestal | Las medidas, a ojo con las figuras del dibujo a 1,65 m. El largo de los muros y la cabecera techada, del óleo. La nave del este no se dibuja: en el dibujo la tapa la capilla |
| 1889 a 1946 | Dos torres con cúpula, por la foto de 1892 y el plano de 1936 | Alturas a ojo. El modelo no cambió |

La forma de 1842 no se usó para deducir la de 1772: entre las dos está el terremoto.

## El lugar

Se conserva el punto de 1936, píxel (8113, 4866). El símbolo del plano de 1772 calzado cae unos 45 m más al sur, pero
en esa zona el calce de 1772 tiene un solo punto de apoyo, que es esta misma iglesia: la diferencia no es una medida
independiente. Los planos de 1843, 1889 y 1936 ponen la iglesia en este mismo lugar, dentro del error de cada calce, con la plaza al sur.

La plaza de tierra de 1772 y 1843 ocupa el cuadro que tiene desde 1889 la Plaza La Pastora y llega a la calle del
este. Que el espacio estaba abierto sale del blanco del plano de 1772 y de que el texto del de 1843 cuenta La Pastora
entre las plazas; su contorno exacto es una inferencia.

## Límites

- La obra se atribuye al padre Salvador Bello (La Prensa de Lara y la historia de la parroquia), pero las fechas no
  coinciden: esa historia dice que tardó veintisiete años en convertir la ermita en templo y que murió en 1770, y
  Unceín Tamayo lo da por capellán en 1772. La ficha lo cuenta como tradición.
- Falta ver el tomo de la visita de Martí: es lo único que puede confirmar la forma de 1772 o dar una torre.
- No se sabe si la torre de 1842 es anterior a 1812 o de la reconstrucción que empezó en 1835.
- En el plano de 1936 las torres están en x 8094 y 8148: el modelo de 1889 es unos 9 m más angosto que esa fachada y
  queda unos 4 m corrido al oeste. Es anterior a #969 y no se corrigió aquí.
