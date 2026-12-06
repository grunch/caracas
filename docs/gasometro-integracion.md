# El gasómetro de la Compañía del Gas (#567)

El hito `gasometro` (`src/hitos/datos/gasometro.js`), su marca (`src/gasometro-datos.js`) y su ficha
(`src/gasometro-fichas.js`). Las lecturas en píxeles, en `docs/gasometro-georreferencia.json`; las capturas, en
`docs/capturas/gasometro-567/`.

## Lo que dice cada fuente

| Fecha | Hecho | Fuente | Cotejo |
|---|---|---|---|
| fines de 1883 / feb. 1884 | Valiente y Boulton crean la Compañía Anónima del Gas a fines de 1883; las obras empiezan en febrero de 1884 | [DHV, «Alumbrado público»](https://bibliofep.fundacionempresaspolar.org/dhv/entradas/a/alumbrado-publico/) | leído el 5-12-2026 |
| julio de 1883 | Carlos Palacios, tras el alumbrado eléctrico del Centenario (cartas del 16 y 19 de julio de 1883), aspiraba a desplazar «a la compañía del gas cuyo gasómetro había sido apenas instalado entre las esquinas del Hoyo y Castán» | Luisa Figuera, [«El establecimiento del alumbrado eléctrico en Caracas a finales del siglo XIX»](http://ve.scielo.org/scielo.php?pid=S1315-94962009000100007&script=sci_arttext), *Tiempo y Espacio* 19 (51), 2009 | leído el 5-12-2026 |
| fines de los años 1880 | La compañía «servía casas y comercios», ponía «faroles en plazas, calles y bulevares» y llegó a «unos 1.200 puntos de luz servidos mediante el gas» | DHV | leído el 5-12-2026 |
| 1889 | «31 Gasómetro»: un círculo rosado en un solar al este de «30 Cárcel» | plano de Mestre (`fuentes/mapas/1889-bnf-mestre`), recorte `docs/capturas/gasometro-567/leyenda-1889.png` | leído en el original y en el calzado |
| hacia 1893 | La compañía suma la electricidad a su nombre | DHV | leído el 5-12-2026 |
| 1909 / 1912 | La Compañía del Gas y de la Luz Eléctrica atiende el alumbrado público hasta 1909 (Figuera) o hasta 1912 (DHV) | Figuera; DHV | las dos fechas quedan como desacuerdo |
| 1911 | «49 Oficina de la Luz Eléctrica.—Av. Sur.—Hoyo á Castán»: un bloque rojo en medio de la misma cuadra, sin círculo | plano de Razetti (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`), recorte `docs/capturas/gasometro-567/leyenda-1911.png` | leído en el original y en el calzado |
| 1936 | La cuadra sin círculo: patios al norte, cuerpos bajos al sur | plano DCN de 1936 (mosaico) | leído en el mosaico |

Lo que el issue daba por hecho y se corrigió:

- El issue fechaba en 1884 la frase de Figuera; el artículo la pone después de las cartas de Palacios de julio de
  1883, en el contexto del alumbrado eléctrico del Centenario.
- El DHV no dice dónde estaba el gasómetro: la ubicación entre el Hoyo y Castán es de Figuera y del plano de Mestre.
- Figuera escribe la frase justo después de las cartas de Palacios de julio de 1883, y el DHV dice que la compañía
  se creó a fines de 1883 y empezó las obras en febrero de 1884: las dos fechas no casan del todo. La ficha cuenta
  las dos sin elegir.
- En 1911 el plano no dibuja el gasómetro pero sí rotula el solar: «Oficina de la Luz Eléctrica». Si es la misma
  compañía (la del Gas y de la Luz Eléctrica) o La Electricidad de Caracas no se averiguó. No se modela aquí.

## Qué se levanta

Solo en 1889 (`nace: 3`, `muere: 4`): ni el plano de 1911 ni el de 1936 dibujan el círculo.

| Pieza | Medida | De dónde sale |
|---|---|---|
| Campana | cilindro de 20 m de diámetro y 9 m de alto, de 24 lados, gris oscuro | diámetro: el círculo de Mestre ajustado por mínimos cuadrados (20,25 m entre los ejes del trazo, RMS del ajuste 0,76 px); **altura y color estimados** |
| Cuerpo de la esquina | 14 × 18 m, 5 m de alto con tejado a dos aguas | planta: el cuerpo rosado sin número de la esquina noreste del solar; **altura y tejado estimados**; su uso no se sabe |
| Solar | 48 × 84 m: sin árboles (`sinArboles`); las casas se quitan solo de la campana, con 2 m de resguardo, y del cuerpo (`suprime`, `solarCompleto`) | la parte sur de la cuadra, que Mestre separa con una línea del solar en blanco del norte; ver R13 |

Decisiones sin fuente (aplicadas, como pide el responsable):

- **Altura de 9 m.** Ninguna fuente da la de la campana, que en un gasómetro telescópico sube y baja con la carga.
  Se eligió algo menos de la mitad del diámetro para que se lea como depósito y no como torre. Queda en `verificar`.
- **Techo plano y sin armazón de guías.** Ningún plano ni fuente dibuja las guías ni el casquete; un cilindro liso
  es la forma mínima que dice lo que el plano dice (un círculo).
- **Sin suelo propio para el solar.** El plano no distingue patio de tierra de otra cosa: el solar queda con el suelo
  de su manzana, que se conserva (ver R13).

## Calce

Plano de Mestre calzado al mosaico de 1936 con RMS de 7,81 m dejando uno fuera (p90 13,11 m). Los cuatro puntos de
apoyo más cercanos al solar (a 29, 86, 102 y 119 m) tienen residuos de 9,58, 3,34, 2,78 y 8,7 m. Mestre dibuja la
cuadra de 48 m de ancho; Razetti y el DCN, de unos 34 a 35 m, con la Avenida Sur más ancha. En el modelo de 1889 la
cuadra es parte de la manzana doble `U1843-0264-A0`, que llega hasta x = 8772, y el solar cae entero dentro de ella.

## R13: ningún hito sobre una manzana

`tools/geo/hitos_manzanas.py` (por `tools/hitos-manzanas.mjs` y `hitosConPlanta`) contra los informes de retiro de
`fuentes/derivados/retiro<año>` (del 5-12-2026), con y sin el hito:

| Época | Hito | Manzana | Recinto en la manzana | Manzana bajo el recinto | Ocupación | Decisión |
|---|---|---|---|---|---|---|
| 1889, sin el gasómetro | hospital-civil-hoyo, rotunda | `U1843-0264-A0` (13.270 m²) | 100 % | 14,8 %, 26,7 % | 41,5 % | conservar |
| 1889, con el gasómetro | gasometro (699 m²) | `U1843-0264-A0` | 100 % | 5,3 % | 46,7 % | conservar |

El recinto del gasómetro es la campana con 2 m de resguardo y el cuerpo de la esquina, no el solar entero. Con el
solar entero (4.032 m²), los recintos de los tres hitos ocupaban el 71,8 % de la manzana, y R13 la retiraba en 1889.
Una manzana retirada vuelve sin casas ni árboles (`tools/hitos-manzanas-lib.mjs`, `devolverManzanas`) y sus casas
heredadas no pasan a las épocas siguientes (`tools/manzanas-1843-lib.mjs`): la cuadra se habría quedado vacía también
en 1911, 1936 y 1946, cuando el plano de 1936 sí la dibuja edificada (CodeRabbit en #584). Con este recinto la
manzana se conserva, el gasómetro va dentro como hito chico y las otras épocas no cambian.

**Límite:** en 1889 queda una casa genérica en el sur del solar, que Mestre dibuja sin casas. Quitarla obligaría a
reservar unos 600 m² más y la ocupación pasaría de la mitad (quedan 434 m² hasta el 50 %). Los árboles sí se quitan de
todo el solar: `sinArboles` no cuenta para R13.

`node tools/techos-bajo-hitos.mjs --sin-hitos`, en `main` y en la rama con los datos de ese release: 0 pares
hito-época con casas debajo en los dos. El gasómetro tenía 5 casas genéricas bajo su planta sin los hitos; ninguna
con ellos. Los techos con hueco que faltan en 1889 y vuelven después pasan de 11 a 17.

## Lo que no se sabe

- La altura, la forma y el color de la campana; si tenía armazón de guías.
- Qué era el cuerpo de la esquina (retortas, oficina, depósito).
- Hasta cuándo funcionó el gasómetro y qué compañía tenía la «Oficina de la Luz Eléctrica» de 1911.
