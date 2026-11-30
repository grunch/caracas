# Tres casas coloniales del casco: qué se sabe y qué no se dibuja

Dossier de la tanda de los issues [#381](https://github.com/grunch/caracas/issues/381) (Casa de los Jesuitas
o Casa Mendoza, de Veroes a Jesuitas), [#379](https://github.com/grunch/caracas/issues/379) (casa de la
familia de Francisco de Miranda, en Padre Sierra) y [#380](https://github.com/grunch/caracas/issues/380)
(Casa del Conde de San Javier, en la esquina del Conde).

Las tres son **casas particulares del casco colonial**, y las tres entran al mapa **como marca y ficha, sin
volumen**. La razón es la misma en los tres casos y está medida, no supuesta: ningún plano del catálogo trae
una planta acotada de ninguna de ellas, y ninguna fuente da una altura en metros. Las mediciones, plano por
plano y ventana por ventana, están en
[`casas-coloniales-centro-georreferencia.json`](casas-coloniales-centro-georreferencia.json).

Como no hay hito, el rótulo de cada una queda dentro de su manzana sin nada que lo sostenga. Eso incumple
**R9**
(«Cada nombre en su lugar», [`specs/13-reglas-de-construccion.md`](../specs/13-reglas-de-construccion.md)),
y la excepción queda escrita como límite «hito pendiente» en `specs/reglas/limites-<año>.json`, uno por cada
época en que la marca vive (specs/13 § 2.7, punto 7).

**Dónde cae cada rótulo, medido y no supuesto.** La fórmula «cae sobre casas genéricas» es falsa más veces
de las que parece, así que se midió el punto de cada marca contra los triángulos de techo de **las seis
épocas**, con `tools/cubiertas.mjs`. De las dieciséis parejas marca-época, **siete** caen de verdad sobre una
casa: la del Conde en sus cuatro épocas, la de los Jesuitas en 1911 y 1936, y la de la familia Miranda en
1946. La de los Jesuitas queda a 5,0 m del techo más cercano en 1772, a 18,2 m en 1843 y 1889 (en el corazón
de la manzana) y a 4,6 m en 1946; la de la familia Miranda no cae sobre ninguna casa de 1772 a 1936, pero
queda entre 0,1 y 2,0 m del techo más cercano, y en 1946 sí cae sobre una.

Una corrección, porque la primera versión de este dossier decía otra cosa: llegué a escribir que en 1946 «no
se puede medir, la herramienta de cubiertas solo llega a 1936». **Es falso**, y lo cazó CodeRabbit: el tope
de `tools/cubiertas.mjs` es `ULTIMA_COMPLETA = 1946` y acepta esa época sin problema. Lo que pasaba es que
`fuentes/derivados/epocas/` no traía el archivo de 1946 generado, y di por imposible lo que solo estaba sin
hacer. Se generó y se midió.

## Resumen

| | #381 Casa de los Jesuitas | #379 Casa de la familia Miranda | #380 Casa del Conde de San Javier |
|---|---|---|---|
| Esquinas | de Veroes a Jesuitas | Padre Sierra | El Conde |
| Épocas | 1772 · 1843 · 1889 · 1911 · 1936 · 1946 | 1772 · 1843 · 1889 · 1911 · 1936 · 1946 | 1772 · 1843 · 1889 · 1911 |
| Huella en un plano de época | no | no | **sí: 1889 y 1911** |
| Huella de hoy | sí: OpenStreetMap, y una planta publicada del estado restaurado | no | no |
| Pisos con fuente | sí: «de una sola planta» (Catálogo del IPC) | no (una foto: un piso, *ex silentio*) | no («dos plantas») |
| Altura en metros | no | no | no |
| Imagen de época con licencia establecida | no | no | no |
| Entra al mapa | marca y ficha | marca y ficha | marca y ficha |

## Lo que cambió respecto de lo que decían los issues

1. **El #380 sí tiene huella, y no estaba en el issue.** Los planos de Mestre (1889, n.º 12) y de Razetti
   (1911, n.º 8) dibujan la masa del edificio en el ángulo noreste de la esquina del Conde. Medidas sobre los
   planos calzados: **1.328 m² (45,1 × 38,6 m)** en 1889 y **999 m² (39,5 × 28,5 m)** en 1911, con los centros
   a **4,7 m** uno del otro, muy por debajo del p90 del calce de cada plano (12,9 y 12,0 m). Los dos planos
   dibujan el mismo edificio, y cae donde el decreto del 19-12-1934 pone la casona: el ángulo noreste.
   **Aun así no se modela**, porque no hay ninguna altura en metros, ninguna planta acotada y ninguna imagen
   con licencia. La huella queda registrada para quien pueda cerrarla.
2. **El #380 no debe aparecer en 1936.** El issue lo daba por «dudoso». La evidencia converge en que no:
   el decreto del 19-12-1934 manda construir el «Palacio de Agricultura» sobre un inmueble **ya nacional** en
   ese ángulo; la Fundación Arquitectura y Ciudad sitúa la demolición de la casona como **la primera fase** de
   unas obras que van de 1935 a 1938; y el plano DCN de **marzo de 1936** ya rotula ese ángulo «MIN. DE
   EDUCACION». El único «1936» para la demolición es el de Paiva, la fuente más débil de todas. Lo que **no**
   decide nada por sí solo es el dibujo del plano de 1936: el rectángulo rayado que hay ahí mide unos 843 m²
   leídos a ojo, y el rótulo nombra al ministerio, no al inmueble, así que del plano no se puede saber si es
   la casona o el edificio nuevo. Quien decide es la cadena documental. Así que la marca **muere en 1936**.
   Ninguna fuente da el mes ni el día de la demolición: eso queda dicho en las dudas.
3. **El ángulo del #379 ya no sale de un comentario de blog.** Lo fija **Manuel Landaeta Rosales, «La antigua
   Calle del Comercio de Caracas» (1907)**, folleto en dominio público. La palabra «suroeste» no está escrita
   ahí: es derivación del recorrido del texto, y así se dice.
4. **El #379 no afirma que Miranda naciera allí.** Las fuentes lo discuten (Carlos F. Duarte dice que sí,
   Tomás Polanco Alcántara que fue en la esquina del Hoyo), y la placa que la casa llevaba en los años veinte
   se apoyaba en un autor que además erraba la fecha de nacimiento. Se llama «casa de la familia Miranda».
5. **El #381 sí tiene planta publicada, y aun así no se modela.** La Guía de arquitectura y paisaje publica una
   planta con barra de escala y norte, y OpenStreetMap trae el polígono del edificio. Pero las dos son del
   **estado de hoy**: la casa se restauró entre 1997 y 2001, y antes de eso Ascanio Negretti la había
   **partido en dos casas en 1871**, que los Mendoza volvieron a unir a partir de 1903. Dibujar ese contorno
   en 1772, en 1843 o en 1889 sería un anacronismo, no una reconstrucción. Y la planta de la Guía lleva «©
   Iván González Viso, Federico Vegas, María Isabel Peña», sin licencia libre.
6. **El #381 ya tiene número de pisos: una sola planta.** El issue lo daba por no verificado. El Catálogo del
   Patrimonio Cultural Venezolano (Municipio Libertador, *Lo Construido*, p. 149) dice «de una sola planta».
7. **La confusión del #381 queda resuelta: son dos casas enfrentadas.** La que elbibliote llama «Casa José
   Martí», en el n.º 31 y de Juana Aristiguieta, está en la **acera oeste**; la Casa de los Jesuitas, en los
   n.º 22 y 24, en la **acera este**. No es la misma casa.
8. **La Junta Suprema de 1810 no se le atribuye al #380.** Paiva y la cadena de blogs que lo copian dicen que
   se instaló allí el 20 de abril de 1810; el Diccionario de Historia de Venezuela sitúa el acta del 19 de
   abril «en la sala del Cabildo Municipal de Caracas» y fecha la designación de la Junta el 25 de abril sin
   nombrar edificio. Lo que sí está documentado en esa casa es **la instalación del Primer Congreso, el 2 de
   marzo de 1811**, que además se mudó enseguida.

## Hallazgo lateral, para otro issue

El plano DCN de 1936 rotula «MIN. DE EDUCACION» el ángulo noreste de la esquina del Conde, y el de 1946 (hoja
de 1950) no dibuja nada ahí. **El Palacio de Educación Nacional de 1935-1938 —hoy Biblioteca Metropolitana
Simón Rodríguez, Monumento Histórico Nacional desde 1980— no tiene hito ni marca en el mapa**, aunque su
rectángulo rayado está medido en este dossier. No entra en esta tanda.

---

## #380 · Casa del Conde de San Javier

### Dónde está

Ángulo **noreste** de la esquina del Conde, dentro de la manzana `U1772-0205` (15.366 m²), cuyo vértice
suroeste es la esquina misma. Tres fuentes independientes lo dicen:

| Fuente | Cita | Enlace |
|---|---|---|
| Decreto del 19-12-1934, transcrito de la Memoria del Ministerio de Relaciones Interiores de 1935 | «en el inmueble de propiedad nacional situado en la Parroquia Catedral de esta ciudad, en el ángulo Noreste de la esquina de El Conde, formada por la intersección de la Avenida Oeste y la calle Norte 4» | <http://juanvicentegomezpresidente.blogspot.com/2017/07/> |
| Wikipedia en español, «Palacio de Educación Nacional» | «La parcela noreste de la esquina, en la que se encontraba la casa de este último, fue la designada para construir el nuevo edificio, por lo que tuvo que ser demolida» | <https://es.wikipedia.org/wiki/Palacio_de_Educaci%C3%B3n_Nacional> |
| Fundación Arquitectura y Ciudad, 13-3-2022 | «ocupó la casa situada justo en la parte noreste de la esquina en 1736» | <https://fundaayc.com/2022/03/13/sabia-usted-79/> |

**Ojo:** el texto del decreto se leyó en una transcripción de blog que dice copiarlo de la Memoria de 1935.
**No se cotejó con la Memoria ni con la Gaceta Oficial.** El detalle catastral y la cita de la Memoria lo
hacen verosímil, pero no es una lectura del original.

No confundir con los vecinos: la casa del **Conde de La Granja** estaba en el ángulo sureste (derribada hacia
1925), y la de los **Condes de Tovar**, hacia Carmelitas, es la del actual edificio de Correos, que ya tiene
su propio hito (`correos`, #255).

### La huella medida

| Plano | Qué dibuja | Área | Rectángulo | Centro (px del mosaico de 1936) |
|---|---|---:|---|---|
| Mestre, 1889 | n.º 12 «M.rio de Fomento Imprenta nacional» | 1.328 m² | 45,1 × 38,6 m | 8697,9 · 6633,1 |
| Razetti, 1911 | n.º 8 «Ministerio de Fomento (Imprenta Nacional) esquina del Conde» | 999 m² | 39,5 × 28,5 m | 8690,2 · 6627,6 |
| DCN, 1936 | rectángulo rayado «MIN. DE EDUCACION» | ~843 m² | ~30 m de lado, casi cuadrado | — |

Los dos primeros centros distan **4,7 m** —recalculado de los centros de la tabla: 7,7 px en x y 5,5 px
en y, a 0,5 m por píxel— y los dos salen de detección de color, así que son firmes. El de 1936
está leído a ojo sobre una rejilla, con unos 2 px de error por vértice: la detección automática no sirve ahí,
porque el rayado no es una mancha maciza y se traga el contorno de la manzana y el rótulo. **Del plano solo no se
puede decidir si el rectángulo de 1936 es la casona o el edificio nuevo**: el rótulo nombra al ministerio, no al
inmueble, y la diferencia de tamaño cabe dentro del error de las tres lecturas. Lo que decide que la casona no
llega a 1936 es la cadena documental, no esta medida.

Dónde **no** hay huella: el Exacto mapa de 1772 pinta las manzanas macizas de rojo y el facsímil de Jesurún
de 1843 es un grabado rayado de manzanas; ninguno de los dos separa edificios. La hoja de 1950 (época de
1946) no dibuja edificios en esta manzana.

El plano pictórico de Ramón Sosa B. de 1935 («Plano de Caracas monumental») rotula «M. Educación Nacional»
junto a esta esquina **pero no dibuja ningún alzado ahí**, mientras que sí dibuja los de «M. Fomento», «M. de
Hacienda» y «Correos». Es un **argumento de ausencia, no una prueba**: un caserón colonial no era
«monumental» para ese plano.

### Cronología

| Fecha | Qué pasó | Fuente | Certeza |
|---|---|---|---|
| 11-2-1732 | Se crea el título de Conde de San Javier a favor de Antonio Pacheco de Tovar | [Wikipedia, Condado de San Javier](https://es.wikipedia.org/wiki/Condado_de_San_Javier) | media (sin nota al pie) |
| 1736 | Se construye la casa, «una de las pocas viviendas de dos plantas del centro» | [fundaayc, 15-12-2024](https://fundaayc.com/2024/12/15/sabia-usted-127/) | media |
| 2-3-1811 | Se instala allí el Primer Congreso, y se muda enseguida a la capilla del Seminario | [Diccionario de Historia de Venezuela, «Congreso de 1811», Manuel Pérez Vila](https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/congreso-de-1811/) | **alta** |
| 20-4-1810 | *(atribuido)* Se instala allí la Junta Suprema | [Paiva](https://carmelopaiva.com/caracascompleto.htm) y la cadena de blogs que lo copia | **baja: contradicha** |
| s. XIX, sin fecha | El Ministerio de Fomento ocupa la parte alta y la Imprenta Nacional la baja | [Paiva](https://carmelopaiva.com/caracascompleto.htm), y las leyendas de 1889 y 1911 | media (los planos lo confirman, la atribución a la casona no) |
| 1877-1878 | Litografía de Henrique Neun que la retrata | [fundaayc, 15-12-2024](https://fundaayc.com/2024/12/15/sabia-usted-127/) | media-alta (pie de foto) |
| 19-12-1934 | Decreto del «Palacio de Agricultura» sobre esa parcela, ya nacional | transcripción de la Memoria del MRI de 1935 | media-alta (sin cotejar el original) |
| 1934 | La demolición queda «aprobada por decreto» | [fundaayc, 15-12-2024](https://fundaayc.com/2024/12/15/sabia-usted-127/) | media-alta |
| 1935 | Empiezan las obras; la demolición de la casona es la primera fase | [fundaayc, 15-12-2024](https://fundaayc.com/2024/12/15/sabia-usted-127/) | media-alta |
| 1938 | Se termina e inaugura el Palacio de Educación Nacional | [fundaayc, 7-10-2016](https://fundaayc.com/2016/10/07/1938-palacio-de-educacion-nacional/) | alta |
| 10-1-1980 | Monumento Histórico Nacional (Gaceta Oficial n.º 31.900) | Catálogo del Patrimonio Cultural Venezolano, Municipio Libertador, p. 80 | alta (leído en transcripción) |

### Forma

- **Dos plantas**, y era excepcional en el centro: «una de las pocas viviendas de dos plantas del centro en
  1736» ([fundaayc](https://fundaayc.com/2024/12/15/sabia-usted-127/)). Concuerda con el «parte alta / parte
  baja» de Paiva.
- **Portada señorial con escudo**: «La señorial portada de la casa del Conde de San Javier (c.1930)», pie de
  una fotografía reproducida por fundaayc.
- **Medidas en metros: ninguna.** Ni frente, ni fondo, ni altura, ni número de patios.
- **Planta a escala, plano de parcelas o grabado acotado: ninguno.** Se buscó en guiaccs, fundaayc, el
  Catálogo del IPC, Wikimedia Commons y archive.org. Las únicas plantas publicadas son las del edificio de
  1938.

### Referencias visuales

| Qué | Dónde | Autoría declarada | Licencia declarada |
|---|---|---|---|
| Litografía que la retrata, vista de calle | reproducida en [fundaayc, 15-12-2024](https://fundaayc.com/2024/12/15/sabia-usted-127/) | «1877-1878. Litografía de Henrique Neun», del *Álbum de Caracas y Venezuela* | **ninguna**; no está en Wikimedia Commons ni en archive.org |
| Foto de la portada con el escudo, b/n | ídem y [fundaayc, 13-3-2022](https://fundaayc.com/2022/03/13/sabia-usted-79/) | «(c.1930)», autor no identificado | **ninguna**; la procedencia que declara fundaayc es un pin de Pinterest |

Ninguna de las dos se usó ni se copió al repositorio. Las pinturas de Juan Lovera sobre el 19 de abril de
1810 **no retratan esta casa**: son escenas del tumulto en la plaza mayor, pintadas veinticinco años después.

Las tres frases de esa página se cotejaron una por una contra el texto publicado: «una de las pocas viviendas
de dos plantas del centro en 1736», «la demolición aprobada por decreto en 1934», «El inicio de las obras que
abarcaron de 1935 a 1938» y «la demolición de la casona colonial del Conde de San Javier». La página **no
declara licencia** de sus imágenes: solo una sección de procedencia.

### Contradicciones que quedan abiertas

- **La fecha de la demolición.** 1935 (fundaayc, por el inicio de las obras) · 1936 (Paiva) · «posteriormente»
  sin año (Catálogo del IPC) · «años después» sin año (viajarycelebrar). **Ninguna da mes ni día.**
- fundaayc atribuye entre comillas a viajarycelebrar un «demolida en 1935» que **el original no dice**: el
  original dice «demolida años después». Quien cite «1935» tiene que citar a fundaayc, no a viajarycelebrar.
- 1732 (el conde ya vivía allí, según un blog) contra 1736 (año en que se termina de construir).
- Nombre del primer conde: «Antonio Pacheco de Tovar» contra «José Antonio Pacheco y Rodríguez del Toro».
  Fechas vitales: no encontradas en fuente fiable.
- La Imprenta Nacional: en diciembre de 1934 ya estaba en la esquina de Llaguno, según otro decreto del mismo
  día. **No hay fecha de la mudanza.**

### Qué haría falta para modelarla

1. Una altura en metros o un número de pisos con fuente de archivo.
2. Una planta acotada o un plano de parcelas de la manzana `U1772-0205`.
3. Un ejemplar con licencia declarada de la litografía de Neun (hay un facsímil del INCIBA de 1968; habría
   que localizar el *Álbum de Caracas y Venezuela* en una institución).
4. Para cerrar la fecha de la demolición: la Memoria del Ministerio de Obras Públicas de 1935 y 1936, la
   Gaceta Oficial del decreto, o la prensa caraqueña de 1935.

---

## #379 · Casa de la familia Miranda, en Padre Sierra

### Dónde está

Ángulo **suroeste** del cruce de Padre Sierra, sobre la acera **oeste** de la antigua Calle del Comercio (hoy
Norte 4 y Sur 4), dentro de la manzana `U1772-0054` (15.886 m²), cuyo vértice noreste está a 5,8 m de la
esquina.

La fuente del lado es **Manuel Landaeta Rosales, «La antigua Calle del Comercio de Caracas», Caracas, Tip.
Herrera Irigoyen & Cía., 1907**, 32 pp., digitalizado y **en dominio público**
([archive.org](https://archive.org/details/laantiguacallede00land); en
[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:La_antigua_Calle_del_Comercio_de_Caracas_(IA_laantiguacallede00land).pdf)
con la plantilla «This work is in the public domain in the United States because it was published (or
registered with the U.S. Copyright Office) before January 1, 1931»).

En la cuadra «Del Padre Sierra á la Bolsa» dice:

> «En la casa donde hoy está el almacén de Blohm y C! nació el 9 de junio de 1756 el ilustre Francisco de
> Miranda, trece años antes de que su padre don Sebastián de Miranda que vivía en aquella casa, tuviera el
> pleito con los mantuanos de Caracas, a quienes el Rey de España, les mandó guardar perpetuo silencio por
> este odioso asunto en 1772. En esta casa hubo posada en años atrás, y grandes almacenes hasta el presente.
> **En la casa que sigue al Sur**, hubo botica en 1759…»

y, de la misma cuadra:

> «**En la acera izquierda donde están el Palacio Federal y El Capitolio**, estuvo el Convento de las
> Concepciones, fundado en 1637, hasta que se demolió para levantar aquellos Palacios de 1872 a 1876…»

El folleto entero se leyó en el texto que publica archive.org, no en un resumen: el capítulo «Del Padre
Sierra á la Bolsa» empieza por la casa de Miranda, sigue «En la casa que sigue al Sur…» cinco veces, cierra
con «Al final de la acera derecha, está una gran casa…» y solo entonces pasa a «En la acera izquierda donde
están el Palacio Federal y El Capitolio…». El capítulo anterior, «Del Conde al Padre Sierra», deja además
claro que la casa del propio Padre Sierra, «que dio nombre á la esquina», es otro inmueble.

**Derivación, no cita:** Landaeta recorre la calle de norte a sur y enumera primero la acera derecha y
después la izquierda. Si la izquierda de esa cuadra es la del Capitolio (el este), la derecha es el oeste; y
la casa de Miranda abre esa acera, con las demás «al Sur». De ahí sale el ángulo suroeste. **La palabra
«suroeste» no está en el folleto.** Coincide con el pie impreso de la fotografía del pin («La fachada norte
de la construcción») y con tres comentarios de blog, que no son fuente documental. Un cuarto comentario la
pone en la esquina de la Marrón, sin apoyo en ninguna otra fuente.

### Dónde se buscó la huella y no está

| Plano | Ventana mirada | Qué hay |
|---|---|---|
| 1772, Exacto mapa | x 8450–8730 · y 6760–6980 | los cuatro cuadrantes del cruce, macizos de rojo, sin una línea interior |
| 1843, Jesurún | misma | grabado rayado de manzanas, sin edificios |
| 1889, Mestre | misma | el único relleno es el n.º 2 (Capitolio), al sureste; los otros tres cuadrantes, en el color liso del papel |
| 1911, Razetti | misma | la única mancha roja es la del n.º 2 (Capitolio); los otros tres cuadrantes, gris de manzana privada |
| 1936, DCN | misma | el ángulo noreste y los dos del oeste salen en el color liso del edificado, sin una línea de parcela ni de patio; lo único dibujado del cruce es el Palacio Federal, rayado, al sureste |
| 1946, hoja de 1950 | — | no dibuja parcelas en el casco |

### Cronología

| Fecha | Qué pasó | Fuente | Certeza |
|---|---|---|---|
| 1759 | En la casa vivía don Fernando Mejías; la familia Miranda se instala ese año | [blog de las esquinas, 2015](http://conociendolasesquinasdecaracas.blogspot.com/2015/04/esquina-del-padre-sierra-y-su.html); [fundaayc](https://fundaayc.com/2025/03/29/1957-edificio-miranda/) | media (el apellido Mejías lo confirma Robertson) |
| 1759-1771 | Francisco de Miranda vive allí, de los nueve a los veintiún años | [fundaayc](https://fundaayc.com/2025/03/29/1957-edificio-miranda/) | media-alta |
| 1762 | Sebastián de Miranda paga 5.000 pesos a los herederos de Fernando Mejías «for the house that had been serving him as a residence» | [Robertson, *The Life of Miranda*, 1929, cap. I](https://penelope.uchicago.edu/Thayer/E/Gazetteer/People/Francisco_de_Miranda/ROBMIR/1*.html), que cita a Landaeta Rosales en *La Nación*, 28-10-1910 | **alta** |
| 25-1-1771 | Miranda zarpa de La Guaira | [Ildefonso Leal, Boletín de la ANH, vol. 89, n.º 354, 2006, p. 27](https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/2006/vol89/no354/3.pdf) | alta |
| 1772 | El Rey manda «guardar perpetuo silencio» en el pleito de Sebastián de Miranda con los mantuanos | [Landaeta Rosales, 1907](https://archive.org/details/laantiguacallede00land) | alta |
| 1782 | Vive allí Micaela Miranda, hermana de Francisco, casada con Diego Mateo Rodríguez, que convierte la casa «en una lujosa y hermosa mansión tanto por su fachada como por su decoración y mobiliario» | Carlos F. Duarte, vía [Leal, 2006, p. 28](https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/2006/vol89/no354/3.pdf) | media-alta |
| 1-6-1791 | Muere el padre de Miranda en Caracas | [Leal, 2006](https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/2006/vol89/no354/3.pdf) | alta |
| 1872-1876 | Se demuele el convento de las Concepciones, enfrente, para el Palacio Federal y el Capitolio | [Landaeta Rosales, 1907](https://archive.org/details/laantiguacallede00land) | alta |
| 1907 | En la casa está «el almacén de Blohm y C!»; antes hubo posada | [Landaeta Rosales, 1907](https://archive.org/details/laantiguacallede00land) | alta (testigo contemporáneo) |
| años 1920 | La casa está en pie, con placa conmemorativa, y se fotografía | [Robertson, 1929, lámina frente a la p. 4](https://penelope.uchicago.edu/Thayer/E/Gazetteer/People/Francisco_de_Miranda/ROBMIR/1*.html) | alta |
| abril de 1948 | Demolición | [fundaayc](https://fundaayc.com/2025/03/29/1957-edificio-miranda/), el pie impreso de otra fotografía y un blog escolar | media-alta: tres fuentes secundarias, ninguna cita una primaria |
| 1957 | Se concluye el Edificio Miranda en el solar | [fundaayc](https://fundaayc.com/2025/03/29/1957-edificio-miranda/) | media-alta |

### Forma

De los textos:

- **Una sola planta** en el cuerpo de la esquina. Landaeta distingue sistemáticamente «casa de alto» y a esta
  **no la llama así**, mientras que sí lo hace con otras de la misma cuadra. Es un argumento *ex silentio*
  sobre un autor que usa el término con regularidad: certeza media-alta.
- Tras la remodelación de Diego Mateo Rodríguez (1782), «una lujosa y hermosa mansión tanto por su fachada
  como por su decoración y mobiliario».
- **Patios: ninguna fuente los menciona.**
- **Medidas en metros: ninguna**, en ninguna de las tres fuentes documentales.

De la fotografía de los años veinte (lectura de la imagen, no cita): casa de esquina **de una sola planta**,
con **chaflán** que lleva la placa a unos tres metros del suelo; **techo de teja de pendiente muy suave con
alero volado** que da la vuelta al chaflán; **ventanas altas enrejadas rematadas con frontón** y **portada de
piedra con frontón labrado**; rieles de tranvía en la calzada. La única cifra en metros que aparece en toda la
investigación («unos 6 m» de altura de la planta baja) es una **estimación a ojo hecha en 2015 sobre esa
fotografía** por el editor del sitio que la reproduce, no una medida histórica.

### Referencias visuales

| Qué | Dónde | Autoría declarada | Licencia declarada |
|---|---|---|---|
| La fotografía de los años 1920, vista de la esquina | lámina frente a la p. 4 de [Robertson, 1929](https://penelope.uchicago.edu/Thayer/E/Gazetteer/People/Francisco_de_Miranda/ROBMIR/1*.html) | «From a recent photograph. Reproduced by courtesy of Señor Vicente Dávila» — **el autor de la foto no está identificado** | el sitio que la reproduce declara dominio público para sus propias páginas; el libro es de 1929. **El estatus en Venezuela no se estableció** |
| El mismo negativo, encuadre más ancho | un pin de Pinterest y [fundaayc](https://fundaayc.com/2025/03/29/1957-edificio-miranda/) | ninguna | **ninguna**; el pin es un escaneo de un libro sin identificar |
| Otra vista, otro negativo (ventana enrejada y portada de madera) | un blog, «Cortesía: Caracas en Retrospectiva» | ninguna | **ninguna** |

**En Wikimedia Commons no hay ninguna foto, grabado ni postal de esta casa ni de la esquina de Padre Sierra**
(comprobado por API en los espacios de nombres de archivo y de categoría). Lo único relacionado que hay allí
es el folleto de Landaeta de 1907. **No se copió ninguna imagen al repositorio.**

### Contradicciones que quedan abiertas

- **¿Nació allí?** Duarte dice que sí; Polanco Alcántara, que fue en la esquina del Hoyo. La placa que la casa
  llevaba en los años veinte decía que sí, pero se apoyaba en Landaeta Rosales, que además daba como fecha de
  nacimiento el 9 de junio de 1756, desmentida por la partida de bautismo (28 de marzo de 1750).
- **La fecha de la demolición**: «abril de 1948» (tres fuentes secundarias) contra «hasta 1948» (Leal) contra
  «en pie hasta la década de 1950» (el pie del libro del pin). Ninguna cita una fuente primaria.
- **El nombre del edificio que la sustituyó**: «Edificio Miranda» de 1957 (fundaayc, con foto) contra
  «edificio Padre Sierra» (dos blogs) contra «un anónimo edificio de apartamentos» (Leal). Entre 1948 y 1957
  hay nueve años sin documentar.
- **Cómo salió la casa de la familia**: vendida por el padre a fines del XVIII, o rematada a su muerte en
  1791, o vendida al yerno. Las tres son incompatibles y ninguna tiene fuente documental.
- El blog de 2015 pone la imprenta de *El Venezolano* en esta misma esquina; Landaeta Rosales, testigo
  contemporáneo, la pone en otra casa de la misma cuadra. Se prefiere Landaeta.

### Qué haría falta para modelarla

1. Un plano de parcelas, un levantamiento o un catastro de la manzana `U1772-0054`.
2. Una medida en metros.
3. Una fotografía con procedencia y licencia establecidas.
4. Pendientes de hemeroteca, sin digitalizar: Landaeta Rosales en *La Nación* del 28-10-1910 y en *El Tiempo*
   del 20-7-1899; y Carlos F. Duarte, *Mobiliario y decoración interior durante el período hispánico
   venezolano* (Armitano, 1995).

---

## #381 · Casa de los Jesuitas, después Casa Mendoza

### Dónde está

**Acera este** del Boulevard del Panteón, entre las esquinas de Veroes y de Jesuitas, dentro de la manzana
`U1772-0096` (15.911 m²). No ocupa ninguna de las dos esquinas: todas las fuentes dicen «**entre** esquinas»,
y son los números 22 (el del sur, el mayor, lado Veroes) y 24 (el del norte, lado Jesuitas).

**Que la calle es esa** está comprobado con el propio repositorio: en el volcado de OpenStreetMap
(`fuentes/derivados/hoy/osm.json`) la vía llamada «Boulevard del Panteón» pasa por los píxeles (9295 · 5772),
(9200 · 6221) y (9156 · 6472) del mosaico de 1936, es decir por las dos esquinas que el plano de ese año
rotula.

**Que la acera es la este** lo sostienen tres líneas independientes:

1. La única fuente que nombra una acera lo dice de la casa de **enfrente**: el Colegio Santa María, hoy Casa
   de Nuestra América «José Martí», era «una casona de amplio frente y una crujía con muros de "fábrica",
   ubicado en la **acera Oeste** de Veroes a Jesuitas»
   ([Alfonso C. Olivares Garcés, 26-7-2020](https://pfgarqubv.wixsite.com/arqubv/post/la-casa-de-nuestram%C3%A9rica-jos%C3%A9-mart%C3%ADen-caracas-venezuela),
   que dice haber dirigido su intervención). Y Paiva dice que el colegio El Salvador del Mundo, que sí estuvo
   en la casa de los jesuitas, tenía «**enfrente del cual**» al Santa María.
2. En OpenStreetMap la «Casa de Estudios Históricos Lorenzo Mendoza» (way 222642367) cae en el píxel
   9263,4 · 6329,6, **al este** del eje de la calle, mientras que la «Casa de Martí» (way 222642377,
   9115,8 · 6327,0) y la «Casa de las Primeras Letras Simón Rodríguez» (way 279828447, 9111,9 · 6355,2) caen
   **al oeste**, justo donde Olivares pone el Santa María.
3. En la planta publicada por la Guía de arquitectura, con el norte hacia arriba, el único muro con hilera de
   ventanas es el del borde oeste: la fachada mira al oeste, o sea que la casa está en la acera este.

**Un pin descartado.** La ficha de IAM Venezuela lleva embebido un mapa de Google con un marcador «Casa
Mendoza» en lat 10,508290 · lon −66,915701. Pasado a píxeles del mosaico con `tools/geo/geo1936.py` da
8735 · 6333: a **219 m al oeste del eje del Boulevard del Panteón**, medidos perpendicularmente al
eje, encima de la Avenida Norte 4. Es un marcador de iframe, no un
levantamiento, y no se usó. El método se comprobó antes con la Plaza Bolívar: el píxel 8968,2 · 6839 devuelve
10,506000 · −66,914640, que es la plaza de verdad.

### La huella: hay dos, y las dos son de hoy

| Qué | Medida | Licencia |
|---|---|---|
| Polígono de OpenStreetMap (way 222642367) | 2.257 m², bbox 76,7 × 44,4 m, **frente de 28,4 m** sobre el Boulevard del Panteón | © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright) |
| Planta publicada por la Guía de arquitectura y paisaje, con barra de escala y norte | ~26 m de frente, ~29 m de fondo del cuerpo construido, solar en L que se ensancha a ~33 m | «© Iván González Viso, Federico Vegas, María Isabel Peña». **Sin licencia libre** |

Las dos concuerdan en el frente (28,4 m contra ~26 m), lo que da confianza en las dos. Pero **las dos son el
edificio de hoy**: restaurado entre 1997 y 2001, con las dos casas ya unidas. En 1889 eran **dos casas
separadas** (Negretti las partió en 1871) y en 1911 la unión apenas empezaba. Por eso ninguna sirve como
huella de ninguna de las seis épocas, y por eso no se modela.

### Dónde se buscó la huella de época y no está

| Plano | Ventana mirada | Qué hay |
|---|---|---|
| 1772, Exacto mapa | x 9050–9330 · y 6180–6560 | manzanas macizas, sin edificios |
| 1843, Jesurún | misma | grabado rayado de manzanas |
| 1889, Mestre | misma | las dos manzanas del tramo salen en el color liso del papel; el único relleno de la ventana es el n.º 35 (Teatro Caracas), ya fuera del tramo |
| 1911, Razetti | misma | del lado oeste, el rótulo «CAPILLA» y el n.º 21; del lado este, entre Veroes y Jesuitas, ninguna mancha roja: Razetti no traza los edificios privados |
| 1936, DCN | misma, en `mosaico.tif` y en `mosaico-costura.tif` | la costura del mosaico pasa por x 9240 y borra una franja, pero el tramo queda a su oeste y se lee entero. La manzana del este sale maciza, sin líneas de parcela; la del oeste tiene una figura blanca en peine (suelo sin edificar) junto a la esquina de Jesuitas, que no identifica ninguna casa |
| 1946, hoja de 1950 | — | no dibuja parcelas en el casco |

### Cronología

| Fecha | Qué pasó | Fuente | Certeza |
|---|---|---|---|
| 1761 | Los jesuitas empiezan la construcción como colegio y residencia | [IAM Venezuela](https://iamvenezuela.org/2016/12/casa-de-estudio-de-la-historia-de-venezuela-lorenzo-a-mendoza-quintero/), [Guía de arquitectura](https://guiaccs.com/obras/casa-de-estudio-de-la-historia-de-venezuela-lorenzo-a-mendoza-quintero/), [ICOMOS Venezuela](http://icomosdevenezuela.blogspot.com/2023/04/18-de-abril-de-2023-dia-internacional.html), Fundación Empresas Polar | **alta** (1762 lo dice solo Paiva) |
| 1767 | Carlos III expulsa a los jesuitas; la casa deja de ser colegio | IAM | alta |
| **1771-1777** | **Sede del Batallón de Veteranos de Caracas** | IAM, Guía de arquitectura, ICOMOS, Fundación Polar | **alta**. Es el uso de la época de 1772 |
| 1793-1816 | Renta del Tabaco | IAM, ICOMOS, elbibliote | media-alta (la Guía y Polar no la mencionan) |
| 1810-1818 **o** 1817-1818 | Real Casa de la Moneda, de donde el apodo «el Cuño» | Guía y Polar dan 1810-1818; IAM, ICOMOS y elbibliote, 1817-1818 | media, **contradicción sin resolver** |
| 1849-1859 | Colegio El Salvador del Mundo, de Juan Vicente González | IAM, Guía, ICOMOS, Polar, elbibliote | alta |
| 1859 | Colegio Santa María, de Agustín Aveledo | IAM y cuatro más | media: Paiva y Olivares lo ponen **enfrente** |
| **1871** | **Ascanio Negretti compra y parte la casa en dos** | IAM, citando la exposición permanente de la casa | media-alta. En 1889 eran dos casas |
| 1893 | Lorenzo Mendoza Buroz compra la n.º 22, la mayor | IAM | alta |
| 1903 | Isabel Martínez de Mendoza compra la n.º 24 y empieza el proceso de unir las dos | IAM, ICOMOS, Guía | alta. En 1911 la unión apenas empezaba |
| años 1930 | Reformas neobarrocas en las dependencias de servicio, al gusto de los proyectos de Manuel Mujica Millán | IAM | media-alta. Es el estado de 1936 |
| años 1940 | «su momento de máximo esplendor»; en 1941 se aloja allí el presidente colombiano Eduardo Santos | IAM | media. En 1946 era casa de habitación en uso |
| hasta mediados de los 1950 | Residencia de los Mendoza | IAM | media-alta |
| 1997-2001 | Restauración de la Fundación Empresas Polar, arq. Luis Guillermo Marcano con el IDEC | ICOMOS, IAM | media-alta |
| 2001 | Reabre como casa de estudio, biblioteca y museo | IAM, Guía | alta |

**Hueco documental: 1843.** Entre la Casa de la Moneda (hasta 1818) y El Salvador del Mundo (1849) no hay uso
documentado. IAM solo dice que «hasta finales del siglo XIX, la casa funcionó alternativamente como
residencia particular y como sede de diversas instituciones».

### Forma

- **Una sola planta**, con fuente: «Ejemplo notable de la arquitectura doméstica caraqueña del siglo XIX, **de
  una sola planta** que emplea en su lenguaje formal elementos del estilo clásico. Sus espacios se organizan
  alrededor de un patio central… y cuenta con un zaguán y un patio de fondo. […] Se observan a su vez cinco
  ventanas de iguales proporciones, con repisas voladas y rejas de hierro muy elaboradas. Toda la fachada
  remata en una cornisa que la recorre a todo lo largo» (Catálogo del Patrimonio Cultural Venezolano,
  Municipio Libertador, *Lo Construido*, p. 149; la página se leyó en el PDF del propio catálogo, no en una
  transcripción de tercero).
- «Se organiza a partir de un primer cuerpo de diez habitaciones y un patio interior, de grandes arcadas, con
  una pileta central… El patio posterior alberga un cuidado parque con dos antiguos chaguaramos» (Guía de
  arquitectura y paisaje). Es la forma **actual restaurada**.
- «Ambas casas tienen patio interior rodeado por corredores; la principal central y la del lado norte,
  lateral, compartiendo entre ambas un traspatio» (ICOMOS).
- **Medidas en metros publicadas: ninguna del edificio.** La única cifra en texto es la del pozo, «de siete
  metros de profundidad» (Guía) o «más de siete metros» (IAM), contra «un foso de 10 m» (elbibliote).

### Referencias visuales

| Qué | Dónde | Autoría | Licencia |
|---|---|---|---|
| Tres fotografías **actuales** | Wikimedia Commons | Guillermo Ramos Flamerich (2008); Mitchell Maniglia (2017, dos) | CC BY 2.5 la primera; CC BY-SA 4.0 las dos de 2017 |
| Planta a escala y foto del patio | [Guía de arquitectura y paisaje](https://guiaccs.com/obras/casa-de-estudio-de-la-historia-de-venezuela-lorenzo-a-mendoza-quintero/) | «© Iván González Viso, Federico Vegas, María Isabel Peña» | **ninguna libre** |
| Dos fotografías (fachada y patio) | Catálogo del IPC, p. 149 | sin crédito | **ninguna** |
| Diez fotografías | IAM Venezuela | «Foto: Mayerling Zapata López» | **ninguna** |

**No hay ninguna fotografía, grabado ni postal de época** (1772-1946) de esta casa: se buscó en Wikimedia
Commons (por API y por búsqueda de medios), en la Guía, en IAM, en la Fundación Arquitectura y Ciudad y en el
Catálogo del IPC. Quedan sin consultar, por no tener búsqueda pública accesible, la Fundación Boulton, el
Archivo Fotografía Urbana y la Biblioteca Nacional de Venezuela. **No se copió ninguna imagen al
repositorio.**

### Contradicciones que quedan abiertas

- 1761 (cinco fuentes, incluida la dueña) contra 1762 (solo Paiva).
- Real Casa de la Moneda: 1810-1818 (la Guía y la propia Fundación Polar) contra 1817-1818 (IAM, ICOMOS,
  elbibliote). Las dos cadenas se remontan a Polar.
- Colegio Santa María en 1859: cinco fuentes lo ponen dentro de esta casa; Paiva y Olivares, enfrente.
- Renta del Tabaco: IAM, ICOMOS y elbibliote la ponen aquí entre 1793 y 1816; Paiva pone «la Tercera, o
  Factoría del Tabaco» en la esquina de Jesuitas como un inmueble distinto, destruido por el terremoto de 1812.
- El Catálogo del IPC data el lenguaje arquitectónico en el **siglo XIX**, mientras todas las demás fuentes
  datan la fábrica en 1761.
- Los números: 22 y 24 en casi todas las fuentes, «22 y 53» en el Catálogo del IPC. Comprobado en el PDF
  original del Catálogo, p. 149: dice literalmente «nº 22 y 53», así que no es una errata de transcripción.
- El nombre de la calle: «Boulevard Panteón» en la Guía de arquitectura y en IAM Venezuela, «Bulevar Simón
  Bolívar» en el Catálogo del IPC y «Boulevard del Panteón» en OpenStreetMap, que es el nombre con el que se
  comprobó que la vía pasa por las dos esquinas.
- La remodelación «de los años 1870» aparece solo en el pie de una figura indexada por un buscador, en una
  página que no se pudo abrir: **no verificada**.

### Qué haría falta para modelarla

1. Una planta o un levantamiento **anterior** a la restauración de 1997-2001, y mejor aún anterior a la unión
   de las dos casas. El informe de restauración del IDEC y del arquitecto Luis Guillermo Marcano debería
   tenerlo; no está en línea.
2. Una altura en metros. «De una sola planta» es el dato más firme, pero no es una cota.
3. Saber qué parte del edificio de hoy es cada una de las dos casas que Negretti separó en 1871.
4. Una imagen de época.
