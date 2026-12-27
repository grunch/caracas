# Casas y calles de 1772: cuántas, de qué tamaño y a qué distancia

Cubre #974 (densidad), #975 (alas en punta), #976 (restos y orillas) y la parte de #970 que es ancho entre fachadas. Las reglas se aplican a las casas de 1772. **Las épocas siguientes las heredan**: cada etapa del pipeline deja en pie las casas de la anterior, así que también cambian (R12: se acepta y se mide en todas).

| Casas en pie | Antes | Después |
| --- | --- | --- |
| 1843 | 4.123 | 3.472 |
| 1889 | 4.723 | 4.096 |
| 1911 | 5.752 | 5.138 |
| 1936 | 16.163 | 15.551 |
| 1946 | 19.851 | 19.269 |

Medido con la regeneración completa y las 14 ramas de la auditoría #960 juntas, contra `datos-2026-12-21-c00660c`. No se consultaron fuentes sobre la densidad después de 1772: que esas casas sigan en pie es inferido.

## Qué dicen las fuentes

| Dato | Valor | Fuente | Confianza |
|---|---|---|---|
| Ancho de calle | 10 varas = 8,4 m | «sus Calles muy derechas de diez Varas de ancho, iguales todas en simetría»: J. L. de Cisneros, 1764, p. 57 ([texto](https://archive.org/download/benezuelaprov00cisnrich/benezuelaprov00cisnrich_djvu.txt)). El plano de 1578 rotula 32 pies (8,9 m) | Alta en el damero; baja en callejones y orillas |
| Casas de la ciudad | 2.809 | Padrón de 1772, en L. Mago de Chópite, *Anuario de Estudios Americanos* LIV-2, 1997, p. 531 ([PDF](https://estudiosamericanos.revistas.csic.es/index.php/estudiosamericanos/article/download/385/391)) | Alta |
| Habitantes | 18.669 | El mismo padrón | Alta para el total declarado |
| Casas por manzana, parroquia Catedral | 19,6 a 21,9 en los tres primeros anillos (1766); 21,0 a 22,4 (1778). Contiguas a la plaza, de 13 a 25 | R. Salazar Bravo, *Fragmentaciones urbanas*, UCV, 2018, cuadro 2, p. 63 ([PDF](https://saber.ucv.ve/jspui/bitstream/10872/20604/1/Ascenso%20Titular%20RSB%209%20de%20Nov%202018.pdf)). La agrupación por anillos es nuestra | Alta |
| Frente de parcela | Mediana de 8,4 a 9,1 m | La misma obra, cuadro 1, p. 53 (45 casos, sin ubicación). La mediana es nuestra | Media |
| Casas por manzana en las orillas | Sin cifra: el plano de 1772 las pinta ocupadas solo en parte | `fuentes/mapas/` (plano de 1772) | Baja |

Vara castellana de 0,836 m.

## Qué se decidió

- **Densidad.** Nueve casas por manzana en la primera corona, 21 desde unos 480 m, subiendo sin escalón y según el área de la manzana. Las nueve son **menos que lo documentado** (13 a 25): conservan las casonas junto a la plaza que pidió el responsable en #210. La subida de 170 a 480 m es una decisión nuestra, no un dato.
- **Ancho de calle.** Cada frente se retira 0,2 m más, para llegar a las 10 varas. No hay fuente para ensanchar más: que las calles se vean como pasillos viene del suelo (se pintaba calzada solo en los 4 m centrales; [corregido](suelo-1772.md)), no de su ancho.
- **Alas en punta.** Un ala que el lindero oblicuo corta en triángulo (llena menos del 75 % de su rectángulo) no se levanta: ese suelo pasa al patio.
- **Alas enterradas.** El visor apoya cada casa a una sola altura. En una cuesta fuerte el suelo pasa por encima del alero de atrás (2,3 m) y del tejado solo asomaba un triángulo: era la causa de casi todas las puntas al sur de la plaza. Esas alas también quedan de patio, según `public/datos/relieve.bin` con la exageración con que se dibuja (1,3).
- **Restos.** Menos de 40 m², o menos de 4 m de fondo, no es una casa. Umbral inferido.
- **Orillas.** En las manzanas que la referencia da como «parcial», se quita la casa con menos del 25 % de su huella sobre lo que el plano pinta edificado. El umbral es bajo porque el calce del plano se aparta unos 19 m (rms).

## Resultado

| Medida | Antes | Después |
|---|---|---|
| Casas que viven solo en 1772 | 3.131 | 2.482 (−11,6 % frente al padrón) |
| Restos de menos de 40 m² | 66 | 0 |
| Casas con un ala bajo el terreno | 180 | 19 |
| Frente mediano a 0–150 / 150–300 / 300–500 / 500–800 / más de 800 m | 30,9 / 11,7 / 13,2 / 16,5 / 22,6 m | 33,9 / 24,9 / 19,1 / 17,7 / 17,6 m |

El generador deja en `resumen.json` cuántas alas y casas quita (204 en punta, 173 enterradas, 35 restos y 438 en lo no edificado).

## Límites

- El frente mediano sigue siendo mayor que el de las escrituras. El sitio pone una casa grande donde pudo haber varias parcelas chicas.
- Las 19 que quedan tienen enterrada el ala de una esquina: es fachada a otra calle y no se quita. Las demás épocas siguen igual (#982): ahí el arreglo es del visor.
- El relieve sale de un modelo de superficie moderno, y algunas cuestas pueden ser restos de edificios de hoy. No se comprobó.
- No hay medidas de las orillas: ahí todo es inferido.

## Cuñas aisladas de 1772

En Las Gradillas, al sureste de la Plaza Mayor, el generador trató como una manzana un fragmento de unos 52 m². El cruce cumple el ancho mínimo entre fachadas. El problema aparece al levantar una casa con patio sobre el fragmento que queda entre los linderos. La regla de densidad asigna por lo menos una casa a cada manzana, incluso en las envolventes inferidas de parcelas sueltas.

Tras recortar por la calle y los linderos, el paso `retiro-1772` descarta la envolvente inferida (`V1772`) que cumple todas estas condiciones.

- Tiene una sola casa y carece de solares de hitos.
- La casa tiene libres el frente, los dos lados y el fondo.
- La huella final mide menos de 180 m² y llena menos del 75 % de su rectángulo mínimo orientado. Son criterios de modelado tomados del mínimo para dividir solares y del tratamiento de las alas en punta.

La depuración ocurre antes de integrar la manzana. El resumen registra los identificadores descartados en `depuradas.cunasAisladas`. Los informes de retiro de 1772, 1843 y 1889 se pasan esa lista en `cunasAisladas`. Las ampliaciones consultan la lista porque los planos de partida todavía incluyen esos fragmentos y podrían contarlos como manzanas nuevas. Para regenerar los datos hay que empezar por `retiro-1772`.

Se conservan las cuadras de la referencia, las viviendas pequeñas regulares y las marcas históricas. Los nombres de las esquinas sirven para orientar la revisión. Las distancias, las áreas y las posiciones salen de los datos generados.

| Referencia cercana | Centro de la caja en metros (x, z) | Área | Ocupación | Épocas afectadas |
| --- | ---: | ---: | ---: | --- |
| Las Gradillas | 43,6 / 71,0 | 52,0 m² | 57 % | 1772–1946 |
| Santa Bárbara | 259,8 / −401,0 | 56,2 m² | 61 % | 1772–1946 |
| Caja de Agua | −112,6 / −706,3 | 64,3 m² | 57 % | 1772–1946 |
| San Juan | −555,3 / 380,5 | 132,6 m² | 62 % | 1772–1936 |

Los paquetes publicados antes de esta corrección carecen del identificador de manzana. El visor reconoce solo estos cuatro casos por la semilla, el origen del marco, la época de nacimiento y la forma de la huella. La numeración de los techos cambia entre el centro, la muestra y la ciudad completa. El visor mantiene los índices y anula la vida de la casa antes de calcular la geometría y las colisiones. Retira los árboles del patio y corrige los canales de suelo únicamente durante la vida del fragmento.

Cuando la textura supera el máximo del dispositivo, Three reduce ambos ejes en la misma proporción y redondea cada medida hacia abajo. El visor usa esas dimensiones para ubicar y limpiar el patio. Por ejemplo, con un límite de 2048 píxeles, el campo colonial pasa de 2249 × 1569 a 2048 × 1428.
