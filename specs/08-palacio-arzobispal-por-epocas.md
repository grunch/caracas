# T41e · Palacio Arzobispal desde 1772: hipótesis colonial y reforma de 1876–1877

Se incorpora el estudio procedural de `miraflores` (`palacio-arzobispal.html`, notas en `docs/palacio-arzobispal.md`),
siguiendo las secciones 2, 5 y 6 de `miraflores/docs/integracion-caracas-capitolio.md`.

**Corrección del 30-12-2026.** Hasta esa fecha el hito estaba en la manzana de la Catedral, al este de la plaza, mirando al
oeste, con una planta nominal de 34 × 36 m y dos patios supuestos. El palacio está **en la manzana sur de la plaza**, en la
esquina suroeste de Las Gradillas y al lado del Palacio de Justicia. `docs/palacio-municipal-georreferencia.json` ya lo
había anotado como pendiente.

| Mapa / índice | Representación |
|---|---|
| 1772 / 1 | **Palacio Episcopal** (la arquidiócesis es de 1803). Hipótesis colonial: dos plantas, vanos adintelados, balcones de hierro, alero de tejas con canes y un patio con galerías. Los seis ejes, el costado y el patio se proyectan hacia atrás. |
| 1843 / 2 | La misma geometría, ya **Palacio Arzobispal**. Sin alzado fiable posterior a 1812 no se inventa una reforma. |
| 1889 / 3 | Envolvente posterior a la reforma de 1876–1877: arcos rebajados, bandas, cornisa y pretil de recuadros, leídos en la postal de Bernardo Roswaag (hacia 1920, datación de un sitio secundario). |
| 1911 / 4 | La misma envolvente, por continuidad. |
| 1936 y 1946 / 5 y 6 | La misma envolvente y, a los lados del patio largo, los cuerpos de atrás que dibuja el plano de 1936, como volúmenes de un piso sin detalle. |

La vista de 2025 del estudio (alero sin pretil, amarillo, restauración de 1979–1980) **no** entra: solo se nombra en
el «hoy» de la ficha. Tampoco 1578.

## Dónde está

| Fuente | Qué dice |
|---|---|
| Plano de 1843 (calce 12,4 m) | j «Palacio Arzobispal», en el solar de la esquina suroeste de Las Gradillas |
| Plano de 1889 (7,6 m) | 9 «Palacio arzobispal», en la misma esquina, al este de 8 «Gobernación»; unos 33 m de frente |
| Plano de 1911 (6,7 m) | 18 «Palacio Arzobispal — E. 2, esquina Gradillas», al este de 11 «Palacio de Justicia»; unos 46 m de frente |
| Plano DCN de 1936 | la casa de esa esquina, en la misma línea de fachada que el Palacio de Justicia y pegada a él, con un patio chico y otro largo; sin rótulo |
| [IAM Venezuela / Catálogo IPC](https://iamvenezuela.org/2016/06/palacio-arzobispal/) | «Entre las esquinas de Gradillas a Monjas frente a la Plaza Bolívar» |
| [Fotos actuales de Commons](https://commons.wikimedia.org/wiki/Category:Palacio_Arzobispal,_Caracas) | seis vanos por piso a la plaza y cuatro en el costado de Las Gradillas; el muro del frente sigue el del Palacio Municipal, sin escalón |

IAM cuenta también que el primer palacio (1637) estuvo «en el solar inmediato a la Catedral», que lo destruyó el terremoto
de 1641 y que después se mudó al sitio actual. No da el año de la mudanza; desde la década de 1680 ubica en él al obispo
Diego de Baños y Sotomayor. Todas las épocas del mapa en que se dibuja son posteriores.

## Fuentes y límites

- IAM Venezuela / Catálogo IPC: seis vanos por nivel, dos accesos, patios con galerías, reforma guzmancista de la fachada y
  restauración de 1979–1980.
- [Arquidiócesis de Caracas, Fundación](https://arquidiocesiscaracas.com/fundacion/): erección en 1803, ejecutada en 1804.
- Postal de Bernardo Roswaag n.º 98 (reproducida por FotoGalería, que la fecha hacia 1920): marcos de arco rebajado,
  balcones de hierro, bandas, cornisa y pretil.

Las imágenes **no se copian** a este repositorio ni se publican (la postal no tiene licencia de reproducción verificada);
no hay texturas, fotos ni GLB. El modelo es geometría original generada por código.

Son interpretativos: la cornisa de ~9,5 m, el alzado colonial, las galerías, las cubiertas y los colores. La aplicación de
la postal a 1889, 1936 y 1946 es una hipótesis, y también:

- **El frente entero en todas las épocas.** Los planos anteriores a 1936 dibujan un lote más angosto y sin patios (24,5 m de
  frente en 1843, 33 m en 1889 y 46 m en 1911), pero son esquemáticos y su calce tiene errores de hasta 12,4 m. Ninguna fuente
  dice que la casa se haya ampliado.
- **Los vanos.** Los seis del frente y los cuatro del costado van en la proporción que tienen en fotos actuales, posteriores a
  la restauración de 1979–1980, llevada al largo del plano (± 0,5 m). No están a distancias iguales.
- **Los cuerpos de atrás.** Su planta está en el plano de 1936; su altura, sus techos y su color son supuestos. Antes de 1936 el
  patio largo queda como solar abierto.

## Implantación y render

- **Línea del frente**: en el plano de 1936 va del (8942,4, 6949) al (9036,4, 6970,5), medida por el medio de la tinta. Es la misma
  del Palacio de Justicia, con 0,2° de diferencia.
- **Ancla** (8990,44, 6960,72): el pie de la fachada, en su medio, 0,35 m adentro de esa línea. **Eje** (0,9755, 0,22): el del
  Palacio Municipal, para que los dos hagan un solo frente. El lienzo apoya todo el edificio en la cota del ancla, y el suelo
  baja hacia el sur: con el ancla en el centro de la casa, la planta baja se hundía medio metro en la plaza.
- **Orientación**: +Z del estudio → −b (norte, la plaza) y −X → +a (este, Las Gradillas).
- **Planta** (`PLANTA_ARZOBISPAL`, en `src/hitos/palacio-arzobispal-datos.js`): 46,8 m de frente, 21,9 m de costado, crujía del
  frente de 11,9 m y patio de 10,1 × 6,3 m. Llega a 15 cm del Palacio de Justicia. Los balcones vuelan sobre la calle.
- **Contraste con hoy**: en una vista satelital, ajustada a OpenStreetMap con once esquinas repartidas por el centro, el frente
  mide unos 42 m y el del Palacio Municipal, unos 47; el patio chico, 10,5 × 5,8 m. La relación 3922662 de OpenStreetMap da 88,6 m
  por los dos frentes, y el plano de 1936, 92,3. La medianera y la esquina difieren unos 2 m cada una. No se sabe si es la
  precisión del plano o un cambio posterior; el modelo sigue el plano, como las demás casas de la manzana y sus calles.
- **Solar**: en forma de L, con el patio largo del plano, que baja hasta 62 m de la plaza junto al Palacio de Justicia.
- **Cuadra de 1772**: la línea del frente y la del costado van en `tools/geo/referencias/1772-frentes-1936.json`.
- Todo entra en la única malla de hitos con colores lineales; los faldones con `MAT.TEJA`, el resto con `MAT.LISO`. Se
  liberan las geometrías y materiales temporales.

`nivelDetalle: 'ciudad'` por omisión: sin enlosado del patio, sin barras de teja, sin volutas de hierro ni cuarterones,
barrotes más espaciados, la mitad de canes, menos balaustres y curvas con menos segmentos.

### Partes compartidas

Lo que cambia con la época cuelga de dos grupos con nombre: «Envolvente de la época» (fachadas y muros, porque su color
cambia) y «Cubiertas desmontables». El patio, igual en todas las fechas, es el componente `comun`, de vida [1, ∞). La
envolvente colonial tiene vida [1, 3) y la de 1876–1877, [3, ∞). Si falta un grupo, el adaptador falla en lugar de duplicar
piezas. Un test comprueba que en cada época se ve el mismo número de triángulos que el modelo completo de ese año. Los cuerpos de
atrás no son del estudio: son tres `cuerpo` de `src/hitos/partes.js`, con vida [5, ∞).

## Comprobaciones

Unitarias (`tests/unit/hitos-palacio-arzobispal.test.js`): vidas sin huecos, cronología, posición respecto de la plaza, la
Catedral, Las Gradillas y el Palacio de Justicia, un solo frente con este último (menos de 0,1° de giro y 0,3 m de escalón) y la
misma cota, las letras de los planos de 1843, 1889 y 1911 dentro de su solar, frente, costado y patios sobre los del plano de
1936, balcones en los ejes medidos, patio abierto, coordenadas y normales finitas, equivalencia con el modelo de cada año,
supresión y ficha. E2E (`tests/e2e/palacio-arzobispal.spec.js`): el hito desde el
noreste en cada época y en tinta, con el relieve compartido.
