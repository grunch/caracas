# Oratorio de San Felipe Neri: evidencias, lugar e instalación (#335)

El templo del [issue #335](https://github.com/grunch/caracas/issues/335): el que estuvo en 1772 y en 1843
donde después se levantó la basílica de Santa Teresa. Es el mismo patrón de
[San Mauricio y la Santa Capilla](santa-capilla-integracion.md): **dos hitos sucesivos en el mismo solar**, el
primero con `muere` en la época en que nace el segundo.

## Qué había antes en el mapa

La duda, escrita tres veces. `src/marcas-datos.js` y `src/fichas-datos.js` decían, en la marca de Santa Teresa,
que «el oratorio que hubo antes en el lugar (CG: San Felipe Neri) no se marca: la leyenda de 1843 nombra un
“Oratorio de San Felipe” (Q), pero que estuviera aquí falta verlo en la letra del plano», y
`specs/auditoria-1843/cotejo-leyenda.md` dejaba la Q sin cotejar. En 1772 y 1843 la manzana salía entera de
casas genéricas.

## Ficha de evidencias por etapa

Certeza: **alta** = el plano lo dibuja y se leyó acá, o la fuente lo dice y se cotejó; **media** = fuente
secundaria; **baja** = interpretación.

| Hecho (fecha) | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1764: licencia | EcuRed data el oratorio en 1764; Michelena lo explica como la real cédula de licencia de ese año, no la obra | [EcuRed](https://www.ecured.cu/Bas%C3%ADlica_de_Santa_Teresa), [Michelena](https://carmen-michelena.blogspot.com/2012/12/el-terremoto-de-caracas-de-1812-dos.html) | baja | — |
| 1771: se edifica y se inaugura | «Fecha de la primera edificación: 1771»; «se inaugura en diciembre de 1771» | Michelena | media | **el oratorio ya está en la época de 1772** |
| 1772: el plano lo dibuja | Símbolo de iglesia (recuadro en blanco con cruz) en el ángulo noreste de la manzana de La Palma a Santa Teresa | Plano de 1772 calzado (leído acá; calce de 18,7 m RMS) | alta para la presencia y la manzana | el lugar |
| Ubicación | «Ubicación: Av. Oeste 8 (esquinas de La Palma y Santa Teresa)» | Michelena | media | la manzana |
| Orientación | «El viejo oratorio estaba dispuesto de norte a sur» (la iglesia nueva va de este a oeste) | [Sigillo](https://mariafsigillo.blogspot.com/2011/05/basilica-de-santa-teresa.html) | media | la nave corre de norte a sur |
| 1812: el terremoto | «En 1812 la estructura se vio afectada» | Michelena | media | **no se dibuja**: no dice qué le pasó |
| 1843: la leyenda y el plano | Letra Q «Orat. de Sn Felipe» en la leyenda; dos cuerpos en blanco alineados de norte a sur, pegados al lado este de la manzana, de 24 × 30 m y 25 × 26 m | [Leyenda transcrita](../specs/auditoria-1843/leyenda.json) y plano de Jesurún calzado (leído acá; calce de 12,4 m RMS) | alta para el nombre en la leyenda y para los dos cuerpos; **la posición de la letra Q no se pudo verificar** | **el cuerpo que se levanta y la reserva** |
| c. 1870–1877: la demolición | «El Oratorio fue demolido […] para levantar en el mismo sitio la Basílica de Santa Ana y Santa Teresa»; el templo nuevo, «Inicio 1870 / conclusión 1876» (Michelena) o 1877–1881 (EcuRed) | Michelena, EcuRed | media | **muere al llegar la época de 1889**, que es cuando nace Santa Teresa |
| Hoy | «La pared de piedra visible hoy no sería del oratorio» | Sigillo | media | la ficha |

## El lugar

Sale de [dos planos que coinciden en la manzana y en su lado este](san-felipe-neri-georreferencia.json), no de
un contorno: el calce de 1772 tiene 18,7 m de RMS y el de 1843, 12,4 m, más que la diferencia entre las dos
lecturas (unos 25 m al sur el símbolo de 1772 respecto del cuerpo norte de 1843). Lo que se levanta es el
**cuerpo norte del plano de 1843** (24 × 30 m); el cuerpo sur se reserva pero no se dibuja.

**Corrimiento de 9 m al oeste y 2 al sur.** La manzana del mapa en esa esquina (`U1772-0077`, del plano de
1772) está corrida respecto del plano de 1843, y con la lectura cruda la reserva se salía al este sobre la
calzada de la calle de Santa Teresa: R13 la clasificaba «a caballo», con el 74 % del recinto dentro de la
manzana. Corrida, el 100 % cae en esa manzana y el hito es «chico, se conserva». Los 9,2 m caben en el error
del calce de 1843, pero son un ajuste al mapa, no una lectura; va dicho así en el hito y acá.

## El hito que muere: el hueco de la vida

La vida de un techo en los datos es **un solo tramo** `[nace, muere)`. A una casa genérica que nazca antes del
oratorio y lo sobreviva, quitarle las épocas del hito la mataba en 1772 y **no volvía nunca**: la trampa que dejó
16 techos huérfanos en la Rotunda y el Circo Metropolitano. El oratorio la esquivaba con la bandera
`conservaLoQueLoSobrevive`, que hacía que el hito no escondiera nada que lo sobreviviera, al precio de quedar
dibujado encima.

Desde el [#466](https://github.com/grunch/caracas/issues/466) no hay que elegir: la vida que dejan los hitos
lleva un **hueco** (`src/vida.js`), una máscara con las épocas que un hito tapa, aparte del tramo. Las etapas de
la casa (`etapasDe`, `src/techos.js`) y las instancias del árbol (`src/hitos/suprimir-arboles.js`) se parten en
él, así que lo que el oratorio tapa falta mientras él está en pie y vuelve después. La bandera se quitó.

**Medido** el 30-11-2026 sobre `public/datos/ciudad.pak` del release `datos-2026-11-30-ff08480`, cuando la
bandera existía:

| | 1772 | 1843 | 1889 | 1911 | 1936 | 1946 |
|---|---|---|---|---|---|---|
| Techos que el oratorio apaga de más | 5 | 5 | 0 | 0 | 0 | 0 |
| Techos que prende de más | 0 | 0 | 0 | 0 | 0 | 0 |

Los cinco techos nacen en 1772 y **vuelven en 1889**. **Huérfanos: 0**, con la bandera y sin ella, porque bajo
la reserva no nace ninguna casa antes de 1772 y la trampa solo disparaba con las que nacen antes del hito; por
eso quitarla no cambia nada acá. El caso general lo vigilan dos puertas: `node tools/techos-bajo-hitos.mjs`
(casas genéricas con techo dentro de la planta de un hito en pie) y `node tools/arboles-bajo-hitos.mjs` (árboles
muertos sin reserva en pie que los tape).

## Lo que se dibuja y lo que no

| Se dibuja | De dónde sale |
|---|---|
| Una envolvente de 24 × 30 m, nave corrida de norte a sur, fachada al norte sobre la calle | el cuerpo norte en blanco del plano de 1843 y «dispuesto de norte a sur» (Sigillo) |

| No se dibuja | Por qué |
|---|---|
| Torre, cúpula, atrio, portada | no se halló ninguna vista, grabado ni descripción del oratorio |
| El cuerpo sur del plano de 1843 | no se sabe qué era |
| Daños del terremoto de 1812 | la fuente dice que «la estructura se vio afectada» y nada más |
| Alturas medidas | ninguna está publicada: los 9 m de muro y 4,5 m de tejado son proporción |

## Dudas que quedan abiertas

- **La letra Q.** La leyenda de 1843 trae el nombre, pero sobre el escaneo calzado a 0,5 m por píxel no se pudo
  leer la letra junto a los dos cuerpos. Lo que sostiene la identificación es la suma de cuatro cosas: el
  nombre en la leyenda, el símbolo de iglesia de 1772 en esa manzana, los dos cuerpos en blanco del plano de
  1843 y la dirección que da Michelena.
- **La fecha de la demolición**, entre c. 1870 y 1877 según qué fuente se tome para el templo nuevo.
- **1764 o 1771** para el oratorio.
- **El alzado**, entero.
