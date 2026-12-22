/**
 * Las fichas de las plazas del Panteón, La Pastora y La Candelaria (#386, #387, #388). Mismo formato que
 * src/fichas-datos.js, que las importa: viajan en su bloque, no en el JS de entrada. Las marcas están en
 * src/plazas-datos.js.
 */
export const FICHAS_PLAZAS = Object.freeze({
  'plaza-panteon': {
    textos: [
      [3, 'La plaza al pie del Panteón Nacional. Según IAM Venezuela, el 23 de julio de 1883 se descubrió en «la plazoleta del Panteón Nacional» la estatua de Francisco de Miranda, el primer monumento del país en su memoria. El plano de 1889 la rotula «Plaza del Panteón» (C) y pinta de verde solo su mitad este; la otra mitad queda en blanco, aunque el rótulo la cruza. Lo que ves es el suelo ajardinado genérico de las plazas del mapa, con el cuadro que la plaza tiene en el plano de 1936: no distingue lo empedrado de lo sembrado. La estatua no se levanta.'],
      [4, 'El plano de Razetti de 1911 la lista como «K Panteón y Parque Miranda», en la avenida Norte, y pone «de Miranda» en la columna de los monumentos. La dibuja en dos piezas: al oeste, un cuadro rayado con la K; al este, un parque verde con el monumento en rojo.'],
      [5, 'El plano DCN de 1936 la rotula «Plaza del Panteón» y le dibuja nueve canteros verdes entre caminos, de punta a punta del frente del Panteón. De ahí sale el cuadro que ves: el verde, que en el damero del Panteón ocupa 78,9 por 81,5 metros, con 3 metros de vuelta al este, al oeste y al sur, y ninguna al norte, donde pisaría la escalinata del Panteón; en total, 84,9 por 84,5 metros.'],
      [6, 'El plano DCN de 1946 repite los mismos canteros.'],
    ],
    hoy: 'el bulevar y el Foro Libertador, frente al Panteón Nacional. La estatua de Miranda está en la Plaza Miranda de El Silencio.',
    dudas: 'La estatua de Miranda no se dibuja: ninguna fuente consultada publica su altura ni la del pedestal, y no se halló vista de época con licencia comprobable. No se sabe cuándo se llevó a la Plaza Miranda de El Silencio: la crónica de la Cámara de Caracas solo dice «hace poco», así que no se puede decir si seguía aquí en 1936 o 1946. Tampoco se dibuja la diferencia entre la parte empedrada y el parque de 1911, ni la mitad blanca de 1889. El cuadro es el de 1936, medido sobre el escaneo, no mensura. No hay que confundir este parque con la Plaza Miranda de El Silencio ni con el cenotafio de Miranda dentro del Panteón.',
  },
  'plaza-la-pastora': {
    textos: [
      [3, 'La plaza frente a la iglesia de La Pastora. Wikipedia dice que se presume levantada en 1769 y que aparece en documentos en 1804; el texto al pie del plano de 1843 ya la cuenta entre las plazas de la ciudad, pero ese plano no le da forma. El de 1889 la rotula «de la Pastora» (L) y le dibuja cuatro canteros. Lo que ves es el suelo ajardinado genérico de las plazas del mapa, con el cuadro de 1936.'],
      [4, 'El plano de Razetti de 1911 dibuja la plaza con una X de caminos y un monumento en rojo en el centro. En su leyenda hay una «T Ribas», en la calle Norte 10, con el monumento «de J. F. Ribas»: según Wikipedia, el 3 de junio de 1911 se inauguró en la plaza un busto de José Félix Ribas. La letra T no está escrita sobre el plano, así que la identificación es probable pero no segura. El busto no se levanta.'],
      [5, 'El plano DCN de 1936 la rotula «Plaza la Pastora» y dibuja su X de caminos entre dos triángulos verdes. El cuadro que ves sale de ahí: 23 por 44 metros de verde y 3 metros de vuelta.'],
      [6, 'El plano DCN de 1946 la rotula «PLAZA LA PASTORA», en el mismo sitio.'],
    ],
    hoy: 'la Plaza La Pastora, también llamada José Félix Ribas, frente a la iglesia.',
    dudas: 'El busto de José Félix Ribas no se dibuja: no hay medidas publicadas ni vista de época con licencia. Wikipedia lo pone en la parte sur de la plaza y el plano de 1911 dibuja el monumento en el centro; tampoco se sabe si ese plano se dibujó antes o después del 3 de junio de 1911. Un resumen de búsqueda habla de otra inauguración en 1928 que no se pudo abrir. En 1772 y 1843 se dibuja solo como un suelo de tierra delante de la iglesia: ningún plano le da un cuadro que medir, así que su contorno se infiere del de 1936. El plano de 1889 pone los cuatro canteros unos 20 metros al oeste, del orden del error de su calce: el cuadro es el de 1936 en todas las épocas.',
  },
  'plaza-candelaria': {
    textos: [
      [1, 'La plaza frente a la iglesia de La Candelaria. Según Landaeta Rosales (1908), se demarcó cuando se empezó a levantar la iglesia, y a mediados del siglo XVIII «se le pusieron grandes pilastras de ladrillo por los cuatro costados». El plano de 1772 la dibuja como un cuadro blanco cercado con trazos. Lo que ves es ese cuadro, de tierra, entre las dos calles y la fachada; las pilastras no se dibujan, porque nadie dice cuántas eran ni cómo.'],
      [2, 'El texto al pie del plano de 1843 cuenta «Candelaria» entre las plazas de la ciudad, y el plano la deja en blanco al oeste de la iglesia. Después del terremoto de 1812 se levantó una capilla en su ángulo sureste, que luego se demolió y se cambió por una cruz de hierro; la dictadura de Páez reparó las pilastras en 1862 y 1863, y hubo toros en la plaza hasta 1862 (Landaeta Rosales).'],
      [3, 'El 6 de septiembre de 1877 se decretó su arreglo, con el nombre de Carabobo: se demolieron las pilastras y se puso «una gran pila de cimento romano y otras fuentes pequeñas», con barandas y candelabros; en 1879 se le sembraron árboles, y el 28 de octubre de 1881 se inauguró la estatua de José Gregorio Monagas (Landaeta Rosales). El plano de 1889 la rotula «de Candelaria» (D) y le dibuja ocho caminos radiales desde el centro, que es el trazado del jardín que ves. La estatua no se levanta.'],
      [4, 'En 1906 se pavimentó toda la plaza, se le pusieron escalinatas al sur y cuatro fuentes de adorno (Landaeta Rosales). El plano de 1911 la lista como «L Candelaria», en la avenida Este, con el monumento «de J. G. Monagas», y la dibuja con sus diagonales y el monumento en rojo en el centro.'],
      [5, 'El plano DCN de 1936 la rotula «Plaza de Candelaria», con canteros verdes y un ensanche al sureste, delante de la iglesia, que este cuadro no incluye.'],
      [6, 'El plano DCN de 1946 repite los mismos canteros.'],
    ],
    hoy: 'la Plaza La Candelaria, también llamada Urdaneta por la estatua ecuestre de 1953.',
    dudas: 'Las pilastras, la capilla y las cruces de la plaza colonial no se dibujan: Landaeta Rosales no da su número, su alto ni su forma, y no se halló una vista. Tampoco la pila de 1877, las barandas, el reloj público de 1889, las escalinatas ni las fuentes de 1906, ni la estatua de José Gregorio Monagas, sin medidas publicadas. Su retirada está en duda: la guía «Caracas del valle al mar» dice que se desmontó poco después de 1895, cuando la plaza pasó a llamarse Democracia, pero el plano de 1911 todavía la pone en esta plaza. El cuadro deja fuera el ensanche del sureste de 1936, que los planos de 1889 y 1911 no tienen; el nombre Carabobo de 1877 no es el del Parque Carabobo, que es otra plaza.',
  },
})
