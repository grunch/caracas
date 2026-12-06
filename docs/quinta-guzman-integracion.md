# La Quinta Guzmán del plano de 1889 (#603)

El hito `quinta-guzman` (`src/hitos/datos/quinta-guzman.js`), su marca (`src/quinta-guzman-datos.js`) y su ficha
(`src/quinta-guzman-fichas.js`). Las lecturas en píxeles, en `docs/quinta-guzman-georreferencia.json`; los recortes
y las capturas, en `docs/capturas/quinta-guzman-603/`.

## Lo que dice cada fuente

| Fecha | Hecho | Fuente | Cotejo |
|---|---|---|---|
| 1870–1871 | Guzmán preside el Congreso de Plenipotenciarios (Valencia, 11-7-1870); «al año siguiente enviuda. Sus últimos tiempos los pasa en una casa cercana al Avila. Es la llamada "Quinta Guzmán", situada en los alrededores del Cuartel San Carlos» | R. J. Lovera De Sola, [«A un siglo de Antonio Leocadio Guzmán», *Boletín de la Academia Nacional de la Historia* 68 (270), 1985, p. 489](https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/1985/vol68/no270/15.pdf#page=13) | leído el 6-12-2026 (imagen de la página) |
| 1889 | «Quinta Guzman»: el rótulo, al suroeste del Cuartel San Carlos (21), y una planta exenta y girada inmediatamente a su sureste | plano de Mestre (`fuentes/mapas/1889-bnf-mestre`), `plano-1889-calzado.webp` | leído en el calzado |
| 1962 | «En todo el frente de este portalón [de Villa Ignacia, «al lado del puente el Guanábano»] desembocaba un callejón que daba acceso a la quinta Guzmán» | José García de la Concha, *Reminiscencias*, [transcrito por María F. Sigillo](https://mariafsigillo.blogspot.com/2011/06/el-barrio-de-la-trinidad.html) | leído el 6-12-2026 |
| 1936 | «Quinta Guzmán» en rojo, al noroeste del cuartel, unos 140 m al norte de la planta de 1889, junto a un edificio rayado en L | plano DCN, `plano-1936.webp` | leído en el mosaico |

Lo que el issue advertía y cómo quedó:

- **Rótulo y planta de 1889.** La planta es lo único dibujado junto al rótulo; se toma como la casa. El plano no
  dibuja linderos ni otras construcciones de la propiedad, y no se inventan.
- **El rótulo de 1936** queda a 140 m de la planta de 1889, sin una planta que se le pueda atribuir: es un topónimo.
  No se marca en 1936 ni se copia ahí la casa.
- **Los dos pisos** de García de la Concha son de «la única casa existente por allí», donde Guzmán tenía su imprenta;
  no se dice que sea la quinta, y no se usan para la altura.
- **El puente El Guanábano y el portalón de Villa Ignacia** no se ubicaron en los planos: quedan pendientes.

## Qué se levanta

Solo en 1889 (`nace: 3`, `muere: 4`).

| Pieza | Medida | De dónde sale |
|---|---|---|
| Casa | 23 × 20,5 m, girada unos 12° respecto del este, 5 m de alto con techo a cuatro aguas de 2,5 m | planta: el cuadrilátero de Mestre (477 m², casi un paralelogramo: el lado norte corre unos 4 m al oeste del sur), con su centro y su eje; **altura y techo estimados** |
| Reserva | la planta con 2 m de resguardo, sin casas ni árboles | |

Decisiones sin fuente (aplicadas, como pide el responsable):

- **Rectángulo en vez de paralelogramo.** El sesgo de unos 4 m es del orden del trazo a escala 1:5.000; un
  rectángulo con el mismo centro, eje y lados medios (472 m² contra 477 m²) permite un techo de quinta.
- **5 m y techo a cuatro aguas.** Una casa de una planta de techos altos; ninguna fuente da los pisos.

## Calce y vecinos

Plano de Mestre calzado con RMS de 7,81 m dejando uno fuera; no se corrige: el hito `san-carlos` sale del mismo
calce. La planta no cruza la planta ni el recinto del cuartel ni de ningún otro hito de 1889 (test).

## R13: ningún hito sobre una manzana

`tools/geo/hitos_manzanas.py` (por `tools/hitos-manzanas.mjs`) contra el informe de `fuentes/derivados/retiro1889`
(del 5-12-2026): la planta no cruza ninguna manzana del modelo en 1889 (las más cercanas son `U1843-0055-A0`, al
norte, y `V1772-37022-0-0`, al sur). No hay nada que retirar ni casas heredadas que se pierdan; las otras épocas no
cambian.

## Lo que no se sabe

- La altura, los pisos, la fachada y la cubierta de la casa; los linderos de la propiedad.
- Quién vivía en la quinta en 1889 y qué fue de la casa después.
- Dónde estaban el puente El Guanábano y el portalón de Villa Ignacia.
