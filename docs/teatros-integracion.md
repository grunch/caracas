# Los teatros Caracas, Nacional y Principal (#256)

El [issue #256](https://github.com/grunch/caracas/issues/256): tres teatros independientes. Tarea T82.TE del plan.

## Qué había y qué se hizo

En `main` (`3bfcdb9`) el Teatro Caracas y el Nacional eran dos marcas con una línea de ficha, sobre casas
genéricas; el Principal no existía en ninguna tabla. No hay estudio en `grunch/miraflores`, que solo tiene el
Teatro Municipal. Lo que se hizo acá:

- **El Teatro Nacional es un hito desde 1911**: la planta es el recuadro rayado del plano de 1936, en su lugar; el
  volumen, lo que describen el catálogo del IPC (citado por IAM Venezuela) y la Guía de arquitectura de Caracas.
- **El Teatro Caracas (1854–1919) no se dibuja**: de su exterior solo se halló que era «modesto y vistoso». Su
  marca y su ficha llevan ahora las fechas con fuente, incluida la de su desaparición, que el issue pedía antes de
  fijar la muerte: el incendio del 1 de abril de 1919.
  **Actualización del 30-11-2026: el alzado sí existe, pero el hito sigue sin poder instalarse.** La reseña de
  Mariano de Briceño en el *Diario de Avisos y Semanario de las Provincias* del **25-10-1854**, transcrita
  literalmente por José María Salvador González en *RELEA* 29 (2009), pp. 94-96
  ([Wayback](http://web.archive.org/web/20181103173123/http://eprints.ucm.es/15888/1/JMSG_Edificios_teatrales_Monagas_RELEA_29.pdf)),
  da la fachada **con medidas**: cuerpo central de 23 × 30 pies ingleses (7,01 × 9,14 m), dos azoteas con cornisas
  y barandas de hierro a 18,5 pies (5,64 m) corridas 8 pies (2,44 m) hacia adentro de la línea de la calle, dos
  pretiles con balaustradas de hierro, tres altas puertas de cedro y dos ventanillas ovaladas; y el techo de la
  sala, una «estructura de hierro circular» con planchas acanaladas sobre 16 pilastras. Lo que lo frena ahora es
  otra cosa: el teatro ardió en 1919, el hito moriría en la época de 1936, y **un hito que muere no puede
  esconder las casas genéricas que lo sobreviven** ([#466](https://github.com/grunch/caracas/issues/466)). Medido
  con `tools/cubiertas-lib.mjs`: 2 casas genéricas tienen techo dentro de su planta en 1889 y en 1911, antes y
  después de la supresión. El PR que lo instalaba, [#464](https://github.com/grunch/caracas/pull/464), se cerró
  por eso. Queda además la duda de qué cambió la reforma «en su totalidad» de 1884 o 1886.
- **El Teatro Principal (1931) no se dibuja**: ninguna fuente da su número de pisos. Tiene **marca y ficha nuevas**
  desde 1936.

## Ficha de evidencias por etapa

Certeza: **alta** = el documento lo dice o lo dibuja; **media** = fuente secundaria sin cita, o dos que coinciden;
**baja** = una sola fuente sin respaldo, o interpretación.

### Teatro Caracas («Coliseo de Veroes»)

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1853 | Contrato con N. B. P. Ulstrup y H. Wilson (27-4-1853); solar de 83 × 116 pies ingleses en la calle de Margarita, entre Veroes e Ibarras | Leonardo Azparren Giménez, [Trópico Absoluto, 2019](https://tropicoabsoluto.com/2019/08/24/panorama-del-teatro-venezolano-en-el-siglo-xix-i/), que cita El Diario de Avisos; Bruno Tacconi Botter, [Argus-a, 2014](https://argus-a.org/archivos-dinamicas/los-edificios-teatrales-en-la-caracas.pdf) | media | — |
| 1854 | Inaugurado el domingo 22-10-1854 con *Hernani* | Azparren (2019), que cita el Diario de Avisos del 25-10-1854; coincide José Peñín ([Cuadernos de Música Iberoamericana](https://revistas.ucm.es/index.php/CMIB/article/download/61301/4564456547968/4564456554501)) | alta | no hay época entre 1843 y 1889 |
| 1854 | Constructores: «el ingeniero Mr. Wilson (inglés), el Alarife Victorio Ponce y Mr. N. P. B. Ulstrup» (Landaeta); «el ingeniero inglés Hugh Wilson» (Tacconi); «H. Wilson» (Azparren) | Manuel Landaeta Rosales (1898), **transcrito por** el blog [Ciudad Escrita](http://ciudadescrita.blogspot.com/2010/09/teatros-en-caracas-en-mas-de-tres.html); Tacconi; Azparren | media: de segunda mano | — |
| — | Exterior: «un edificio modesto y vistoso en su exterior». Interior: platea en forma de lira, 200 luces de gas, 1.200 espectadores; «toda su construcción era en su mayor parte de madera» | crónica de época citada por Tacconi; Peñín; Cortina, *La ciudad que se nos fue* (1994), **citado por** Gerónimo Yerena Cabrera ([blog](http://venelib-antao.blogspot.com/2014/10/teatro-caracas-o-coliseo-de-veroes.html)) | baja para el exterior: **ni pisos, ni pórtico, ni vanos** | — |
| 1857 | Se derrumba el techo, de armadura de hierro; lo repone «Alberto Loutuwsky» (así en la transcripción) | Azparren (2019); Landaeta vía Ciudad Escrita | media | — |
| 1884 / 1886 | Reforma (Peñín: 1884; Yerena: reabre el 14-3-1886); últimas reformas de Juan Hurtado Manrique (Landaeta) | Peñín; Yerena; Landaeta vía Ciudad Escrita | media; el año, en disputa | — |
| 1889 | 35 «Teatro Caracas»: recuadro de unos 30 × 30 m en la acera norte de la Este 1 | Plano de Mestre (leyenda leída en el original) | alta | **sin geometría**; marca |
| 1911 | «Teatro Caracas — E. 1 — Veroes á Ibarra»: recuadro de unos 21 × 33 m | Plano de Razetti (leyenda leída en el original) | alta | **sin geometría**; marca |
| 1918 | Desde abril, solo cine | Schael, *Estampas caraqueñas* (1975), **citado por** Yerena | media | — |
| 1919 | Incendio del martes 1-4-1919, en la función de la tarde: «sólo quedaban las paredes calcinadas» | El Universal, **según** el blog de [María F. Sigillo](https://mariafsigillo.blogspot.com/2010/08/incendio-del-teatro-caracas-1919.html); Cortina vía Yerena; Azparren, [2020](https://tropicoabsoluto.com/2020/05/22/teatro-venezolano-del-siglo-xx-i-la-alborada-del-nuevo-siglo/) | alta para la fecha (cuatro fuentes; el 1-4-1919 fue martes) | la marca muere antes de 1936 |
| 1936 | Sin recuadro ni rótulo | Plano DCN de 1936 | alta | sin marca |

### Teatro Nacional

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1904–1905 | Proyecto de Alejandro Chataing, con J. M. Rosales Bosques y los ingenieros E. Ocanto y Rafael S. Sordo; inaugurado el 11-6-1905 con *El relámpago*; 1.310 m², en el sitio de la antigua Plaza Washington | Catálogo del Patrimonio Cultural Venezolano 2004–2007 del IPC, **citado por** [IAM Venezuela](https://iamvenezuela.org/2015/08/teatro-nacional/); [Fundación Arquitectura y Ciudad](https://fundaayc.com/2025/07/21/1905-inauguracion-del-teatro-nacional/) (FAC) | alta para autor y fecha | — |
| 1911 | «Teatro Nacional — Av. Sur — Esquina Los Cipreses»; recuadro rojo bajo un jardín | Plano de Razetti | alta | **edificio**; marca |
| 1936 | Recuadro rayado «Teatro Nacional» de 48,4 × 25 m, al sur de la Plaza Henry Clay, con unos 7 m libres hasta la avenida Sur | Plano DCN de 1936 | alta para la planta | igual |
| 1946 | El mismo recuadro | Plano DCN de fotos de 1946 | alta | igual |
| 1949 en adelante | «Obras de recuperación» en 1949, 1967, 1992, 2005 y 2023, sin detalle; Monumento Nacional en 1979; restaurado y reabierto en 2011 sin la marquesina | Wikipedia (sin cita); IPC por IAM; [Guía](https://guiaccs.com/obras/teatro-nacional/) | baja para las fechas de obras | fuera de las épocas |
| hoy | Planta rectangular «de tres niveles», platea en herradura; fachada con «dos pares de columnas pareadas» que llevan los mascarones de la tragedia y la comedia, marquesina, tres vanos de medio punto abajo y tres adintelados con balaustrada arriba, antepecho con balaustres y escudo. «Tres cuerpos y dos niveles», patio de 15 m de diámetro, cubierta sobre armaduras metálicas | IPC por IAM; Guía (firmada IGV) | alta para el edificio actual | de aquí sale el volumen |

### Teatro Principal

| Etapa | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 1928–1931 | Proyecto de Gustavo Wallis (1928); inaugurado el 18-4-1931; «en el ángulo noroeste de la esquina del mismo nombre» | FAC, [2013](https://fundaayc.com/2013/10/07/1931-inauguracion-del-teatro-principal/) y [2020](https://fundaayc.com/2020/12/13/sabia-usted-56/) | alta | — |
| — | Estructura de acero; basamento, cuerpo y cornisa; la esquina, una curva que es lo más alto, con marquesina | [Guía](https://guiaccs.com/obras/teatro-principal/) (firmada DWH); Araujo y Niño (1998), **citados por** FAC | alta; **ninguna da el número de pisos** | — |
| 1936 | El solar de ese ángulo, de unos 29 m de frente y con la esquina redondeada, sin rayado ni rótulo | Plano DCN de 1936 | alta para el solar; el nombre no figura | **sin geometría**; marca nueva |
| 1946 | Sin rótulo | Plano DCN de fotos de 1946 | — | igual |
| 1953 en adelante | Remodelado en 1953 (pierde decoración interior); incendio en los noventa; restaurado en 2011 | Fundarte; Guía | media | fuera de las épocas |

### Contradicciones y dudas que siguen abiertas

- **Incendio del Teatro Caracas**: 1 de abril de 1919 (El Universal vía Sigillo, Cortina vía Yerena, Azparren 2020)
  o 2 de abril (Azparren 2019). Va el 1, que fue martes. La causa no está establecida.
- **Capacidad del Caracas**: 1.200 (Peñín, Azparren) o 1.500 (cuadro de Tacconi). **Reforma**: 1884 (Peñín) o
  reapertura en 1886 (Yerena).
- **Qué se hizo en el solar del Caracas después de 1919**: no se halló. Yerena dice solo que el teatro «no volvió a
  ser reconstruido en su lugar de origen».
- **Hacia dónde mira el Nacional**: ninguna fuente escrita lo dice. Va al este por el plano (recuadro largo de
  este a oeste, atrio de unos 7 m del lado de la avenida Sur) y por la leyenda de 1911.
- **Niveles del Nacional**: «tres niveles» (IPC) o «tres cuerpos y dos niveles» (Guía). Acá: frente de dos pisos y
  sala de tres niveles. Es una lectura.
- **El escultor**: «Ángel Cabré» (IPC, Wikipedia) o «Miguel Ángel Cabré» (FAC). Los mascarones no se modelan.
- **El sitio del Nacional**: «en el sitio en donde estuvo la antigua Plaza Washington» (FAC) o «al sur oeste de la
  Plaza Washington» (Tacconi). El plano de 1936 llama «Plaza Henry Clay» al jardín del norte.
- **La fachada de 1905**: lo descrito es el edificio de hoy. No se halló una vista de época con licencia que lo
  pruebe, ni desde cuándo estuvo la marquesina que la restauración de 2011 quitó.
- **Aforo del Principal**: 760 (Guía, Fundarte) o 1.370 en cuatro localidades (Cinema Treasures, sin fuente).
- **Qué había en el solar del Principal** y si su fachada de hoy es la de 1931: no se halló.

## Huella, lugar y reserva del Teatro Nacional

Recuadro leído en el plano de 1936 ([lectura](teatros-georreferencia.json)): lados de 48,2, 25,0, 48,6 y 25,1 m; el
modelo usa el rectángulo de 48,4 × 25 m (1.210 m²), y el test exige cada esquina a menos de 1,5 m de la leída.

**Va en el lugar del plano, que cae entero dentro de la manzana del mapa** (`U1772-0077`): a 7,9 m de su lado este
y de 6,7 a 8,4 m de su lado sur. El frente sur de esa manzana queda unos 6 m al sur del que dibuja el plano, donde
la calle va pegada al teatro. La **reserva** (`suprime`, `sinArboles`) suma al recuadro el atrio del este (7,4 m) y
la franja hasta la calle del sur (6,2 m), para que no queden casas genéricas entre el teatro y sus calles: 1.741 m².
El test exige que cada vértice del recuadro y de la reserva esté dentro del `limite` de la manzana.

### R13: ningún edificio sobre una manzana

Medido en seco con `medirHitos` (`tools/hitos-manzanas.mjs`) sobre los informes `retiro-<año>` de los datos
completos (`/disco/dev/caracas-datos-sur`), fuera del repo, en 1911, 1936 y 1946:

| Hito | Manzana | Manzana bajo el recinto | Recinto en la manzana | Clase | Decisión |
|---|---|---|---|---|---|
| `teatro-nacional` | `U1772-0077` (12.814 m²) | 13,6 % | 100 % | chico | se conserva |
| `santa-teresa` (sin cambios) | la misma | 14,2 % | 95,0 % | chico | se conserva |

Los dos suman el 27,8 %. **Ninguna manzana se retira** y la lista de retiradas de cada época queda igual que en
`main`.

## Lo que se dibuja y lo que no

| Parte | Fuente | Qué es interpretación |
|---|---|---|
| Cuerpo del vestíbulo, de dos pisos y azotea | IPC (dos cuerpos de fachada, antepecho); Guía («el primero contiene el vestíbulo y las escaleras») | su fondo (8 m) y su alto |
| Sala y escenario bajo un tejado, de tres niveles | IPC («tres niveles»); Guía (patio de 15 m, cubierta sobre armaduras metálicas) | un solo volumen, sin torre de tramoya; el color de zinc; las alturas |
| Tres puertas de medio punto y tres vanos adintelados | IPC | medidas |
| Dos pares de columnas | IPC | van como cuatro pilares cuadrados, de a dos, sin podio ni mascarones |
| Remate con escudo | IPC («rematando al centro en un relieve que representa el escudo de Venezuela») | la forma del remate (el de la Casa Amarilla, con asta) |
| Vanos adintelados en los costados, en dos pisos | IPC | cuántos |

**No se dibuja**: la marquesina, los mascarones, las balaustradas, el interior; el Teatro Caracas; el Teatro
Principal. Donde no hay edificio siguen las casas genéricas, y la ficha lo dice.

## Marcas y fichas

- `teatro-nacional`: `hito: 'teatro-nacional'`, punto sobre el edificio. Desde 1911.
- `teatro-caracas`: en 1889 y 1911, como antes; el punto se movió 4,5 m al este, al medio del recuadro de 1911.
  Fuente y ficha con la inauguración de 1854, los constructores, el solar y el incendio de 1919.
- `teatro-principal`: **nueva**, desde 1936, en el ángulo noroeste de la esquina Principal. El plano no lo rotula:
  el lugar sale de la fuente escrita y de la esquina redondeada del solar, y la marca lo dice.

## Referencias visuales

Ninguna entra al sitio ni al paquete de fotos. Wikimedia Commons no tiene fotos de época de ninguno de los tres
(las del Nacional y del Principal son de 2007 en adelante; sirven de orientación, no de prueba). Vistas de época
halladas sin licencia identificada, solo consultadas: «Teatro Caracas 1877» (Archivo Caracas en Retrospectiva, en
el blog de Sigillo); postal del Teatro Nacional de hacia 1910 (en Azparren 2020) y dos de Carthalia; «Gustavo
Wallis. Teatro Principal (1928)» (FAC).

## Datos generados

Este PR **no regenera ni publica datos**. Con los datos publicados, la reserva del Nacional esconde desde 1911 las
casas y los árboles genéricos que pisan el recuadro, el atrio y la franja del sur. `npm run datos:al-dia` avisa
por `src/hitos/`.

## Rendimiento

237 triángulos más: con `main` hasta #326, 656.256 antes de 1946 y 1.135.629 en total, dentro de los topes de
660.000 y 1.140.000. Workers del build: 193,3 kB, dentro del tope de 196. Ningún tope se toca. La medición de carga
y de cuadro, hecha con la máquina muy cargada, está en
[`mediciones/teatros-256`](mediciones/teatros-256/README.md).

## Capturas

`docs/capturas/teatros-256/teatros-<antes|despues>-<año>-<arriba|costado>.webp`: `main` (`3bfcdb9`) y esta rama,
misma cámara sobre el Teatro Nacional, en las seis épocas, con los datos completos
(`node tests/e2e/capturas-teatros.mjs`). La de costado mira desde el sureste. Del Caracas y del Principal no hay
capturas: no cambia nada que se vea en el mapa salvo la marca nueva.

## Pendiente

- **Teatro Caracas**: la descripción del Diario de Avisos del 25-10-1854 («puertas, corredores, platea, escenario,
  balcones, palcos y galería», según Azparren) y el artículo de José María Salvador González sobre los teatros de
  los Monagas, que no abrieron. Con eso se podría dibujar.
- **Teatro Principal**: el número de pisos y una vista fechada de 1931; el cuaderno del Instituto Metropolitano
  del Patrimonio Cultural (2008) que cita Tacconi.
- **Teatro Nacional**: una vista de época con licencia para probar la fachada de 1905 y fechar la marquesina; las
  alturas.
- La Plaza Henry Clay (o Washington) al norte del Nacional: en 1911 el mapa pone casas genéricas donde el plano
  dibuja un jardín. No se tocó.
- Fotos con licencia establecida para `fuentes/imagenes/`.
- Regenerar y publicar los datos; la prueba a mano de una persona.
