# La Oficina de la Luz Eléctrica de Hoyo a Castán (#602)

El hito `oficina-luz-electrica` (`src/hitos/datos/luz-electrica.js`), su marca (`src/luz-electrica-datos.js`) y su
ficha (`src/luz-electrica-fichas.js`). Las lecturas en píxeles, en `docs/luz-electrica-georreferencia.json`; los
recortes, en `docs/capturas/luz-electrica-602/`.

## Lo que dice cada fuente

| Fecha | Hecho | Fuente | Cotejo |
|---|---|---|---|
| 1889 | «31 Gasómetro»: el círculo y un cuerpo en la esquina noreste, en el sur de la cuadra de la Avenida Sur entre el Hoyo y Castán | plano de Mestre; hito `gasometro` (#567) | ya en el repo |
| hacia 1893 | La Compañía del Gas suma la electricidad a su nombre | [DHV, «Alumbrado público»](https://bibliofep.fundacionempresaspolar.org/dhv/entradas/a/alumbrado-publico/) | citado en #567 |
| 1896–1897 | La planta de El Encantado, de La Electricidad de Caracas: obra empezada en 1896, primeros generadores en 1897 | [Cámara de Caracas, «La Planta El Encantado, Monumento Nacional»](https://www.camaradecaracas.com/blog/biblioteca-digital-5/la-planta-el-encantado-monumento-nacional-778) (Jiménez y pies de foto) | leído el 6-12-2026 |
| abril de 1903 | Germán Jiménez describe la red: la línea de transmisión hasta «la entrada a Caracas (puente de Anauco)», «una pequeña Estación de interruptores, situada al este de la ciudad, en Sarria», la subestación de «la oficina misma de la Compañía, en la calle norte 3» y, entre otras, «la de la Empresa del Gas y de la Luz Eléctrica, cuyos transformadores tienen una capacidad total de 500 kilowatts». No nombra el Hoyo, Castán ni la Avenida Sur | Jiménez, «Instalaciones hidro-eléctricas de La Electricidad de Caracas», *El Cojo Ilustrado* n.º 281 (1-9-1903), reproducido en la misma página | leído el 6-12-2026 |
| 1911 | «Planos para la compañía “Luz eléctrica”», entre los planos de redes de servicio | [Fundación Empresas Polar, PDF p. 11 (p. 283 impresa)](https://bibliofep.fundacionempresaspolar.org/media/1280380/vsxx_l1_11_nosotros_10_t.pdf#page=11) | leído el 6-12-2026 (texto del PDF) |
| 1911 | «49 Oficina de la Luz Eléctrica.—Av. Sur.—Hoyo á Castán»: bloque rojo en el medio de la cuadra, sin círculo | [plano de Razetti](https://maps.princeton.edu/catalog/princeton-05741v14j) (`fuentes/mapas/1911-princeton-plano-de-caracas-razetti`); recortes `leyenda-1911.webp`, `original-1911.webp`, `plano-1911-calzado.webp` | leído en el original y en el calzado |
| 1936 | La cuadra sin rótulo de oficina eléctrica: dos cuerpos en el tercio norte del contorno de 1911, el resto en blanco | plano DCN de 1936; recorte `plano-1936.webp` | leído en el mosaico |

Lo que el issue daba por hecho y se corrigió o precisó:

- El issue fecha la red de El Encantado en 1897. La página que cita da 1895 (propuesta de 1956), 1896 (Jiménez: «La
  construcción de la actual planta … comenzó en 1896») y 1897 (pie de foto del montaje de los primeros generadores).
  La ficha no da fecha de la planta.
- Jiménez no dice que la oficina de 1911 fuera de La Electricidad de Caracas: en 1903 la oficina de esa compañía está
  en la calle Norte 3. La subestación de «la Empresa del Gas y de la Luz Eléctrica» no tiene dirección en el texto. Que
  el n.º 49 fuera de esa empresa, la del gasómetro, es probable y queda como no verificado.
- En el bloque, el número parece un «48» en el calzado: el 9 de ojo cerrado se lee igual que el 39 de la Cárcel
  Pública del bloque vecino. El 48 de la leyenda es la Compañía de Teléfono, en Mercaderes á La Gorda (oeste); el 49 es
  el único que la leyenda pone en la Avenida Sur entre el Hoyo y Castán.
- Independencia entre oficina, usina y tranvía: el plano numera el 49 como oficina, no dibuja planta generadora ni
  subestación en la cuadra, y la cochera de los Tranvías Eléctricos está en la avenida Este (hito
  `tranvias-electricos-cochera`, #570). La línea roja de la Avenida Sur es el tranvía, no un tendido eléctrico. No se
  dibujan cables ni máquinas.

## Qué se levanta

Solo en 1911 (`nace: 4`, `muere: 5`): Mestre dibuja ahí el gasómetro (que no se toca) y el DCN de 1936 no rotula una
oficina eléctrica.

| Pieza | Medida | De dónde sale |
|---|---|---|
| Planta | cuadrilátero de unos 37 × 62 m (2.320 m²) | el bloque rojo n.º 49, segmentado por color en el calzado y llevado al eje del trazo |
| Alto | 15 m (tres pisos de 5 m), sin fachada, cubierta ni vanos | **estimado**: la regla del volumen genérico (`src/hitos/volumen-generico.js`) para una planta de más de 2.000 m² |

Decisiones sin fuente (aplicadas, como pide el responsable):

- **Volumen genérico y no un modelo.** Ninguna fuente consultada da el alzado. Se usa la misma regla que para el
  Ministerio de Hacienda (#565): es lo que el modelo levanta para un edificio público sin alzado, y la ficha lo dice.
- **Los dos solares en blanco no se dibujan.** Quedan con el suelo y las casas de su manzana, como el resto de la
  cuadra.

## Calce

Plano de Razetti calzado al mosaico de 1936 con RMS de 6,89 m dejando uno fuera (p90 12,19 m). Los cinco puntos de
apoyo más cercanos al bloque (a 57, 76, 85, 100 y 119 m) tienen residuos de 2,53, 0,39, 6,96, 6,51 y 5,74 m. El
contorno cae sobre el círculo y el cuerpo del gasómetro de 1889 (`plano-1889-calzado.webp`), pero en otra época: las
dos plantas no conviven.

## R13: ningún hito sobre una manzana

`tools/geo/hitos_manzanas.py` (por `tools/hitos-manzanas.mjs`) contra el informe de `fuentes/derivados/retiro1911`
(del 5-12-2026), con y sin el hito:

| Época | Hito | Manzana | Recinto en la manzana | Manzana bajo el recinto | Ocupación | Decisión |
|---|---|---|---|---|---|---|
| 1911, sin la oficina | rotunda | `U1843-0264-A0` (13.270 m²) | 100 % | 26,7 % | 26,7 % | conservar |
| 1911, con la oficina | oficina-luz-electrica (2.320 m²) | `U1843-0264-A0` | 100 % | 17,5 % | 44,2 % | conservar |

La manzana se conserva y la oficina va dentro como hito chico. Las otras épocas no cambian.

## Lo que no se sabe

- La altura, la fachada y la cubierta del edificio.
- Qué compañía tenía la oficina, y si en ella había máquinas o una subestación.
- Desde cuándo y hasta cuándo funcionó.
