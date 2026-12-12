# El campo de La Yerbera (#640)

## Lectura de los planos

En el visor, los dos cortes se leen en el mismo mosaico de 18 600 × 14 800 px, a 0,5 m/px. El punto de control de Bomboná en el callejero de 1936 es (10937, 8867). El oeste sigue Sur 13 bis, el este queda antes de la curva del Catuche y el sur deja libre la ribera norte del Guaire. La marca está en el jardín del campo para que su rótulo no oculte las bases.

- **1936.** [DCN, dos hojas, Universidad de Alberta](https://archive.org/details/WCWdb_18053), tesela 3-2 del mosaico, recorte de 680 × 630 desde (1490, 2435) dentro de la tesela. Sumar (10706, 8579) a cada punto del recorte. Se lee «Stadium San Agustin». El contorno de tierra libre es claro al norte y al este. Al sur se excluyen la parcela que penetra en el campo y las construcciones junto a Falcón. Es un límite provisional. La esquina de Granado o Granaderos de las crónicas no está identificada con ese nombre en el recorte.
- **1946.** [DCN, fotografías de 1946, edición catalogada hacia 1950](https://archive.org/details/WCWdb_18051), plano calzado grande, recorte de 320 × 310 desde (4680, 3790). Multiplicar las coordenadas de la imagen completa por 18600/8192 y 14800/6518 respectivamente. Sigue el nombre anterior. Se distingue el remate redondeado al sureste y la curva del noroeste. El contorno se retrae junto al cauce y los solares de la ribera para conservar las casas del plano base. La diferencia entre planos también puede deberse a escala o calce.
- Ambos planos tienen licencia sin confirmar, según sus fichas en fuentes/mapas. No se incorporan escaneos.

## Qué representa el dibujo

La [vista del estadio y su historia, Magallanes, contra viento y marea, p. 186](https://www.banescopedia.banesco.com/bitstream/handle/100/585/BD41_411_000027.pdf?isAllowed=y&sequence=1#page=186) muestra el diamante frente a las gradas y la esquina opuesta junto al canal. El título alude a 1928, pero el pie identifica el Cerveza Caracas y se ven torres. No fecha la toma en 1928. La curva noroeste de 1946 y la disposición de la foto sugieren el home hacia Bomboná. Certeza media para 1946 y baja para 1936. Se comparte un símbolo de béisbol con 90 pies por lado como escala convencional. Las bases ampliadas, líneas parciales, arco de tierra, colores del visor y separación vertical de las capas son recursos gráficos. No se deducen medidas del estadio ni se modelan torres, tribunas o fachada.

La misma obra documenta la apertura en 1928, la compra que sitúa en 1942, las reformas de los cuarenta y las residencias posteriores. No se fecha la compra en la ficha por la discrepancia 1941/42 señalada en el issue. [La crónica de 1947](https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/los-domingos-caraquenos-de-1947/) distingue el recinto de béisbol del Estadio Nacional de El Paraíso.

Para el estreno de la LVBP se sigue la [p. 72 del libro](https://www.banescopedia.banesco.com/bitstream/handle/100/585/BD41_411_000027.pdf?isAllowed=y&sequence=1#page=72) y la [guía del club, p. 129](https://magallanesbbc.com.ve/download.php?f=GDM_1617.pdf#page=129). Coinciden en 5–2 el 12 de enero de 1946. [Prodavinci](https://prodavinci.com/la-lvbp-cumple-75-anos/) coincide en sede, fecha y ganador, pero da 4–2. Licencias de las publicaciones y de la fotografía sin verificar, solo consulta.

## Integración

El campo se cruza a pie. Como el Mercado de Ganados, no tiene planta de colisión ni retira una manzana entera. Cada reserva suprime casas y árboles solo en su época. Se usa el suelo triangulado que sigue el relieve. Para repetir las vistas en color con datos completos, ejecutar `node tests/e2e/capturas-yerbera.mjs http://localhost:5199/ /tmp/yerbera despues` y usar el mismo script sobre main con prefijo antes.
