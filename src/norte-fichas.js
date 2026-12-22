/**
 * Las fichas de el norte. Formato y criterio de las fuentes en src/fichas-datos.js, que las reúne; el sitio
 * pide este archivo como un bloque aparte, en reposo (src/fichas-partes.js), así que no cuenta en el JS de entrada.
 * Si pasa del tope por bloque (`fichasParteKB`, tools/rendimiento/presupuesto.json), se parte en dos archivos.
 */

export const FICHAS_NORTE = Object.freeze({
  'las-mercedes': {
    textos: [
      [1, 'El convento de La Merced ocupaba este sector desde el siglo XVII; su iglesia se trasladó a este lugar en 1681 (IPC). En 1772 recibió la visita del obispo Mariano Martí. El plano de 1772 pone aquí el símbolo de iglesia.'],
      [2, 'El terremoto de 1812 destruyó la iglesia; en 1813 se hizo una capilla provisional. Los últimos religiosos se retiraron en 1839. El templo actual se empezó en 1842: la leyenda del plano de 1843 conserva el nombre «La Merced» (E) y deja el lugar en blanco.'],
      [3, 'El templo se inauguró en 1857 (IPC): tres naves, fachada neoclásica de dos cuerpos con tres puertas y frontis, y dos torres campanario de dos cuerpos, el segundo ochavado, con cúpula y linterna. Es el templo IX del plano de 1889; el de 1936 lo rotula «Iglesia Las Mercedes».'],
    ],
    dudas: 'En 1772 y 1843 no se dibuja ningún edificio: no se halló descripción del convento ni de su iglesia, y en 1843 el templo estaba en obra. Desde 1889 va lo que el catálogo del IPC describe del templo de hoy; no se sabe si las torres son todas de 1857 ni qué se rehízo tras el terremoto de 1900. Ninguna altura está medida.',
  },
  'la-pastora': {
    textos: [
      [1, 'La iglesia del barrio que nace a la salida hacia La Guaira. Se levantó en la década de 1740, y la tradición la atribuye al padre Salvador Bello. El plano de 1775 la numera «14. Temp. de la Pastora». El obispo Martí, que visitó Caracas en 1772, la describe de tres naves con arcos de ladrillo, techo de teja y tres puertas al sur, según La Prensa de Lara. Delante, el plano de 1772 deja un espacio abierto.'],
      [2, 'El terremoto de 1812 derribó el techo y casi todo el templo. En 1842 Ferdinand Bellermann dibujó lo que ves: una torre, los arcos sin techo y, delante, una capilla baja de teja con una cruz sobre un pedestal. La leyenda del plano de 1843 la nombra «La Pastora» (B).'],
      [3, 'El templo actual, con sus dos torres: la obra terminó en diciembre de 1889, según una historia del barrio, y se inauguró en 1890. Es el templo XI del plano de 1889.'],
    ],
    dudas: 'De 1772 no hay dibujo ni medidas: la forma sale de una paráfrasis de prensa del texto de Martí, que no menciona torre, y las medidas son inferidas. Las de 1843 están tomadas a ojo del dibujo. No se sabe si la torre de 1842 es anterior al terremoto o de la reconstrucción que, según una historia del barrio, empezó en 1835.',
  },
  panteon: {
    textos: [
      [2, 'La iglesia de la Santísima Trinidad, al norte de la ciudad. Ferdinand Bellermann la dibujó en ruinas hacia 1842–1845. La leyenda del plano de 1843 la nombra «La Trinidad» (C).'],
      [3, 'Inaugurado como Panteón Nacional en 1875. En 1889 tiene dos torres con agujas y un rosetón central, como en la fotografía de Lessmann de fines del siglo XIX.'],
      [4, 'La reforma de Alejandro Chataing, terminada en 1911, cambia la ornamentación y sustituye el rosetón central por una ventana ojival.'],
      [5, 'La reforma de Manuel Mujica Millán, terminada en 1930, incorpora una torre central alta y dos torres laterales menores con cúpulas. Es la fachada representada en 1936.'],
    ],
    hoy: 'el Panteón Nacional.',
    dudas: 'Fachadas cotejadas con Bellermann, Lessmann y las imágenes de Fundación Arquitectura y Ciudad. Planta, dimensiones, laterales y daños son aproximaciones; no se representan las obras de 1772.',
  },
  'san-carlos': {
    textos: [
      [2, 'La leyenda del plano de Jesurún de 1843 identifica el «Cuartel Veterano» (s), al norte de la ciudad. Mariana Flores (2007) sitúa su construcción entre 1785 y 1790 y cuenta que el terremoto de 1812 lo dejó en ruinas; las reparaciones empezaron en 1839 y no terminaron hasta 1884, según Liendo (2001), citado por Flores. Por eso aquí el cuartel no se dibuja: no se sabe qué quedaba en pie. Las casas que el mapa muestra en el lugar son el relleno genérico de la manzana que dibuja Jesurún, no el edificio.'],
      [3, 'El plano de 1889 numera 21 el «Cuartel San Carlos», ya restaurado: la obra se completó en 1884, según Liendo (2001), citado por Flores (2007). Va el cuadro alrededor de la plaza de armas, de unos 72 por 77 m. Esa medida sale del plano de 1936, no del de 1889: el plano de Mestre lo dibuja de unos 91 por 70 m, con un patio en el centro, y la guía de arquitectura CCS da un cuadro original de 75 por 75 m. Las alturas no tienen fuente y los corredores de arcos del patio no se dibujan.'],
      [4, 'El terremoto de 1900 destruyó parte del cuartel. En la reconstrucción se prolongaron las naves este y oeste y se levantaron la enfermería y las cuatro garitas de las esquinas, según Avendaño (1999), citado por Flores (2007). Desde aquí va el contorno completo del plano de 1936, de unos 72 por 98 m, con el traspatio al norte. Las garitas y la enfermería no se dibujan: ninguna fuente con licencia da su forma ni su lugar.'],
      [6, 'En 1946 se levantó en el patio central el edificio de la Comandancia, según Avendaño (1999), citado por Flores (2007); el plano de 1946 no dibuja nada dentro del patio, y aquí no se dibuja. Bajo el gobierno de Rómulo Betancourt (1945–1948) el cuartel pasó a ser cárcel de presos políticos, según Flores.'],
    ],
    dudas: 'Ninguna altura está medida ni publicada: el piso único de muro y teja se estima sobre fotos de 2008. La guía CCS dice que tiene dos pisos. Que el cuadro de 1889 termine en la crujía norte del patio es una inferencia sobre el plano de 1936; el plano de Mestre lo dibuja más largo. Flores da las obras entre 1785 y 1790; la guía CCS, entre 1787 y 1792.',
  },
  'hospital-civil-hoyo': {
    textos: [
      [2, 'El 6 de diciembre de 1839 se dispuso «la refacción y acondicionamiento del edificio municipal que servía de Cuartel de Milicias» para destinarlo a hospital de Caridad para hombres, según la investigación de Roger Escalona publicada por la Sociedad Venezolana de Historia de la Medicina. El solar tenía al oeste la calle Leyes Patrias (Norte 2 – Sur 2), al norte la calle Unión, al sur la Cárcel Pública —el solar de La Rotunda— y al este una casa de particulares en la esquina del Hoyo. Esa casa no se modela.'],
      [3, 'El plano de Mestre de 1889 lo numera 29, «Hospital civil», y dibuja su manzana justo al norte de la 30, «Cárcel»: esa mancha es la huella que ves. La esquina que los planos de 1889 y de 1936 rotulan «El Hospital» cae en su linde noroeste. En 1891 los enfermos pasaron al recién inaugurado Hospital Vargas.'],
    ],
    hoy: 'La manzana quedó entre las esquinas de El Hospital, El Hoyo y La Cárcel, al norte de la plaza La Concordia.',
    dudas: 'La huella sale del polígono de Mestre calzado al mosaico de 1936, no de una mensura: Mestre dibuja la cuadra más larga que la del mapa, así que el frente va 14 m al sur, sobre la línea de fachada, para dejar libre la calle, y el fondo se recortó de 61 a 40 m para no pisar la huella de la cárcel, que el repo toma del plano de Razetti de 1911, posterior a la ampliación. Las cuatro crujías alrededor de un patio, la altura y los tejados son interpretativos: la fuente describe el programa del hospital, no su planta ni su alzado, y no se identificó ninguna vista de época. En 1843 aparece por continuidad, porque el decreto es de 1839 y el plano que lo dibuja es el de 1889. Razetti rotula en 1911 «Cuartel del Hoyo» en ese solar; que sea la misma fábrica reusada es una hipótesis sin fuente, y por eso el edificio no sigue después de 1889.',
  },
  'hospital-caridad': {
    textos: [
      [1, 'El hospital de Nuestra Señora de la Caridad para mujeres se empezó a construir el 8 de diciembre de 1685 «en un solar que lindaba con el Hospital de San Pablo» y abrió el 17 de diciembre de 1691, según la investigación de Roger Escalona publicada por la Sociedad Venezolana de Historia de la Medicina. Empezó con ocho camas y una sala para enfermas; el obispo Martí lo visitó en 1772. El Hospital de San Pablo, que quedaba entre este y la iglesia, no se modela.'],
      [3, 'El plano de Mestre de 1889 lo numera 26 bis, «Hospital de mujeres»: una faja que atraviesa la cuadra de norte a sur, al oeste de donde estuvo San Pablo. La iglesia y el Hospital de San Pablo se demolieron en 1876; el de mujeres siguió abierto hasta que en 1891 sus enfermas pasaron al recién inaugurado Hospital Vargas.'],
    ],
    hoy: 'La cuadra quedó al oeste del Teatro Municipal, que se levantó donde estuvo la iglesia de San Pablo.',
    dudas: 'La huella sale de la mancha del plano de 1889 calzado al mosaico de 1936 (RMS 7,6 m), no de una mensura, y va corrida 8 m al norte para que su frente dé a la calle del mapa, como en el plano. En 1772 y 1843 va la misma por continuidad: la leyenda del plano de 1843 no lo nombra, y tras el terremoto de 1812 un informe de 1814 halló «todos los hospitales derrumbados»; no se sabe si el edificio de 1889 es el de 1691. Las cuatro crujías alrededor de un patio angosto, la altura y los tejados son interpretativos: la fuente da el programa del hospital, no su planta.',
  },
  'hospital-linares': {
    textos: [
      [4, 'El edificio se levantó en 1893 para el Hospital de Niños, llamado Linares por su promotor, el banquero Juan Esteban Linares, entre las esquinas de Paradero y Puente Anauco. En 1910 el Gobierno lo compró para el Hospital Militar y Naval: el plano de Razetti de 1911 lo marca con la letra f, «Hospital Militar».'],
      [5, 'Juan Vicente Gómez cedió la casa a la Cruz Roja Venezolana y mandó al Ministerio de Obras Públicas a reformarla, con demoliciones al fondo; las obras estaban terminadas el 14 de febrero de 1936 y el hospital se reinauguró ese año. El plano de 1936 todavía lo rotula «Hospital Militar»: su contorno, con dos patios y un cuerpo diagonal sobre la quebrada, es la planta que ves.'],
    ],
    hoy: 'Es el Hospital Carlos J. Bello de la Cruz Roja Venezolana, en La Candelaria.',
    dudas: 'La planta de 1911 es la mancha del plano de Razetti y la de 1936, el contorno del plano DCN; Razetti pone el frente unos 20 m más atrás y no se sabe si es lo esquemático del plano o la reforma de 1935–1936. Qué parte es la de 1893 no se sabe. La altura (un piso alto con azotea) se estima sobre una foto sin fecha de la fachada. La salida de los militares es de 1931 según Escalona y posterior a 1934 según la fuente de 1953.',
  },
  'hospital-vargas': {
    textos: [
      [3, 'Las obras del Hospital Vargas comenzaron en 1888. El plano de Mestre de 1889 ya dibuja su planta y lo identifica con el número 43, pero el hospital aún no estaba inaugurado: aquí se muestra en obra, con los muros de los pabellones sin techo. Ninguna fuente mide el avance de ese año; es una convención.'],
      [4, 'El Hospital Vargas fue inaugurado el 1 de enero de 1891 y comenzó a atender pacientes el 5 de julio de ese año, según la investigación de Roger Escalona publicada por la Sociedad Venezolana de Historia de la Medicina.'],
      [5, 'El Hospital Vargas, en servicio desde 1891, cambió de techos después de 1930: según Caracas en 450, las cubiertas ojivales de madera se sustituyeron por platabandas, sin fecha para cada pabellón. Aquí llevan cubierta plana desde 1936.'],
    ],
    dudas: 'El plano de 1889 permite localizar el proyecto, no determinar el avance exacto de sus obras: el modelo de ese año levanta los muros de la planta que el plano dibuja, sin cubierta, como convención de obra. No consta en qué año se cambió la cubierta de cada pabellón: que en 1936 ya fueran planas es una interpretación. Los tres pabellones de 1939 que se le atribuían (Carlos J. Bello, Ángel Larralde y de lactantes) no son de este hospital: la fuente de 1953 de donde sale la cita los pone en el Hospital Municipal Rísquez, el sanatorio antituberculoso de Cotiza (Guillermo Soto, Revista de la Sociedad Venezolana de Historia de la Medicina, 1953: https://revista.svhm.org.ve/ediciones/1953/1/art-3/). Lo que sí se sabe del Vargas en esos años, el Puesto de Emergencia y Traumatología de 1938 y el auditorio de 1939, no tiene planta que lo ubique: no se modela.',
  },
  'instituto-anatomico': {
    textos: [
      [4, 'El general Juan Vicente Gómez decretó la construcción del Instituto Anatómico el 19 de diciembre de 1910; las obras corrieron del 27 de diciembre de 1910 a junio de 1911, con proyecto del ingeniero Ricardo Razetti y construcción de Carlos Martínez, supervisadas por Luis Razetti, y se inauguró el 25 de junio de 1911: la escuela de medicina junto al Hospital Vargas, con su anfiteatro (lawebdelasalud.com). El plano de Razetti de 1911 lo lista como n.º 17 y lo pinta solo como mancha roja esquemática entre las esquinas de Pirineos y San Lorenzo: lo que ves es la planta del plano de 1936 llevada hacia atrás, levantada como envolvente de techo plano a altura estimada.'],
      [5, 'El plano DCN de 1936 lo rotula «Escuela de Medicina» y raya sus alas alrededor de los patios: de ahí sale la planta. Desde 1912, con la universidad clausurada, el edificio fue sede de una escuela privada de medicina y luego de la escuela médica oficial de San Lorenzo (lawebdelasalud.com).'],
      [6, 'La copia consultada del plano de 1946 dibuja un edificio destacado en el mismo solar, sin dejar leer su contorno: sigue la planta de 1936. El edificio quedó en pie hasta 1960, cuando fue demolido para dar paso a la Escuela de Medicina José María Vargas; su reemplazo en la Ciudad Universitaria se terminó en 1949 y abrió tres años después.'],
    ],
    hoy: 'la Escuela de Medicina José María Vargas de la UCV, levantada tras la demolición de 1960.',
    dudas: 'Ninguna altura está medida ni publicada: la envolvente de 7 m con techo plano es decisión del modelador. La planta de 1936 se lleva hacia atrás a 1911 sin prueba de que el edificio no cambió, y su rayado se lee entre las letras del rótulo (las alas interiores van con ±2 m). Existe una foto de 1911 («Instituto Anatómico, esquina de San Lorenzo», lawebdelasalud.com), sin licencia ni autor identificados: no se usa para fachada ni alturas.',
  },
})
