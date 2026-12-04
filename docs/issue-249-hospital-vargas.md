# Hospital Vargas — issue #249

**Estado:** modelo instalado por el [PR #289](https://github.com/grunch/caracas/pull/289) (fusionado el 27-11-2026). El 28-11-2026 se corrigieron los vanos del núcleo, se enlazó la marca al hito, se completó la ficha de 1936 y 1946 y se añadieron las capturas de 1772 y 1843. El 29-11-2026, por decisión del responsable, la época de 1889 pasó a mostrarse **en obra**: los muros perimetrales de los pabellones a su altura, sin cubierta, siguiendo el criterio del estudio de Miraflores; la ficha lo declara como convención. El issue permanece abierto: ver [Qué falta](#qué-falta).

## Evidencia y fechas

- El [plano de Vicente S. Mestre de 1889](https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg), n.º 43, muestra dos alas de pabellones, un núcleo central y galerías longitudinales. El calce local de 1889 a 1936 usa 479 puntos de control y reporta RMS LOO de 7,64 m.
- La [Guía de Caracas](https://guiaccs.com/obras/hospital-vargas/) describe un edificio de una planta, eje norte-sur, acceso oeste, alas de hombres y mujeres y cinco salas por fila separadas por jardines.
- Roger Escalona, [Sociedad Venezolana de Historia de la Medicina](https://revista.svhm.org.ve/ediciones/2006/1-2/art-3), distingue la inauguración del 1 de enero de 1891 de la admisión de pacientes desde julio. Por eso la marca ya existente continúa indicando «en construcción» para 1889 y el hito no aparece en épocas anteriores.
- El grabado del [Cojo Ilustrado de 1-1-1892](https://www.libroria.com/museo/obras/El%20Cojo%20Ilustrado/1892/pdf/CI_18920101.pdf), p. 12, documenta una galería hospitalaria interior; no es una elevación completa de la fachada.
- [Caracas en 450](https://banesco-prod-2019.s3.amazonaws.com/wp-content/uploads/Caracas-en-450.pdf) resume la sustitución, desde 1930, de techos ojivales de madera por platabandas. El modelo cambia a cubierta plana en 1936 y la conserva en 1946.

Los pabellones Carlos J. Bello, Ángel Larralde y de lactantes, que se le atribuían con fecha de 1939, **no son del Hospital Vargas**: la fuente de 1953 los pone en el Hospital Municipal Rísquez (ver [Los pabellones de 1939](#los-pabellones-de-1939-eran-del-hospital-rísquez-04-12-2026)). No se añadieron como volúmenes geolocalizados. Las fotografías y el grabado se enlazan como referencia; no se descargaron ni redistribuyeron. La licencia de la imagen de 1892 no está verificada.

## Evidencia por etapa

| Fecha del hecho | Documento (fecha del documento) | Qué permite representar | Qué no demuestra | Certeza |
|---|---|---|---|---|
| 1885 y 1888 | Escalona, SVHM (2006) | Decreto y comienzo de las obras: nada antes de 1889 | El avance de la obra en una fecha dada | Secundaria |
| 1889 | Plano de Mestre (1889), n.º 43 | Emplazamiento y planta: dos filas de pabellones, núcleo y galerías | Que los pabellones estuvieran terminados o techados: el hospital no se había inaugurado | Primaria (cartográfica); calce RMS «dejando uno fuera» de 7,64 m |
| 1-01-1891 y 5-07-1891 | Escalona, SVHM (2006) | Inauguración y primeros pacientes: «Hospital Vargas», sin «en construcción», desde la época de 1911 | Cambios de la planta entre 1889 y 1911 | Secundaria |
| 1892 | Grabado de *El Cojo Ilustrado*, 1-01-1892, p. 12 | Una galería interior | La fachada completa; licencia de la reproducción no verificada | Primaria, parcial |
| Desde 1930 | *Caracas en 450* (releído el 28-11-2026): «Desde 1930 la estructura original […] ha sufrido cambios importantes: los techos de madera –ojivales– fueron sustituidos por platabandas»; remite a Chacín Álvarez, *Cien años del Hospital Vargas (1891-1991)*, que no se consultó | Cubierta plana en las épocas posteriores a 1930 | El año de cada pabellón, ni que en 1936 ya estuvieran cambiadas: ponerlas planas desde 1936 es una interpretación | Secundaria |
| 1939 | «Reporte médico de 1953», citado por el estudio de Miraflores sin referencia completa; localizado el 04-12-2026: Guillermo Soto, SVHM 1 (1), 1953 | Nada en el Vargas: los tres pabellones (Carlos J. Bello, Ángel Larralde y de lactantes) son del Hospital Municipal Rísquez | — | **Atribución corregida** (ver abajo) |

**La cita del «reporte médico de 1953».** *Superado el 04-12-2026: el documento apareció y la cita no es del Vargas (ver la sección siguiente).* Se buscó el 29-11-2026 (búsquedas web por «Hospital Vargas», «Carlos J.
Bello», «Ángel Larralde», «lactantes», «1939», «1953») sin localizar el documento. El artículo de Escalona en la
SVHM (2006) —la fuente principal del estudio de Miraflores— **no la respalda**: allí «Hospital Carlos J. Bello»
nombra un hospital aparte (el que funciona en el antiguo edificio del Hospital Linares) y «Clínica Larralde» una
clínica militar junto al cuartel San Carlos, no pabellones del Vargas. La cita queda registrada como **de segunda
mano y sin referencia localizable**; mientras no aparezca el documento (o una obra como Chacín Álvarez, *Cien años
del Hospital Vargas*, o la tesis de F. Arteta, *Historia social del Hospital Vargas de Caracas*, UCV, que no se
consultaron), ni la fecha de 1939 ni los nombres de los tres pabellones se dan por verificados.

**Cotejo de los planos de 1936 y 1946 (hecho el 29-11-2026).** Se comparó el recorte [9000,4000,10200,5100] del
mosaico de 1936 (`fuentes/derivados/1936/mosaico.tif`) con el mismo recorte del plano de 1946 remuestreado al marco
de 1936 con el calce de `tools/geo/mapa_1946.py` (`fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn`,
levantamiento con fotos de 1946). Los dos dibujan el mismo esquema: la masa del ángulo noroeste, la columna central
de salas transversales y el grupo suroeste con patios. El plano de 1946 generaliza con menos detalle que el de
1936, y las diferencias de contorno que se ven (por ejemplo en el borde oriental del conjunto) no se pueden
atribuir a obra nueva sin otra fuente; además, ese plano no rotula ningún pabellón. **El cotejo no identifica los
anexos de 1939**: siguen sin ubicación. Los recortes no se suben al repo porque el dominio público de ambos planos
está marcado «dudoso» en sus fichas.

**Contradicción resuelta (29-11-2026).** El issue pide no inventar pabellones terminados en 1889. Hasta ahora el
visor levantaba en 1889 las cuatro filas de salas con su tejado, mientras el rótulo y la ficha decían «en
construcción». Por decisión del responsable se adoptó el criterio del estudio de Miraflores (`enObra`): muros
perimetrales a su altura, sin cubierta ni galerías. Ninguna fuente mide el avance de la obra en 1889, así que esta
representación también es una convención, y la ficha de esa época lo dice.

## Los pabellones de 1939 eran del Hospital Rísquez (04-12-2026)

**El «reporte médico de 1953» es** Guillermo Soto, «Apuntes para la historia médica de los hospitales del Distrito
Federal», *Revista de la Sociedad Venezolana de Historia de la Medicina*, vol. 1, n.º 1, 1953
(<https://revista.svhm.org.ve/ediciones/1953/1/art-3/>; PDF: <https://revista.svhm.org.ve/download/article/13>).
El repo ya lo usaba para el Hospital Linares y la asistencia (`src/hitos/datos/hospital-linares.js`,
`docs/hospitales-integracion.md`). Soto lo escribió para el curso de directores de hospitales del MSAS de
1947-1948, a pedido de Zúñiga Cisneros.

La frase está en la p. 43 del PDF, **bajo el epígrafe «Hospital Municipal Risquez:»**, el sanatorio para
tuberculosos abierto el 15 de noviembre de 1937 en la antigua hacienda de Cotiza (p. 40; el texto dice «1947», errata
evidente: el párrafo sigue «En sus comienzos para este año 1937»). Leída entera:

> Hospital Municipal Risquez: Este hospital tuvo un crecimiento muy rápido, de manera que -para julio de 1938-
> contaba con 175 enfermos […] Para el 1939: se crea un centro de transfusión sanguínea en la Maternidad Concepción
> Palacios […] Se crea un auditorio moderno en el Hospital Vargas: la sala Nº 18 que antes estaba ocupada por
> maternidad es dada al servicio de terapéutica quirúrgica aplicada; […] en el Hospital Rísquez, el 17 de diciembre
> de 1939 se le anexa una nueva sección, para niños menores de 3 años; constaba de 12 “boxes” […] El 5 de julio de
> 1939 se inauguraron 2 salas para hombres, 2 para mujeres, y se les dio en nombre de pabellones Carlos J. Bello y
> Ángel Larralde; el pabellón para lactantes fue inaugurado el 17 de diciembre de 1939; tenía pues capacidad este
> hospital así; adultos, 128 camas; niños, 12 camas; y 6 para aislamientos […]

Que «este hospital» es el Rísquez y no el Vargas lo dicen cuatro cosas del propio texto: el epígrafe; la sección
de lactantes, que se anexa «en el Hospital Rísquez» el mismo 17 de diciembre de 1939 en que se inaugura el
«pabellón para lactantes», con las mismas 12 plazas («12 “boxes”» y «niños, 12 camas»); las 6 camas de
aislamiento, que son las que el Rísquez tenía desde 1937 según la p. 40; y que Ángel Larralde era tisiólogo, al
que Soto presenta en la p. 37 como «fundador de la Tisiología en Venezuela» según J. I. Baldó. El estudio de
Miraflores tomó la mención del Vargas que está en medio del párrafo (el auditorio) como sujeto de lo que sigue.

**Lo que sí pasó en el Vargas en esos años**, según la misma fuente y la tesis doctoral de Federico Arteta,
*Historia social del Hospital Vargas de Caracas. Medicina y modernidad en Venezuela (1891-1967)*, UCV, 2018
(<https://saber.ucv.ve/jspui/handle/10872/23541>), que el dossier daba como no consultada:

- 1938: el Puesto de Socorro y el servicio de Traumatología (inaugurados el 30 de junio de 1938, Arteta, nota 791,
  p. 295 del PDF), «un Puesto de Emergencia al nos oeste [sic] y un servicio de traumatología al sur oeste del Hospital»
  (Arteta, p. 289 del PDF). Soto (p. 40) dice que primero funcionó en una casa de tres pisos en la esquina de Santa
  Teresa y que luego «se construyen pabellones especiales para aquella época, en un anexo del hospital Vargas, con 4
  salas con capacidad para 25 camas cada una», sin fecha ni sitio.
- 1938: la Maternidad Concepción Palacios se inaugura el 17 de diciembre y la maternidad del Vargas pasa a ella
  (Soto, p. 43).
- 1939: la sala 18, que había sido de maternidad, pasa a terapéutica quirúrgica, y se crea un auditorio (Soto,
  p. 43), inaugurado en diciembre según Arteta (nota 791).
- 1941: piso de granito, reparación de las salas 2, 4, 6, 11 y 14 y dormitorios «entre las salas 6, 7 y 8» (Arteta,
  p. 295 del PDF).

**Ninguna de las dos fuentes trae una planta posterior a 1936.** Arteta reproduce planos de 1909 (edificio de
operaciones), de 1911 (el hospital entero, de Zúñiga Cisneros) y de 1930 (la remodelación de las salas y la capilla
norte, de los archivos del MOP vía Oscar Beaujon, *Biografía del Hospital Vargas*, MSAS, 1961, foto n.º 671), y
fotos de 1941 y 1954; nada que ubique el anexo de Emergencia y Traumatología. En Arteta, Carlos J. Bello y Ángel
Larralde aparecen solo como médicos del Vargas (pp. 227, 228, 231 y 236 del PDF), y «Hospital Carlos J. Bello» es el
de la Cruz Roja.

**Consecuencia.** No hay «anexos de 1939» del Vargas que ubicar: el #435 pedía ubicar algo que no existió. El
anexo de Emergencia y Traumatología de 1938 sí existió, pero no tiene sitio ni forma con fuente; lo resolvería la
*Biografía del Hospital Vargas* de Beaujon (1961, dos tomos, con documentos y planos del MOP), que no está en línea.

## Integración en Caracas

- `src/hitos/datos/hospital-vargas.js` define la huella (100 × 270 m nominales) en el sistema de píxeles de 1936, centrada aproximadamente en (9796, 4503). La ubicación se derivó de la planta de Mestre y del TPS existente. Estas dimensiones son interpretativas, no catastrales.
- `src/hitos/hospital-vargas.js` construye los pabellones en la malla común. Las filas, vanos y galerías simplifican las fuentes; en 1889 levanta solo los muros perimetrales de cada pabellón, sin cubierta, como convención de obra: representa la planta que el plano dibuja, no afirma avance ni terminación.
- `src/hitos/datos/civiles.js` y `src/hitos/partes.js` enlazan el hito con el render, el tiempo y la marca existente `hospital-vargas`; no duplican su ficha ni su cronología.
- La reserva del solar suprime las casas genéricas y árboles dentro del recinto desde 1889, manteniendo intactas las manzanas exteriores. La colisión peatonal se limita a los cuatro pabellones y al núcleo; jardines y corredores quedan transitables.
- `tests/unit/hospital-vargas.test.js` verifica registro único, fases, aparición desde 1889, reservas y geometría finita. `tests/unit/hitos.test.js` incluye el suelo del pabellón en la verificación de apoyos sobre el relieve.
- El conjunto añade 4.800 vértices (2.376 triángulos; ~0,43 MB de atributos CPU), integrado en la malla de hitos compartida.

El hito reconstruye el núcleo y las cuatro filas de salas legibles en 1889. Los edificios que aparecen alrededor en los mapas posteriores siguen como unidades del plano; no se declaran ampliaciones hospitalarias sin una identificación documental del predio.

## Capturas

Las capturas comparables de las seis épocas están en [`docs/capturas/hospital-vargas/`](capturas/hospital-vargas/), con la misma cámara (`tests/e2e/capturas-hospital-vargas.mjs`) y los datos regenerados con R13 (28-11-2026). En 1772 y 1843 no hay hospital; en 1889 se ven los muros en obra, sin cubierta; en 1911, los pabellones techados con teja y las galerías; en 1936 y 1946, la cubierta plana. `perspectiva-1911.png` muestra las galerías, las fachadas y los vanos del núcleo desde un ángulo bajo; `antes-perspectiva-1911.png` es la misma vista en `main`, con el núcleo ciego. `antes-1889.png` es la vista de 1889 antes del estado en obra, con los pabellones techados.

| 1772 | 1843 | 1889 |
| --- | --- | --- |
| ![1772](capturas/hospital-vargas/1772.png) | ![1843](capturas/hospital-vargas/1843.png) | ![1889](capturas/hospital-vargas/1889.png) |

| 1911 | 1936 | 1946 |
| --- | --- | --- |
| ![1911](capturas/hospital-vargas/1911.png) | ![1936](capturas/hospital-vargas/1936.png) | ![1946](capturas/hospital-vargas/1946.png) |

La ficha de 1936 antes y después de corregir la atribución de los pabellones de 1939 (#435): [`antes-ficha-1936.webp`](capturas/hospital-vargas/antes-ficha-1936.webp) (`main`) y [`despues-ficha-1936.webp`](capturas/hospital-vargas/despues-ficha-1936.webp).

## Marca y reglas de construcción

- **R9, cada nombre en su lugar.** La marca tenía una coordenada suelta, (9660, 4640), a unos 96 m del centro del
  hito: caía en el borde suroeste del solar, sobre el jardín. Ahora va enlazada (`hito: 'hospital-vargas'`) y toma
  la posición del hito, (9796, 4503), sobre el núcleo.
- **R13, ningún hito sobre una manzana.** Medido en `main` por #291 ([`manzanas-hitos.md`](manzanas-hitos.md)): el
  recinto (27.000 m²) es mayor que las manzanas que pisa, que se retiran enteras de 1889 a 1946. Este cambio no
  toca la huella ni la reserva, así que la tabla no cambia.
- **R11, sin anacronismos.** El E2E comprueba que ningún vértice del hospital nace antes de 1889.
- R1 a R12 con `tools/geo/reglas_mapa.py`: no se pudieron medir, la herramienta no existe todavía (F1 de `specs/13`).

## Qué falta

1. **Los anexos de 1939: resuelto (#435).** Los tres pabellones eran del Hospital Municipal Rísquez (Soto, 1953;
   ver arriba). Lo que queda sin ubicar es el anexo de Emergencia y Traumatología de 1938, que necesita una planta
   (Beaujon, 1961, o un plano del MOP de esos años). La línea «Anexos de 1939 sin ubicación verificable» de
   `verificar` en `src/hitos/datos/hospital-vargas.js` quedó vieja: hay que cambiarla la próxima vez que se toque
   el hito.
2. **Prueba a mano de una persona** de las seis épocas.
3. **Datos.** Regenerar y publicar los datos después de los cambios de hitos (`npm run datos:al-dia` avisa).

## Límites

La planta general deriva del plano de 1889, pero alturas, espesores, materiales, medidas de cada pabellón y diseño de fachada son esquemáticos. Las ampliaciones posteriores a 1936 (Emergencia y Traumatología en 1938, dormitorios entre salas en 1941) no tienen planta que las ubique; los «pabellones de 1939» no son de este hospital. El issue #249 no se cierra por esta integración parcial.
