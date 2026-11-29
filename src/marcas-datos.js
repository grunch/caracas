/**
 * Las marcas de Caracas: los lugares con nombre, por época (formato en src/marcas.js y specs/05).
 *
 * Posiciones en píxeles del mosaico de 1936 (0,5 m/px), leídas del propio plano (el rótulo o el símbolo del
 * lugar); las de los edificios modelados salen de su hito (src/hitos/datos). Épocas: 1 = 1772 · 2 = 1843 ·
 * 3 = 1889 · 4 = 1911 · 5 = 1936.
 *
 * De dónde sale cada nombre y cada época (campo `fuente`):
 *  - P36: rótulo del plano de la Dirección de Cartografía Nacional de 1936 (el plano base).
 *  - P89: «Plano topográfico de la ciudad de Caracas» de 1889 (Vicente S. Mestre, BnF): su leyenda numerada
 *    («Explicaciones») o un rótulo del dibujo.
 *  - P11: plano de Caracas de 1911 (Razetti, Princeton): rótulo del dibujo.
 *  - CG: dato de conocimiento general de la historia de la ciudad, SIN cotejar todavía contra una fuente del
 *    catálogo. Todo lo que es solo CG lleva además `dudas`, y su época se eligió con cautela: ante la duda, la
 *    marca aparece en la época cuyo plano ya la muestra, no antes.
 *  - L43: leyenda del «Plano topográfico de la Ciudad de Carácas» de 1843 (Ángel Jacob Jesurún; facsímil
 *    litográfico de Müller i Stapler, NYPL, dominio público: fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler),
 *    transcrita en specs/auditoria-1843/leyenda.json. Se cita la letra y el nombre, solo con lectura segura; el
 *    cotejo, marca por marca, está en specs/auditoria-1843/cotejo-leyenda.md (T81).
 * La leyenda del plano de 1772 no se transcribió; cuando hay otra fuente documental, se cita en la marca.
 */
import { MARCAS_PUENTES_CRUCES } from './puentes-cruces-datos.js'
import { MARCAS_PUENTES_RESTANTES } from './puentes-restantes-datos.js'
import { MARCAS_CIUDAD_UNIVERSITARIA } from './ucv-1946-datos.js'

const P36 = 'plano DCN de 1936'
const P89 = 'plano de Mestre de 1889'
const P11 = 'plano de Razetti de 1911'
// leídos en fuentes/mapas (reproducciones de guiaccs.com, 1:10.000, sin interior de manzanas: sirven para el
// rótulo y la esquina, no para la huella); los usa el Mercado de San Pablo (#364)
const P97 = 'leyenda del plano de Razetti de 1897 (fuentes/mapas/1897-guiaccs-razetti-ciudad-y-parroquias)'
const P06 = 'leyenda del plano de Razetti de 1906 (fuentes/mapas/1906-guiaccs-razetti-plano-de-caracas)'
const CG = 'conocimiento general, sin cotejar'
const L43 = (letra, nombre) => `leyenda del plano de Jesurún de 1843 (${letra} «${nombre}»)`
const SIN_LEYENDA = 'Nombre de la época 1772 sin cotejar con la leyenda de ese plano.'

export const MARCAS = Object.freeze([
  {id:'reurbanizacion-el-silencio',fuente:'https://entrerayas.com/a-66-anos-de-la-inauguracion-de-la-reurbanizacion-el-silencio/ · Geografía © OpenStreetMap contributors, ODbL 1.0: https://www.openstreetmap.org/copyright',hito:'silencio-bloque-1',nombre:'Reurbanización El Silencio',nace:6,nivel:1,nota:'Siete bloques y dos plazas, inaugurados en 1945. En la vista del levantamiento de 1946.'},
  // --- el valle: sierra, cerro, río y quebradas ---
  { id: 'avila', nombre: 'El Ávila', x: 9000, y: 2300, nace: 1, nivel: 1, nota: 'La sierra que cierra el valle por el norte.',
    fuente: `${P36} (la sierra, sin rótulo en la hoja); nombre: ${CG}`, dudas: 'El plano de 1936 no rotula la sierra en esta hoja.' },
  { id: 'guaire', nombre: 'Río Guaire', x: 10500, y: 9170, nace: 1, nivel: 1, nota: 'El río del valle; la ciudad lo alcanza recién en el siglo XIX.',
    fuente: `${P36} (rótulo «Río Guaire»); ${P89} («Río Guayre»); ${L43('Y', 'Guaire')}` },
  { id: 'calvario', nombres: [[1, 'El Calvario'], [3, 'Paseo de El Calvario', 'El cerro hecho paseo en tiempos de Guzmán Blanco.'], [5, 'Paseo Independencia', 'El Calvario: así lo rotula el plano de 1936.']],
    x: 7340, y: 6990, nace: 1, nivel: 1,
    fuente: `${P36} (rótulos «Paseo Independencia» y «Capilla del Calvario»); ${P89} (rótulo «Paseo El Calvario», con sus caminos, jardines y escalinata); ${L43('T', 'El Calvario')}, entre las iglesias y capillas; ${P11} (rótulos «El Calvario» y «Paseo Independencia»); plano de 1772 (una cruz en la cima); paseo de 1873: https://elarchivo.org/retratos-hitos-y-bastidores-obras-publicas-e-impresiones-viajeras-en-la-caracas-guzmancista-i/`,
    dudas: 'Se conserva un nombre descriptivo para 1889 y 1911: el plano de 1911 ya escribe «Paseo Independencia», pero no se halló la fecha del cambio de nombre. La fecha 1873 corresponde al paseo, no al cerro ni al arco. Terrazas, caminos, escalinata y estatuas no se modelan (docs/calvario-integracion.md).' },
  { id: 'capilla-lourdes', hito: 'capilla-lourdes', nombres: [[3, 'Capilla de Lourdes'], [5, 'Capilla del Calvario', 'Así la rotula el plano de 1936.']], nace: 3, nivel: 3, alto: 12,
    nota: 'La capilla neogótica del paseo.',
    fuente: `${P89} (templo XIII «Nª Srª de Lourdes»); ${P11} (edificio rojo n.º 14); ${P36} (rótulo «Capilla del Calvario»); CCS Guía de arquitectura, ficha 48: https://guiaccs.com/en/obras/nuestra-senora-de-lourdes-chapel/; Arturo Almandoz Marte (2021): https://elarchivo.org/retratos-hitos-y-bastidores-obras-publicas-e-impresiones-viajeras-en-la-caracas-guzmancista-i/`,
    dudas: 'Fecha en disputa: 1883 (Almandoz), 1885 o 1896 (guía CCS, fichas 47 y 48). Planta del plano de 1936 llevada hacia atrás; la aguja, por fotos actuales (docs/calvario-integracion.md).' },
  { id: 'arco-federacion', hito: 'arco-federacion', nombre: 'Arco de la Federación', nace: 4, nivel: 3, alto: 20,
    nota: 'El monumento de 1895, en el borde norte de El Calvario.',
    fuente: `${P36} (doble rectángulo sin rótulo, a 6 m del nodo «Arco de la Federación» de OpenStreetMap, © OpenStreetMap contributors, ODbL 1.0: https://www.openstreetmap.org/copyright); foto de Detroit Publishing Co. de hacia 1900–1906 (Library of Congress, dominio público): https://commons.wikimedia.org/wiki/File:Monument_to_the_Venezuelian_(sic)_Federation,_Caracas,_Venezuela.tif; Fundación Arquitectura y Ciudad, postal 279: https://fundaayc.com/2021/10/03/algo-mas-sobre-la-postal-no-279/; inauguración: https://es.wikipedia.org/wiki/Arco_de_la_Federación`,
    dudas: 'El plano de 1936 no lo rotula y el de 1911 no lo dibuja: el lugar se identifica por el nodo de OpenStreetMap y la foto de hacia 1903. Ninguna medida publicada: ancho del plano, alturas por proporción sobre la foto (docs/calvario-integracion.md).' },
  { id: 'catuche', nombre: 'Quebrada Catuche', x: 9080, y: 5470, nace: 1, nivel: 2, fuente: `${P36} (quebrada dibujada, junto a la esquina Puente Trinidad); ${P89} (rótulo «Río Catuche»); ${L43('V', 'Catuche')}` },
  { id: 'caroata', nombre: 'Quebrada Caroata', x: 7690, y: 8560, nace: 1, nivel: 2, fuente: `${P36} (quebrada dibujada, bajo los puentes Nuevo, Junín y Arauca); ${P89} (rótulo «Río Caroata»); ${L43('X', 'Caroata')}` },
  { id: 'anauco', nombre: 'Río Anauco', x: 11560, y: 6800, nace: 1, nivel: 2, fuente: `${P36} (rótulo «Río Anauco»); ${P89} (rótulo «Río Anauco»); ${L43('U', 'Anauco')}` },

  // --- la plaza y sus alrededores (edificios modelados: la posición sale del hito) ---
  { id: 'plaza-bolivar', hito: 'plaza-bolivar', nace: 1, nivel: 1,
    nombres: [[1, 'Plaza Mayor', 'La plaza del mercado.'], [2, 'Plaza Bolívar', 'Nombre oficial desde 1842; todavía es la plaza del mercado, sin la estatua de 1874.'], [3, 'Plaza Bolívar', 'Jardín con la estatua ecuestre, de 1874.']],
    fuente: `${P36} y ${P89} («Plaza Bolívar»); mercado y estatua: fuentes/imagenes (1852, 1866–1880); nombre oficial del 10 de diciembre de 1842 e inauguración de la estatua el 7 de noviembre de 1874: Landaeta Rosales, Grandes honores acordados al Libertador (1900), pp. 12 y 13, https://archive.org/details/grandeshonoresac00land`,
    dudas: 'El nombre oficial y el uso como mercado no cambiaron al mismo tiempo. Se mantiene la geometría de mercado en 1843; el jardín y la estatua corresponden a una etapa posterior. El plano de 1772 no rotula la plaza; en 1842 se la llamaba también «de Catedral».' },
  // el punto va en el medio de la nave (39 m al este de la fachada, que es el marco del hito): más lejos del cartel de la plaza
  { id: 'catedral', hito: 'catedral', x: 9156, y: 6816, nombre: 'Catedral', nivel: 2, alto: 16, fuente: `${P36} («Iglesia Catedral»); ${P89} (templo I); ${L43('A', 'Catedral')}` },
  { id: 'palacio-arzobispal', hito: 'palacio-arzobispal', nace: 1, nivel: 3, alto: 13,
    nombres: [[1, 'Palacio Episcopal'], [2, 'Palacio Arzobispal', 'La residencia del arzobispo, junto a la Catedral (arquidiócesis desde 1803).']],
    fuente: `${P36} (manzana de la «Iglesia Catedral», esquina de Las Gradillas; sin rótulo propio); historia, vanos y reformas: https://iamvenezuela.org/2016/06/palacio-arzobispal/; arquidiócesis en 1803: https://arquidiocesiscaracas.com/fundacion/; nombre en 1843: ${L43('j', 'Palacio Arzobispal')}`,
    dudas: `${SIN_LEYENDA} Huella, patios, fachada lateral y alzado colonial: hipótesis del modelo, sin levantamiento.` },
  { id: 'casa-amarilla', hito: 'casa-amarilla', nace: 1, nivel: 3, alto: 14,
    nombres: [[1, 'Ayuntamiento y Real Cárcel'], [2, 'Casa de Gobierno'], [3, 'Casa Amarilla']],
    fuente: `${P89} (5 «Casa amarilla»); ${P36} («Min. del Exterior»); cronología: https://es.wikipedia.org/wiki/Casa_Amarilla_de_Caracas; https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/casa-amarilla/; arquitectura: https://iamvenezuela.org/2016/07/casa-amarilla/`,
    dudas: 'Reconstrucción interpretativa: dimensiones, patios coloniales y localización de las cubiertas reformadas por verificar. La leyenda de 1843 trae un «Palacio del Gobierno» (i): que sea esta Casa de Gobierno, falta verlo en la letra del plano.' },
  { id: 'capitolio', hito: 'capitolio', nace: 1, nivel: 2, alto: 18,
    nombres: [[1, 'Convento de las Concepciones'], [3, 'Capitolio', 'Capitolio y Palacio Federal, donde estuvo el convento de las Concepciones.']],
    fuente: `${P89} (1 «Capitolio», 2 «Palacio Federal»); ${P36} («Palacio Federal»); convento y reformas de 1873, 1877 y 1890–1891: https://es.wikipedia.org/wiki/Palacio_Federal_Legislativo; https://bibliofep.fundacionempresaspolar.org/; convento en 1843: ${L43('K', 'Conv. de Concepciones')}`,
    dudas: `${SIN_LEYENDA} Alzados del convento y de sus reparaciones posteriores a 1812: reconstrucción interpretativa.` },
  { id: 'universidad', hito: 'universidad', nace: 1, nivel: 2, alto: 9,
    nombres: [[1, 'Convento de San Francisco'], [3, 'Universidad', 'La Universidad Central, en el antiguo convento, con fachada neogótica.']],
    fuente: `${P89} (3 «Universidad», con tres patios en fila); ${P36} («Universidad Central»); foto de 1880 (fuentes/imagenes); convento, sus usos desde 1821 y la mudanza de la Universidad en 1856: Leopoldo Briceño-Iragorry, Gaceta Médica de Caracas 109(3), 2001, https://ve.scielo.org/scielo.php?pid=S0367-47622001000300011&script=sci_arttext; https://es.wikipedia.org/wiki/Palacio_de_las_Academias; planta de los claustros: https://guiaccs.com/obras/palacio-de-las-academias/; fachada de Hurtado Manrique, museo de 1875 y Exposición de 1883: https://iamvenezuela.org/2015/09/palacio-de-las-academias/`,
    dudas: `${SIN_LEYENDA} La leyenda de 1843 no nombra el convento aparte: solo la iglesia, «San Francisco» (N). Los claustros de 1772 y 1843 son una lectura hacia atrás del plano de 1889 y del edificio de hoy; las fechas de la obra colonial difieren entre las fuentes (1577–1586 o desde 1684–1687) y las de las Cámaras en el edificio también (1840–1845 o 1844–1873).` },
  { id: 'san-francisco', hito: 'san-francisco', nombre: 'San Francisco', nivel: 3, alto: 15,
    fuente: `${P36} («Iglesia San Francisco»); ${P89} (templo VII); https://es.wikipedia.org/wiki/Iglesia_de_San_Francisco_(Caracas); ${L43('N', 'San Francisco')}` },
  { id: 'santa-capilla', hito: 'santa-capilla', nace: 1, nivel: 3, alto: 20,
    nombres: [[1, 'San Mauricio'], [3, 'Santa Capilla']],
    fuente: `${P36} («Iglesia Santa Capilla»); ${P89} (templo VIII, en la esquina que el plano todavía llama «San Mauricio»); ${L43('I', 'San Mauricio')}; plano de 1772 (símbolo de iglesia en la esquina); Francisco Pérez Gallego, «De la ermita de San Sebastián a la Santa Capilla, Caracas: la vocación religiosa de un lugar. 1567-1900», UCV, 2017: https://saber.ucv.ve/jspui/handle/10872/21681; del mismo, «Santuario Eucarístico Santa Capilla: estudio y proyecto para su restauración y puesta en valor», UCV, 2011: https://saber.ucv.ve/jspui/handle/10872/24360; IAM Venezuela: https://iamvenezuela.org/2015/09/basilica-menor-de-santa-capilla/`,
    dudas: 'Los planos de 1772 y de 1843 ponen la iglesia de San Mauricio en esta esquina (el símbolo de iglesia de uno y el recuadro en blanco junto a la letra I del otro), con el error de sus calces (19 y 12 m): dan el lugar, no el contorno. La marca va al pie de la fachada de la nave norte de la Santa Capilla, que según Pérez Gallego se levantó sobre la nave del medio de San Mauricio.' },
  { id: 'altagracia', hito: 'altagracia', nombre: 'Altagracia', nivel: 2, alto: 11, fuente: `${P36} («Iglesia de Altagracia»); ${P89} (templo II); ${L43('G', 'Altagracia')}`,
    dudas: 'La leyenda de 1843 ya la nombra (G). Desde qué época antes, a verificar: va desde 1772, como el hito.' },
  // El solar del Seminario de Santa Rosa en la esquina de Las Monjas: un solo lugar, con el nombre que le da cada plano
  // (docs/palacio-municipal-integracion.md). El edificio se dibuja desde 1911; antes va solo el nombre.
  { id: 'palacio-municipal', hito: 'palacio-municipal', x: 8883.5, y: 7014, nace: 1, nivel: 3, alto: 12, // el punto, al centro del solar
    nombres: [
      [1, 'Seminario de Santa Rosa y Universidad', 'El colegio seminario de Santa Rosa de Lima, que una real cédula de 1721 hizo también universidad.'],
      [2, 'Universidad y su capilla', 'La Universidad y la capilla de Santa Rosa, donde se declaró la independencia en 1811.'],
      [3, 'Concejo Municipal y Gobernación'],
      [4, 'Concejo Municipal y Palacio de Justicia'],
      [5, 'Palacio de Justicia'],
    ],
    fuente: `${L43('k', 'Universidad')}; ${L43('L', 'Cap. de la Universidad')}; ${P89} (7 «Consejo municipal» y 8 «Gobernación»); ${P11} (11 «Palacio de Justicia» y 12 «Concejo Municipal»; al fondo, 13 «Cuartel de Policía»); ${P36} («Palacio de Justicia»); seminario (1673–1696), cierre de 1872 y reforma de 1904–1906: catálogo del IPC, citado por IAM Venezuela, https://iamvenezuela.org/2016/07/palacio-municipal-sede-de-la-alcaldia-del-municipio-libertador/; obras de 1872 y de 1906: Guía de Arquitectura y Paisaje de Caracas, https://guiaccs.com/en/obras/municipal-palace-of-caracas/; universidad (1721), daños de 1812 y reparación pedida en 1829: Luisvel Ortiz, «De Seminario colonial a Museo: el Palacio Municipal de Caracas», https://cronistacss-cal.mincyt.gob.ve/wp-content/uploads/2025/10/Concejo-Municipal-PATRIOMONIO-1.pdf`,
    dudas: 'El nombre de 1772 no sale de un plano: la leyenda de ese año no se transcribió, y va el de la historia del edificio (IPC, citado por IAM Venezuela). En 1843 la leyenda nombra la Universidad y su capilla, no el seminario, que seguía en el mismo edificio. El plano de 1946 no rotula el edificio: se mantiene el nombre de 1936 sin saber hasta cuándo estuvieron ahí los tribunales.' },
  // Los edificios civiles de 1935 (#260; docs/civiles-1935-integracion.md): la Gobernación y Fomento se dibujan desde 1936.
  { id: 'gobernacion', hito: 'gobernacion', nombre: 'Palacio de la Gobernación', x: 8926, y: 6697, nace: 5, nivel: 3, alto: 15,
    fuente: `${P36} («Palacio de la Gobernación»); terminado en 1935, proyecto de Gustavo Wallis con Lahalle y Levard: Fundación Arquitectura y Ciudad, https://fundaayc.com/2024/09/22/algo-mas-sobre-la-postal-no-421/; descripción: catálogo del IPC, citado por el blog Portal de la historia de Caracas, http://portaldelahistoriadecaracas.blogspot.com/2010/06/alcaldia-metropolitana-de-caracas.html`,
    dudas: 'Ninguna altura del dibujo está medida. El edificio va unos 5 m al oeste de donde lo pone el plano, pegado a la esquina de la manzana del mapa.' },
  { id: 'fomento', hito: 'fomento', nombre: 'Ministerio de Fomento', x: 8743, y: 6452, nace: 5, nivel: 3, alto: 16,
    fuente: `${P36} («Min. de Fomento»); terminado en 1935, proyecto de Carlos Guinand Sandoz: Fundación Arquitectura y Ciudad, https://fundaayc.com/2026/06/01/1935-ministerio-de-fomento/; descripción: Guía de arquitectura y paisaje de Caracas, https://guiaccs.com/obras/ministerio-de-fomento-actual-ministerio-de-relaciones-interiores/, y catálogo del IPC, citado por IAM Venezuela, https://iamvenezuela.org/2016/07/edificio-de-la-vicepresidencia-de-la-republica/`,
    dudas: `Ninguna altura del dibujo está medida. En 1889 y 1911 el Ministerio de Fomento estaba en otro lugar (12 del ${P89}; 8 del ${P11}, «esquina del Conde»): esta marca es la del edificio de 1935.` },
  // La esquina de Carmelitas: dos inmuebles, uno a cada lado del cruce (docs/carmelitas-integracion.md). El convento se
  // dibuja en 1772 y 1843; del Ministerio de Hacienda que lo ocupó va solo el nombre.
  { id: 'carmelitas', hito: 'carmelitas', nombres: [[1, 'Convento de las Carmelitas', 'El convento de las carmelitas descalzas, que dio nombre a la esquina.'], [3, 'Ministerio de Hacienda']], x: 8732, y: 6371, nace: 1, nivel: 3, alto: 9,
    fuente: `${L43('H', 'Conv. de Carmelitas')}; ${P89} (18 «Mº de Hacienda»); ${P11} (6 «Ministerio de Hacienda — Norte 4, esquina Carmelitas»); ${P36} («Minist. de Hacienda»); convento: planos de 1736 del Archivo General de Indias, redibujados por la Fundación CIEV, https://fundacionciev.com/convento-carmelitas-descalzas-caracas; palacio de 1907: Leszek Zawisza, Diccionario de Historia de Venezuela, https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/chataing-alejandro/`,
    dudas: `${SIN_LEYENDA} El plano de 1946 no rotula el edificio: se mantiene el nombre de 1936. Desde 1889 el edificio no se dibuja.` },
  // La casa del ángulo suroeste: el nombre que le da cada plano. Se dibuja desde 1936, ya reformada para Correos.
  { id: 'correos', hito: 'correos', nombres: [[3, 'Comandancia de Armas'], [4, 'Ministerio de Guerra y Marina'], [5, 'Correos', 'La oficina principal de correos, en la esquina de Carmelitas.']], x: 8626, y: 6446, nace: 3, nivel: 3, alto: 10,
    fuente: `${P89} (17 «Comandancia de armas»); ${P11} (7 «Ministerio de Guerra y Marina — N. 4 y O. 1, esquina Carmelitas»); ${P36} («Ofic. Principal de Correos»); reforma de 1932: Caracas del valle al mar. Guía de arquitectura y paisaje, https://guiaccs.com/en/obras/post-and-telegraph-building/`,
    dudas: 'El plano de 1889 pone el correo al norte de la plaza (10) y el de 1911, la «Dirección General de Correos» en la esquina Principal (14): desde cuándo está en Carmelitas no se halló en una fuente; el plano de 1936 ya lo rotula aquí. Antes de 1889 no lleva marca: que fuera la casa de los Tovar no sale de un plano.' },
  // Los teatros de #256 (docs/teatros-integracion.md). El Caracas ardió el 1-4-1919; el Principal abrió en 1931.
  { id: 'teatro-caracas', nombre: 'Teatro Caracas', x: 9279, y: 6470, nace: 3, muere: 5, nivel: 3, alto: 10,
    fuente: `${P89} (35 «Teatro Caracas»); ${P11} («Teatro Caracas — E. 1 — Veroes á Ibarra»); inauguración el 22-10-1854 e incendio del 1-4-1919: Leonardo Azparren Giménez, https://tropicoabsoluto.com/2019/08/24/panorama-del-teatro-venezolano-en-el-siglo-xix-i/ y https://tropicoabsoluto.com/2020/05/22/teatro-venezolano-del-siglo-xx-i-la-alborada-del-nuevo-siglo/`,
    dudas: 'Abrió en 1854: no aparece en 1843. El plano de 1936 ya no lo dibuja. El edificio no se dibuja: no se halló descripción de su exterior.' },
  { id: 'teatro-principal', nombre: 'Teatro Principal', x: 8858, y: 6686, nace: 5, nivel: 3, alto: 12,
    fuente: 'Fundación Arquitectura y Ciudad: inaugurado el 18-4-1931, proyecto de Gustavo Wallis de 1928 (https://fundaayc.com/2013/10/07/1931-inauguracion-del-teatro-principal/), «en el ángulo noroeste de la esquina» Principal (https://fundaayc.com/2020/12/13/sabia-usted-56/); plano DCN de 1936: el solar de ese ángulo, con la esquina redondeada, sin rótulo',
    dudas: 'El plano de 1936 no lo rotula: el lugar sale de la fuente escrita y de la esquina redondeada del solar. El edificio no se dibuja: ninguna fuente da su número de pisos.' },
  { id: 'escuela-musica', nombre: 'Escuela de Música', x: 9040, y: 6480, nace: 5, nivel: 3, alto: 8, fuente: `${P36} («Escuela de Música»)` },

  // --- San Jacinto y el sur del centro ---
  // sobre la nave de la iglesia y, desde 1889, sobre el solar y el cuerpo central del mercado (los tres hitos, uno por etapa)
  { id: 'san-jacinto', hito: 'san-jacinto', x: 9417, y: 7128, nace: 1, nivel: 2, alto: 12,
    nombres: [[1, 'Convento de San Jacinto'], [2, 'San Jacinto'], [3, 'Mercado de San Jacinto', 'El mercado, mudado aquí desde la plaza.'], [5, 'Mercado Principal']],
    fuente: `${P89} (23 «Mercado público»); ${P36} («Mercado Principal»); convento: Mariolly Dávila Cordido, SIGraDi 2013, pp. 177–181, https://pdf.blucher.com.br/designproceedings/sigradi2013/0032.pdf; demolición en 1875: Landaeta Rosales, Los cementerios de Caracas (1906), pp. 7–8, https://studylib.es/doc/5233149/los-cementerios-de-caracas---desde-1567-hasta-1906; nueva sede en 1897: https://fundaayc.com/2017/03/12/algo-mas-sobre-la-postal-no-53/; el mercado de 1897: Francisco Pérez Gallego, «Juan Hurtado Manrique: ingeniero de formación, arquitecto de profesión», Trienal de Investigación FAU UCV 2017, p. 10, https://trienal.fau.ucv.ve/2017/publicacion/articulos/HP/extenso/TIFAU2017_Extenso_HP-10_FPerezG.pdf; en 1843: ${L43('M', 'San Jacinto')}`, dudas: 'La visita de Martí se conoce de segunda mano, por Dávila Cordido. El lugar del conjunto puede errar 15 o 20 m; no se halló cómo quedó la iglesia después de 1812 ni qué había construido en 1889, y no se presume que el convento siguiera activo en 1843 (docs/san-jacinto-integracion.md).' },
  // dentro de la plaza del plano de 1936 y al oeste del mercado: en (9265, 7040) caía al otro lado de la calle, sobre casas
  { id: 'plaza-venezolano', nombres: [[1, 'Plaza de San Jacinto'], [3, 'Plaza El Venezolano']], x: 9335, y: 7110, nace: 1, nivel: 3,
    fuente: `${P89} (plaza B «del Venezolano»); ${P36} («Plaza El Venezolano»); nombre anterior: ${CG}; pilas y estatua: Manuel Landaeta Rosales, Estatuas y pilas antiguas de Caracas (1907), https://archive.org/details/estatuasypilasan00land`,
    dudas: `${SIN_LEYENDA} La leyenda de 1843 no da letra a las plazas; el texto al pie de ese plano cuenta «San Jacinto» entre las plazas de la ciudad.` },
  { id: 'casa-natal', hito: 'casa-natal', nombres: [[1, 'Casa de los Bolívar'], [2, 'Casa natal del Libertador']], nace: 1, nivel: 3, alto: 8,
    fuente: `${P89} (24 «Casa donde nació Bolívar»); ${P36} («Casa Natal»); Rafael Fuentes Carvallo, Diccionario de Historia de Venezuela, Fundación Empresas Polar: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/c/casa-natal-del-libertador/; Manuel Landaeta Rosales, «La casa donde nació el Libertador en 1783» (1912): https://archive.org/details/lacasadondenacie00land`, dudas: 'Casa de los Bolívar es una denominación descriptiva de su propiedad en 1772, no un rótulo transcrito del plano. El Diccionario la da por casa del siglo XVII; Landaeta recoge la tradición de que la hizo Juan Vicente Bolívar: la fecha de construcción no se fija aquí.' },
  { id: 'banco-venezuela', nombre: 'Banco de Venezuela', x: 9133, y: 7205, nace: 4, nivel: 3, alto: 12,
    fuente: `${P11} (46 «Banco de Venezuela — E. 4 — Sociedad á Traposos»); ${P36} («Bco. de Venezuela»); edificio de Alejandro Chataing terminado en 1924: Fundación Arquitectura y Ciudad, https://fundaayc.com/2021/10/03/algo-mas-sobre-la-postal-no-279/`,
    dudas: 'El plano de 1911 ya pone el banco en este solar, antes del edificio de 1924: no se halló cómo era esa sede ni si la obra de 1924 fue nueva o una reforma. El edificio no se dibuja en ninguna época.' },
  { id: 'teatro-municipal', hito: 'teatro-municipal', x: 8345, y: 7670, nace: 1, nivel: 2, alto: 16,
    nombres: [[1, 'Iglesia y plaza de San Pablo', 'La plaza y la iglesia de San Pablo.'], [3, 'Teatro Municipal', 'Donde estuvo la plaza de San Pablo.']],
    fuente: `${P89} (25 «Teatro Municipal»); ${P36} («Teatro Municipal»); templo colonial y demolición de 1876: Manuel Landaeta Rosales, La antigua Calle del Comercio de Caracas (1907), pp. 13–14, https://upload.wikimedia.org/wikipedia/commons/2/2d/La_antigua_Calle_del_Comercio_de_Caracas_%28IA_laantiguacallede00land%29.pdf; forma del templo (visita de Martí de 1772 según Otaduy, Gasparini y plano de 1757): Tarím S. Gois C., trabajo de grado, UCV, 2007, pp. 4–13, https://saber.ucv.ve/jspui/handle/10872/1862; plaza de San Pablo: grabado de ~1860 (fuentes/imagenes); iglesia en 1843: ${L43('P', 'San Pablo')}; inauguración en 1881: Fundarte https://fundarte.gob.ve/web/2017/01/02/teatro-municipal-con-136-anos-de-historia/; pórtico demolido en 1949: Fundación Arquitectura y Ciudad https://fundaayc.com/2026/05/27/` },
  { id: 'santa-teresa', hito: 'santa-teresa', nombre: 'Santa Teresa', nivel: 2, alto: 14, fuente: `${P36} («Iglesia Santa Teresa»); ${P89} (templo III)`,
    dudas: 'El oratorio que hubo antes en el lugar (CG: San Felipe Neri) no se marca: la leyenda de 1843 nombra un «Oratorio de San Felipe» (Q), pero que estuviera aquí falta verlo en la letra del plano.' },
  { id: 'teatro-nacional', hito: 'teatro-nacional', nombre: 'Teatro Nacional', x: 8785, y: 7964, nace: 4, nivel: 3, alto: 16,
    fuente: `${P11} («Teatro Nacional — Av. Sur — Esquina Los Cipreses»); ${P36} («Teatro Nacional»); inauguración el 11-6-1905: Fundación Arquitectura y Ciudad, https://fundaayc.com/2025/07/21/1905-inauguracion-del-teatro-nacional/; descripción: catálogo del IPC, citado por IAM Venezuela, https://iamvenezuela.org/2015/08/teatro-nacional/`,
    dudas: 'Inaugurado en 1905: por eso aparece desde 1911. Ninguna altura del dibujo está medida.' },
  // Sin hito: ningún plano del catálogo dibuja la huella del teatro (docs/teatro-ayacucho-integracion.md).
  // El punto es el medio del frente oeste de la Avenida Sur 4 entre Padre Sierra y La Bolsa, metido 12 m en la
  // manzana; el teatro está en algún lugar de ese frente, con hasta ±60 m de error a lo largo (#374).
  { id: 'teatro-ayacucho', nombre: 'Teatro Ayacucho', x: 8516, y: 6988, nace: 5, nivel: 3,
    nota: 'El teatro-cine de Chataing, en la acera de enfrente del Congreso Nacional.',
    fuente: `Guía de arquitectura y paisaje de Caracas, ficha «16. Teatro Ayacucho, 1925» («F8 Avenida Sur 4, de La Bolsa a Padre Sierra»; «frente al Congreso Nacional, en pleno casco colonial»; «un gran arco apoyado sobre dos cuerpos sobresalientes»; «cuatro columnas y una escalinata»; aforo de «mil 300 espectadores»): https://guiaccs.com/obras/teatro-ayacucho/; Fundación Arquitectura y Ciudad, inauguración el 19-12-1925 («El día 19 de diciembre se inaugura, en el Boulevard Oeste del Capitolio, el Teatro Ayacucho», «diseñado por Alejandro Chataing», «capacidad para 1600 espectadores»): https://fundaayc.com/2014/05/05/1926-inauguracion-del-teatro-ayacucho/; las dos esquinas del tramo, rotuladas en el ${P36} (tools/geo/esquinas/1936-esquinas.json)`,
    dudas: 'Sin huella: ni el plano de 1936 (la manzana sale lisa, sin parcelas) ni el de 1946 (4 m por píxel) dibujan el teatro, y no hay estudio en miraflores; por eso va solo como marca, sin volumen. El punto es el medio de la cuadra que da la dirección publicada: puede errar hasta 60 m a lo largo del frente. Las fuentes discrepan en el aforo (1600 según la FAC, 1300 según guiaccs) y el año aparece como 1925 en el título de la FAC y en guiaccs, y como 1926 en la URL de la FAC (docs/teatro-ayacucho-integracion.md).' },
  { id: 'plaza-henry-clay', nombre: 'Plaza Henry Clay', x: 8795, y: 7860, nace: 5, nivel: 3, fuente: `${P36} («Plaza Henry Clay»)` },
  { id: 'plaza-miranda', nombre: 'Plaza Miranda', x: 8085, y: 7690, nace: 5, nivel: 3, fuente: `${P36} («Plaza Miranda»)` },
  // sobre el bloque 26 del plano de Mestre calzado; solo en 1889 (en 1911 Razetti dibuja ahí una plaza con el Edificio San Pablo)
  { id: 'mercado-san-pablo', hito: 'mercado-san-pablo', nombre: 'Mercado de San Pablo', nace: 3, muere: 4, nivel: 3, alto: 9,
    nota: 'El mercado junto a la Caroata, entre el Puente San Pablo y el Puente Miranda.',
    fuente: `${P89} (26 «Mercado San Pablo»); ${P97} (33 «” de San Pablo — S. 6», bajo el 32 «Mercado Principal»: sigue siendo mercado); ${P06} (33 «Colegio Municipal “San Pablo” — S 6, Puente San Pablo á Puente Miranda»: ya es colegio); Fundación Arquitectura y Ciudad (imagen de El Cojo Ilustrado del 1-8-1893): https://fundaayc.com/2023/02/19/sabia-usted-96/; ${P11} (44 «Edificio San Pablo», dentro de una plaza: el mercado ya no está)`,
    dudas: 'Construcción y demolición sin fecha hallada: solo lo encadenan los planos (mercado en 1889 y 1897, colegio en 1906). Planta del plano de 1889 calzado (RMS 7,6 m), corrida 8 m al norte para no pisar la calle del modelo; alturas y material sin fuente, estimados de la foto de 1893 (docs/mercado-san-pablo-integracion.md).' },
  { id: 'circo-metropolitano', hito: 'circo-metropolitano', nombre: 'Circo Metropolitano', x: 7905, y: 7905, nace: 4, muere: 6, nivel: 3, alto: 10, fuente: `${P36} («Circo Metropolitano»); apertura en 1896 y cierre en 1945: https://fundaayc.com/2022/06/29/1945-deja-de-funcionar-y-es-demolido-el-circo-metropolitano-de-caracas/; última corrida el 19-04-1945, Marín (2011) citando a Salas (1978), de segunda mano por el issue #257 y sin leer: https://www.academia.edu/12565798/VALORACI%C3%93N_HIST%C3%93RICA_DEL_PATRIMONIO_ARQUITECT%C3%93NICO_Estudio_de_Casos_en_el_Centro_Hist%C3%B3rico_de_Caracas; fecha alternativa de 1942, Cilento, también sin leer: https://www.academia.edu/39601663/ACS_TESTIGO_PRESENCIAL_CARACAS_1940_1960; solar vacío en el plano de 1946: https://archive.org/details/WCWdb_18051`,
    dudas: 'Las fuentes discrepan entre 1942 y 1945 para su desaparición; ambas lo excluyen de 1946. La última corrida del 19-04-1945 (Marín, citando a Salas) es una cita de segunda mano: no se leyó ni se cotejó con la prensa.' },
  { id: 'rotunda', hito:'rotunda', nombre:'La Rotunda', x:8588,y:8504,nace:3,muere:5,nivel:3,alto:9,
    fuente:'Mestre 1889, cárcel 30; Razetti 1911, cárcel 39; https://bibliofep.fundacionempresaspolar.org/dhv/entradas/l/la-rotunda/',
    dudas:'Dos recintos; ampliación norte proyectada 1881, terminación exacta no verificada. Dimensiones, guardia y continuidad del conjunto en 1889 interpretativas.' },
  { id:'solar-rotunda',hito:'solar-rotunda',nombre:'Solar de La Rotunda',x:8595,y:8478,nace:5,muere:6,nivel:3,alto:0,
    fuente:'DCN 1936, franja occidental libre; inicio de la demolición el 11-04-1936, La Nación del 12-04-1936: https://web.archive.org/web/20241130142527/https://culturadigital.udp.cl/dev/wp-content/uploads/2019/06/LN_1936_04_12.pdf; https://bibliofep.fundacionempresaspolar.org/_custom/static/cronologia_hv/zoom/s20/1936-15.html',
    dudas:'Estado del plano. La demolición comenzó el 11-04-1936 y no consta cuándo terminó; el plano se fotografió en marzo de 1936. No se adelanta el templete posterior.' },
  { id:'concordia',hito:'concordia',nombre:'Plaza La Concordia',x:8595,y:8478,nace:6,nivel:3,alto:9,
    fuente:'Plano de fotos 1946: https://archive.org/details/WCWdb_18051; fotos del templete: https://mariafsigillo.blogspot.com/2012/02/la-rotunda-y-plaza-de-la-concordia.html; cronología 1940: https://bibliofep.fundacionempresaspolar.org/media/1280009/200_educadores_vnzlns_lw.pdf',
    dudas:'Plaza de Villanueva anterior a las remodelaciones posteriores. Proporciones, número de soportes y vegetación interpretativos.' },
  { id: 'santa-rosalia', hito: 'santa-rosalia', nombre: 'Santa Rosalía', nace: 2, nivel: 2, alto: 14, fuente: `${P36} («Iglesia Santa Rosalía»); ${P11} (dibuja el templo y su atrio); ${P89} (templo IV); ${L43('R', 'Santa Rosalia')}; IPC, Lo construido: https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf (pp. 33 y 216); parroquia: https://parroquiasantarosalia.wordpress.com/santa-rosa/`,
    dudas: 'El plano de 1772 dibuja una iglesia en el lugar y la parroquia la da por terminada en 1734; sin su leyenda transcrita ni alzado, va desde 1843, cuya leyenda la nombra.' },
  { id: 'san-juan', hito: 'san-juan', nombre: 'San Juan', nace: 3, nivel: 2, alto: 14, nota: 'La iglesia de los capuchinos.', fuente: `${P36} («Iglesia San Juan», «Plaza de Capuchinos»); ${P89} (templo V); H. D. Elschnig, guía histórica-cultural de Caracas, p. 99: https://bibliodor.wordpress.com/wp-content/uploads/2012/03/parroquia-san-juan.pdf`,
    dudas: 'La leyenda de 1843 nombra «Capuchinos» (S) y su letra cae sobre este solar, pero el templo estaba en obra (1841–1868): va desde 1889, con el primer plano que lo dibuja terminado.' },
  { id: 'san-agustin', hito: 'san-agustin', nombre: 'San Agustín', nace: 5, nivel: 3, alto: 32, fuente: `${P36} («Iglesia San Agustín»); IPC, Lo construido, pp.216–217: https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf` },
  { id: 'nuevo-circo', hito: 'nuevo-circo', nombre: 'Nuevo Circo', nace: 5, nivel: 2, alto: 12, nota: 'La plaza de toros.', fuente: `${P36} («Nuevo Circo»); plano DCN de fotografías de 1946 («Nuevo Circo»): https://archive.org/details/WCWdb_18051; inauguración: https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/el-nuevo-circo-de-caracas/` },
  { id: 'liceo-andres-bello', nombre: 'Liceo Andrés Bello', x: 10310, y: 7860, nace: 5, nivel: 3, alto: 9, fuente: `${P36} («Liceo Andrés Bello»)` },
  // sobre el cuadro de los canteros del plano de 1936 (el hito: solo el suelo ajardinado)
  { id: 'parque-carabobo', hito: 'parque-carabobo', nombres: [[3, 'Plaza de Carabobo', 'La plaza de Guzmán Blanco, de 1881 según IAM Venezuela.'], [5, 'Parque Carabobo', 'Reformado en 1911, 1924 y 1934; la fuente de Narváez no se dibuja.']], nace: 3, nivel: 2,
    fuente: `${P89} (plaza E «de Carabobo»); ${P11} (plaza Z); ${P36} («Parque Carabobo»); inauguración en 1881 y reformas de 1911, 1924 y 1934: IAM Venezuela, https://iamvenezuela.org/2015/11/fuente-parque-carabobo/`,
    dudas: 'El suelo es el dibujo genérico de las plazas del mapa (cruz, X, vuelta y redondel), que coincide con los tres planos pero no los calca; la fuente de 1934, los bustos y la estatua no se dibujan (docs/issue-265-parques.md).' },
  { id: 'puente-hierro', hito: 'puente-hierro', nombre: 'Puente de Hierro', nace: 3, nivel: 2, alto: 4, fuente: `${P89} (rótulo «Puente de hierro»); ${P36} («Puente de Hierro»); Silva Contreras (2004), pp. 32–34 y 40: https://www.academia.edu/8853323/tradici%C3%B3n_acad%C3%A9mica_y_la_imagen_del_dise%C3%B1o_estructural` },
  { id: 'puente-sucre', nombres: [[3, 'Puente Constitución', 'Cruce anterior de la calle Sur 7.'], [4, 'Puente Sucre', 'Estructura metálica inaugurada en 1895.'], [5, 'Puente Sucre', 'Sustituto de concreto; no es la armadura de 1895.']], hito: 'puente-sucre', nace: 3, nivel: 3, alto: 4, fuente: `${P36} («Puente Sucre»); Silva Contreras (2004), pp. 34–35 y nota 11: https://www.academia.edu/8853323/tradici%C3%B3n_acad%C3%A9mica_y_la_imagen_del_dise%C3%B1o_estructural`, dudas: 'El lugar del Constitución es interpretativo: va en las cabezas del Sucre (docs/puente-sucre-integracion.md). El puente de concreto de 1936 y 1946 no tiene alzado: no se dibuja.' },

  // --- el norte: Altagracia, La Pastora, el Panteón ---
  { id: 'las-mercedes', hito: 'las-mercedes', nombres: [[1, 'Convento de La Merced'], [2, 'La Merced'], [3, 'Las Mercedes']], nace: 1, nivel: 3, alto: 22,
    fuente: `${P36} («Iglesia Las Mercedes»); ${P89} (templo IX); ${L43('E', 'La Merced')}; IPC, Catálogo del Patrimonio Cultural Venezolano 2004-2007, municipio Libertador, «Lo construido», pp. 150–151: https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf; Historia general de la Iglesia en América Latina, tomo VII, pp. 228–229: https://docs.enriquedussel.com/txt/Textos_Libros_Editados_ED/L.Edi.4_Tomo7_Colombia_y_Venezuela.pdf`,
    dudas: 'El lugar es el del templo en el plano de 1936; los planos de 1772, 1843, 1889 y 1911 coinciden con ese lugar dentro del calce de cada uno (en 1772 el símbolo cae unos 20 m al noroeste, con un calce de 18,7 m; en 1843 el recuadro en blanco está en el lugar, pero la letra E de la leyenda cae una cuadra al oeste). En 1772 y 1843 la marca no tiene edificio: del convento colonial no hay descripción y en 1843 el templo actual estaba en obra. El nombre Las Mercedes procede del plano de 1936.' },
  { id: 'la-pastora', hito: 'la-pastora', nombre: 'La Pastora', nivel: 1, alto: 10, fuente: `${P36} («Iglesia La Pastora»); ${P89} (templo XI); foto de 1892 (fuentes/imagenes); ${L43('B', 'La Pastora')}`,
    dudas: 'La leyenda de 1843 ya la nombra (B). Desde qué época antes, a verificar: va desde 1772, como el hito.' },
  { id: 'panteon', hito: 'panteon', nace: 2, nivel: 2, alto: 13,
    nombres: [[2, 'La Trinidad', 'La iglesia de la Santísima Trinidad.'], [3, 'Panteón Nacional', 'La iglesia de la Trinidad, hecha panteón.']],
    fuente: `${P89} (22 «Panteón nacional»); ${P36} («Panteón Nacional»); Bellermann (1842–1845); Lessmann (ca. 1885), https://elarchivo.org/producto/panteon-nacional/; reformas de 1911 y 1930: https://fundaayc.com/tag/panteon-nacional/; apertura de la iglesia (1781 o 1783): https://iamvenezuela.com/2016/05/panteon-nacional/, https://fundaayc.com/2019/12/15/algo-mas-sobre-la-postal-no-191/ y https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/biografia-del-panteon-nacional/; nombre en 1843: ${L43('C', 'La Trinidad')}`,
    dudas: 'La iglesia fue inaugurada en 1781 según unas fuentes y bendecida en 1783 según otras; quedó en ruinas tras el terremoto de 1812. Las obras de 1772 no están modeladas: la marca va desde 1843.' },
  { id: 'san-carlos', hito: 'san-carlos', nombres: [[2, 'Cuartel Veterano', 'En ruinas desde el terremoto de 1812 y en reparación desde 1839: el edificio no se dibuja.'], [3, 'Cuartel San Carlos']], x: 9187, y: 4980, nace: 2, nivel: 3, alto: 9,
    fuente: `${L43('s', 'Cuartel veterano')}; ${P89} (21 «Cuartel San Carlos»); ${P36} (edificio de dos patios); Mariana Flores, Cuartel San Carlos. Yacimiento veterano (2007): https://dialnet.unirioja.es/descarga/articulo/2321930.pdf; Fermín de la Rueda, CCS Guía de arquitectura, ficha 53: https://guiaccs.com/obras/cuartel-san-carlos-2/`,
    dudas: 'Flores sitúa la construcción entre 1785 y 1790; la guía CCS, entre 1787 y 1792. No se representan obras en 1772. En 1843 no hay edificio propio (no se sabe qué quedaba en pie de las ruinas de 1812): el mapa conserva la manzana genérica del cuadro «s» de Jesurún. Planta del plano de 1936; alturas sin fuente (docs/san-carlos-integracion.md).' },
  { id: 'hospital-vargas', hito: 'hospital-vargas', nombres: [[3, 'Hospital Vargas (en construcción)', 'Las obras iniciadas en 1888 figuran en el plano de 1889.'], [4, 'Hospital Vargas', 'Inaugurado y puesto en funcionamiento en 1891.']], nace: 3, nivel: 2, alto: 9,
    fuente: `${P89} (43 «Hospital Vargas»); ${P36} («Hospital Vargas»); Roger Escalona, Sociedad Venezolana de Historia de la Medicina (2006): https://revista.svhm.org.ve/ediciones/2006/1-2/art-3; platabandas desde 1930, Caracas en 450: https://banesco-prod-2019.s3.amazonaws.com/wp-content/uploads/Caracas-en-450.pdf`,
    dudas: 'La planta dibujada en 1889 no demuestra que todas sus alas estuvieran terminadas: el modelo de ese año levanta los muros que dibuja el plano, sin cubierta, como convención de obra, no como un avance medido. Las ampliaciones de 1939 no tienen planta que las ubique y no se modelan.' },
  { id: 'hijos-de-dios', nombre: 'Cementerio de los Hijos de Dios', hito: 'hijos-de-dios', alto: 5.5, nace: 3, nivel: 3, nota: 'Recinto clausurado, todavía en pie.', fuente: `${P36} («Cementerio de los Hijos de Dios»); ${P89} (cementerio a, «Concepción»); equivalencia de nombres: https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/2009/vol92/no365/5.pdf; cronología: https://fundaayc.com/2018/02/09/1951-desaparece-el-cementerio-de-los-hijos-de-dios/`,
    dudas: 'Abierto en 1856, cerrado al uso en el siglo XIX y demolido después de 1946. Cerrar el cementerio no hizo desaparecer sus muros y nichos. El modelo conserva la misma geometría de 1889 a 1946: ninguna fuente fecha su deterioro.' },
  { id: 'san-jose', hito: 'san-jose', nombre: 'San José', nace: 4, nivel: 3, alto: 18, fuente: `${P36} («Iglesia San José»); ${P11} (dibuja el templo, con planta en cruz); IPC, Lo construido: https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf (pp. 125–126 y 148)`,
    dudas: 'La parroquia es de 1889 y el IPC da el templo por construido ese año, pero el plano de Mestre de 1889 deja la manzana vacía: va desde 1911, con el primer plano que lo dibuja.' },

  // --- el oeste: Miraflores, Caño Amarillo, Palo Grande, El Paraíso ---
  { id: 'miraflores', hito: 'miraflores', nombre: 'Miraflores', nivel: 2, alto: 8, fuente: `${P36} («Palacio Miraflores»); panorámica de ~1903 (fuentes/imagenes)`,
    dudas: 'Como el hito: va desde 1911; si ya estaba en pie en 1889, a verificar.' },
  { id: 'cano-amarillo', nombre: 'Estación de Caño Amarillo', x: 7040, y: 6420, nace: 3, nivel: 2, alto: 7, nota: 'El ferrocarril de La Guaira.',
    fuente: `${P89} («Ferrocarril La Guaira a Caracas», estación); ${P36} («Estación del F.C. de La Guaira»)` },
  { id: 'viaducto-union', nombre: 'Viaducto Unión', x: 7365, y: 6760, nace: 5, nivel: 3, alto: 6, fuente: `${P36} («Viaducto Unión»)` },
  { id: 'el-silencio', muere:6, nombre: 'El Silencio', x: 7850, y: 7180, nace: 5, nivel: 3, nota: 'El barrio, antes de la reurbanización.', fuente: `${P36} (esquina «El Silencio»)` },
  { id: 'hotel-majestic', hito: 'hotel-majestic', nombre: 'Hotel Majestic', nace: 5, nivel: 3, alto: 21,
    nota: 'El hotel abierto en 1930, frente al Teatro Municipal.',
    fuente: 'Fundación Arquitectura y Ciudad: https://fundaayc.com/2013/09/14/1930-inauguracion-del-hotel-majestic/; lote de 473 m² (33,96 × 13,93 m) entre la calle Sur 4 y la plaza Monagas: https://fundaayc.com/2019/11/17/hoteles-nacionales-2/; demolición: https://fundaayc.com/2013/11/04/1949%E2%80%A2-demolicion-del-hotel-majestic/; fotografía de Willem van de Poll, 1948, Nationaal Archief, fuentes/imagenes/1948-commons-hotel-majestic; volumen del plano de 1946 (polígono «resto-sur» de tools/geo/referencias/1946-avenida-bolivar.json)',
    dudas: 'El solar (473 m²: 33,96 m de frente a la plaza Monagas por 13,93 m sobre la calle Sur 4, según la FAC) se fijó sobre el volumen que el plano de 1946 dibuja sobresaliendo hacia la plaza en esa esquina, con la torre que muestra la foto de 1948; la posición fina depende de esa lectura (±3 m). Alturas sin fuente: el alzado es interpretativo.' },
  { id: 'palo-grande', nombre: 'Estación Palo Grande', x: 4750, y: 8650, nace: 4, nivel: 2, alto: 7, nota: 'El Gran Ferrocarril de Venezuela.',
    fuente: `${P11} («Estación Palo Grande», «G.F.V.»); ${P36} («Estación Palo Grande»)` },
  { id: 'el-paraiso', nombre: 'El Paraíso', x: 6500, y: 10100, nace: 4, nivel: 1, fuente: `${P11} («El Paraíso»); ${P36} («El Paraíso»)` },
  { id: 'cementerio-sur', hito: 'cementerio-sur', nombre: 'Cementerio General del Sur', nace: 3, nivel: 2,
    nota: 'Abierto en 1876, al sur del Guaire.',
    fuente: `${P36} («Cementerio General del Sur»); plano DCN de fotografías de 1946 («Cementerio General del Sur»): https://archive.org/details/WCWdb_18051; Landaeta Rosales, historia de 1875–1904, reproducida por la Cámara de Caracas: https://camaradecaracas.com/la-camara-caracas-y-sus-historias/ocurrio-aqui/origenes-del-cementero-general-del-sur-en-caracas-1875-1904/`,
    dudas: 'El recinto de 1936 es un calco aproximado del plano; el de 1889 y 1911 es un esquema, porque los planos de esos años no cubren el sitio. Una lectura a ojo del plano de 1946, sobre una copia reducida, coincide con el núcleo y encuentra campos nuevos al norte que no se representan. Las fuentes discrepan en el día de apertura; se usa solo el año 1876.' },
  // sobre el centro de la pista de 1936 (el hito: solo la pista, por plano)
  { id: 'hipodromo', hito: 'hipodromo', nombres: [[4, 'Hipódromo del Paraíso', 'Inaugurado en 1908; la pista que dibuja Razetti.'], [5, 'Hipódromo Nacional', 'La pista, más larga, que dibujan los planos de 1936 y 1946.']], nace: 4, nivel: 2,
    fuente: `${P11} («Hipódromo del Paraíso»); ${P36} («Hipódromo Nacional»); plano DCN de 1946 («Hipódromo Nacional», «Caballerizas»); inauguración en 1908: Fundación Arquitectura y Ciudad, https://fundaayc.com/2018/01/31/1908-inauguracion-del-hipodromo-de-el-paraiso/, y cronología de la Fundación Empresas Polar, https://bibliofep.fundacionempresaspolar.org/_custom/static/cronologia_hv/zoom/s20/1908-1.html`,
    dudas: 'Solo se dibuja la pista, con la forma de estadio de cada plano (±10 m); tribunas y caballerizas sin volumen por falta de fuente. Las dos pistas difieren (415 × 220 m en 1911; 690 × 185 m en 1936) y no se halló fuente de la ampliación (docs/issue-266-el-paraiso.md).' },

  // --- el este: Candelaria y más allá del Anauco ---
  { id: 'candelaria', hito: 'candelaria', nombre: 'Candelaria', nivel: 1, alto: 16, nota: 'La iglesia y su plaza.',
    fuente: `${P36} («Iglesia Candelaria», «Plaza de Candelaria»); ${P89} (templo VI, plaza D); plano de Razetti de 1911 (bloque del templo); ${L43('J', 'La Candelaria')}; Landaeta Rosales, La iglesia y plaza de la Candelaria de Caracas (1908), pp. 5–19: visita de Martí de 1772, daños de 1812, fachada de 1860–1872, obras tras el terremoto de 1900 y plaza (https://archive.org/details/laiglesiayplazad00land)`,
    dudas: 'La planta es el contorno del plano de 1936, que Landaeta da por la misma de la fundación («sobre el mismo plan»); no hay mensura. Ninguna altura está medida.' },
  { id: 'fc-central', nombre: 'Estación del Ferrocarril Central', x: 13380, y: 7640, nace: 3, nivel: 3, alto: 7, fuente: `${P89} (rótulos «Estación» y «Ferrocarril Central»); ${P36} («Estación del F.C. Central»)` },
  { id: 'bellas-artes', hito: 'bellas-artes', nombres: [[5, 'Museo de Bellas Artes (sin inaugurar)', 'La nueva sede que dibuja el plano; inaugurada en 1938.'], [6, 'Museo de Bellas Artes', 'La sede inaugurada en 1938.']], nace: 5, nivel: 3, alto: 10, fuente: `${P36} («Museo de Bellas Artes»); Efraín Subero y Roldán Esteva Grillet, Museos, Fundación Empresas Polar: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/m/museos/; CCS Guía de arquitectura, ficha 75: https://guiaccs.com/obras/museo-de-bellas-artes/`, dudas: 'El plano muestra la sede, no acredita su apertura al público en 1936. Planta del plano de 1936; alturas sin fuente; pórtico, columnatas y relieves sin modelar (docs/museos-integracion.md).' },
  { id: 'museo-ciencias', hito: 'museo-ciencias', nombre: 'Museo de Ciencias', nace: 6, nivel: 3, alto: 13, nota: 'Inaugurado en 1940; el plano de 1946 lo rotula «Museo de Arqueología».', fuente: `plano DCN de 1946 («Museo de Arqueología»); ${P36} (el mismo contorno y el mismo rótulo, antes de construido); CCS Guía de arquitectura, ficha 74: https://guiaccs.com/obras/museo-de-ciencias/; Efraín Subero y Roldán Esteva Grillet, Museos, Fundación Empresas Polar: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/m/museos/`, dudas: 'El plano de 1936 ya lo dibuja, pero la guía CCS fecha el edificio en 1938 y el museo abrió en 1940: en 1936 no se dibuja. Alturas sin fuente (docs/museos-integracion.md).' },
  { id: 'san-bernardino', nombre: 'Urbanización San Bernardino', x: 12069, y: 5371, nace: 6, nivel: 1,
    nota: 'La urbanización impulsada desde 1939, dibujada en el plano de 1946.',
    fuente: 'Plano DCN basado en fotografías aéreas de 1946, rótulo «San Bernardino»; Fundación Arquitectura y Ciudad: https://fundaayc.com/2016/11/04/1939-constitucion-de-la-empresa-que-construira-san-bernardino/',
    dudas: 'Marca de sector, no de un edificio. La hacienda anterior no se confunde con la urbanización. No se atribuye la misma fecha a todas sus casas.' },
  { id: 'maternidad', hito: 'maternidad', nombre: 'Maternidad Concepción Palacios', nace: 6, nivel: 3, alto: 14, nota: 'Inaugurada en 1938, sobre la avenida San Martín.', fuente: 'plano DCN de 1946 (edificio con patio, sin rótulo); plano DCN de 1936 (rótulo «Casa de Maternidad» sobre un contorno rayado anterior a la obra); Valeria Ragonne, registro Docomomo Venezuela (2011): https://docomomovenezuela.blogspot.com/2011/06/docomomo-iscregisters_2334.html', dudas: 'El plano de 1946 no la rotula: se identifica por el lugar (el solar del hospital actual en OpenStreetMap) y por el rótulo del plano de 1936. Alturas sin fuente; el ala de pabellones del suroeste no se modela (docs/maternidad-integracion.md).' },
  // sobre el bloque con patio del plano de 1936 (el hito); ningún plano anterior llega hasta aquí
  { id: 'quinta-anauco', hito: 'quinta-anauco', nombre: 'Quinta de Anauco', nace: 2, nivel: 3, alto: 7,
    nota: 'La casa de campo de los Mijares de Solórzano, de hacia 1797, en las riberas del Anauco.',
    fuente: 'Carlos F. Duarte, «Quinta de Anauco», Diccionario de Historia de Venezuela, Fundación Empresas Polar: https://bibliofep.fundacionempresaspolar.org/dhv/entradas/q/quinta-de-anauco/ (terminada probablemente en 1797; «Quinta de Anauco» desde que la habitó el marqués del Toro, 1825–1827); IPC, Catálogo del Patrimonio Cultural Venezolano 2004-2007, municipio Libertador, «Lo construido», p. 82: https://albaciudad.org/wp-content/uploads/2017/01/Libertador-Construido2.pdf; bloque con patio del plano DCN de 1936, sin rótulo, y del de 1946; posición contrastada con OpenStreetMap (way 232072818)',
    dudas: 'Ningún plano del catálogo anterior a 1936 dibuja la casa ni la nombra: la presencia desde 1843 se apoya en la fuente escrita, y la planta de 1936 se lleva hacia atrás. 1797 es fecha probable. Alturas sin fuente (docs/quinta-anauco-integracion.md).' },
  // sobre el contorno que el plano de 1946 rotula «HOTEL AVILA» (el hito), al final de la avenida Jorge Washington
  { id: 'hotel-avila', hito: 'hotel-avila', nombre: 'Hotel Ávila', nace: 6, nivel: 3, alto: 13,
    nota: 'El hotel de Wallace K. Harrison, inaugurado el 11 de agosto de 1942 al pie del Ávila.',
    fuente: 'Plano DCN de 1946, rótulo «HOTEL AVILA» sobre el contorno del edificio; Guía de Arquitectura de Caracas, ficha 183 «Hotel Ávila, 1942»: https://guiaccs.com/obras/hotel-avila/ (Harrison; 120 habitaciones; ampliación de Clifford Wendehack en 1944; «Final de la avenida Jorge Washington, urbanización San Bernardino»); Nikolajs Sidorkovs, revista entre rayas n.º 113, junio de 2016: https://entrerayas.com/los-tiempos-hoteleros-de-caracas-en-la-memoria-de-nikolajs-sidorkovs/ («inaugurado el 11 de agosto de 1942»)',
    dudas: 'Alturas sin fuente: ninguna de las dos páginas dice pisos ni medidas. La planta es la del plano de 1946, ya con la ampliación de 1944. Las dos fuentes nombran distinto al promotor (Corporación Venezolana de Fomento / Compañía de Fomento Venezolana). Tejados, romanillas y balaustradas no se dibujan (docs/hotel-avila-integracion.md).' },
  // el triángulo de El Paraíso que el plano de Razetti rotula «C Plaza 19 de Abril»; sin hito (docs/plaza-19-de-abril-integracion.md)
  { id: 'plaza-19-de-abril', nombre: 'Plaza 19 de Abril', x: 6870, y: 10280, nace: 4, nivel: 2,
    nota: 'La plaza triangular de El Paraíso, de 1910, con el monumento de Gariboldi a Salias y Madariaga; hoy Plaza Madariaga.',
    fuente: `${P11} (leyenda «C Plaza 19 de Abril»: triángulo con caminos, tres redondeles y el monumento en rojo, entre la avenida del Paraíso y la calle de los Liberales); ${P36} (el mismo triángulo, con árboles, sin rótulo ni caminos); plano DCN de 1946 (franjas verdes arboladas entre las avenidas, sin rótulo); Herminia Gutiérrez, «Plaza Madariaga», IAM Venezuela (24-7-2023): https://iamvenezuela.org/2023/07/plaza-madariaga/ («La plaza fue edificada en 1910», «forma triangular», «Abarca 10.410 m²», monumento de Emilio Gariboldi «realizado en Milán y entregado e inaugurado en 1911»)`,
    dudas: 'Sin hito: los tres planos la dibujan distinta (triángulo con caminos y redondeles en 1911; solo árboles en 1936; franjas verdes entre avenidas en 1946) y no se resolvió cuál trazar; tampoco se levanta el monumento (10 m de alto, según IAM Venezuela, sin plano ni vista con licencia). El nombre Madariaga es posterior y la fuente no fecha el cambio. No es la plaza 19 de Abril de Capuchinos, que se llama así desde 1959 (docs/plaza-19-de-abril-integracion.md).' },
  { id: 'los-caobos', nombre: 'Parque Los Caobos', x: 13400, y: 8450, nace: 5, nivel: 2,
    fuente: `${P36} («Parque Los Caobos»); plano DCN de 1946 («Parque Los Caobos», avenida Los Caobos); compra de parte de la hacienda Mosquera en 1925 para el Parque Sucre: Fundación Arquitectura y Ciudad, https://fundaayc.com/2013/09/17/1925-parque-sucre-hoy-los-caobos/`,
    dudas: 'Sin hito: el plano de 1936 dibuja caminos y árboles sueltos, que el mapa ya trae del propio plano. El nombre oficial de 1925 era Parque Sucre; el plano de 1936 ya escribe «Los Caobos» y no se halló cuándo cambió. Extensión, diseño y fecha de apertura sin fuente (docs/issue-265-parques.md).' },

  // --- los demás cruces del Guaire (src/puentes-cruces-datos.js) ---
  ...MARCAS_PUENTES_CRUCES,
  // --- El Paraíso, Bolívar, San Agustín, Mohedano y Lara, sin modelo (src/puentes-restantes-datos.js) ---
  ...MARCAS_PUENTES_RESTANTES,
  // --- la Ciudad Universitaria en obras y la hacienda que ocupó (src/ucv-1946-datos.js) ---
  ...MARCAS_CIUDAD_UNIVERSITARIA,
])
