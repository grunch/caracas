# La Escuela Politécnica en El Mamey (#597)

El hito `escuela-politecnica` (`src/hitos/datos/escuela-politecnica.js`), su marca
(`src/escuela-politecnica-datos.js`) y su ficha (`src/escuela-politecnica-fichas.js`). Las lecturas en píxeles, en
`docs/escuela-politecnica-georreferencia.json`; los recortes y las capturas, en `docs/capturas/escuela-politecnica-597/`.

## Lo que dice cada fuente

| Fecha | Hecho | Fuente | Cotejo |
|---|---|---|---|
| 14-3-1884 | «Decreto de 14 de marzo de 1884, por el que se crea la Escuela Politécnica Venezolana en la capital de la República» (n.º 2588): estudios preliminares, preparatorios y de especialidades (comercio, agricultura, zoología y cría, botánica, mineralogía y minería, química aplicada, arquitectura, telegrafía) | [Recopilación de leyes y decretos, t. XI, p. 62 del PDF](https://cidep.online/files/recopilacion/tomo-11-1884.pdf#page=62) | leído el 6-12-2026 (texto del PDF) |
| 1884 | Su primera sede «fue una casa del General José Antonio Páez en la esquina de Mamey, donde posteriormente se erigiría el "Grupo Escolar Francisco Pimentel"»; se llamó Escuela Politécnica Venezolana «entre 1884 y 1904»; antecedente del Liceo Andrés Bello | [Fundación Arquitectura y Ciudad, «¿Sabía usted…? 121»](https://fundaayc.com/2024/08/25/sabia-usted-121/), con la investigación de Suzuky Margarita Gómez | leído el 6-12-2026 |
| 1907 | «De El Mamey á Dolores»: «En esta cuadra queda la casa Quinta llamada de La Viñeta, donde vivió el General José Antonio Páez» (1829–1830, 1831–1835, 1839–1843, 1861–1863); «ha habido hospital y cuartel y allí estuvo la Escuela Politécnica de la República» | Manuel Landaeta Rosales, [*La antigua Calle del Comercio de Caracas*, p. 16 (PDF p. 22)](https://upload.wikimedia.org/wikipedia/commons/2/2d/La_antigua_Calle_del_Comercio_de_Caracas_%28IA_laantiguacallede00land%29.pdf#page=22) | leído el 6-12-2026 (imagen de la página) |
| 1889 | «44 Escuela Politécnica»: bloque rosado en el ángulo noroeste de la manzana al sureste de la esquina de El Mamey, con el rótulo «Oeste 16» de la calle | plano de Mestre (`fuentes/mapas/1889-bnf-mestre`), recorte `leyenda-1889.png` y `plano-1889-calzado.webp` | leído en el original y en el calzado |
| 1911 | «38 Cuartel de Artillería.—S. 4.—Esquina Mamey»: bloque rojo en el mismo ángulo | plano de Razetti, `plano-1911-calzado.webp` | leído en el calzado; no se modela |
| 1936 | La manzana en blanco, con árboles y un cuerpo rayado chico al noreste | plano DCN, `plano-1936.webp` | leído en el mosaico |

Lo que el issue pedía y cómo quedó:

- **La Viñeta en 1843.** El plano de Jesurún raya la manzana entera como edificada, igual que las vecinas: no hay
  contorno de casa, fachada ni rótulo que ubicar. No se pone la marca de La Viñeta (límite).
- **Sucesión de usos.** Landaeta da quinta, hospital, cuartel y escuela en la misma casa, sin fechas ni planta. El
  hito no se prolonga a 1911 ni a 1946: el Cuartel de Artillería de Razetti y la Escuela Gran Colombia (#359,
  cerrado como límite) quedan con sus identificaciones aparte.
- **Primera sede.** La Fundación Arquitectura y Ciudad dice «casa de Páez en la esquina de Mamey»; el decreto no dice
  dónde funcionaba. Que el bloque del 44 sea la casa misma, y no otra construcción del solar, no está comprobado:
  va en `verificar` y en la ficha.

## Calce: 47 m de desfase en este borde

En el calzado de 1889 la esquina noroeste de la manzana cae en (8219, 8743); en la manzana del modelo (`U1772-0062`, la que hereda
1889), en (8194, 8834), a pocos metros de donde la dibuja el plano de 1936: 47,2 m. Es seis veces el RMS del calce (7,81 m, p90
13,11 m), y coincide con el corrimiento que #568 midió dos cuadras al oeste, en los cementerios de Quinta Crespo
(unos 62 m). Copiado en los píxeles del calzado, el bloque caería en la calle de El Mamey y en la manzana del norte.

Por eso el bloque se lee **en el marco de su manzana** en Mestre (origen en la esquina noroeste, eje por el lado
norte) y se lleva al mismo marco en la manzana del modelo. Mestre dibuja el lado norte con la dirección (0,978,
0,211) y el modelo, con (0,981, 0,196): menos de un grado de diferencia. El vértice suroeste se apoya en el lado oeste
de la manzana del modelo (-0,4 m en vez de -1,5 m), para no salir 1,1 m a la calle.

Cotejo con 1911: el bloque llevado al modelo ocupa (8171–8324, 8834–8934); el 38 de Razetti, (8185–8300,
8838–8945). Los dos planos ponen un edificio público en el mismo ángulo, lo que confirma el traslado; no se supone que
sea el mismo edificio.

## Qué se levanta

Solo en 1889 (`nace: 3`, `muere: 4`).

| Pieza | Medida | De dónde sale |
|---|---|---|
| Bloque | 66,5 m sobre la calle del norte, 36 m al este y 50 m al oeste, con una muesca de 10 m en el sur; 2.641 m² | el bloque rosado del 44, leído en el calzado ampliado cuatro veces |
| Altura | 7 m, techo plano | **estimada**: ninguna fuente da pisos, fachada ni cubierta |
| Reserva | la misma planta, sin casas ni árboles (`suprime`, `sinArboles`, `solarCompleto`) | |

Decisiones sin fuente (aplicadas, como pide el responsable):

- **7 m de alto, techo plano.** Una planta alta de casa grande; la ficha y `verificar` lo dicen. Un techo a dos aguas
  o un patio interior serían inventos: el plano solo da el contorno.
- **Dos piezas convexas.** El bloque es cóncavo por la muesca del sur; se parte en el ala este y la del oeste
  (`src/hitos/prisma.js` solo acepta convexos).

## R13: ningún hito sobre una manzana

`tools/geo/hitos_manzanas.py` (por `tools/hitos-manzanas.mjs` y `hitosConPlanta`) contra el informe de
`fuentes/derivados/retiro1889` (del 5-12-2026):

| Época | Hito | Manzana | Recinto en la manzana | Manzana bajo el recinto | Ocupación | Decisión |
|---|---|---|---|---|---|---|
| 1889 | escuela-politecnica (2.641 m²) | `U1772-0062` (16.268 m²) | 99,97 % | 16,2 % | 16,2 % | conservar |

Ningún otro hito cruza esa manzana en 1889. Las demás épocas no cambian: el hito solo vive en 1889.

## Lo que no se sabe

- La altura, los pisos, la fachada y la cubierta de la casa.
- Hasta cuándo funcionó la escuela en El Mamey (la Fundación Arquitectura y Ciudad dice que después pasó por casas
  particulares y, en 1902, por la Casa Natal) y desde cuándo fue cuartel.
- Dónde estaba La Viñeta en el plano de 1843.
