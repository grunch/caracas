/**
 * Los textos de las fichas: lo que el proyecto puede decir de cada lugar marcado, por época (formato en
 * src/fichas.js y specs/05). La clave es el id de la marca (src/marcas-datos.js).
 *
 *   id: { textos: [[desde, 'párrafo'], …],   // desde = índice de época (1 = 1772 … 5 = 1936), en orden
 *         hoy: 'qué es hoy', dudas: 'lo que falta verificar' }
 *
 * De dónde sale cada frase: de lo que dibujan y rotulan los planos del catálogo (la leyenda numerada del de
 * 1889, los rótulos de los de 1911 y 1936), de las imágenes de fuentes/imagenes (sus fichas y el README) y de
 * las notas de las marcas y de los hitos. Lo que es conocimiento general de la historia de la ciudad, sin
 * cotejar todavía con una fuente del catálogo, no va en el texto como un hecho más: va en `dudas`, que la
 * ficha muestra como «Por verificar». `hoy` nombra lo que hay en el lugar en la ciudad actual.
 * La leyenda del plano de 1843 (Jesurún) está transcrita y cotejada en specs/auditoria-1843 (T81): se cita con su
 * letra. La del plano de 1772, no.
 * Un lugar sin entrada muestra la nota de su marca y la fuente de su nombre.
 */
import { FICHAS_PUENTES_CRUCES } from './puentes-cruces-datos.js'
import { FICHAS_PUENTES_RESTANTES } from './puentes-restantes-datos.js'
import { FICHAS_CIUDAD_UNIVERSITARIA } from './ucv-1946-datos.js'

const SIN_LEYENDA = 'el nombre de 1772 no se cotejó con la leyenda de ese plano'

export const FICHAS = Object.freeze({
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
    textos: [[3, 'Abierto en 1856 en Sabana del Blanco. En esta época está cerrado al uso funerario, pero sus muros, nichos y sepulturas siguen formando parte de la ciudad. El plano de 1889 lo identifica como cementerio de la Concepción.'], [5, 'El cementerio clausurado conserva estructuras documentadas en fotografías de los años treinta. El cierre no equivale a su demolición, que ocurrió después de 1946.']],
    dudas: 'Tres recintos y contorno aproximado del plano1936, cotejados con1946. El plano1889 conserva la organización, pero difiere en proporciones; no se supone una reforma. Cuatro hileras de nichos observadas en fotografías. Alturas, espesores, sepulturas y árboles interpretativos; sin capilla independiente documentada.',
  },

  'reurbanizacion-el-silencio': {textos:[[6,'Carlos Raúl Villanueva proyectó siete bloques de viviendas y comercios con patios y soportales. El bloque 7 abrió el 5 de julio de 1944; el conjunto se inauguró el 26 de agosto de 1945. La plaza central se llamó General Rafael Urdaneta, hoy O’Leary. La vista de 1946 usa el levantamiento aerofotogramétrico de ese año y conserva las casas anteriores donde el plano no documenta una sustitución.']],dudas:'Emplazamiento ajustado a huellas OSM mediante la georreferenciación del mapa (RMS 5,09 m). Dimensiones interiores, colores y esculturas interpretativos.'},
  // --- el valle ---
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
      [3, 'El paseo de El Calvario fue inaugurado en 1873, con diseño de Luciano y Eleazar Urdaneta según Arturo Almandoz. El plano de 1889 lo rotula «Paseo El Calvario»: dibuja sus caminos en zigzag, los jardines redondos de la cima, una escalinata en abanico al este y la capilla (templo XIII, «Nª Srª de Lourdes»). En el mapa solo la capilla tiene volumen: terrazas, caminos, escalinata y estatuas no se modelan, porque ninguna fuente con licencia da su diseño en esa fecha.'],
      [4, 'El Arco de la Federación, inaugurado en 1895, se levanta en el borde norte del cerro. El plano de 1911 escribe «El Calvario» y «Paseo Independencia» y cambia el trazado de los caminos; el mapa no los modela.'],
      [5, 'El plano de 1936 lo rotula «Paseo Independencia» y marca la «Capilla del Calvario», la escalinata hacia El Silencio y la calle El Túnel, que pasa bajo el cerro. De todo eso, el mapa levanta la capilla y el arco.'],
    ],
    dudas: 'No se halló la fecha del cambio de nombre a Independencia: el plano de 1911 ya lo escribe; se mantiene la denominación descriptiva del paseo en 1889 y 1911. El trazado de los caminos difiere entre los planos de 1889, 1911, 1936 y 1946 y no se modela ninguno. La guía CCS (ficha 47) habla de terrazas, balaustradas, un lago que servía al acueducto y una escalinata de 110 peldaños, sin fecharlos.',
  },
  'capilla-lourdes': {
    textos: [
      [3, 'La capilla neogótica de Nuestra Señora de Lourdes, en lo alto del paseo. Arturo Almandoz la da por obra de Juan Hurtado Manrique, de 1883; la guía CCS la fecha en 1885 en una ficha y en 1896 en otra. El plano de 1889 ya la dibuja (templo XIII). La planta que ves es la del plano de 1936 llevada hacia atrás, sin prueba de que no cambió; los muros de 9 m son los que publica la guía CCS para el edificio actual.'],
      [5, 'El plano de 1936 la rotula «Capilla del Calvario» y dibuja sus tres cuerpos: nave, crucero y cabecera. El viaducto Unión llega a su pie desde el norte.'],
    ],
    dudas: 'Fecha en disputa (1883, 1885 o 1896). La aguja y su lugar, sobre la cabecera, salen de fotos actuales (2013 a 2016), que no prueban el aspecto antiguo. No se dibujan ojivas, rosetones, pináculos ni contrafuertes.',
  },
  'arco-federacion': {
    textos: [[4, 'El Arco de la Federación fue inaugurado el 28 de octubre de 1895 por Joaquín Crespo; se atribuye a Juan Hurtado Manrique con Alejandro Chataing. Es posterior al paseo de 1873 y no corresponde a la vista de 1889. Lo que ves es su silueta: un vano de medio punto, cornisa y ático, con el ancho que dibuja el plano de 1936 y las alturas tomadas por proporción de una foto de hacia 1903. El grupo escultórico del remate, las dos figuras del pie, los relieves y la inscripción «FEDERACION» no se dibujan.']],
    dudas: 'Ninguna medida del arco está publicada: el ancho (12,9 m) se lee en el plano de 1936 y la altura (unos 18 m) sale de la foto, con una tolerancia de ±3,5 m. El plano de 1936 no lo rotula y el de 1911 no lo dibuja: el lugar se identifica con el nodo de OpenStreetMap, a 6 m.',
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

  // --- la plaza y sus alrededores ---
  'plaza-bolivar': {
    textos: [
      [1, 'La plaza mayor era el mercado de la ciudad: una explanada de tierra rodeada de galerías de arcos, con hileras de puestos bajo toldos. Así la muestran un grabado fechado en 1852 y la pintura que Camille Pissarro hizo de ella por esos años.'],
      [2, 'Desde el acuerdo de la Diputación Provincial del 10 de diciembre de 1842 su nombre oficial es Plaza Bolívar. Todavía funciona como mercado: el nombre no anticipa el jardín ni la estatua ecuestre inaugurada en 1874.'],
      [3, 'Hacia 1870 el mercado ya no está: la foto de Lessmann y la acuarela de Bolet muestran la plaza en obra, con los árboles recién plantados. Después llega el jardín, con canteros, faroles, una reja alrededor y, en el centro, la estatua ecuestre de Bolívar, inaugurada el 7 de noviembre de 1874. El plano de 1889 ya la llama Plaza Bolívar.'],
      [4, 'Las fotos de 1910 a 1920 la muestran con el piso de mosaico en damero, los faroles de varios brazos y los árboles ya crecidos.'],
    ],
    hoy: 'la Plaza Bolívar, con la misma estatua.',
    dudas: 'El nombre oficial aparece desde 1843 por el acuerdo de 1842; la plaza conserva el mercado. El jardín y la estatua de 1874 pertenecen a una etapa posterior.',
  },
  catedral: {
    textos: [
      [1, 'En la esquina de La Torre, con la fachada hacia la plaza y la torre a su izquierda, al norte. La torre es lo más alto de la ciudad colonial: en las vistas sobresale dos o tres veces sobre los tejados.'],
      [2, 'La leyenda del plano de 1843 la nombra primera entre las iglesias, capillas y conventos (A).'],
      [3, 'El plano de 1889 la cuenta primera entre los templos (I). Las imágenes de 1867 a 1920 muestran la fachada barroca de dos cuerpos y la torre de tres, con reloj y cupulín.'],
    ],
    dudas: 'No tenemos imagen de la Catedral anterior a la década de 1860: en 1772 y 1843 aparece con el aspecto de esas fotos.',
  },
  'palacio-arzobispal': {
    textos: [
      [1, 'Al sur de la Catedral, frente a la plaza y en la esquina de Las Gradillas, la residencia y el despacho del obispo. El conjunto ya existía en el siglo XVIII; se representa como hipótesis una casa de dos plantas con vanos adintelados, balcones, alero de tejas y dos patios con galerías.'],
      [2, 'Desde la erección de la arquidiócesis en 1803 (ejecutada en 1804) es el Palacio Arzobispal. Sin un alzado fiable posterior al terremoto de 1812, el modelo conserva la misma hipótesis colonial y no inventa una reforma. La leyenda del plano de 1843 lo nombra «Palacio Arzobispal» (j).'],
      [3, 'La reforma de la fachada de 1876–1877, en tiempos de Guzmán Blanco, le dio vanos de arco rebajado, balcones de hierro, bandas horizontales, cornisa y un pretil de recuadros, como los muestra una postal de Bernardo Roswaag de hacia 1920. Su aplicación a 1889 es una retroproyección.'],
      [5, 'La misma envolvente se mantiene en 1911 y 1936, sin cambios documentados entre ambas fechas. El plano de 1936 dibuja la manzana junto a la Catedral sin rotular el palacio.'],
    ],
    hoy: 'el Palacio Arzobispal de Caracas, sede de la arquidiócesis; su fachada se restauró en 1979–1980 y hoy muestra alero de tejas sin el pretil de la postal.',
    dudas: 'Modelo interpretativo, no un levantamiento: la huella de 34 × 36 m, la fachada lateral, los patios y las cubiertas son hipótesis; el alzado colonial se proyecta hacia atrás desde los seis ejes de la fachada actual, y la postal que orienta la reforma está fechada solo de forma aproximada. Colores no verificados.',
  },
  'casa-amarilla': {
    textos: [
      [1, 'En el lado oeste de la Plaza Mayor, la sede del Ayuntamiento, terminada en 1750, era contigua a la cárcel. El cuarto de manzana describe el solar original, no una medida comprobada del edificio actual. Aquí ocurrió la escena del Cabildo del 19 de abril de 1810. Se representan dos inmuebles con patios y un solar posterior; sus formas son hipótesis.'],
      [2, 'Los inmuebles dañados en el terremoto de 1812 fueron reunidos y abiertos como Casa de Gobierno en 1842. El modelo de 1843 conserva tejados y una fachada sobria; la pintura de Bolet de 1870 sirve como referencia retrospectiva, no como testimonio directo de ese año.'],
      [3, 'La reforma de Juan Hurtado Manrique de 1874 dio al conjunto su fachada neoclásica y el pabellón sur. El amarillo y la residencia presidencial se asocian con 1877. El modelo incluye una puerta en ese extremo, tres vanos arqueados sobre un balcón común y el asta con bandera. El plano de 1889 la numera 5, «Casa amarilla».'],
      [4, 'La postal de hacia 1904 muestra cornisa, balcones de hierro y remate central. Se conserva esa envolvente en 1911. La asignación de todo el inmueble a Relaciones Exteriores ocurrió en 1912; no se anticipa en esta fecha.'],
      [5, 'El plano de 1936 la rotula «Min. del Exterior». Se representa una cubierta mixta por la reforma parcial de hacia 1930; la ubicación de la platabanda es hipotética. No se añade la ampliación de 1938 ni se anticipa la sustitución completa de los tejados de 1957.'],
    ],
    hoy: 'la Casa Amarilla Antonio José de Sucre, sede histórica de la Cancillería.',
    dudas: 'Modelo interpretativo aprobado visualmente, no un levantamiento: medidas, linderos, alzados coloniales, patios y casamata son hipótesis. La pintura de 1870 orienta 1843; las fotos modernas afinan los ornamentos sin demostrar su fecha. Relieves y escudos simplificados. La localización de las cubiertas reformadas en 1930 queda por verificar. La leyenda del plano de 1843 trae un «Palacio del Gobierno» (i): que sea esta casa, falta verlo en la letra del plano.',
  },
  capitolio: {
    textos: [
      [1, 'Toda esta manzana pertenecía al convento de las Concepciones (fundado en 1636–1637), que dio nombre a la esquina de Las Monjas. La reconstrucción sitúa la iglesia al norte, orientada hacia el este, un claustro principal de dos plantas, dependencias al oeste y una amplia huerta amurallada al sur.'],
      [2, 'El terremoto de 1812 dañó la iglesia, los claustros y las tapias del convento, aunque la comunidad permaneció aquí hasta 1874. Mientras tanto, el Congreso sesionaba en el vecino convento de San Francisco, cruzando la calle hacia el sur. La leyenda del plano de 1843 lo nombra «Convento de Concepciones» (K).'],
      [3, 'Tras expropiar la huerta sur en 1872 y clausurar el convento en 1874, se levantó el conjunto neoclásico de Luciano Urdaneta: el Palacio Legislativo al sur (1873) y el Palacio Federal al norte, con el Salón Elíptico y las cariátides (1876–1877), en torno al patio con la fuente de hierro de 1875. El plano de 1889 numera 1, «Capitolio», y 2, «Palacio Federal»; el salón aún conservaba su bóveda elíptica achatada original.'],
      [4, 'Entre 1890 y 1891 se montó la sobrecúpula metálica belga de hierro y zinc con linterna calada, proyectada por Antonio Malaussena para proteger de filtraciones la Batalla de Carabobo, pintada por Martín Tovar y Tovar en 1888. Una foto de entre 1915 y 1920 muestra el salón ovalado por dentro.'],
      [5, 'El plano de 1936 rotula «Palacio Federal» y dibuja las cuatro alas en torno al jardín y el óvalo del Salón Elíptico al norte, todavía coronado por la sobrecúpula de zinc y la linterna calada de Malaussena.'],
    ],
    hoy: 'el Palacio Federal Legislativo (sede de la Asamblea Nacional), coronado desde 1958 por su sobrecúpula elíptica dorada de aluminio anodizado.',
    dudas: `Modelo interpretativo aprobado visualmente, no un levantamiento: los alzados del convento y sus reparaciones posteriores a 1812 no tienen testimonio de época, y la bóveda de 1877 y la altura de los chaguaramos son aproximadas; ${SIN_LEYENDA}.`,
  },
  universidad: {
    textos: [
      [1, 'El convento de San Francisco, pegado al costado de su iglesia. El plano de 1772 pinta la cuadra entera como edificada, sin su interior, y no se halló una descripción del convento de esos años: el claustro que ves es una lectura hacia atrás, con la planta del edificio de hoy. La parte de atrás no se dibuja: según Wikipedia, que no cita de dónde lo toma, se terminó en 1794.'],
      [2, 'El convento se suprimió con la ley de 1821 y el edificio fue cuartel y hospital. En 1838 alojaba la Dirección General de Instrucción y el Colegio de la Independencia, y desde 1844 las Cámaras Legislativas, según Leopoldo Briceño-Iragorry (2001); Wikipedia pone a la Cámara de Diputados entre 1840 y 1845. El plano de 1843 deja en blanco una plazuela delante, que aquí todavía tiene casas, y una litografía de hacia 1845 muestra el frente, bajo y con tejado. Los tres patios en fila son los que dibuja el plano de 1889 y los que tiene el edificio de hoy; cuánto tumbó el terremoto de 1812 y cuándo se rehízo, no se halló. Las alturas y los corredores cerrados son una interpretación.'],
      [3, 'La Universidad se mudó al antiguo convento en 1856, según Briceño-Iragorry (2001). Guzmán Blanco le mandó cambiar la fachada colonial por la neogótica, obra de Juan Hurtado Manrique, y el paraninfo del piso alto se inauguró el 3 de diciembre de 1876. A su lado, según IAM Venezuela, el 28 de octubre de 1875 se inauguró la fachada del Museo, con una torre pensada como observatorio; el edificio se completó en 1883 para la Exposición Nacional. El plano de 1889 pone aquí la Universidad (3), con tres patios en fila, frente al Capitolio; el de 1936, la «Universidad Central». Las fotos muestran ventanas ojivales, pináculos y una torre de aguja. El dibujo lleva ahora la cuadra completa, de calle a calle, y casi todo él es interpretación: que la fachada corra los 108 m de esquina a esquina sale de que IAM Venezuela, citando el catálogo del IPC (cita de segunda mano, no cotejada), llame al Museo «una continuación de la fachada» —Wikipedia, sin citas, dice en cambio que la fachada norte se extendió en 1922—; que el patio del sur estuviera abierto a la calle es una lectura de Briceño-Iragorry, que describe esa fachada «abierta, con escalinatas» hasta la reforma de 1930; el patio del noroeste se leyó del plano de 1936; el del suroeste lo deja en blanco Mestre y aquí se cubre en 1936 porque el plano de ese año raya la cuadra entera, pero el año real no se halló. El interior fuera de los claustros es una lectura de los planos y ninguna altura está medida, ni la de la torre.'],
    ],
    hoy: 'el Palacio de las Academias.',
    dudas: `${SIN_LEYENDA} La leyenda del plano de 1843 no nombra el convento aparte: solo la iglesia, «San Francisco» (N). Las fuentes no coinciden en cuándo se hizo el convento (1577–1586 según Wikipedia; desde 1684–1687 según Briceño-Iragorry e IAM Venezuela) ni en si la reforma de 1872–1876 le agregó un segundo piso (Wikipedia) o mantuvo la altura (guía de arquitectura de Caracas). Lo que hubo al oeste de los claustros antes de 1875 no tiene fuente: queda vacío. Desde 1889 quedan abiertas, además: hasta dónde llegaba el frente antes de 1922 (la continuación del Museo es una cita de segunda mano y choca con la extensión de 1922 que da Wikipedia, sin citas); en qué año se cubrió el patio del suroeste, que aquí se cierra en 1936 solo porque el plano de ese año raya la cuadra entera; qué rotula el número 4 de Mestre, junto a La Bolsa, porque su leyenda no está transcrita; y las alturas, todas sin medir: la torre del observatorio va de 16 m por proporción, así que asoma sobre el frente que la rodea pero no pasa del gablete central.`,
  },
  'san-francisco': {
    textos: [
      [1, 'La iglesia de la Inmaculada Concepción, del convento franciscano (el primer esquema de la ciudad, de 1578, ya nombra San Francisco). Reconstruida tras el terremoto de 1641 y reformada en 1745, luce una portada barroca de un solo portal con las tres esculturas genovesas de mármol de 1655 y un campanario de tres arcos en su costado oeste.'],
      [2, 'Resistió en pie el terremoto de 1812. Aquí Bolívar recibió el título de Libertador en 1813 y se celebraron sus exequias en 1842. Una litografía de hacia 1845 muestra su portada barroca, el campanario oeste con chapitel de teja y, al lado, el frente bajo del convento. La leyenda del plano de 1843 la nombra «San Francisco» (N).'],
      [3, 'Templo VII en el plano de 1889. Entre 1887 y 1889 Juan Hurtado Manrique rehízo la fachada por encargo de Guzmán Blanco: sin campanario, con tres puertas, las estatuas de 1655 bajo un gran óculo y un remate de volutas y frontón curvo partido.'],
      [5, 'En el plano de 1936, «Iglesia San Francisco», a cargo de los jesuitas desde 1922, junto a la Universidad Central.'],
    ],
    hoy: 'la Iglesia de San Francisco (Monumento Histórico Nacional desde 1956), junto al Palacio de las Academias y la Ceiba de San Francisco.',
    dudas: 'Los alzados laterales de 1772, los contrafuertes posteriores a 1812 y los colores de 1889 a 1936 son interpretativos; la portada de 1745 se lee en la litografía de hacia 1845. La restauración de Luis Malaussena (1953) es posterior al último mapa.',
  },
  'santa-capilla': {
    textos: [
      [1, 'En esta esquina estaba la iglesia de San Mauricio, que el plano de 1772 marca con el símbolo de iglesia. El obispo Martí la describió ese año, según Otaduy, citado por Pérez Gallego: «tres puertas principales hacia el occidente», tres naves, la capilla mayor de bóveda, «un hermoso frontispicio de ladrillo» y, a un lado, una torre «que se fabricó estos últimos años». Las medidas y las alturas del dibujo son una reconstrucción, no una mensura.'],
      [2, 'La leyenda del plano de 1843 nombra la iglesia de San Mauricio (I) y el plano deja su solar en blanco en esta esquina. El terremoto de 1812 le tumbó la torre, de la que quedó el primer cuerpo (Arístides Rojas, citado por Pérez Gallego), y parte de las cubiertas. Siguió en uso, a medio reparar, hasta 1883, y no se sabe qué techos seguían caídos en 1843: acá va techada.'],
      [3, 'La Santa Capilla es el templo VIII del plano de 1889. Guzmán Blanco la decretó el 26 de marzo de 1883 sobre «el deteriorado templo de San Mauricio» y Juan Hurtado Manrique la levantó en menos de cuatro meses: una capilla neogótica de una sola nave, con dos oratorios a los lados de la cabecera y un atrio alrededor. El ensanche se decretó a fines de 1889, después de este plano.'],
      [4, 'El ensanche de 1889 a 1891, también de Hurtado Manrique, le sumó la nave sur, un pasadizo entre las dos naves y, en el medio del frente, una torre con aguja, que acá mide unos 35 m por proporción, sin medida de época. El terremoto del 29 de octubre de 1900 tumbó la torre; una foto de 1919 la muestra rehecha, sin que se sepa la fecha de esa obra. En 1910 se le cambiaron los techos.'],
      [5, 'Entre 1917 y 1924 se le hizo la nave central, donde estaban el pasadizo y los patios, con proyecto de Luis B. Castillo, que murió en 1921 con la obra en marcha; la torre quedó con un gran arco sobre la puerta. Es basílica menor desde 1926.'],
    ],
    hoy: 'La basílica menor de Santa Capilla, en la esquina de su nombre, sobre la avenida Urdaneta.',
    dudas: 'Las plantas de cada etapa son las hipótesis gráficas de Francisco Pérez Gallego (UCV, 2011 y 2017) puestas a escala sobre el solar del plano de 1936; las alturas no están medidas, salvo una cornisa «a 11 metros» en un recibo de obra de 1890. La torre de San Mauricio va más baja que los 43 m de esa hipótesis. La torre de la Santa Capilla tenía los cuerpos altos de planta octogonal; acá es cuadrada. Va además más baja que en el modelo anterior de este mapa: de unos 43 m baja a unos 37 con la cruz (35 en 1911), porque ahora sigue la proporción de la hipótesis gráfica de Pérez Gallego; ninguna de las dos alturas está medida. En 1889 la mitad sur del solar eran todavía dos casas, que no se dibujan. La avenida Urdaneta le quitó en 1952 el frente norte: es posterior al último mapa. IAM Venezuela da la inauguración en diciembre de 1883; Pérez Gallego, con los documentos de la obra, en agosto.',
  },
  'museo-boliviano': {
    textos: [
      [4, 'El Museo Boliviano, «situado al Norte de la Plaza Bolívar, entre las esquinas de La Torre y Principal», en «la que fue previamente la sede de la Biblioteca Nacional»: un «edificio de dos plantas proyectado por el arquitecto Alejandro Chataing Poleo (1873-1928)» y construido por el ingeniero Luis Briceño Arismendi, que el 24 de junio de 1911 inauguró como museo el general Juan Vicente Gómez «luego de los correspondientes trabajos de remodelación» (Fundación Arquitectura y Ciudad). El plano de Razetti de ese mismo año lo lista en su leyenda con el n.º 23, «Museo Boliviano.—Av. O.—Torres á Principal». Aquí no ves el edificio, solo su nombre: ningún plano del repo separa su huella de la de sus vecinos del frente norte, así que no se modela nada que no tenga fuente.'],
      [5, 'El frente norte de la plaza cambió: en 1935 se terminó, en el extremo de Principal, el primer cuerpo del Palacio de la Gobernación, de un proyecto que pretendía ocupar todo el frente y «eliminar el edificio de Chataing» (Fundación Arquitectura y Ciudad). No se eliminó: siguió en pie al lado. El plano DCN de 1936 solo raya el palacio y cubre el resto de la manzana con el rótulo «PALACIO DE LA GOBERNACION», de modo que tampoco aquí hay huella. Cuándo dejó de ser museo no lo dice ninguna de las fuentes consultadas: la salida del museo y su año quedan sin verificar, y qué uso tenía el edificio en 1936 tampoco se pudo verificar.'],
      [6, 'En 1946 el edificio sigue en pie y el plano DCN de ese año dibuja un único polígono rayado que junta el palacio con lo contiguo, sin división interna: tampoco separa su huella. Sin fecha, la Fundación Arquitectura y Ciudad cuenta que el edificio de Chataing pasó a ser «sede de la Prefectura de Caracas dependiente de la Gobernación del Distrito Federal», y que en 1981 el frente norte lo formaban «las para entonces sedes de la Gobernación y de la Prefectura».'],
    ],
    hoy: 'el mismo edificio de Chataing, al este del Palacio de Gobierno del Distrito Capital: «Este centenario edificio aún se conserva», escribía la Fundación Arquitectura y Ciudad en 2016.',
    dudas: 'Sin huella: ni el plano de 1936 (solo raya el palacio vecino y cubre el resto con su rótulo), ni el de 1946 (un solo polígono rayado que junta el palacio con lo contiguo), ni el Razetti de 1911 (una mancha roja de corrido sobre el edificio de Correos y este) permiten separar el edificio; por eso va sin volumen, aunque las dos plantas estén documentadas. La ubicación es el segmento del frente que dan las fuentes, no la parcela (±20 m a lo largo). El origen se contradice dentro del mismo sitio: la nota de 2024 (firma ACA) dice que Chataing lo diseñó «En 1899» para el Museo de Historia Natural y que hospedó la Biblioteca Nacional desde 1903; las de 2013 y 2016 (firma HVH) dicen que la construcción del edificio para la Biblioteca Nacional se concluyó en 1910. Las tres coinciden en el autor y en el museo de 1911. Ninguna fuente consultada dice cuándo dejó de ser museo: la salida del museo y su año van sin verificar, igual que el uso del edificio en 1936, y la fecha en que pasó a Prefectura no la da ninguna fuente. Ninguna de las tres páginas declara licencia ni estado de derechos, ni de sus textos ni de sus imágenes: de los textos solo se citan frases breves con su autor y su fecha, y ninguna imagen se usa.',
  },
  gobernacion: {
    textos: [[5, 'El Palacio de la Gobernación se terminó en 1935, sobre lo que quedaba del edificio del Telégrafo Nacional: proyecto de Gustavo Wallis con los arquitectos franceses Lahalle y Levard (Fundación Arquitectura y Ciudad). Lo que sigue describe el edificio de hoy, no una vista de 1935: según el catálogo del IPC, citado por el blog Portal de la historia de Caracas, es un volumen de esquina de planta rectangular y tres pisos de concreto armado, con una fachada de basamento, cuerpo y cornisa, tres grandes portales abajo y ventanales de acero en el cuerpo central. Solo se construyó este primer cuerpo de un proyecto para todo el frente norte de la plaza (Guía de arquitectura y paisaje de Caracas). El plano de 1936 lo rotula y raya su recuadro, de unos 30 × 20 m. Ninguna altura está medida.']],
    hoy: 'un edificio de gobierno en pie en la esquina de Principal; Wikimedia Commons lo cataloga como «Palacio de Gobierno del Distrito Capital (Caracas)»: https://commons.wikimedia.org/wiki/Category:Palacio_de_Gobierno_del_Distrito_Capital_(Caracas)',
    dudas: 'El catálogo del IPC se leyó en un blog que lo transcribe, no en el libro. La cornisa, las pilastras, los balcones y el escudo no se dibujan. El edificio va unos 5 m al oeste de donde lo pone el plano de 1936, porque la manzana del mapa llega más al oeste que la del plano. Las fuentes no coinciden en el inicio de la obra (1933 según Wikipedia, https://es.wikipedia.org/wiki/Gustavo_Wallis_Leg%C3%B3rburu; 1934 según el IPC). Antes de 1936 no se dibuja el edificio del Telégrafo: no se halló su planta.',
  },
  fomento: {
    textos: [[5, 'El Ministerio de Fomento es obra de Carlos Guinand Sandoz: lo dicen la Fundación Arquitectura y Ciudad y el Diccionario de Historia de Venezuela, que lo lista entre sus obras. Según la Fundación, en una nota sin bibliografía, se decretó el 19 de diciembre de 1933 y se terminó en 1935; el catálogo del IPC, citado por IAM Venezuela, da la obra en 1934. Lo que sigue describe el edificio de hoy: según la Guía de arquitectura y paisaje de Caracas, ocupa un lote de 1.584 m² y tiene semisótano, planta baja y dos plantas tipo; el catálogo del IPC, citado por IAM Venezuela, lo describe como un «volumen medianero en esquina, cuya arista es curva». En la fachada norte, según la Fundación Arquitectura y Ciudad, que no cita fuente, cuatro columnas llevan esculturas de Renzo Bianchini; la Guía habla de bajorrelieves suyos y de pilastras. El plano de 1936 lo rotula «Min. de Fomento», frente a Correos, sobre la calle Este–Oeste 1: la avenida Urdaneta es de 1953. Ninguna altura está medida.']],
    hoy: 'un edificio público en pie en la esquina de Carmelitas; las fuentes no coinciden en quién lo ocupa.',
    dudas: 'El fondo del edificio es un promedio: el recuadro del plano mide 21 m al oeste y 32 al este. Los patios de servicio, las esculturas, los medallones y la piedra verdosa de la fachada no se dibujan. Columnas (Fundación Arquitectura y Ciudad) o pilastras (Guía, IPC): van columnas. Qué había antes en el solar no se halló.',
  },
  'banco-venezuela': {
    textos: [
      [4, 'El plano de 1911 numera 46 el «Banco de Venezuela», en la calle Este 4, de Sociedad a Traposos. De esa sede no se halló ninguna descripción: no se dibuja, y lo que se ve son casas genéricas.'],
      [5, 'En 1924 se terminó en este solar el edificio del banco, de Alejandro Chataing (Fundación Arquitectura y Ciudad; el Diccionario de Historia de Venezuela le atribuye el proyecto sin fecha). El plano de 1936 raya y rotula «Bco. de Venezuela» dos cuerpos, uno sobre la calle y otro detrás. No se halló una fuente escrita fiable de sus pisos ni de su fachada: no se dibuja.'],
    ],
    hoy: 'la sede del Banco de Venezuela inaugurada en 1984, según Wikipedia (https://es.wikipedia.org/wiki/Banco_de_Venezuela). Del edificio de 1924, la Fundación Arquitectura y Ciudad dice que «muy seguramente» fue demolido en 1983 para hacerla: ni la demolición ni el año constan en una fuente que lo documente.',
    dudas: 'La única descripción hallada del edificio de 1924 (un gran patio con mostradores de mármol) está en una nota de 2026 de la Fundación Arquitectura y Ciudad que declara haberse hecho con apoyo de una IA y no trae fuente: no se usa. La demolición es de 1983 según la misma fundación, que lo da como muy probable. No se halló dónde estuvo el banco antes de 1911.',
  },
  altagracia: {
    textos: [[1, 'La iglesia del noroeste del casco. Letra G de la leyenda del plano de 1843; templo II en el de 1889; «Iglesia de Altagracia» en el de 1936.']],
    dudas: 'La leyenda del plano de 1843 ya la nombra. Desde cuándo está en pie antes, sin verificar: aquí aparece desde 1772.',
  },
  'palacio-municipal': {
    textos: [
      [1, 'En la esquina suroeste de la plaza, el colegio seminario de Santa Rosa de Lima: el obispo González de Acuña compró las casas en 1673 y el seminario se terminó en 1696, con su capilla (catálogo del IPC, citado por IAM Venezuela); una real cédula de 1721 lo hizo también universidad (Luisvel Ortiz, cronista de Caracas). El plano de 1772 dibuja la cuadra entera, sin separar el edificio: aquí no se dibuja, y lo que se ve son casas genéricas.'],
      [2, 'La leyenda del plano de 1843 dibuja tres solares en el frente de esta cuadra y pone en los dos del oeste la «Universidad» (k) y la «Capilla de la Universidad» (L): la capilla de Santa Rosa, donde el Congreso declaró la independencia el 5 de julio de 1811. Según Luisvel Ortiz, que cita a Hermann González (1987), el terremoto de 1812 y la guerra dañaron el edificio y en 1829 el arzobispo todavía pedía repararlo. No se halló cómo estaba en 1843: aquí no se dibuja.'],
      [3, 'Guzmán Blanco cerró el seminario y, según la Guía de Arquitectura y Paisaje de Caracas, Juan Hurtado Manrique rehízo el edificio en 1872 para los tribunales, la gobernación y la policía, y la capilla quedó de salón de sesiones del Concejo; el pabellón occidental es de 1881 (IPC, citado por IAM Venezuela). El plano de 1889 numera aquí el «Consejo municipal» (7) y la «Gobernación» (8). De ese edificio no se halló descripción ni vista fechada: aquí no se dibuja.'],
      [4, 'Entre 1904 y 1906 Alejandro Chataing reformó el edificio por encargo de Cipriano Castro. Es, según el catálogo del IPC, citado por IAM Venezuela, un volumen de esquina de planta rectangular, con un patio central con fuente rodeado de corredores con columnas en las dos plantas y un frente de tres cuerpos: el del centro, con el portón y un frontón triangular; los de los lados, con frontones curvos. El plano de 1911 pone aquí el «Palacio de Justicia» (11: gobernación, tribunales, prefectura y rentas), el «Concejo Municipal» (12) y, al fondo, el «Cuartel de Policía» (13).'],
      [5, 'El plano de 1936 rotula todo el edificio «Palacio de Justicia» y dibuja su patio; el de 1946 repite el contorno, sin rótulo.'],
    ],
    hoy: 'el Palacio Municipal de Caracas, sede del Concejo y del Museo Caracas, con la capilla de Santa Rosa de Lima; Monumento Histórico Nacional.',
    dudas: 'Ninguna altura está medida: los dos pisos son los que describe el IPC y su alto, una proporción. La planta sale del recuadro del plano de 1936. El frente descrito es el del edificio actual; que sea igual al de 1906 no está probado con una vista de época. El cuerpo de atrás va como volumen liso, sin fuente. Las fechas no coinciden entre fuentes: el cierre del seminario es de 1872 según el IPC y la Guía de Caracas, y de 1873 según Luisvel Ortiz (cronista de Caracas); la universidad se mudó a San Francisco en 1856 o en 1857; la declaratoria de monumento es de 1979 o de 1973. El nombre de 1772 no se cotejó con la leyenda de ese plano. La capilla no se dibuja aparte: no se halló su planta.',
  },
  carmelitas: {
    textos: [
      [1, 'El convento de las carmelitas descalzas, que dio nombre a la esquina. Lo fundó Josefa Melchora de Ponte y Aguirre (la Fundación CIEV la escribe también «de Aponte»; Wikipedia, Melchora Josefa de Ponte y Aguirre); las monjas lo ocuparon en 1736, todavía en obra, según la Fundación CIEV (sin autor ni fuentes citadas). El dibujo sigue los planos de 1736 del Archivo General de Indias, que publica redibujados la Fundación CIEV: la iglesia de una nave sobre la calle del sur, con dos puertas y el coro en la esquina; detrás, el claustro, las celdas en el piso alto, el claustro de los lavaderos, los corrales y la huerta. La lámina no trae escala: el tamaño puede errar un 10 %. Ninguna altura está medida.'],
      [2, 'La leyenda del plano de 1843 nombra el «Convento de Carmelitas» (H) y deja en blanco, sobre la calle del sur, un recuadro del largo de la nave. Según la Fundación CIEV, el terremoto de 1812 dejó el monasterio en ruinas y las monjas volvieron cuando terminaron las reparaciones; no se halló cuándo ni cómo quedó: va dibujado igual que en 1772.'],
      [3, 'Guzmán Blanco decretó la exclaustración en mayo de 1874 y, según la Fundación CIEV, tres años después el edificio pasó a ser sede del Ministerio de Hacienda; Wikipedia dice que el convento fue «destruido». El plano de 1889 numera aquí el «Mº de Hacienda» (18). De lo que quedaba en pie no se halló descripción: no se dibuja, y lo que se ve son casas genéricas.'],
      [4, 'En 1907 Alejandro Chataing levantó el palacio del Ministerio de Hacienda «sobre los muros del antiguo edificio», según Leszek Zawisza (Diccionario de Historia de Venezuela); el plano de 1911 lo numera 6. No se halló ninguna fuente escrita de sus pisos ni de su fachada: no se dibuja, y lo que se ve son casas genéricas.'],
      [5, 'El plano de 1936 rotula «Minist. de Hacienda» un recuadro de unos 70 m de lado con dos patios; el de 1946 repite el contorno, sin rótulo. Según la Fundación Arquitectura y Ciudad, el edificio alojó después al Banco Central y fue demolido en 1953. Sigue sin fuente escrita de su volumen: no se dibuja.'],
    ],
    hoy: 'la sede del Banco Central de Venezuela; del convento solo queda el nombre de la esquina.',
    dudas: `La lámina del convento no trae escala: se ajustó entre el recuadro del plano de 1889 y el lindero de Altagracia en el de 1936, que no coinciden, y no se cotejó con el original del Archivo General de Indias. Su rosa de los vientos contradice su propio texto; el dibujo sigue el texto y los planos de 1772 y 1843, que ponen la iglesia sobre la calle del sur. Las fechas no coinciden entre fuentes: las monjas llegaron en 1731 (Fundación CIEV) o en 1732 (Wikipedia); el convento fue transformado (CIEV), «destruido» en 1874 (Wikipedia) o demolido en 1907 (CIEV), mientras Zawisza dice que el palacio de 1907 se hizo sobre sus muros y la Fundación Arquitectura y Ciudad habla de una remodelación. En 1772, ${SIN_LEYENDA}.`,
  },
  correos: {
    textos: [
      [3, 'En el ángulo suroeste de la esquina de Carmelitas, el plano de 1889 numera 17 la «Comandancia de armas»; el correo estaba entonces al norte de la plaza (10). Según la Fundación Arquitectura y Ciudad, era una casa colonial de 1781; la Guía de arquitectura y paisaje de Caracas la llama la casa del conde Martín de Tovar. De esa casa no se halló planta ni descripción: no se dibuja, y lo que se ve son casas genéricas.'],
      [4, 'El plano de 1911 pone aquí el Ministerio de Guerra y Marina (7) y la Dirección General de Correos, en la esquina Principal (14). La casa sigue sin fuente de su forma: no se dibuja.'],
      [5, 'En 1932 Luis Eduardo Chataing reformó la casa por encargo de Juan Vicente Gómez. Según la Guía de arquitectura y paisaje de Caracas (González Viso, Peña y Vegas), quedó un edificio de concreto armado de tres pisos, con un patio central de 260 m² cubierto con vidrio y metal y el acceso en la esquina, bajo un frontispicio más alto rematado por un frontón de volutas; conservó muros y las fachadas este y norte. El plano de 1936 lo rotula «Ofic. Principal de Correos» y dibuja la esquina en ochava; el de 1946 repite el recuadro. Ninguna altura está medida.'],
    ],
    hoy: 'el edificio de Correos de Carmelitas, Monumento Histórico Nacional desde 1984, frente al Banco Central.',
    dudas: 'La planta es el rectángulo medio del recuadro del plano de 1936; el patio va al centro porque solo se conoce su área. La Guía pone la casa en el ángulo «sureste» de la esquina y el plano, en el suroeste: va donde el plano. La fecha de 1781 la da la Fundación Arquitectura y Ciudad sin citar fuente, y Wikipedia, sin cita, dice que la reforma añadió el tercer piso y llama «neogótica» la fachada que la Guía describe con un frontón neobarroco. Cuándo pasó a Correos no se halló: en 1911 era ministerio y en 1936 ya era correo.',
  },
  'teatro-caracas': {
    textos: [
      [3, 'El Teatro Caracas, el «Coliseo de Veroes», se inauguró el 22 de octubre de 1854 con Hernani (Leonardo Azparren Giménez, que cita el Diario de Avisos). Lo construyeron «el ingeniero Mr. Wilson (inglés), el Alarife Victorio Ponce y Mr. N. P. B. Ulstrup», según Manuel Landaeta Rosales (1898), transcrito por el blog Ciudad Escrita; Bruno Tacconi Botter (Argus-a, 2014) llama al ingeniero Hugh Wilson y da el solar: 83 pies ingleses de frente por 116 de fondo, unos 25 × 35 m. El plano de 1889 lo numera 35, en la acera norte de la calle. De su exterior solo se halló que era «modesto y vistoso»: no se dibuja, y lo que se ve son casas genéricas.'],
      [4, 'El plano de 1911 lo pone en «E. 1, Veroes á Ibarra». Desde abril de 1918 fue solo cine (Schael, citado por Gerónimo Yerena Cabrera) y se incendió el martes 1 de abril de 1919, durante una función: quedaron «las paredes calcinadas» (El Universal, según el blog de María F. Sigillo). Según Gerónimo Yerena Cabrera, no volvió a reconstruirse en su lugar; qué se hizo después en el solar no se halló. Sigue sin fuente de su forma: no se dibuja.'],
    ],
    dudas: 'Las fuentes no coinciden: el incendio fue el 1 de abril de 1919 (El Universal vía Sigillo; Cortina vía Yerena; Azparren, 2020) o el 2 (Azparren, 2019); la capacidad, 1.200 o 1.500 espectadores; la reforma, de 1884 (Peñín) o reabierto en 1886 (Yerena). Las citas de Landaeta, Schael, Cortina y El Universal son de segunda mano. No se halló qué se hizo en el solar después de 1919; el plano de 1936 ya no lo dibuja.',
  },
  'teatro-principal': {
    textos: [[5, 'El Teatro Principal se inauguró el 18 de abril de 1931, proyecto de Gustavo Wallis de 1928, en el ángulo noroeste de la esquina de su nombre (Fundación Arquitectura y Ciudad). Según la Guía de arquitectura y paisaje de Caracas, su composición tiene basamento, cuerpo y cornisa, y la esquina es una curva, la parte más alta, con una marquesina sobre la entrada; la estructura es de acero. El plano de 1936 dibuja ese solar con la esquina redondeada, sin rótulo. Ninguna fuente dice cuántos pisos tenía: no se dibuja, y lo que se ve son casas genéricas.']],
    hoy: 'el Teatro Principal, restaurado y reabierto en 2011.',
    dudas: 'El lugar no sale de un rótulo. El aforo original no coincide entre fuentes (760 o 1.370). Fue remodelado en 1953 y, según la Guía, sufrió un incendio en los años noventa: no se halló si la fachada de hoy es la de 1931. Qué había antes en el solar, tampoco.',
  },

  // --- San Jacinto y el sur ---
  'san-jacinto': {
    textos: [
      [1, 'El convento dominico de San Jacinto, con su iglesia y la plaza al lado. El obispo Mariano Martí lo visitó en 1772: según Virginia Vivas, citada por Mariolly Dávila Cordido (SIGraDi 2013), describió una iglesia de tres naves separadas por pilares con arcos de medio punto y techos de pares y nudillos. Dávila agrega, por fray Antonio Bueno, que tenía una sola puerta y la nave nueva de la Orden Tercera. El dibujo pone la fachada al norte, la torre al oeste y el claustro al este, como en la superposición de planos de Vivas que reproduce Dávila. Ninguna altura está medida.'],
      [2, 'El terremoto de 1812 arruinó la iglesia y el convento, y los frailes hicieron una capilla provisional en la plaza (Dávila Cordido). La supresión definitiva del convento se ordenó en 1837; la leyenda del plano de 1843 conserva «San Jacinto» (M), y ese rótulo no demuestra que continuara la comunidad. La iglesia estaba otra vez en pie cuando se entregó y seguía en 1874, pero no se halló cuándo se reparó ni cómo quedó: va dibujado igual que en 1772.'],
      [3, 'La iglesia se demolió en 1875 para ampliar el mercado (Landaeta Rosales); la junta que lo dispuso es de 1874 (Pérez Gallego). El plano de 1889 identifica aquí el «Mercado público» (23), anterior a la nueva sede de 1897. Las obras siguieron hasta 1895 y no se halló cómo era lo construido: no se dibuja ningún edificio, solo el solar. Ese solar es el del mercado de 1897 (83 × 44 m) llevado hacia atrás: el plano de 1889 pinta un cuadro de unos 60 m de lado, con una franja libre entre el mercado y la plaza.'],
      [4, 'La nueva sede del mercado se inauguró en septiembre de 1897, según la investigación de Mariana Iribarren reseñada por Fundación Arquitectura y Ciudad. Fue proyecto de Juan Hurtado Manrique con Alejandro Chataing; según Francisco Pérez Gallego, eran tres cuerpos adosados, el central más alto y más ancho, detrás de un volumen de dos pisos de mampostería, con estructura metálica traída de Bélgica y techos de metal galvanizado. Las alturas no están medidas y solo se dibuja el cuerpo norte: de lo que seguía hacia el sur no hay descripción.'],
      [5, 'El plano de 1936 lo rotula «Mercado Principal». En 1928 tuvo refacciones (Fundación Arquitectura y Ciudad) que el dibujo no distingue.'],
      [6, 'El plano levantado con fotos de 1946 todavía lo rotula «Mercado Principal». Las fuentes no coinciden sobre su final: «desaparición en 1942» (Fundación Arquitectura y Ciudad) o cierre en 1947 (guiaccs.com). Va en pie, con la contradicción sin resolver.'],
    ],
    dudas: `La visita de Martí, los retablos y la superposición de planos se conocen de segunda mano, por el artículo de Dávila Cordido; lo del mercado, por Pérez Gallego. Ninguno se cotejó con su fuente. El lugar del conjunto puede errar 15 o 20 m: se leyó de una figura pequeña y la manzana del mapa no coincide con la del plano de 1936. El rótulo de mercado de 1889 no demuestra que ya tuviera una cubierta de hierro.`,
  },
  'plaza-venezolano': {
    textos: [
      [1, 'La plaza junto al convento de San Jacinto.'],
      [2, 'El texto al pie del plano de 1843 cuenta «San Jacinto» entre las plazas de la ciudad. En 1845 recibió la pila de piedra que había estado en la plaza de San Pablo (Landaeta Rosales, Estatuas y pilas antiguas de Caracas).'],
      [3, 'El plano de 1889 la llama plaza «del Venezolano» (B); el de 1936, «Plaza El Venezolano». En 1879 la pila de piedra se cambió por una de mármol, «la India», y en 1883 se quitó para poner la estatua de Antonio Leocadio Guzmán (Landaeta Rosales).'],
    ],
    dudas: `El nombre anterior es un dato general: ${SIN_LEYENDA}. La leyenda del plano de 1843 no da letra a las plazas; el texto al pie de ese plano cuenta «San Jacinto» entre las plazas de la ciudad. La pila, la estatua y la baranda no se dibujan: no se halló su forma ni su lugar exacto.`,
  },
  'casa-natal': {
    textos: [
      [1, 'A mediados del siglo XVIII la casa era de Juan Vicente Bolívar y Ponte: el padrón de 1759 ya anota aquí, de San Jacinto a Traposos, la «Casa de don Vicente Bolívar», según lo transcribe Manuel Landaeta Rosales (1912). Simón Bolívar nació en la sala grande del sur en 1783. Se dibuja de un piso, con el portón y las cuatro ventanas de reja de madera que Landaeta describe y muestra en una lámina. Tenía además un piso alto «interiormente» que no se dibuja: ninguna fuente dice dónde estaba ni desde cuándo.'],
      [2, 'Los Bolívar la vendieron en 1806 a Juan de la Madriz. El terremoto de 1812 arruinó el piso alto: se le quitó y la casa quedó de un solo piso, y a las ventanas se les pusieron rejas de hierro, que aquí no se dibujan (Landaeta Rosales, 1912). Es la casa donde nació Simón Bolívar, a una cuadra de la plaza mayor.'],
      [3, 'El plano de 1889 la numera 24, «Casa donde nació Bolívar»; desde 1876 era de Antonio Guzmán Blanco. Seguía de un solo piso, como quedó después del terremoto de 1812. Se dibuja todavía con sus ventanas, sin prueba: Landaeta Rosales (1912) no fecha el cambio a puertas de comercio, que ocurrió entre 1883 y 1912.'],
      [4, 'Reformada para comercio: a la sala del sur le quitaron las tres ventanas y le pusieron puertas, y hubo aquí almacenes, un molino de maíz, un colegio y una ferretería (Landaeta Rosales, 1912, que no fecha el cambio).'],
      [5, 'En octubre de 1912 la Sociedad Patriótica la compró por suscripción popular y la entregó a la Nación. Es la casa reconstruida entre 1916 y 1921 por Vicente Lecuna, con los arquitectos Alejandro Chataing y Antonio Malaussena, e inaugurada como monumento el 5 de julio de 1921. El catálogo del IPC la describe de un solo nivel, con zaguán y dos patios, y con la fachada revestida de mármol en esa obra. El plano de 1936 la rotula «Casa Natal». Una revista de 1930 muestra su patio cuadrado, con corredores de pilares de madera y una pila de piedra al centro.'],
    ],
    hoy: 'la Casa Natal del Libertador, museo, entre las esquinas de San Jacinto y Traposos.',
    dudas: 'Ninguna altura está medida: va un piso con tejado bajo en todas las épocas. Los patios se dibujan donde el plano de 1936 deja blancos (corridos con el solar) y con tamaño interpretativo; no se sabe cómo eran antes de la obra de 1916–1921, y los corredores no se dibujan. La fachada de 1772 sale de una lámina de 1912 que parece copiar un cuadro de 1883: es una reconstrucción. En 1889 se dibuja todavía con ventanas, sin prueba: el cambio a puertas ocurrió entre 1883 y 1912. El número de ventanas de la fachada restaurada se toma de fotos de 1967 y 2013. El escudo de la portada y las rejas de la fachada restaurada no se dibujan. La casa está dibujada 9,7 m al oeste de donde la ponen los planos de 1889, 1911 y 1946: el tejido del mapa sale del mosaico de 1936, donde la costura de las dos hojas tapa el frente de esta cuadra, y se corrió el solar para alinear la fachada con la de sus vecinas en vez de dejarla metida en la calle.',
  },
  'teatro-municipal': {
    textos: [
      [1, 'Aquí estaban la iglesia colonial y la plaza de San Pablo; el teatro todavía no existía. El templo databa de 1580 (Landaeta Rosales). Según Otaduy, citado por Gois (2007), la visita del obispo Martí de 1772 lo describe de una nave, con otra menor del lado de la Epístola, la puerta principal al norte y una torre de tres cuerpos junto a la fachada; la cita no se cotejó con el original. Pegado a la torre estaba el Hospital Real, y después el Hospicio de la Caridad (plano de 1757, reproducido por Gois). La plaza tenía una fuente de piedra desde 1771.'],
      [2, 'La leyenda del plano de 1843 nombra la iglesia de San Pablo (P) y dibuja la plazuela delante. Una carta de 1812 citada por Gois dice que el terremoto tumbó la torre sobre el coro. Gasparini, también citado por Gois y sin dar fecha, describe una fachada de dos cuerpos con frontispicio triangular y una torre maciza de dos cuerpos; que ese fuera el templo de 1843 es una lectura de Gois, y así se dibuja.'],
      [3, 'La iglesia fue demolida en 1876 (Landaeta Rosales). El teatro se levantó en ese lugar: el plano de 1889 lo numera 25, «Teatro Municipal». Fue inaugurado en 1881 como Teatro Guzmán Blanco (Fundarte). Se representa con su pórtico semicircular original, columnas, óculos y linterna, visibles en la fotografía de los años 1880. Ese frente se demolió en 1949 (Fundación Arquitectura y Ciudad), después de las épocas del mapa.'],
    ],
    dudas: 'De la iglesia de San Pablo no hay medidas: su planta sale de la proporción de un plano de 1757 puesta a escala con el recuadro del plano de 1843. Según cómo se lea esa escala el templo mediría 41 m de largo (así se dibuja) o hasta unos 57 m, y el modelo se sale unos 13 m del recuadro de 1843 hacia el sur. Sus alturas son interpretativas y las descripciones son citas de segunda mano. El hospital y el hospicio vecinos no se dibujan. Del teatro: la envolvente exterior se conserva entre 1889, 1911 y 1936 como hipótesis de continuidad. Dimensiones, pintura, caja escénica y ornamentos pequeños aproximados; sin levantamiento arquitectónico. No se modela la reforma interior de 1930.',
  },
  'mercado-san-pablo': {
    textos: [
      [3, 'El plano de Mestre de 1889 señala con el n.º 26 el «Mercado San Pablo»: un bloque de 70 × 41 m entre el Puente San Pablo y el Puente Miranda, junto a la quebrada Caroata, a una cuadra al oeste del Teatro Municipal. La única imagen hallada apareció en el n.º 39 de El Cojo Ilustrado, del 1 de agosto de 1893 (reproducida por la Fundación Arquitectura y Ciudad): un volumen bajo y ancho con una crujía central más alta, con vanos corridos, sobre un basamento con escalinatas. Según el pie de esa imagen, «en el mercado había una doble actividad, en la mañana servía de suplidor de alimentos a los parroquianos» y «en la noche se convertía en una taberna en la que además de servirse licores, se jugaba»: de allí el apodo de «Molino Rojo». Lo que ves es una envolvente con las alturas estimadas de esa foto, sin ninguna medida publicada; el basamento y el kiosco vecino no se modelan. La leyenda del plano de Razetti de 1897 todavía lo lista entre los edificios públicos con el n.º 33 («” de San Pablo — S. 6», debajo del 32 «Mercado Principal»); la del plano del mismo autor de 1906 pone en ese n.º 33 el «Colegio Municipal “San Pablo” — S 6, Puente San Pablo á Puente Miranda», y el plano de 1911 dibuja en el solar una plaza con el Edificio San Pablo: por eso el mercado solo se dibuja en esta época.'],
    ],
    hoy: 'la plaza Miranda, reinaugurada en 1945 (FAC).',
    dudas: 'Ni la construcción ni la demolición del mercado están fechadas: solo lo encadenan los planos (mercado en 1889 y 1897, colegio en 1906). Los de 1897 y 1906 sí están en el catálogo del repo y su leyenda se leyó aquí, pero son reproducciones fotográficas a 1:10.000 que no dibujan el interior de las manzanas: prueban el nombre y la esquina, no la huella. Alturas, reparto en tres crujías y material de la cubierta sin fuente: estimados de la foto de 1893, pequeña y sin escala. El bloque está corrido 8 m al norte de donde lo pone el plano (el orden del error del calce, RMS 7,6 m), para que no pise la calle del modelo. El Edificio San Pablo y la plaza del plano de 1911 no se modelan: en esa época el solar queda con las casas genéricas del mapa.',
  },
  'templo-masonico': {
    textos: [
      [3, 'El plano de Mestre de 1889 señala con el n.º 36 el «Templo masónico», entre las esquinas de Jesuitas y Maturín, en la que entonces se llamaba calle de la Protección. La obra se empezó el 11 de septiembre de 1864, con el diseño del arquitecto Juan Hurtado Manrique; los trabajos se pararon a mediados de 1873 y el Estado los retomó; el templo se inauguró el 27 de abril de 1876 y, según la Gran Logia de Venezuela, «no será hasta 1888 cuando este queda definitivamente concluido». Una descripción de época dice que «el cuerpo del gran edificio» es «de dos pisos» y tiene «de frente 32 metros; de alto: 13.5 metros y de largo 68 metros», que la puerta principal mide «seis metros de altura» y que a sus costados «se destacan cuatro grandes columnas salomónicas, que se elevan a 12 metros»; delante, un jardín «cercado de artística baranda de hierro» que «abarca todo el frente del edificio». La guía de arquitectura de Caracas agrega que «está constituido por tres naves separadas por dos patios de luz»: los dos patios largos que dibuja el plano de 1936. Lo que ves es una envolvente. El contorno sale de ese plano y las alturas, de las cifras publicadas; las columnas van lisas, y la cúpula que la descripción pone sobre el Oriente, al fondo de la nave del medio, no se dibuja porque ninguna fuente cuenta cómo era por fuera.'],
    ],
    hoy: 'el Gran Templo Masónico de la Gran Logia de Venezuela, restaurado después del incendio del 11 de mayo de 1990.',
    dudas: 'El largo no cuadra: la descripción de época da 68 metros y el plano de 1936 dibuja 54 de muro a muro; ni contando el jardín delantero se llega, y en el mapa manda el plano. El frente sí coincide: 32 metros publicados contra 31,9 medidos. Las alturas son las publicadas, no medidas acá, y la de la cúpula discrepa: 16 metros en la descripción de época y 18 en la guía de arquitectura. La autoría también: Juan Hurtado Manrique solo, o con el ingeniero Jesús Muñoz Tébar. La descripción de época circula sin firma en las dos páginas que la publican; es atribuible a Isaac J. Pardo, 1894, pero eso no está verificado. No se halló ninguna vista anterior a 1946 con licencia establecida, así que la fachada no se copió de ninguna imagen. Entre 1889 y 1946 no hay ningún cambio documentado.',
  },
  'capilla-paguita': {
    textos: [
      [3, 'La capilla de la colina de Pagüita, o Pittermayer, la proyectó Juan Hurtado Manrique y se levantó en 1884, el mismo año en que el estanque del acueducto desplazó la vieja ermita de la cima de El Calvario: de ahí que heredara ese nombre y que los planos de 1889 y 1911 la llamen «El Calvario», aunque esté en otro cerro. Es la hermana mayor de la capilla de Lourdes, que el mismo ingeniero levantó al año siguiente en El Calvario; el Viaducto Unión se hizo, según Francisco Pérez Gallego, «para enlazar el paseo de El Calvario con la colina de Pagüita al norte, estableciendo un vínculo entre las dos capillas neogóticas». Acá no ves el edificio, solo su nombre: ningún plano dibuja su contorno y ninguna fuente publica sus medidas, así que no se dibuja nada que no tenga fuente. El punto está en el símbolo de iglesia que el plano de 1936 pone en la cima.'],
      [6, 'Que la capilla siguiera en pie en 1946 es lo más probable, pero no está probado: la iglesia art déco del Perpetuo Socorro, que la reemplazó por iniciativa de los misioneros redentoristas, es de alrededor de 1948, y lo último que se ve de la capilla es una foto de 1932. Entre esa foto y este año no hay ningún documento, y nadie dice cuándo la tumbaron. Sigue sin volumen, solo con su nombre.'],
    ],
    hoy: 'la iglesia de Nuestra Señora del Perpetuo Socorro de Pagüita, de hacia 1948, en la misma cima.',
    dudas: 'No hay huella: el plano de 1936 solo deja el símbolo de iglesia, el de 1889 un rectángulo esquemático en una zona donde su calce no tiene control y el de 1911 no da resolución en este sector; ninguna fuente publica una medida. Una foto de 1932 de dominio público muestra un volumen largo a dos aguas con contrafuertes, ventanas altas y estrechas y una aguja muy alta, pero no tiene escala ni plano sobre el que apoyarla, así que no se dibujó nada con ella. La inauguración discrepa entre el 3 de abril de 1884 y 1885, y la fecha de la demolición no se halló: lo último que la muestra en pie es la foto de 1932, así que que estuviera todavía en 1946 es una suposición razonable y no un hecho comprobado. La ficha de la guía de arquitectura titulada «Iglesia del Perpetuo Socorro de Pagüita, 1884» describe el edificio que está en pie hoy, no la capilla de 1884.',
  },
  'san-felipe-neri': {
    textos: [
      [1, 'El oratorio de San Felipe Neri estuvo en esta manzana, la que va de la esquina de La Palma a la de Santa Teresa. Carmen Michelena da 1771 como «fecha de la primera edificación» y dice que «se inaugura en diciembre de 1771»: por eso ya está en esta época. El plano de este año dibuja aquí un símbolo de iglesia, un recuadro en blanco con una cruz, en el ángulo noreste de la manzana. Lo que ves es una envolvente, no el edificio: no se halló ninguna vista, grabado ni descripción del oratorio. Va una nave corrida de norte a sur, como lo describe María F. Sigillo, con la fachada sobre la calle del norte y sin torre, sin cúpula y sin atrio, porque nada de eso tiene fuente.'],
      [2, 'La leyenda del plano de Jesurún de 1843 nombra el «Orat. de Sn Felipe» con la letra Q, y el plano deja en esta manzana dos cuerpos en blanco alineados de norte a sur, pegados al lado este: uno de unos 24 por 30 metros y otro de 25 por 26. Acá se levanta el del norte; el del sur se deja libre de casas, pero no se dibuja, porque no se sabe si era parte del oratorio, su patio o las casas de la congregación. Michelena dice que «en 1812 la estructura se vio afectada», sin contar qué le pasó, así que el oratorio va igual que en 1772, con los techos puestos. Después lo demolieron «para levantar en el mismo sitio la Basílica de Santa Ana y Santa Teresa», que aparece en la época siguiente de este mapa.'],
    ],
    hoy: 'la basílica de Santa Teresa, que se levantó en su lugar; según María F. Sigillo, la pared de piedra que se ve hoy no sería del oratorio.',
    dudas: 'La letra Q de la leyenda de 1843 no se pudo leer sobre el escaneo del plano: lo que sí se comprueba es que la leyenda trae el nombre y que el plano deja esos dos cuerpos en blanco en esta manzana. Los dos planos antiguos coinciden en la manzana y en su lado este, no en el contorno: sus calces tienen 19 y 12 metros de error, más que la diferencia entre las dos lecturas, y el símbolo de 1772 queda unos 25 metros al sur del cuerpo de 1843. El dibujo está corrido 9 metros al oeste y 2 al sur de esa lectura para que no se salga de su manzana sobre la calle. Del alzado no hay ninguna fuente: los 9 metros de muro y los 4,5 de tejado salen de la proporción. La fecha de la demolición queda entre 1870 y 1877, según qué fuente se tome para el templo nuevo. EcuRed data el oratorio en 1764; Michelena atribuye esa fecha a la licencia y no a la obra, y acá se sigue a Michelena.',
  },
  'santa-teresa': {
    textos: [
      [3, 'Templo III del plano de 1889; «Iglesia Santa Teresa» en el de 1936.'],
      [4, 'Una postal de 1912 muestra una de sus fachadas, de columnas pareadas y frontón, con las cúpulas detrás.'],
    ],
    dudas: 'El oratorio de San Felipe Neri, que estuvo antes en esta manzana, tiene ahora su propia ficha en 1772 y 1843. Que ocupara exactamente este solar no está probado: los dos planos antiguos lo ponen contra el lado este de la manzana, con el error de sus calces (19 y 12 metros), y la letra Q de la leyenda de 1843 no se pudo leer sobre el escaneo.',
  },
  'teatro-ayacucho': {
    textos: [
      [5, 'El Teatro Ayacucho se inauguró el 19 de diciembre de 1925, «en el Boulevard Oeste del Capitolio», según la Fundación Arquitectura y Ciudad: era «propiedad de V. Vallenilla Lecuna y diseñado por Alejandro Chataing», y «fue el primer teatro-cine de América del Sur y el segundo cine de Venezuela después del Rialto (1917)». La Guía de arquitectura y paisaje de Caracas lo sitúa en la «Avenida Sur 4, de La Bolsa a Padre Sierra», «en una parcela alargada, frente al Congreso Nacional», y describe una fachada simétrica de «referencias al academicismo francés», con «un gran arco apoyado sobre dos cuerpos sobresalientes que enmarcan el acceso principal» y «cuatro columnas y una escalinata que conducía al hall de acceso». Del aforo, las dos fuentes no coinciden: «capacidad para 1600 espectadores» (FAC) o «mil 300 espectadores, entre platea, balcón y gradería» (guiaccs). Aquí no ves el edificio, solo su nombre: ningún plano del repo dibuja su huella, así que no se modela nada que no tenga fuente. El punto está en el medio de esa cuadra y puede errar hasta 60 m a lo largo del frente.'],
      [6, 'En 1946 el teatro sigue en pie y el plano DCN de ese año tampoco lo dibuja: a 4 m por píxel no se lee una parcela. Sigue sin volumen, solo con su nombre.'],
    ],
    hoy: 'el Teatro Ayacucho, Monumento Histórico Nacional, «reconvertido en centro comercial con múltiples salas de cine» y, según la Guía de arquitectura y paisaje de Caracas, «despojado de muchos de sus valores arquitectónicos» por «una desafortunada intervención realizada en los noventa».',
    dudas: 'No hay huella: la manzana sale lisa en el plano de 1936 y el de 1946 no da resolución, y no hay estudio del teatro en el repo hermano de modelos; por eso va sin volumen. La ubicación es la cuadra que dan las fuentes, no la parcela (±60 m a lo largo del frente). El aforo discrepa entre 1600 (FAC) y 1300 (guiaccs). El año de inauguración es 1925 en el título de la FAC y en guiaccs, pero 1926 en la URL de la FAC; la fecha de inicio de la obra no aparece en ninguna de las dos. Ninguna fuente leída publica una medida en metros ni el número de pisos. La fecha exacta de la reconversión en centro comercial tampoco: solo «los noventa».',
  },
  'hotel-klindt': {
    textos: [
      [4, 'El hotel de la esquina de La Torre, en el ángulo noroeste del cruce, «frente a la Plaza Bolívar y diagonal a la torre de la Catedral» (Gerónimo Alberto Yerena Cabrera, Venezuela de Antaño). El edificio es «de estilo europeo, construido a finales del siglo XIX» y era propiedad de don Pedro Salas; allí abrió el Gran Hotel Venezuela, que, «Luego de cumplir once años de operación comercial», cerró en 1906 y «se acondiciona y abre como el Hotel Klindt, propiedad del Sr. Pedro Klindt» (Fundación Arquitectura y Ciudad, que fecha la reapertura en 1907 y atribuye la obra, sin poder precisarlo, al ingeniero español Franco López). «La larga fachada del edificio de tres pisos sobre la Plaza Bolívar» tenía abajo las oficinas del hotel y cuatro locales —una barbería, la Botillería La Iberia, una agencia de lotería y la Cervecería Strich, después Donzella—; al hotel «se ingresaba por una ancha escalera que conducía al segundo piso», con el comedor en el centro, y en el tercero «solo habían habitaciones, destacándose las mejores por tener ventana y balcón sobre la Plaza». Aquí no ves el edificio, solo su nombre: ningún plano del repo dibuja su huella, así que no se modela nada que no tenga fuente. El hotel «cerró sus puertas en la esquina de La Torre en 1920» y reabrió en 1926 en la esquina de Las Mercedes.'],
      [5, 'El hotel ya no está: se fue en 1920. Vendido el inmueble —Pedro Klindt murió en 1927 y su familia lo operó cuatro años más antes de venderlo—, «es remodelado para ser utilizado para oficinas», «cambiando su nombre por el de Edificio Washington» (Fundación Arquitectura y Ciudad, que no da el año del cambio). El plano DCN de 1936 no lo dibuja: esa parte de la manzana queda en blanco bajo el rótulo «PALACIO DE LA GOBERNACION», del palacio vecino que se terminó en 1935 en el extremo de Principal. Sigue sin volumen, solo con su nombre.'],
      [6, 'En 1946 el edificio sigue en pie y el plano DCN de ese año tampoco lo dibuja: solo raya el Palacio de la Gobernación, al oeste. La demolición está en discordia: la Fundación Arquitectura y Ciudad dice que «el Edificio Washington fue demolido en 1957», para un proyecto de Tomás Sanabria «el cual nunca se materializó»; Yerena, que «en el año 1967 se les ocurrió demoler el colonial e imponente “Edificio Washington”», «nada más y nada menos que para un estacionamiento». Las dos fechas son posteriores a las épocas del mapa.'],
    ],
    hoy: 'el solar de la esquina de La Torre, sin el edificio: lo demolieron en 1957 o en 1967, según la fuente, y Yerena cuenta que quedó de estacionamiento.',
    dudas: 'Sin huella: ningún plano del catálogo dibuja el edificio (el DCN de 1936 deja la manzana en blanco bajo el rótulo de la Gobernación; el de 1946 solo raya la Gobernación; el Razetti de 1911 pinta de rojo los edificios públicos y este era privado), y no hay estudio en el repo hermano de modelos. Por eso va sin volumen: no hay planta, ni medidas, ni altura publicadas, solo «tres pisos». La ubicación es el cuadrante que dan las fuentes, no la parcela (±30 m a lo largo del frente). El año de construcción no aparece: «finales del siglo XIX» (Yerena); de los once años del Gran Hotel Venezuela antes de 1906 se seguiría una apertura hacia 1895, pero eso es cuenta nuestra. Cuándo llegó el hotel a esta esquina discrepa: 1906-1907 (Fundación Arquitectura y Ciudad) o «segunda década del siglo XX» (Yerena, que en el mismo texto escribe «a principio del siglo XX»). El año del cambio a Edificio Washington no lo da ninguna fuente, y el de la venta tampoco: los «cuatro años» que la familia siguió operando tras la muerte de Pedro Klindt son los del hotel de Las Mercedes, no los del inmueble de La Torre. Que en 1911 el rótulo sea «Hotel Klindt» se apoya en la cronología de la Fundación (1906-1907); con la de Yerena («segunda década del siglo XX») el hotel podría haber llegado después, aunque el edificio ya estaba. La demolición es 1957 (Fundación) o 1967 (Yerena). Ninguna de las tres páginas declara licencia ni estado de derechos, ni de sus textos ni de sus imágenes: de los textos solo se citan frases breves con su autor y su fecha, y ninguna imagen se usa.',
  },
  // #267: la sede de la Academia Nacional de Bellas Artes, junto a la Santa Capilla, desde 1887.
  'escuela-musica': {
    textos: [
      [5, 'El plano de 1936 rotula «Escuela de Música» un edificio de unos 24 por 31 metros pegado al costado este de la cuadra de la Santa Capilla. Es la casa que el gobierno le dio por sede, en 1887, a la Academia Nacional de Bellas Artes, cuya segunda sección era la de música y declamación: el decreto del 4 de agosto de ese año le asignó «la casa n° 1 de la calle Oeste 1», y en octubre la prensa la daba ya instalada «adyacente a la Santa Capilla», con los salones de música en la planta baja y los de arquitectura y dibujo en la alta. No es un edificio hecho para la escuela: es un palacio colonial, que fue casa de Juan Bautista Arismendi y Luisa Cáceres. Entre 1903 y 1904 Alejandro Chataing le rehízo la fachada y le agregó la Sala de Actos, sobre el patio de la vieja casa. El catálogo del patrimonio le cuenta dos plantas más sótano y le describe la fachada en tres secciones, con un frontón en el centro y tres bustos de las bellas artes mirando a la calle.'],
      [6, 'El plano de 1946 está hecho de fotografías a cuatro metros por píxel y no deja leer el solar: el edificio se mantiene igual que en 1936. Después cambió: al abrirse la avenida Urdaneta, en 1951 y 1952, la fachada se retiró más de tres metros y se volvió a levantar con los mismos detalles, en la nueva alineación.'],
    ],
    hoy: 'la Escuela Superior de Música José Ángel Lamas, monumento histórico nacional desde 1976.',
    dudas: 'Ninguna altura en metros está publicada. Las dos plantas salen del catálogo del patrimonio, leído en un blog que lo transcribe, y las confirma la prensa de 1887; el alto de cada planta es proporción, no medida. La fachada que se ve hoy es la que se restituyó en 1951 y 1952, tres metros más adentro: no hay ninguna vista con licencia anterior a esa obra. El sótano, los tres bustos y las arcadas del claustro no se dibujan.',
  },
  'teatro-nacional': {
    textos: [
      [4, 'El Teatro Nacional se inauguró el 11 de junio de 1905 con la zarzuela El relámpago; lo proyectó Alejandro Chataing (Fundación Arquitectura y Ciudad). Lo que sigue es la descripción del edificio de hoy, restaurado en 2011, no una de 1905: según el catálogo del IPC, citado por IAM Venezuela, es de planta rectangular y tres niveles, con la platea en herradura; en la fachada, dos pares de columnas pareadas llevan los mascarones de la tragedia y la comedia, hay tres puertas de medio punto abajo y tres vanos adintelados arriba, y el antepecho remata en el escudo. La Guía de arquitectura y paisaje de Caracas le da tres cuerpos y un patio de 15 m de diámetro. El plano de 1911 lo pone sobre la avenida Sur, en la esquina de Los Cipreses. Ninguna altura está medida.'],
      [5, 'El plano de 1936 lo rotula «Teatro Nacional» y dibuja su recuadro de unos 48 × 25 m, al sur de la Plaza Henry Clay; el de 1946 lo repite. No se halló ninguna reforma anterior a 1949.'],
    ],
    hoy: 'el Teatro Nacional, Monumento Nacional desde 1979, restaurado y reabierto en 2011 (la Guía de arquitectura y paisaje de Caracas; Wikipedia dice 2010).',
    dudas: 'Lo descrito es el edificio de hoy; que la fachada sea la de 1905 no está probado con una vista de época. Que mire al este sale del plano, no de una fuente escrita. La marquesina, los mascarones y las balaustradas no se dibujan. Las fuentes no coinciden en el escultor (Ángel o Miguel Ángel Cabré) ni en los niveles («tres niveles» según el IPC, «tres cuerpos y dos niveles» según la Guía).',
  },
  rotunda: {
    textos:[[3,'La cárcel de La Rotunda, al sur del Cuartel del Hoyo. Construida entre 1844 y 1854, tenía celdas en dos niveles alrededor de un patio circular; en 1881 se proyectó un segundo recinto al norte. El modelo representa los dos recintos, con fecha de conclusión de la ampliación no comprobada.'],[4,'El plano de Razetti de 1911 la identifica con el 39; el 40 contiguo es el Cuartel del Hoyo, fuera de la reserva de la cárcel.']],
    dudas:'Alturas, guardia, colores y distribución interior simplificados. No se presenta el estudio como levantamiento métrico. La cárcel siguió en pie hasta abril de 1936; la época de 1936 del visor muestra ya el solar libre, como el plano.'
  },
  'solar-rotunda':{
    textos:[[5,'El plano de 1936 muestra libre el solar occidental donde estuvo La Rotunda. La demolición comenzó el 11 de abril de 1936, según la prensa del día siguiente. Se conserva el estado del plano, sin inventar escombros ni adelantar la plaza terminada.']],
    dudas:'El plano dice que se fotografió en marzo de 1936, antes de que empezara la demolición, y aun así dibuja el solar libre: esa contradicción está sin resolver. No consta cuándo terminó el derribo. Una transcripción atribuye el decreto al 2 de enero de 1936 y Polar registra una resolución del MOP en abril: son actos administrativos, no la obra. El verde es la convención de suelo libre del visor.'
  },
  concordia:{
    textos:[[6,'La plaza La Concordia, diseñada por Carlos Raúl Villanueva y fechada en 1940 por Polar. El plano basado en fotos de 1946 muestra jardines y un elemento circular central. El templete se aproxima con fotografías históricas: pilares rectangulares exteriores, columnas interiores y cubierta de teja.']],
    dudas:'Medidas, número de soportes, bancos y árboles interpretativos. No se copia la plaza actual ni las remodelaciones posteriores.'
  },
  'santa-rosalia': {
    textos: [
      [2, 'El templo neoclásico que la parroquia levantó desde 1817, después de que el terremoto de 1812 destruyera el anterior. La leyenda del plano de 1843 lo nombra (R) y el de 1889 lo dibuja con su atrio sobre la calle (templo IV). De cómo era entonces no hay vista fechada: va solo su volumen.'],
      [4, 'El terremoto de 1900 lo dañó y las obras duraron de 1904 a 1908. El catálogo del IPC describe el templo que quedó: tres naves, la central más alta, fachada neoclásica, una cúpula con linterna sobre el presbiterio, dos menores a los lados y una torre. «Iglesia Santa Rosalía» en el plano de 1936.'],
    ],
    hoy: 'la iglesia de Santa Rosalía de Palermo, Monumento Histórico Nacional desde 1960.',
    dudas: 'La planta sale del contorno del plano de 1936; ninguna altura está medida. No se sabe qué partes del templo actual vienen de 1817 y cuáles de 1904–1908: hasta 1889 va sin torre ni cúpulas, sin prueba de que no las tuviera. El plano de 1772 dibuja una iglesia aquí (la parroquia la da por terminada en 1734): no se modela.',
  },
  'san-jose': {
    textos: [[4, 'El templo de la parroquia San José, creada en 1889. El plano de 1911 ya lo dibuja con planta en cruz; el de 1936 rotula «Iglesia San José». El catálogo del IPC lo describe neoclásico, de tres naves con la central más alta, tres puertas, frontón y dos torres gemelas de tres cuerpos a los lados de la fachada.']],
    hoy: 'la iglesia parroquial de San José, frente a su plazuela.',
    dudas: 'El IPC lo da por construido en 1889, pero el plano de 1889 deja la manzana vacía: aquí aparece desde 1911. La planta sale del contorno del plano de 1936; ninguna altura está medida. No se hallaron las reparaciones posteriores al terremoto de 1900. El reloj de una torre no se dibuja: no se sabe desde cuándo está.',
  },
  'san-juan': {
    textos: [[3, 'La iglesia de los capuchinos: los monjes tuvieron aquí hospicio y capilla desde 1788–1791, que el terremoto de 1812 destruyó. El templo parroquial se empezó en 1841 y se concluyó en 1868. Es el templo V del plano de 1889; el de 1936 rotula «Iglesia San Juan» y, al frente, la «Plaza de Capuchinos».']],
    hoy: 'la iglesia de San Juan Bautista, frente a la plaza Capuchinos.',
    dudas: 'Va solo el volumen de la nave que dibuja el plano de 1936: no se halló descripción ni vista fechada de la fachada, la torre o la cubierta, y ninguna altura está medida. La leyenda de 1843 nombra «Capuchinos» (S) sobre este solar, pero el templo estaba en obra: aparece desde 1889.',
  },
  'nuevo-circo': {
    textos: [[5, 'Inaugurado el 26 de enero de 1919, el Nuevo Circo aparece como plaza de toros en el plano de 1936. Su ruedo permanece abierto: la cubierta total proyectada no llegó a ejecutarse.'],
      [6, 'Leído a ojo, el plano DCN de fotografías de 1946 dibuja el anillo del Nuevo Circo en el mismo sitio que el de 1936 y con la portada al noroeste. No dibuja el cuerpo en cuña del sureste que sí está en 1936, y dibuja un elemento rectangular chico en ese lado: el modelo no representa ese cambio. Es el mismo modelo de 1936; ninguna fuente fecha las reformas de sus tendidos.']],
    dudas: 'Modelo interpretativo contrastado con el plano de 1936, con una lectura a ojo del de 1946 y con una fotografía histórica de la portada; alturas, pigmentos y reformas interiores sin datación precisa. La Cámara de Caracas da la inauguración el 26 de enero de 1919; la cronología de FAC, el 25. Fuente: https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/el-nuevo-circo-de-caracas/',
  },
  'parque-carabobo': {
    textos: [
      [3, 'Según IAM Venezuela, Guzmán Blanco la inauguró en 1881 como Plaza Carabobo. El plano de 1889 la llama plaza «de Carabobo» (E) y la dibuja con ocho caminos radiales (la cruz y las diagonales) que salen de un redondel central, entre ocho canteros. Lo que ves es el suelo ajardinado genérico de las plazas del mapa, que coincide con ese trazado; lo que había en el redondel no se dibuja.'],
      [4, 'Remodelada en 1911 según IAM Venezuela. El plano de Razetti de 1911 (plaza Z) dibuja las diagonales y la cruz, un anillo interior que las corta y cuatro recuadros rojos en los canteros, sin rótulo: el anillo y los recuadros no se dibujan, y no se sabe qué eran.'],
      [5, 'El plano de 1936 ya la rotula «Parque Carabobo». Lo que dibuja: las diagonales, la cruz y el anillo interior, que ya estaban en el plano de 1911, más unos caminos intermedios y el redondel central. Aparte, según la Fundación Narváez citada por IAM Venezuela, en la reforma de 1934 Carlos Raúl Villanueva añadió caminos intermedios, bustos hacia las diagonales, 32 bancos y 24 luminarias, y la fuente del centro se encargó a Francisco Narváez: el plano no permite atribuirle ninguno de sus trazos a esa reforma. La fuente, los bustos y los bancos no se dibujan (sin imagen con licencia ni medidas); la reforma de 1924 no deja rastro en los planos del catálogo.'],
      [6, 'El plano de 1946 dibuja el mismo cuadro en verde. Sigue el mismo suelo que en 1936.'],
    ],
    hoy: 'el Parque Carabobo, con la fuente de Narváez restaurada en 1997, 2009 y 2014 (IAM Venezuela).',
    dudas: 'El cuadro es el de los canteros del plano de 1936 (107 × 100,6 m) más 4 m de vuelta; el de 1889 coincide a menos de 3 m. El piso es el genérico de las plazas del mapa (cruz, X, vuelta del borde y redondel de 9,5 m), no un calco de cada plano. IAM Venezuela es una fuente secundaria sin notas; la fecha de 1881 y las reformas no se cotejaron con otra. Landaeta Rosales (1908), en la ficha de La Candelaria, pone en 1877 el nombre Carabobo y en 1881 la estatua de José Gregorio Monagas en la plaza de la Candelaria: no se cotejó si habla de este parque.',
  },
  'los-caobos': {
    textos: [
      [5, 'En 1925 el gobierno nacional compró parte de la hacienda Mosquera, en Quebrada Honda, para hacer el Parque Sucre, según la Fundación Arquitectura y Ciudad: una vieja hacienda de cacao sembrado a la sombra de caobos. El plano de 1936 ya lo rotula «Parque Los Caobos» y dibuja árboles sueltos por toda su extensión, caminos en diagonal, una glorieta y, al oeste, el Museo de Bellas Artes. El mapa no levanta nada propio del parque: los árboles son los que dibuja el plano, y el trazado de caminos y parterres no se modela.'],
      [6, 'El plano de 1946 lo rotula «Parque Los Caobos» y lo cruza la avenida Los Caobos; al sur corre la Autopista del Este. Según la misma fuente, la vía que cruzaba el parque se llamó avenida Mosquera desde 1937, y el nombre popular siguió siendo Los Caobos.'],
    ],
    hoy: 'el Parque Los Caobos, entre los museos y la avenida México.',
    dudas: 'El nombre oficial de 1925 (Parque Sucre) y el rótulo del plano de 1936 («Los Caobos») no se reconcilian: no se halló cuándo cambió ni cuándo abrió el parque. La fuente FAC no da diseñador, extensión ni plano. Los límites se leen del plano de 1936 (la avenida al norte, el Guaire al sur, los museos al oeste); el lado este no se leyó.',
  },
  'puente-hierro': {
    textos: [[3, 'Puente de la Regeneración, conocido como Puente de Hierro. Su estructura de 1875 empleaba vigas inferiores y columnas de hierro.'], [6, 'El puente original fue demolido y sustituido en 1937.']],
    dudas: 'Dimensiones y detalles de la estructura posterior por verificar.',
  },

  // --- el norte ---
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
      [1, 'La iglesia del barrio del norte, con dos torres hacia su plaza: así la dibuja el plano de 1936.'],
      [2, 'La leyenda del plano de 1843 nombra la iglesia de La Pastora (B).'],
      [3, 'Templo XI del plano de 1889.'],
    ],
    dudas: 'La leyenda del plano de 1843 ya la nombra. Desde cuándo está en pie antes, sin verificar: aquí aparece desde 1772.',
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
  'hospital-vargas': {
    textos: [
      [3, 'Las obras del Hospital Vargas comenzaron en 1888. El plano de Mestre de 1889 ya dibuja su planta y lo identifica con el número 43, pero el hospital aún no estaba inaugurado: aquí se muestra en obra, con los muros de los pabellones sin techo. Ninguna fuente mide el avance de ese año; es una convención.'],
      [4, 'El Hospital Vargas fue inaugurado el 1 de enero de 1891 y comenzó a atender pacientes el 5 de julio de ese año, según la investigación de Roger Escalona publicada por la Sociedad Venezolana de Historia de la Medicina.'],
      [5, 'El Hospital Vargas, en servicio desde 1891, cambió de techos después de 1930: según Caracas en 450, las cubiertas ojivales de madera se sustituyeron por platabandas, sin fecha para cada pabellón. Aquí llevan cubierta plana desde 1936.'],
    ],
    dudas: 'El plano de 1889 permite localizar el proyecto, no determinar el avance exacto de sus obras: el modelo de ese año levanta los muros de la planta que el plano dibuja, sin cubierta, como convención de obra. No consta en qué año se cambió la cubierta de cada pabellón: que en 1936 ya fueran planas es una interpretación. Una cita de segunda mano, no localizada (un «reporte médico de 1953»), fecha en 1939 tres pabellones nuevos (Carlos J. Bello, Ángel Larralde y de lactantes); ni la fecha ni los nombres están verificados, y no hay planta que los ubique: no se modelan.',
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

  // --- el oeste ---
  miraflores: {
    textos: [[4, 'Al noroeste del centro, sobre una terraza: un palacio de un piso alto con pabellones de mansarda, que ya se ve en las fotos tomadas desde El Calvario hacia 1900. El álbum del Centenario, de hacia 1911, lo llama «Residencia Presidencial»; el plano de 1936 lo rotula «Palacio Miraflores».']],
    hoy: 'el Palacio de Miraflores.',
    dudas: 'Si ya estaba en pie en 1889, por verificar: aquí aparece desde 1911.',
  },
  'cano-amarillo': {
    textos: [[3, 'La estación del ferrocarril de La Guaira, al noroeste de El Calvario. El plano de 1889 dibuja la vía y la rotula «Ferrocarril La Guaira a Caracas»; el de 1936, «Estación del F.C. de La Guaira».']],
  },
  'el-silencio': {
    textos: [[5, 'El plano de 1936 llama «El Silencio» a la esquina: es el barrio de antes de la reurbanización.']],
    dudas: 'La reurbanización de El Silencio es posterior a 1936 (dato general).',
  },
  'palo-grande': {
    textos: [[4, 'La estación del Gran Ferrocarril de Venezuela, al oeste: el plano de 1911 la rotula «Estación Palo Grande» y «G.F.V.».']],
  },
  'hotel-majestic': {
    textos: [[5, 'El Hotel Majestic fue inaugurado el 30 de diciembre de 1930 frente al Teatro Municipal y la antigua plaza de San Pablo. Por ello corresponde a la Caracas de 1936.'],
      [6, 'El Majestic seguía abierto en 1946. La fotografía de Willem van de Poll de 1948 permite reconocer sus balcones, toldos y torre de esquina. Fue demolido en 1949 para las obras del Centro Simón Bolívar.']],
    dudas: 'El solar es el lote de 473 m² que publica la FAC (33,96 m de frente a la plaza Monagas por 13,93 m sobre la calle Sur 4), fijado sobre el volumen que el plano de 1946 dibuja en esa esquina y la torre de la foto de 1948. Ninguna altura está medida: el alzado del modelo es interpretativo, y la composición de los dos edificios adaptados no se diferencia.',
  },
  'quinta-anauco': {
    textos: [
      [2, 'La casa de campo que el capitán Juan Javier Mijares de Solórzano hizo levantar en las riberas del Anauco: según Carlos F. Duarte (Diccionario de Historia de Venezuela), adquirió un terreno de media fanegada junto a una estancia heredada de su madre, terreno que «fue vendido por 125 pesos el 9 de diciembre de 1796» (que él fuera el comprador de esa venta es lectura nuestra), y las casas «debieron terminarse durante 1797»; el terremoto de 1812 no le hizo daño. Confiscada en 1821, la arrendó en 1825 el marqués del Toro, que la compró en 1827 por consejo de Bolívar, hospedado aquí del 2 al 5 de julio de ese año; desde entonces se la llamó Quinta de Anauco. El plano de 1843 no llega hasta aquí (termina 370 m al oeste): lo que ves es la planta del plano de 1936 llevada hacia atrás, sin prueba de que la casa no cambió, con un piso de teja de altura estimada. La huerta y los cultivos de alrededor no se modelan.'],
      [3, 'Desde enero de 1860 es de la familia Eraso, que la tuvo 97 años (Duarte). El plano de Mestre de 1889 no dibuja este lugar: aquí cae el título de la hoja. Sigue la planta de 1936 llevada hacia atrás, sin prueba de que la casa no cambió.'],
      [4, 'El plano de Razetti de 1911 dibuja aquí el relieve del cerro, sin ningún edificio ni rótulo. Sigue la planta de 1936 llevada hacia atrás, sin prueba de que la casa no cambió.'],
      [5, 'El plano DCN de 1936 dibuja la casa, sin rótulo, en medio de la hacienda que rotula «San Bernardino»: un bloque de 69 × 28 m con un patio de 17 m hacia el sur, un anexo chico al oeste (no se dibuja) y árboles sueltos alrededor. Lo que ves es ese bloque levantado como crujías de un piso con tejado de teja (el IPC describe así, «techos rojos producto de las tejas», la casa de hoy) a una altura estimada; el cuerpo del norte, que el plano dibuja macizo, va partido en dos tejados por decisión del modelador. Corredores, columnas, zaguán y portón no se dibujan.'],
      [6, 'El plano de 1946 dibuja la misma casa con el patio, ya entre las calles nuevas de la urbanización San Bernardino, impulsada desde 1939. El Museo de Arte Colonial, que abrió aquí el 12 de octubre de 1961 (IPC), es posterior a las épocas del mapa.'],
    ],
    hoy: 'el Museo de Arte Colonial, Monumento Histórico Nacional desde el 24 de enero de 1978.',
    dudas: 'En 1843, 1889 y 1911 la planta es la de 1936 llevada hacia atrás, sin prueba de que la casa no cambió: ningún plano de esas fechas la dibuja. Ninguna altura está medida: el piso de 4,5 m y los tejados son estimaciones; la partición del cuerpo norte en dos crujías es del modelador. 1797 es fecha probable, no documentada. El plano de 1936 dibuja un solo patio; los «dos patios» y «varios niveles» que Wikipedia atribuye a la casa son el texto que el IPC dedica a la Quinta Anauco Arriba, otra casa de San Bernardino, y no se usan. La extensión de la finca no se conoce. La huella actual de OpenStreetMap (67,5 × 28,7 m) mide lo mismo que el bloque del plano y cae 5 m al sureste; no es una comprobación independiente, porque el centro de esa huella es también una de las anclas del calce del plano.',
  },
  'cuadra-bolivar': {
    textos: [
      [2, 'La casa de campo de la familia del Libertador, junto al Guaire. Según el Diccionario de Historia de Venezuela (Fundación Empresas Polar), la posesión fue «adquirida en 1750 por Juan Vicente Bolívar y Ponte en terrenos de la finca El Palmito cerca del río Guaire», y, «Muerto Bolívar y Ponte en 1786», su viuda María de la Concepción Palacios «decidió edificar en la posesión una casa campestre»; en 1789 el Cabildo le concedió el agua. Por eso aquí no hay nada en 1772. El plano de Jesurún de 1843 no dibuja el interior de las manzanas: lo que ves es la planta de los planos de 1911 y 1936 llevada hacia atrás, sin prueba de que la casa no cambió, levantada como dos crujías de un nivel con techo de tejas a una altura estimada.'],
      [3, 'A lo largo del siglo XIX la casa siguió en manos de los Bolívar, alquilada y destinada a usos diversos (Diccionario de Historia de Venezuela). El plano de Mestre de 1889 no traza esta casa: sigue la planta llevada hacia atrás, sin prueba de que no cambió. En 1891 el Congreso decretó comprarla para la Nación y hacer un jardín botánico; el decreto no se cumplió.'],
      [4, 'El plano de Razetti de 1911 sí la dibuja: una figura propia entre huertas rayadas, con sus dos muros medianeros, en el lote de Bárcenas a Las Piedras. De ahí salen los costados que ves. En 1906 la casa se vendió al general Ramón Tello Mendoza.'],
      [5, 'El plano DCN de 1936 no la rotula —era propiedad privada, con usos de ebanistería, embotelladora, lavandería, casa de vecindad y depósito de materiales— pero sí dibuja lo edificado del lote: una crujía sobre la calle, el blanco del patio y otra crujía al fondo. Ese reparto es el que ves, y no coincide con el del plano de 1911: la diferencia queda declarada. Para entonces «una buena parte del terreno fue parcelada y vendida».'],
      [6, 'El 12 de mayo de 1941 Salomón de Jongh Ricardo traspasó la casa a la Nación a cambio de un terreno en La Vega (Diccionario de Historia de Venezuela). Lo posterior queda fuera de las épocas del mapa: Monumento Histórico Nacional en 1959, compra de las construcciones vecinas hasta la esquina de Bárcenas y restauración decretada en 1963, apertura como museo en 1967 y reapertura el 24 de junio de 1971.'],
    ],
    hoy: 'un museo de la casa y de la familia Bolívar, Monumento Histórico Nacional desde 1959.',
    dudas: 'Las fuentes discrepan sobre cuándo se levantó la casa: el Diccionario de Historia de Venezuela la data después de 1786 y la Guía de arquitectura titula su ficha «1750», que es el año de la compra del terreno. Por eso no se dibuja en 1772. Ninguna altura está medida: el nivel de 4,2 m y los tejados son estimaciones, y lo único publicado es que la casa es «de techo de tejas y un solo nivel». El plano de 1911 y el de 1936 no reparten igual lo edificado del lote; se levanta el de 1936, que es el plano base. El terreno se parceló y se vendió en parte, y en 1963 el Centro Simón Bolívar compró lo vecino hasta Bárcenas para recuperar «la antigua extensión»: la extensión de cada época no está documentada y el modelo usa una sola planta. La casa que hoy se visita es una reconstrucción de los años sesenta —«se pudo demoler paredes y rehacer muros», cuenta la Fundación Arquitectura y Ciudad—, así que las fotos actuales no prueban las fachadas de época y no se usan. Corredores, pileta, cocina de leña y caballeriza no se dibujan.',
  },
  'hotel-avila': {
    textos: [
      [6, 'El Hotel Ávila, al final de la avenida Jorge Washington, al pie del cerro. Según la Guía de Arquitectura de Caracas lo proyectó Wallace K. Harrison, el autor del Rockefeller Center, y se construyó «por iniciativa de la Corporación Venezolana de Fomento, subsidiada por el Grupo Rockefeller»; Nikolajs Sidorkovs, en entre rayas, lo da «inaugurado el 11 de agosto de 1942» como proyecto piloto de la compañía que Nelson Rockefeller fundó en 1940 (a la que llama Compañía de Fomento Venezolana: las dos fuentes la nombran distinto). Tenía 120 habitaciones y, dice la Guía, «romanillas en los corredores exteriores», «balaustradas de madera torneadas en los balcones» y un corredor antes del lobby, «todos cubiertos de teja criolla». En 1944 Clifford Wendehack hizo la ampliación. Lo que ves es el contorno que el plano de 1946 dibuja bajo el rótulo «HOTEL AVILA», ya con esa ampliación, levantado como una envolvente de techo plano a una altura estimada: ni tejados, ni romanillas, ni balcones, porque no se halló plano ni vista de época con licencia.'],
    ],
    dudas: 'Ninguna altura está publicada: los 10,5 m son tres niveles de 3,5 m estimados (±3,5 m). El contorno es el del plano de 1946 (calce de 2,07 m RMS), ya con la ampliación de 1944, no el edificio de 1942. En marzo de 1936 el plano dibuja en el mismo cerro otro edificio, de planta distinta y sin rótulo: el hotel no estaba, y el mapa no lo muestra en esa época. Qué había antes en el solar no lo dicen las fuentes.',
  },
  'plaza-19-de-abril': {
    textos: [
      [4, 'La plaza triangular de El Paraíso, entre las avenidas que hoy se llaman Los Liberales, José Antonio Páez y Los Samanes. Según IAM Venezuela «La plaza fue edificada en 1910» por el Ministerio de Obras Públicas, dentro de las obras del centenario de la Independencia, y el monumento del 19 de abril de 1810 —tres figuras de bronce sobre pedestal de mármol blanco: la Libertad, Vicente Salias y el canónigo José Cortés de Madariaga— lo hizo Emilio Gariboldi: «El monumento fue realizado en Milán y entregado e inaugurado en 1911». El plano de Razetti de ese año la lista en su leyenda como «C Plaza 19 de Abril» y la dibuja con sus caminos, tres redondeles y el monumento en rojo. Aquí no se levanta nada: ni el suelo de la plaza ni el monumento, porque los tres planos la dibujan distinta y no hay plano ni vista de época con licencia.'],
      [5, 'El plano DCN de 1936 dibuja este triángulo con árboles, sin rótulo y sin caminos: los árboles que ves son los del propio plano. La plaza sigue ahí (IAM Venezuela no registra que se quitara), pero el mapa no levanta nada propio de ella.'],
      [6, 'El plano DCN de 1946 dibuja el lugar como franjas verdes arboladas entre las avenidas, también sin rótulo: el triángulo compacto de 1911 ya no se lee igual. La plaza se llama hoy Madariaga; IAM Venezuela no dice cuándo cambió el nombre.'],
    ],
    hoy: 'la Plaza Madariaga, remodelada en 2014, con el monumento de Gariboldi restaurado desde 2012.',
    dudas: 'Sin hito ni monumento: los planos de 1911, 1936 y 1946 dibujan la plaza de tres maneras distintas y no se resolvió cuál trazar. Los 10.410 m² y los 10 m de alto del monumento salen de IAM Venezuela, que no dice de dónde los toma ni si la superficie es la de hoy; la inscripción del pedestal dice 1910 y el texto, 1911. Que antes hubiera una laguna lo da la misma fuente como rumor («se dice»). No es la plaza 19 de Abril de Capuchinos, que lleva ese nombre desde 1959.',
  },
  'san-bernardino': {
    textos: [[6, 'En 1939 se constituyó la empresa para transformar la hacienda San Bernardino en urbanización, con proyecto de Maurice Rotival. El plano basado en fotos aéreas de 1946 ya nombra San Bernardino y dibuja sus avenidas y viviendas.']],
    dudas: 'El conjunto no corresponde a la época de 1936. La fecha de formación de la empresa no fecha cada edificio del barrio.',
  },
  'el-paraiso': {
    textos: [
      [4, 'La ciudad cruza el Guaire: el plano de 1911 ya rotula «El Paraíso», al suroeste, con su hipódromo. Según la Fundación Arquitectura y Ciudad, la avenida del Paraíso (1875) se llamó Castro desde 1903, Carabobo desde 1921 y José Antonio Páez desde 1956; la avenida 19 de Diciembre abrió en 1910 y el monumento a la Batalla de Carabobo, «La India», de Eloy Palacios, se develó el 21 de agosto de 1911 en su cruce con la avenida de La Vega. El plano de 1911 dibuja un monumento en una redoma de la avenida del Paraíso, al sur del hipódromo: no se comprobó que sea ese cruce, y el mapa no pone la estatua.'],
      [5, 'El Paraíso continúa en el plano DCN de 1936; sus calles y quintas forman parte del tejido del plano, y la marca de sector no equivale a una reconstrucción de sus quintas. Según la misma fuente, en 1921 La India se trasladó a un costado del hipódromo, frente a dos plazas gemelas, y la estatua de Washington, venida del centro, ocupó su lugar en el cruce. El plano de 1936 dibuja dos plazas gemelas al sur de la pista con un pedestal entre ellas: el mapa no pone ninguna estatua, porque no se comprobó cuál es cuál.'],
    ],
    dudas: 'Los emplazamientos de La India y de Washington no se georreferencian: la fuente (FAC) los da por nombres de avenidas que los planos de 1911 y 1936 no rotulan en ese sector, y el plano de 1911 pone un monumento sin nombre en una redoma. Queda como candidato, no como dato (docs/issue-266-el-paraiso.md).',
  },
  'cementerio-sur': {
    textos: [[3, 'Abierto en 1876 al sur del Guaire. El plano urbano de 1889 no cubre el cementerio con detalle utilizable; el reglamento de 1876 menciona cuatro cuarteles y dos avenidas de 4 m, descritas como norte/sur. Para sugerir los cuarteles, esta vista dibuja un cruce de ejes interpretativo; la orientación y la ubicación reales no están documentadas. El perímetro y las parcelas también son interpretativos.'],
      [4, 'En 1911 se conserva la representación esquemática de cuatro cuarteles. La compra de un segundo lote en 1889 y las obras documentadas desde 1890 no bastan para reconstruir con precisión cuánto del terreno se había urbanizado.'],
      [5, 'El plano DCN de 1936 rotula el Cementerio General del Sur y dibuja una huella irregular, sus calles interiores y arbolado. El modelo calca ese contorno de forma aproximada, no como deslinde catastral.'],
      [6, 'En el plano DCN de fotografías de 1946 el núcleo y las calles interiores principales coinciden con los de 1936, y esta vista conserva ese trazado. El plano tiñe además de cementerio, con cruces, los campos al norte y al noreste del recinto de 1936, hasta la calle del este: esta vista los suma como campo de sepulturas y árboles tipológicos (ni una tumba ni un árbol está en su sitio real), con una envolvente leída a ojo (±10 m). Sus caminos van a trazos en el plano, que no dice si estaban hechos o proyectados: en la franja no se dibuja ningún camino.']],
    dudas: 'La propiedad inicial y el lote comprado en 1889 no equivalen a superficie urbanizada. Los planos urbanos de 1889 y 1911 no permiten medir el recinto, y tampoco los de 1906, 1908, 1919 y 1935 del catálogo (no llegan al sitio o no lo dibujan a escala); el plano original del cementerio se reporta extraviado. El contorno de 1946 es una envolvente de los campos con cruces del plano de ese año, no un deslinde. Sepulturas, panteones y árboles son tipológicos, sin posiciones o propietarios asignados.',
  },
  hipodromo: {
    textos: [
      [4, 'Inaugurado en 1908 por el Jockey Club de Venezuela, sobre unas 10 hectáreas compradas a los hermanos García Prim en la naciente urbanización El Paraíso, según la Fundación Arquitectura y Ciudad; la cronología de la Fundación Polar lo llama ya «Hipódromo Nacional» y da el precio, 22 mil bolívares. La gradería vino del hipódromo de Las Delicias y las columnas, del mercado de San Jacinto. El plano de Razetti de 1911 lo rotula «Hipódromo del Paraíso» y dibuja un óvalo de doble línea de unos 415 × 220 m, con edificios al sur sobre la avenida del Paraíso. Lo que ves es solo esa pista, a ras del suelo; tribunas y edificios no se dibujan: ninguna fuente da su volumen.'],
      [5, 'El plano DCN de 1936 lo rotula «Hipódromo Nacional» y dibuja otra pista: un óvalo de unos 690 × 185 m, más largo y corrido 100 m al oeste del de 1911, con un campo interior, un rectángulo sin rótulo al norte y edificios al sur. No se halló fuente escrita de esa ampliación: el mapa cambia la pista porque cambia el plano. Las tribunas no se dibujan.'],
      [6, 'El plano de 1946 dibuja la misma pista y rotula «Caballerizas» al noroeste. Sigue solo la pista.'],
    ],
    hoy: 'la urbanización que ocupó el solar; el hipódromo se mudó a La Rinconada (dato de conocimiento general, sin cotejar aquí).',
    dudas: 'Las pistas son estadios (dos rectas y dos semicírculos) ajustados a cada plano, con ±10 m en los extremos y ±2° en el eje; el ancho de 12 m es nominal. La fecha de cierre y la del cambio de pista no se leyeron en ninguna fuente. La foto del artículo de FAC está cuestionada en sus comentarios como del hipódromo de Maracay y no se usa.',
  },
  'villa-julia': {
    textos: [
      [4, 'La casa de hierro, en la esquina de la avenida Principal de El Paraíso con Sanabria. Según la Guía de arquitectura y paisaje de Caracas fue «el primer inmueble construido en El Paraíso», entre 1890 y 1892, y era «Propiedad de la empresa Tranvía Caracas». No la levantó un albañil: vino desarmada. Su «imagen y rigor formal» salen del «sistema Danly», que el ingeniero belga Joseph Danly patentó en 1885 y que arma la casa con «láminas estampadas de diseños geométricos convexos y láminas galvanizadas con relieves». La planta es «en forma de «U» con corredores perimetrales, organizada en torno a un patio central, definido por pies derechos de hierro con capiteles ornamentados en el mismo material», con un zaguán de entrada; los corredores van bajo tejas estampadas y la cubierta más alta, bajo láminas de zinc, con dos veletas giratorias y una cresta de hierro de dibujos curvos y flechas. Aquí no ves la casa, solo su nombre: la planta publicada mide unos 15 por 17 metros bajo el alero, pero nadie publicó su altura y tampoco consta en cuál de las cuatro esquinas está la parcela, así que no se levanta nada que no tenga fuente. En 1911 verás el nombre sobre el campo: este mapa todavía no construye El Paraíso en esa época, aunque la urbanización ya existía.'],
      [5, 'La casa sigue, con otro nombre: en 1914 pasó al ingeniero Roberto García, que la bautizó Villa Julia por su esposa. El plano de 1936 dibuja las cuatro esquinas del cruce edificadas, pero no rotula ninguna quinta de El Paraíso y no separa esta de sus vecinas, así que el nombre va sin volumen, igual que en 1911.'],
      [6, 'En 1946 la copia del plano que usa este mapa va a cuatro metros por píxel y en este sector no distingue una casa de otra. La casa de hierro todavía estaba: la familia García la tuvo hasta los años sesenta, según un relato de Caracas que no dice de dónde lo toma. Sigue solo con su nombre.'],
    ],
    hoy: 'una casa protegida: fue declarada bien de interés cultural en 2009, y la fotografía más reciente que se halló, de 2017, la muestra en pie y con un comercio dentro.',
    dudas: 'Sin huella: ninguno de los planos nombra la casa ni la separa de sus vecinas, y de las cuatro esquinas del cruce no se sabe cuál es la suya, así que el nombre puede caer unos 40 metros fuera de sitio. La Guía publica la planta baja con una barra de escala, y midiéndola salen 15,37 por 17,17 metros bajo el alero y 12,60 por 11,69 de muros, con corredores de 2,04 metros en tres lados y ninguno al oeste: esas cifras son nuestras, no suyas. Ninguna fuente da la altura ni un alzado. La fecha tampoco está firme: la Guía dice 1890 a 1892, pero dos relatos sin fuente declarada dicen 1895 y 1901. Que la proyectara Joseph Danly es dudoso: el sistema que lleva su nombre era un producto prefabricado de catálogo, y la propia Guía solo dice que la casa proviene de él. La declaratoria de 2009 se leyó en una transcripción, no en la Gaceta. No se halló ninguna vista anterior a 1946 con licencia, así que la casa no se ilustra.',
  },

  'bellas-artes': {
    textos: [
      [5, 'El plano DCN de 1936 dibuja y rotula la nueva sede del Museo de Bellas Artes junto a Los Caobos. La institución existía desde 1917 en otra sede. Según el Diccionario de Historia de Venezuela, el proyecto se contrató con Carlos Raúl Villanueva en 1936 y la obra quedó concluida ese mismo año (el plano no lo prueba: lo dice esa fuente), pero su inauguración oficial esperó hasta 1938. Lo que ves es la planta de ese plano levantada a una altura estimada: un anillo de salas alrededor del patio en abanico. El pórtico de cuatro columnas, las columnatas laterales y los relieves de Francisco Narváez no se dibujan. El mismo plano dibuja ya, al otro lado de la plaza, el «Museo de Arqueología» (el futuro Museo de Ciencias), que la guía CCS fecha en 1938: el mapa no lo levanta hasta 1946.'],
      [6, 'Esta sede del Museo de Bellas Artes fue inaugurada el 20 de febrero de 1938. En la vista de 1946 ya corresponde a un museo abierto al público, frente al Museo de Ciencias, en la plaza que el plano de ese año llama «Plaza Los Museos». La ampliación de 1952 es posterior y no está.'],
    ],
    dudas: 'No se deduce el estado exacto de la obra en cada mes de 1936: el plano se restituyó de fotos de marzo y pudo dibujar el proyecto. Ninguna altura está publicada (los 8 m son una estimación, ±2 m). La marca distingue la sede física de la inauguración del museo.',
  },
  'museo-ciencias': {
    textos: [
      [6, 'El Museo de Ciencias, de Carlos Raúl Villanueva: la guía CCS fecha el edificio en 1938 y el Diccionario de Historia de Venezuela pone su inauguración el 24 de julio de 1940. Los planos de 1936 y de 1946 lo rotulan «Museo de Arqueología». Lo que ves es su planta levantada a una altura estimada para las dos plantas que le da la guía: el frente curvo, que sigue la plaza circular, y dos cuerpos detrás. La columnata curva, los tres relieves de Francisco Narváez y el lucernario no se dibujan.'],
    ],
    dudas: 'El plano de 1936 ya dibuja este contorno, antes de la fecha que las fuentes dan al edificio: no se sabe si es el proyecto o una obra empezada, y en 1936 el mapa no lo levanta. Ninguna altura está publicada (los 11 m son una estimación, ±3 m). No se halló cuándo dejó de llamarse Museo de Arqueología.',
  },

  maternidad: {
    textos: [
      [6, 'La Maternidad Concepción Palacios, sobre la avenida San Martín. Según el registro de Docomomo Venezuela, el proyecto del ingeniero Willy Ossott ganó el concurso el 16 de julio de 1936, la obra empezó en noviembre de ese año y se inauguró el 17 de diciembre de 1938, con el nombre de «Casa de Maternidad Modelo». El plano de 1936 ya raya ahí una «Casa de Maternidad», de otra forma: era el proyecto, y por eso el mapa no la muestra en esa época. Lo que ves es el cuerpo principal como lo dibuja el plano de 1946, con su patio, levantado a los tres niveles que le da Docomomo con una altura estimada. El escalonado hacia el eje central, la marquesina y los corredores de columnas no se dibujan; tampoco el ala de pabellones que el plano trae al suroeste, de la que ninguna fuente dice qué era.'],
    ],
    dudas: 'Ninguna altura está publicada: los 12 m son tres niveles de 4 m estimados (±3 m). El plano de 1946 no rotula el edificio. El bloque de diez pisos de los años cincuenta es posterior y no está. La autoría de Ossott sale de Docomomo, sin cotejar con otra fuente.',
  },

  // --- el este ---
  candelaria: {
    textos: [
      [1, 'El 17 de mayo de 1772, el obispo Mariano Martí visitó la iglesia, fundada en 1708 y parroquia independiente desde 1750. Describió tres naves, tres puertas hacia el oeste, una torre de tres cuerpos junto a la fachada, del lado de la Epístola, y un cementerio cercado al otro lado. La plaza se delimitó al comenzar el templo; a mediados del siglo XVIII tenía pilastras de ladrillo en sus cuatro costados.'],
      [2, 'La leyenda del plano de 1843 nombra la iglesia de La Candelaria (J). El terremoto de 1812 había derribado parte del templo, su fachada y el tercer cuerpo de la torre; después de la guerra de Independencia se empezó a reedificar «sobre el mismo plan». La fachada nueva no se comenzó hasta 1860: aquí va sin fachada, con un muro de cierre, y con la torre de dos cuerpos; no se sabe cuánto estaba reedificado ese año.'],
      [3, 'Templo VI y plaza D del plano de 1889. La fachada se levantó entre 1860 y 1872 bajo la dirección de Juan Hurtado Manrique: Landaeta Rosales la cuenta entre las más altas de Caracas. En 1880 se le pusieron las tres puertas y el balcón central. La plaza se llamó Carabobo desde 1877 y tuvo la estatua de José Gregorio Monagas desde 1881.'],
      [4, 'El terremoto del 29 de octubre de 1900 dañó la iglesia. Desde 1901 se reconstruyó empezando por el presbiterio, con los techos más altos «para que tengan luz y concuerden con la fachada» (ingeniero Jesús Muñoz Tébar). Entre 1889 y 1900 se había subido y techado de nuevo el campanario. En noviembre de 1908 la obra seguía: estaba casi terminado el techo de la nave central. Aquí se muestra terminada desde 1911: es una interpretación, porque no se sabe cuándo terminó la obra.'],
    ],
    dudas: 'Ninguna altura está medida: salen de la proporción con la planta, que es el contorno del plano de 1936. No se sabe cuánto de la reedificación estaba hecho en 1843 ni cuándo terminó la obra empezada en 1901; el cementerio y la sacristía no se dibujan.',
  },
  'fc-central': {
    textos: [[3, 'El plano de 1889 rotula aquí «Estación» y «Ferrocarril Central», al este de la ciudad.']],
  },

  // --- los demás cruces del Guaire (src/puentes-cruces-datos.js) ---
  ...FICHAS_PUENTES_CRUCES,
  // --- El Paraíso, Bolívar, San Agustín, Mohedano y Lara, sin modelo (src/puentes-restantes-datos.js) ---
  ...FICHAS_PUENTES_RESTANTES,
  // --- la Ciudad Universitaria en obras y la hacienda que ocupó (src/ucv-1946-datos.js) ---
  ...FICHAS_CIUDAD_UNIVERSITARIA,
})
