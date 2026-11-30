# Villa Julia, la casa de hierro de El Paraíso (#376)

Tarea del índice [#397](https://github.com/grunch/caracas/issues/397) para el
[issue #376](https://github.com/grunch/caracas/issues/376). En `main` (`ff08480b`) la casa no existía en el mapa:
ni marca, ni ficha, ni hito. El sector sí: la marca `el-paraiso` (#266), el hito `hipodromo` (#266) y la marca
`plaza-19-de-abril` (#395), cuya ficha ya avisa que «la marca de sector no equivale a una reconstrucción de sus
quintas». Esta es la primera de esas quintas que entra al mapa.

## Qué se hizo y qué no

Se instalan **marca y ficha en 1911, 1936 y 1946**, con dos nombres por época (la casa se llamó «La Casa de
Hierro» hasta 1914 y «Villa Julia» desde entonces). **No se instala hito**, y la excepción a R9 queda registrada
como límite «hito pendiente» en `specs/reglas/limites-1911.json`, `-1936.json` y `-1946.json`
([`specs/13`](../specs/13-reglas-de-construccion.md) § 2.7, punto 7).

La razón no es que falte la planta —esta es la única de las tres quintas de la tanda que tiene una planta
publicada con escala— sino que **falta el lugar exacto y falta la altura**:

| Lo que hay | Lo que falta |
|---|---|
| Planta baja publicada con barra de escala gráfica: alero de **15,37 × 17,17 m**, núcleo de muros de 12,60 × 11,69 m, corredor de 2,04 m, vuelo de alero de 0,70 m, muro de 0,17 m; pies derechos a 3,05 m en norte y sur y a 2,80 m en el este, y **ninguno al oeste** | **Ninguna altura.** No hay alzado, ni corte, ni cota, ni número de pisos declarado. El PDF es solo planta baja |
| La esquina, por dos fuentes que coinciden: la Guía y la providencia del Instituto del Patrimonio Cultural | **De qué cuadrante de la esquina es la parcela.** La Guía dice «parcela de esquina» y no dice cuál |
| El plano DCN de 1936 dibuja las cuatro esquinas edificadas | **Ningún plano nombra la casa ni separa su huella.** Ninguna de las cuatro candidatas mide 15,4 × 17,2 m dentro del error de lectura (la más cercana a la esquina mide unos 22 × 17 m) |

Levantar 15 × 17 m de casa en un cuadrante elegido a dedo, con una altura inventada, sobre una casa genérica que
no es ella, sería peor que ponerle el nombre y decir lo que no se sabe. Las medidas de la planta quedan guardadas
en [`villa-julia-georreferencia.json`](villa-julia-georreferencia.json) para el día que haya cuadrante y altura.

**Referencias visuales:** no hay ninguna anterior a 1946 con licencia identificada. La única fotografía hallada
es la de la propia Guía (subida en agosto de 2017), moderna y sin autor ni licencia declarados: no se usa, y el
criterio del issue sobre referencias visuales queda **sin cumplir**.

## Dónde va la marca

En el píxel (6830, 9848) del mosaico de 1936: el **cuadrante noreste** del cruce de la avenida Principal de El
Paraíso con Sanabria, a 24 m del nudo, dentro de la casa del plano de 1936 más cercana a él. El nudo
de hoy (OpenStreetMap, nodo 326047989, ODbL) cae en el píxel (6785,2 · 9862,7) con `tools/geo/geo1936.py`. El
punto **puede errar unos 40 m**: el cuadrante se eligió porque su casa es la más cercana al nudo, no porque
ninguna fuente lo diga, y así se dice en la marca y en la ficha.

**Y gana por poco, que es lo honesto decirlo.** Calculadas del nudo al punto más cercano de cada caja
envolvente: noreste **12,4 m**, noroeste **15,5 m**, sureste **18,7 m**, suroeste **33,6 m**. Tres metros de
diferencia entre las dos primeras no deciden nada: la elección del noreste es una inferencia débil, no un
descarte de las otras. Una primera versión de este dossier decía «la única que llega a la esquina» y daba
40 m al sureste y 70 m al suroeste, leídos a ojo sobre la ampliación en vez de calculados desde las cajas:
estaban al doble, y lo señaló CodeRabbit en el PR #449.

**Dónde cae el rótulo, medido.** Punto contra triángulo de techo, con las cubiertas que genera
`tools/cubiertas.mjs` para cada época: **en ninguna de las tres cae sobre una casa genérica**. En 1936 y 1946
queda a **3,3 m** del techo más cercano —dentro del polígono que el plano dibuja en el cuadrante noreste, pero
la casa que el generador saca de ese polígono es algo más chica, así que el nombre queda en su solar, ni sobre
el techo ni en la calzada—, y en 1911, a **331 m**.

**En 1911 el nombre queda sobre el campo**, y conviene decirlo antes de que lo vea quien revise las capturas:
el generador no levanta manzanas en El Paraíso en esa época —ya constaba así en
[`paraiso-georreferencia.json`](paraiso-georreferencia.json) para el óvalo del hipódromo, y se ve en
`docs/capturas/villa-julia-376/julia-despues-1911-arriba.png`—, de modo que en 1911 no hay nada bajo el
rótulo. Es un hueco anterior a este cambio, no algo que introduzca: la marca de sector `el-paraiso` y la del
hipódromo ya están ahí desde 1911 sobre el mismo vacío. El límite R9 de 1911 lo dice con esas palabras, y la
ficha se lo advierte a quien mira el mapa.

## Fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| Guía de arquitectura y paisaje de Caracas, ficha «99. Villa Julia, 1890-1892»: <https://guiaccs.com/obras/villa-julia/> | «Ingeniero Joseph Danly»; «F8 Avenida Principal El Paraíso con calle Sanabria, Municipio Libertador»; «una planta configurada en forma de «U» con corredores perimetrales, organizada en torno a un patio central, definido por pies derechos de hierro con capiteles ornamentados en el mismo material»; «conocida anteriormente como «La Casa de Hierro», fue el primer inmueble construido en El Paraíso»; «Propiedad de la empresa Tranvía Caracas, pasó a manos del ingeniero Roberto García en 1914, quien cambió su nombre a Villa Julia en honor a su esposa»; «sistema Danly», «desarrollado por el ingeniero belga Joseph Danly y patentado en 1885», de «láminas estampadas de diseños geométricos convexos y láminas galvanizadas con relieves»; «un zaguán de acceso»; «tejas estampadas» en los corredores y «láminas de zinc» en la cubierta de mayor altura; «dos veletas giratorias» y «una cresta de hierro con diseños curvilíneos y flechas»; «declarada en 2009 como bien de interés cultural» | **Ni una medida en metros, ni pisos, ni altura** en el texto. No declara licencia: el pie solo trae «©» con los tres autores y el enlace «Créditos» devuelve 404. Rotula «Ingeniero Joseph Danly» como autor, pero su propio texto solo dice que la casa *proviene* del sistema Danly, que era un producto prefabricado de catálogo |
| Planta baja publicada por la misma Guía: <https://guiaccs.com/wp-content/uploads/2017/08/Villa-Julia_PB.pdf> | PDF vectorial rotulado «PLANTA BAJA», con barra de escala gráfica 0–5–10. Medido contra esa barra (171,9 px/m a 2400 ppp): alero 15,37 × 17,17 m, núcleo 12,60 × 11,69 m, corredor 2,04 m, vuelo 0,70 m, muro 0,17 m, pies derechos a 3,05 m (norte y sur) y 2,80 m (este), ninguno al oeste | **Las cifras son nuestras, no de la Guía**: salen de medir su dibujo, con ±0,05 m de lectura y una exactitud que depende de un levantamiento que no conocemos. Sin escala numérica. **Solo planta baja**: no hay alzado ni cota |
| Instituto del Patrimonio Cultural, Providencia Administrativa n.º 019/09, Caracas, 26 de agosto de 2009, transcrita en <http://decastros.blogspot.com/2009/11/providencia-administrativa-patrimonio.html> | Segunda fuente independiente de la Guía: entrada «364 Villa Julia El Paraíso Avenida Principal de El Paraíso» entre los bienes declarados **Bien de Interés Cultural**. Confirma nombre, parroquia, dirección y declaratoria | Es una **transcripción en un blog**, con erratas de lectura visibles; el enlace al original está muerto. Se cita una Gaceta Oficial n.º 39.272 del 25-9-2009 que **no se pudo cotejar**. La providencia no describe el edificio ni lo mide |
| Catálogo del Patrimonio Cultural Venezolano 2004-2007, municipio Libertador, «Lo construido», tomo 2/5: <https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf> | Resultado **negativo** comprobado: «Villa Julia» no aparece en ese tomo, ni «Danly», ni «Casa de Hierro» | La ficha oficial debe estar en el **tomo 3/5**, que no se halló publicado. Es la pista pendiente de más valor |
| Wikipedia en inglés, «Joseph Danly»: <https://en.wikipedia.org/wiki/Joseph_Danly> | Danly nació en Marcinelle el 19-3-1839; primera patente belga en julio de 1885 y patente de perfeccionamiento en 1887, «what we know today as the Danly system». Lista «Villa Julia, Caracas, Venezuela (1892)» | **No es segunda fuente**: la referencia que cita para esa entrada es la propia ficha de la Guía. No da ninguna medida de la casa |
| Forges d'Aiseau, be-monumen: <https://be-monumen.be/patrimoine-belge/forges-d-aiseau-societe-des/> | «Le modèle Danly est en fer, il est fait d'un assemblage de tôles aux bords repliés à 90 degrés»; patente de 1885 y perfeccionamiento de 1887; «La société est dissoute en 1906» | Sobre el sistema y el fabricante, no sobre esta casa. **No hay catálogo Danly publicado con modelos y medidas**; la pista bibliográfica es Adriaan Linters, «Danly en de Forges d'Aiseau», *Erfgoed Van Industrie en Techniek*, 2020, n.º 3+4, no accesible en línea |
| Historias de Caracas (4-2-2013): <https://historiasdecaracas.wordpress.com/2013/02/04/buscando-tesorosvilla-julia/> | «Villa Julia fue construida en el año 1895»; «un ingeniero venido de Bélgica a las órdenes de la recién instaurada Compañía de Tranvías de Caracas»; «se levantó con el único propósito de ser la casa de oficina de los ingenieros»; «En manos de la familia del Dr Roberto García estuvo hasta la década de los 60» | Blog sin fuentes declaradas. Da 1895 sin decir de dónde y llama al sistema «Sistema Darling». **No se usa para nada que no esté en otra fuente**; solo se registra su fecha como discordia |
| Plano DCN de 1936 (`fuentes/mapas/1936-archiveorg-caracas-dcn-hoja1`) | Dibuja el cruce con sus cuatro cuadrantes edificados, con las casas en naranja | **No rotula ninguna quinta de El Paraíso** y no separa esta de sus vecinas |
| Plano de Razetti de 1911 calzado (`fuentes/derivados/1911/calzado.tif`) | Rotula «EL PARAISO» y dibuja rectángulos esquemáticos en las parcelas del sector | Esquemático lejos del centro; calce de 6,71 m RMS y 12,04 m p90 **sin anclas en este sector**. Ninguno de sus rectángulos es identificable |
| OpenStreetMap (© colaboradores de OpenStreetMap, ODbL 1.0) | El nudo de las dos vías de la dirección: nodo 326047989 (10,4923425 · −66,9246368) | Es la esquina de hoy, no la parcela. OSM **no tiene** ningún «Villa Julia» ni nada de patrimonio a 200 m: el sector está incompleto y eso no prueba nada |

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = una fuente secundaria lo afirma; **baja** =
inferencia nuestra.

| Etapa (fecha del hecho) | Qué dice la fuente | Fuente (fecha del documento) | Certeza | En el mapa |
|---|---|---|---|---|
| 1772 a 1889 | El sector está fuera del dibujo de los tres planos | Planos | alta | nada |
| 1885 | Primera patente belga del sistema Danly; perfeccionamiento en 1887 | Wikipedia en inglés (2026); be-monumen | media | — |
| 1890–1892 | Se construye, la primera casa de El Paraíso, para la empresa Tranvía Caracas | Guía (ficha 99) | media | **nace en 1911** |
| 1895 | «Villa Julia fue construida en el año 1895» | Historias de Caracas (2013) | baja | **contradicción registrada**, no se usa |
| 1901 | «La Casa de Hierro (1901)» | venezuelaehistoria (2020), que cita a la Guía y aun así pone otro año | baja | **contradicción registrada**, no se usa |
| 1911 | Es la casa de hierro de la empresa de tranvías; todavía no se llama Villa Julia | Guía (el cambio de nombre es de 1914) | media | marca «La Casa de Hierro» |
| 1914 | Pasa al ingeniero Roberto García, que la renombra por su esposa | Guía | media | la marca cambia de nombre en 1936 |
| marzo de 1936 | El plano dibuja el cruce edificado, sin rótulos de quintas | Plano DCN de 1936 | alta para lo que dibuja | marca «Villa Julia» |
| 1946 | La copia del plano de 1946 del repo no distingue las casas del sector | Plano DCN de 1946 | — | marca «Villa Julia» |
| años sesenta | Sale de la familia García | Historias de Caracas (2013) | baja | la ficha lo dice como no verificado |
| 26-8-2009 | Declarada Bien de Interés Cultural | Providencia 019/09, entrada 364; Guía | alta | la ficha lo dice |
| 2017 | En pie, con un comercio dentro | Fotografía de la Guía, sin autor ni licencia | media | la ficha lo dice; de 2017 en adelante no hay nada |

## Decisiones interpretativas

1. **Dos nombres por época.** «La Casa de Hierro» en 1911 y «Villa Julia» desde 1936, porque la única fuente que
   fecha el cambio lo pone en 1914, entre las dos épocas. Si apareciera una fuente que lo adelante o lo atrase,
   cambia la época del segundo nombre, no el id.
2. **La fecha de construcción se da por 1890–1892 y las otras se registran como discordia.** Es la única con
   ficha de catálogo; 1892 de la Wikipedia inglesa no es independiente (cita a la Guía) y 1895 y 1901 salen de
   blogs que no dicen de dónde los toman. En cualquiera de las cuatro, la casa ya existe en 1911.
3. **«Ingeniero Joseph Danly» no se repite como autor sin matiz.** El sistema Danly era un producto
   prefabricado de catálogo de las Forges d'Aiseau: que la casa venga del sistema no prueba que Danly la
   proyectara para este solar, y el propio texto de la Guía solo dice lo primero. La ficha lo dice así.
4. **No se dibuja nada.** Ni la casa, ni el patio, ni los pies derechos, ni la cresta de hierro, ni las veletas.
   Sin cuadrante y sin altura, cualquier volumen sería invención.

## Qué cerraría el límite

Dos cosas, y las dos están identificadas:

1. **El cuadrante**, con la ficha del tomo 3/5 del Catálogo del Patrimonio Cultural Venezolano (municipio
   Libertador, «Lo construido»), que no se halló publicado, o con un plano de parcelas del sector.
   **Lo que ya se descartó:** el plano de Caracas de Ricardo Razetti de enero de 1906, que está en el catálogo
   del repo y cuya leyenda «Avenidas Castro y El Paraíso» numera 44 parcelas por el apellido de su dueño y las
   dibuja sobre el plano, **no identifica esta casa**. Se leyeron las 44 entradas: ninguna es «Villa Julia»
   (nombre que la casa no tuvo hasta 1914), ni «La Casa de Hierro», ni la Compañía de Tranvías de Caracas, que
   era su dueña en 1906; son apellidos de familias y unos pocos usos (tres botillerías, una fábrica de
   mosaicos, una planta eléctrica y una vaquera). Que no haga falta volver a mirarlo.
2. **La altura**, con un alzado, un corte o una vista de época con licencia. Hoy no hay ninguna: ni en Wikimedia
   Commons (se comprobó, también la categoría «Joseph Danly»), ni en la Guía, ni en los blogs.

Con las dos, la planta ya medida (15,37 × 17,17 m bajo el alero, con la «U» de corredores en norte, este y sur)
basta para instalar el hito y retirar el límite.
