# Los cruces restantes del Guaire: El Paraíso, Bolívar, San Agustín, Mohedano y Lara

Avance de [#272](https://github.com/grunch/caracas/issues/272). Cierra el inventario de marcas: con este paso, cada
puente del Guaire que rotulan los planos de 1911, 1936 y 1946 dentro de la hoja tiene su marca, su ficha por época y su
calce en [`puentes-guaire-calce.json`](puentes-guaire-calce.json). **No instala ningún modelo**: el estudio de
Miraflores (`grunch/miraflores`, `docs/puentes-guaire/README.md`) no trae ninguno de estos cinco, y ninguna fuente
consultada da su forma con medidas. La ficha de cada uno lo dice en su texto visible.

Los datos viven en `src/puentes-restantes-datos.js`, con el formato de `src/puentes-cruces-datos.js`. La marca nombra
**el cruce**; el nombre es el rótulo del plano de su época.

## Cronología por época

| Época | El Paraíso (Sur 12) | Bolívar | San Agustín (Sur 11) | Mohedano | Lara |
|---|---|---|---|---|---|
| 1772–1889 | Sin marca | Sin marca | Sin marca | Sin marca | Sin marca |
| 1911 | «El Paraíso», n.º V de Razetti. Armadura ferroviaria de 1895, poco más de 24 m | No existe (1933) | El plano no dibuja puente | El plano no dibuja puente | El plano no dibuja puente |
| 1936 | «Puente Paraíso», símbolo de armadura (no a escala) | «Puente Bolívar», arco metálico de 50 m de 1933 | Dibujado sin rótulo (marca «Puente de San Agustín», descriptiva); puente de concreto de 1933 | «Puente Mohedano», símbolo con estribos | «Puente Lara», en la avenida del Trabajo |
| 1946 | «Puente Paraíso»: estructura sin resolver | «Puente Bolívar» | «Puente Sn. Agustín» | «Puente Mohedano», calzada más ancha y 4 m al oeste | «Puente Lara», en la avenida Santander |

## Decisiones

- **El Paraíso se llama como lo rotula cada plano**: «Puente El Paraíso» en 1911 (leyenda de Razetti, «V El Paraíso
  (S 12)») y «Puente Paraíso» en 1936 y 1946. No se adelanta el nombre de 1936 a 1911.
- **Bolívar no se llama Los Leones.** Es el nombre popular (Silva Contreras, p. 40) y ningún plano de la línea de
  tiempo lo rotula así. Queda en `dudas`.
- **San Agustín toma el nombre del plano de 1946.** El de 1936 dibuja el cruce sin rótulo; la ficha lo dice. Desde
  cuándo hay paso no se resuelve: Silva Contreras documenta el proyecto de Sanabria (Memoria 1932) y la estructura
  (Memoria 1933); FAC dice que Razetti 1929 ya muestra un puente ahí, pero ese plano no está en el catálogo.
- **Mohedano sigue al plano de 1936, no a FAC.** El plano DCN, fotografiado en marzo de 1936, lo dibuja con estribos y
  lo rotula; FAC lo fecha en 1940 y dice que el plano de Sosa de 1936 no lo trae. Manda el plano de la época para la
  presencia; la fecha de 1940 va como contradicción sin resolver, también en el registro vial (`puente:mohedano`,
  1936, con la página de FAC como fuente secundaria). Compatible con una obra nueva, pero no lo prueba: en 1946 la
  calzada es 6 m más ancha y su eje queda 4,2 m al oeste (calce de 2 m de error).
- **Lara: solo los rótulos.** Ninguna fuente consultada lo nombra. La hipótesis del informe documental de #272 (que
  sea el «Puente Gómez» de 1925 renombrado tras 1935) va escrita como hipótesis sin verificar.
- **Ningún modelo.** Sin estudio en Miraflores y sin forma documentada no se dibuja nada; tampoco se reserva vacío.

## Calce

Método en [`puentes-guaire-calce.json`](puentes-guaire-calce.json) (`metodo.restantes`). Además de los recortes con
rejilla, se leyeron los bordes de cada calzada fila por fila (mínimos de luminancia) en 1936 y 1946, y el agua se
muestreó sobre paralelas al eje a 10, 15 y 20 m de cada lado, porque bajo el símbolo del puente el plano no pinta el
río: la franja sobre el eje se interpola (±3 m). Las cabezas solo se leen donde el plano las dibuja.

| Cruce | Centro (mosaico) | Eje | Cabezas | Cauce de 1936 sobre el eje | Cota | Error |
|---|---|---|---|---|---|---|
| El Paraíso | (6985,5, 9281), centro del símbolo de 1936 | (−0,224, 0,975) | Del símbolo: norte (6994, 9244), sur (6977, 9318); 38 m | y = 9258–9286: 14 m | 878,7 m | 1 m de través; 7 m a lo largo (el símbolo no está a escala) |
| Bolívar | (1447,75, 12110), medio del río sobre el eje | (0,371, 0,928) | Sin medir | y = 12093–12127: 17 m al sesgo | 892,6 m | 3 m |
| San Agustín | (10444, 9280), medio del río | (−0,221, 0,975) | Sin medir | y = 9271–9289: 9 m | 869,9 m | 3 m |
| Mohedano | (12316,75, 8902,5), medio entre estribos | (−0,202, 0,979) | De los estribos de 1936: norte (12325,5, 8860), sur (12308, 8945); 43,4 m | y = 8896–8918: 11 m | 865,8 m | 3 m |
| Lara | (4438, 10140), medio del río | (0,403, 0,916) | Sin medir | y = 10132–10148: 8 m | 882,8 m | 4 m |

- **Paraíso, 1911.** Los pedestales de Razetti caen a 4,2 m al norte y 1,7 m al oeste del centro de 1936, con GCP a 79
  y 109 m: acá el plano de 1911 sí coincide, al revés que en Dolores (78 m). El símbolo mide 39,5 m sobre el calce y
  abarca los accesos.
- **Paraíso, 1936.** El símbolo cruzado mide 38 m y la abertura documentada de la armadura de 1895 es de «poco más de
  24 metros» (Silva Contreras, p. 36): el símbolo no está a escala, como ya se vio en Dolores (43,6 m por 60 m). Se
  usa para el lugar, no como largo.
- **Mohedano, 1936.** Al norte, el terraplén de bordes dobles termina con un tope transversal en cada trazo
  (y = 8860); al sur los trazos se abren en aletas (y = 8945). Si el tope del norte es el estribo o el fin del
  terraplén no se puede asegurar: va en el error.
- **1946 contra 1936.** Los ejes coinciden a menos de 1 m en El Paraíso, Bolívar, San Agustín y Lara; en Mohedano se
  corren 4,2 m. En Lara el río de 1946 corre 7 m más al norte sobre el eje.
- **1911.** Bolívar queda fuera del recorte calzado; San Agustín, Mohedano y Lara no tienen puente en Razetti (la
  calle no llega, o solo hay río). Mohedano y Lara están a más de 450 m del GCP más cercano: extrapolación, sin
  nada que calzar.

## Sin medir

| Qué | Por qué |
|---|---|
| Cabezas de Bolívar, San Agustín y Lara | Los planos de 1936 y 1946 dibujan la calzada continua; ninguna fuente da el largo con estribos |
| Largo real del Paraíso | El símbolo (38 m) no coincide con la abertura documentada (24 m) y no consta qué estructura había en 1936 |
| Luces y alzados de los cinco | Ninguna fuente consultada con licencia los da; las fotos de FAC (Bolívar, Mohedano) no tienen licencia ni medidas |
| Lecho y rasante | El relieve no trae el cauce; ningún plano da la cota del tablero |

## Lo que dice cada fuente

| Hecho | Fuente |
|---|---|
| Paraíso: primer puente de 60 m de Herrera Tovar, destrozado por la crecida de 1892 «poco antes de su inauguración»; reemplazo con una armadura del Ferrocarril Central, «poco más de 24 metros de abertura», inaugurado el 28 de octubre de 1895, «en su lugar durante cincuenta años»; colocado «más hacia el sur de su posición anterior» | Silva Contreras, pp. 35–36 y nota 12 (MOP, Memorias 1892, p. 24; 1894, p. XXXV; 1896, p. XXVIII; El Cojo Ilustrado n.º 16) |
| Paraíso: «aproximadamente el año 1890»; otro puente de 1891 | [FAC, ¿Sabía usted? 98](https://fundaayc.com/2023/04/02/sabia-usted-98/) y [104](https://fundaayc.com/2023/08/06/sabia-usted-104/). Se citan como contradicción con Silva Contreras |
| Stolk, 1933: «Los puentes Paraíso y Dolores debieran reemplazarse, pues siendo de armadura superior son sumamente feos» | Silva Contreras, p. 39 (Stolk, Revista Técnica MOP n.º 51) |
| Bolívar: «en principio llamado Puente de las Barrancas», inaugurado en 1933 con la Avenida de la Paz «para comunicar las Avenidas de El Paraíso, La Vega y la Gran Carretera Occidental»; decretado en 1929; estudios de suelo en 1931; «puente metálico de cincuenta metros, un “arco de tres articulaciones” según “los planos de los manufactureros”», montaje de Pedro Bernardo Pérez Barrios; los leones «le dieron su nombre popular»; la estructura metálica descartada al pasar la autopista | Silva Contreras, pp. 39–40 (MOP, Memoria 1932, pp. 162–164; Revista Técnica MOP n.º 52) |
| San Agustín: Sanabria descarta armaduras superiores «por motivos de estética» y propone «un arco central de hierro o de concreto armado con unos treinta metros de abertura»; «un puente de tres tramos de concreto armado con 24 vigas doble T que tenía el Ministerio de Obras Públicas y con barandas procedentes de la Fábrica Nacional de Mosaicos M.A. Chelini» | Silva Contreras, pp. 38–39 y nota 16 (MOP, Memorias 1932, p. 197, y 1933, p. 234) |
| San Agustín: Razetti 1929 muestra «un puente que comunica los dos “sanagustines” como prolongación de la avenida Sur 11»; «la demolición del puente original» con la autopista | [FAC, ¿Sabía usted? 120](https://fundaayc.com/2024/08/04/sabia-usted-120/) |
| Mohedano: el plano de Razetti de 1929 «indica la ubicación de un puente anterior al Mohedano colocado más al este» (pie de imagen) | [FAC, ¿Sabía usted? 120](https://fundaayc.com/2024/08/04/sabia-usted-120/) |
| Bolívar: la estructura metálica «fue descartada cuando por debajo y a ambos lados del mismo debió pasar la autopista»; sin fecha | Silva Contreras, p. 40 |
| Mohedano: «en 1940 se construye y pone en servicio», «construido en concreto armado», cerca de la confluencia del Anauco; el plano de Sosa de 1936 «sin presencia aún» del puente; desaparece en 1970 con la avenida Lecuna | [FAC, ¿Sabía usted? 120](https://fundaayc.com/2024/08/04/sabia-usted-120/); [FAC, 1940 • Puente Mohedano](https://fundaayc.com/2014/07/25/1940%e2%80%a2-puente-mohedano/) |
| Lara | Solo los rótulos de los planos de 1936 y 1946 |

Silva Contreras, «Puentes metálicos sobre el río Guaire», *Tecnología y Construcción* 20-II (2004), pp. 29–42:
[revista](https://saber.ucv.ve/ojs/index.php/rev_tc/article/view/2916), PDF leído para este paso; las páginas son las
impresas. Las Memorias del MOP, El Cojo Ilustrado y la Revista Técnica se citan a través de ella. De FAC se leyó el
texto de cada página citada; «¿Sabía usted? 111», que el informe de #272 cita para la inauguración del Bolívar el
19 de abril de 1933 y los leones de Cabré, no se encontró: esos dos datos no se usan. Ninguna imagen de terceros
entra al repo.

## Lo que queda de #272 después de este paso

Modelos del 19 de Diciembre y del Ayacucho (cabezas sin fijar), las estructuras de 1936 y 1946 de Dolores y
Restaurador, el Sucre de concreto, el sustituto de 1937 del de Hierro, y cualquier alzado de estos cinco: todo
bloqueado por falta de fuente de forma (Memorias del MOP y Revista Técnica, sin consultar; fotos sin licencia). El
detalle de qué destrabaría cada uno está en el informe documental del issue.
