/**
 * Las fichas de el valle (el Ávila, el Guaire, El Calvario y su capilla, el arco) y los primeros lugares que entraron antes de que las fichas se ordenaran por zona (San Agustín, el puente Sucre, el Circo Metropolitano, Hijos de Dios, la reurbanización El Silencio). Formato y criterio de las fuentes en src/fichas-datos.js, que las reúne; el sitio
 * pide este archivo como un bloque aparte, en reposo (src/fichas-partes.js), así que no cuenta en el JS de entrada.
 * Si pasa del tope por bloque (`fichasParteKB`, tools/rendimiento/presupuesto.json), se parte en dos archivos.
 */

export const FICHAS_VALLE = Object.freeze({
  'san-agustin': {
    textos: [[5, 'El templo de Alejandro Chataing se construyó entre 1924 y 1930. Tiene tres naves y un crucero con cúpula rebajada. El catálogo del IPC documenta una torre de 32 m y una cúpula de 24 m; la dirección histórica es Este 14, esquina de Isleños.']],
    dudas: 'Planta aproximada del contorno de los planos de 1936 y de fotos de 1946, sin mensura catastral. Pigmentos, vanos y otras alturas son interpretativos. Se conserva el mismo volumen en ambas épocas; no se ha documentado una reforma entre ellas. La fecha 1930 de la referencia FAC no fecha la toma de su fotografía.',
  },
  'puente-sucre': {
    textos: [[3, 'El puente Constitución cruza el Guaire al término de la calle Sur 7. Fue destruido por la crecida de 1892.'], [4, 'En el mismo cruce funciona el Puente Sucre de 1895, con una armadura metálica superior de 60 m y sin apoyos intermedios.'], [5, 'El cruce ya dispone de un puente de concreto. La armadura metálica anterior fue desmontada y trasladada; no debe representarse como la estructura de esta época.']],
    dudas: 'Silva Contreras documenta la sustitución en 1925 (Memoria MOP 1926, pp. 339–353); FAC 2022 cita 1930. Ambas fechas preceden a 1936. No se fija aquí el año exacto sin cotejar los expedientes. https://fundaayc.com/2022/09/08/1924-inauguracion-del-puente-ayacucho/',
  },
  'circo-metropolitano': {
    textos: [[4, 'Abrió el 2 de febrero de 1896, entre Miranda y Puerto Escondido. El Circo Metropolitano y el Nuevo Circo fueron edificios diferentes y coexistieron. Su estructura permanecía en la época de 1936 y ya había desaparecido en 1946.']],
    dudas: 'Las referencias difieren entre 1942 y 1945 para la demolición. La cronología de FAC, que sí se leyó, fecha en 1945 el cierre. El issue #257 recoge, de segunda mano, que Marín (2011) registra la última corrida el 19-04-1945 citando a Salas (1978), y que 1942 viene de una memoria posterior de Cilento: ni Marín, ni Salas, ni Cilento se leyeron para esta ficha, y nada está cotejado con la prensa de la época. 1945 tiene más apoyos, pero no es una fecha comprobada. Ambas justifican su ausencia en 1946; leído a ojo, el plano de 1946 dibuja vacío el solar. Modelo de Miraflores calzado al ruedo del plano de 1936. Alturas, pigmentos y graderío interpretativos; no es un levantamiento.',
  },
  'hijos-de-dios': {
    textos: [[3, 'Abierto en 1856 en Sabana del Blanco. En esta época está cerrado al uso funerario, pero sus muros, nichos y sepulturas siguen formando parte de la ciudad. El plano de 1889 lo identifica como cementerio de la Concepción.'], [4, 'El plano de Razetti de 1911 lo dibuja en rojo, como los edificios públicos, y su leyenda de cementerios lo lista como «o Hijos de Dios, cerrado»: clausurado, pero con el recinto en pie.'], [5, 'El cementerio clausurado conserva estructuras documentadas en fotografías de los años treinta. El cierre no equivale a su demolición, que ocurrió después de 1946.']],
    dudas: 'Tres recintos y contorno aproximado del plano1936, cotejados con1946. El plano1889 conserva la organización, pero difiere en proporciones; no se supone una reforma. Cuatro hileras de nichos observadas en fotografías. Alturas, espesores, sepulturas y árboles interpretativos; sin capilla independiente documentada.',
  },

  'reurbanizacion-el-silencio': {textos:[[6,'Carlos Raúl Villanueva proyectó siete bloques de viviendas y comercios con patios y soportales. El bloque 7 abrió el 5 de julio de 1944; el conjunto se inauguró el 26 de agosto de 1945. La plaza central se llamó General Rafael Urdaneta, hoy O’Leary. La vista de 1946 usa el levantamiento aerofotogramétrico de ese año y conserva las casas anteriores donde el plano no documenta una sustitución.']],dudas:'Emplazamiento ajustado a huellas OSM mediante la georreferenciación del mapa (RMS 5,09 m). Dimensiones interiores, colores y esculturas interpretativos.'},
  avila: {
    textos: [[1, 'La sierra que cierra el valle por el norte. En las vistas del siglo XIX y en las fotos de comienzos del XX es el fondo de la ciudad: se levanta detrás de los tejados, de un extremo al otro.']],
    dudas: 'El plano de 1936 no rotula la sierra en esta hoja; el nombre es el de uso general.',
  },
  guaire: {
    textos: [
      [1, 'El río del valle corre al sur, lejos de la ciudad colonial: en los planos de 1772 y de 1843, entre las últimas casas y el río todavía hay campo.'],
      [3, 'El plano de 1889 lo escribe «Río Guayre» y ya dibuja un puente de hierro para cruzarlo.'],
      [4, 'La ciudad pasa a la otra orilla: el plano de 1911 rotula El Paraíso, al suroeste, y el de 1936 suma el Puente Sucre.'],
    ],
  },
  calvario: {
    textos: [
      [1, 'El cerro al oeste de la ciudad. El plano de 1772 dibuja una cruz en la cima y ningún edificio. Desde este lado se dibujó la vista de 1839: la ciudad baja, la torre de la Catedral y el Ávila al fondo.'],
      [3, 'El paseo de El Calvario fue inaugurado en 1873, con diseño de Luciano y Eleazar Urdaneta según Arturo Almandoz. El plano de 1889 lo rotula «Paseo El Calvario»: dibuja sus caminos en zigzag, los jardines redondos de la cima, una escalinata en abanico al este y la capilla (templo XIII, «Nª Srª de Lourdes»). En el mapa, en 1889, los caminos y la explanada son de tierra, los jardines de césped y la escalinata de piedra: es el trazado de ese plano, como suelo que sigue el cerro. Solo la capilla tiene volumen; las estatuas, las balaustradas y los muros de las terrazas no se modelan, porque ninguna fuente da sus medidas.'],
      [4, 'El Arco de la Federación, inaugurado en 1895, se levanta en el borde norte del cerro. El plano de 1911 escribe «El Calvario» e «Independencia» y cambia el trazado de los caminos: el mapa dibuja sus caminos, la explanada de la cima y el abanico del este, de tierra y de piedra, leídos en ese plano.'],
      [5, 'El plano de 1936 lo rotula «Paseo Independencia» y marca la «Capilla del Calvario», los jardines de la cima, la escalinata hacia El Silencio y la calle El Túnel, que pasa bajo el cerro. Levanta la capilla y el arco; del paseo, el mapa dibuja los jardines y las escalinatas; los caminos no, porque el plano los traza con líneas sueltas, iguales a los bordes de los taludes.'],
      [6, 'El plano de 1946 rotula «El Calvario» y pinta el cerro de amarillo, con árboles sueltos. El mapa dibuja los caminos blancos del plano de 1946 y el abanico del este; algunos caminos de la ladera oeste no se leen en el plano y faltan.'],
    ],
    dudas: 'No se halló la fecha del cambio de nombre a Independencia: el plano de 1911 ya lo escribe; se mantiene la denominación descriptiva del paseo en 1889 y 1911. El trazado de los caminos difiere entre los planos de 1889, 1911, 1936 y 1946: cada época dibuja el trazado de su plano, salvo los caminos de 1936, que ese plano no distingue de los taludes. Los planos de 1889 y 1911 están mal calzados en el cerro: el trazado se llevó con un calce local de cuatro puntos, con errores de 5 a 15 m en 1889 (dejando uno fuera) y de hasta 7 m en los puntos de 1911; en 1911, dejando uno fuera, los errores van de 12 a 179 m, así que ese calce es inestable lejos de sus puntos (docs/calvario-paseo-georreferencia.json). La guía CCS (ficha 47) habla de terrazas, balaustradas, un lago que servía al acueducto y una escalinata de 110 peldaños, sin fecharlos.',
  },
  'capilla-lourdes': {
    textos: [
      [3, 'La capilla neogótica de Nuestra Señora de Lourdes, en lo alto del paseo. Arturo Almandoz la da por obra de Juan Hurtado Manrique, de 1883; la guía CCS la fecha en 1885 en una ficha y en 1896 en otra. El plano de 1889 ya la dibuja (templo XIII). La planta que ves es la del plano de 1936 llevada hacia atrás, sin prueba de que no cambió; los muros de 9 m son los que publica la guía CCS para el edificio actual.'],
      [5, 'El plano de 1936 la rotula «Capilla del Calvario» y dibuja sus tres cuerpos: nave, crucero y cabecera. El viaducto Unión llega a su pie desde el norte.'],
    ],
    dudas: 'Fecha en disputa (1883, 1885 o 1896). La aguja y su lugar, sobre la cabecera, salen de fotos actuales (2013 a 2016), que no prueban el aspecto antiguo. No se dibujan ojivas, rosetones, pináculos ni contrafuertes.',
  },
  'arco-federacion': {
    textos: [[4, 'El Arco de la Federación fue inaugurado el 28 de octubre de 1895 por Joaquín Crespo; se atribuye a Juan Hurtado Manrique con Alejandro Chataing. Es posterior al paseo de 1873 y no corresponde a la vista de 1889. Lo que ves es una reconstrucción interpretativa: un vano de medio punto, cornisa y ático, con el ancho que dibuja el plano de 1936 y las alturas tomadas por proporción de una foto de hacia 1903. El estudio de Miraflores incorpora un grupo escultórico en el remate, dos figuras al pie, relieves e inscripción «FEDERACION». Son formas simplificadas; no se dibuja la iconografía en detalle.']],
    dudas: 'El MPPC publica 22 × 17 m sin método de medición. Aquí se conserva el calce anterior: el ancho (12,9 m) se lee en el plano de 1936 y la altura del ático (unos 18 m) sale de la foto; las esculturas se elevan sobre esa cota, con una tolerancia de ±3,5 m. El plano de 1936 no lo rotula y el de 1911 no lo dibuja: el lugar se identifica con el nodo de OpenStreetMap, a 6 m.',
  },
  'colegio-la-salle-tienda-honda': {
    textos: [
      [5, 'El Colegio La Salle de Tienda Honda, en la Parroquia Altagracia, «a orillas del río Catuche». Según la Fundación Arquitectura y Ciudad, el colegio se fundó «el 09 de enero de 1922» en una casona de la esquina de Cuartel Viejo, «para luego ser trasladado a las nuevas instalaciones (…) el 15 de mayo de 1924, con la edificación todavía en construcción», «habiéndose concluido la fachada en 1925» y la construcción en 1926. Lo proyectó y lo construyó «el sacerdote, de origen francés Hermano Juan, cuyo nombre seglar era Georges Marie Rouff Eisenkremer», «ingeniero, arquitecto y perito agrónomo». De su forma, la FAC solo dice que el Hermano Juan proyectó «la planta de colegio en U dejando la abertura hacia el paisaje verde y la ciudad en donde se destaca el Panteón Nacional». Aquí no ves el edificio, solo su nombre: ninguna fuente publica una altura, un número de pisos ni un material, y el plano de 1936, que sí dibuja una figura en U abierta al norte en esta cuadra, no la rotula. El punto está en el medio de la cuadra que dan las fuentes y puede errar hasta 65 m a lo largo del frente.'],
      [6, 'En 1946 el colegio sigue en pie, pero el plano DCN de ese año va a 4 m por píxel y no se lee una parcela: sigue sin volumen, solo con su nombre.'],
    ],
    hoy: 'el Colegio La Salle de Tienda Honda, todavía en funcionamiento; la Fundación Arquitectura y Ciudad publica una «Imagen reciente de las instalaciones (…) en 2020».',
    dudas: 'Sin volumen: no hay altura, pisos ni materiales publicados, y la figura en U que el plano de 1936 dibuja en la cuadra no está rotulada; queda medida como candidata en docs/colegio-la-salle-georreferencia.json. La ubicación es la cuadra, no la parcela (±65 m a lo largo del frente). La esquina Tienda Honda no se lee entera en el plano: su rótulo cae en la costura entre las dos hojas. El año 1926 está en el encabezado de la página de la FAC y no en el cuerpo del texto, el año del diseño solo se da como «dos años antes», y esa misma página escribe «Quebrada Honda» por Tienda Honda al contar el traslado de 1924. El pie de su imagen de 1947 habla de «los 50 años de existencia del Colegio en Tienda Honda», que no cuadra con la fundación en 1922 que el mismo texto da.',
  },
  catuche: {
    textos: [
      [1, 'Una de las quebradas que bajan del Ávila y cruzan la ciudad. El plano de 1889 la rotula «Río Catuche»; el de 1936 la dibuja junto a la esquina de Puente Trinidad.'],
      [2, 'Ferdinand Bellermann pintó en 1844–1845 el puente de la Trinidad, de arcos de mampostería sobre la quebrada honda, en el borde norte de la ciudad.'],
    ],
  },
  caroata: {
    textos: [[1, 'La quebrada del oeste del casco. El plano de 1889 la rotula «Río Caroata»; el de 1936 la dibuja bajo los puentes Nuevo, Junín y Arauca.']],
  },
  anauco: {
    textos: [[1, 'Baja del Ávila por el este de la ciudad. Los planos de 1889 y de 1936 lo rotulan «Río Anauco».']],
  },
})
