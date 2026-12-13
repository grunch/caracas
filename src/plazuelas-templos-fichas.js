/**
 * Las fichas de las plazuelas de Altagracia y Santa Rosalía (#569). Mismo formato que src/fichas-datos.js, que las
 * reúne por su nombre: viajan en su propio bloque, no en el JS de entrada. Las marcas están en
 * src/plazuelas-templos-datos.js.
 */
export const FICHAS_PLAZUELAS_TEMPLOS = Object.freeze({
  'plaza-la-sabana': {
    textos: [
      [3, 'Busca la K en el plano de Mestre de 1889. Está en un redondel verde, en medio de ocho canteros. La plaza ocupa la cuadra entera, con La Sabana al oeste y Matanza al sureste.'],
      [4, 'Razetti identifica La Sabana con A1 en 1911. Al este de la manzana de Gobernador y Concordia queda un claro irregular entre las casas. Los planos de 1936 y 1946 ya muestran la cuadra edificada.'],
    ],
    dudas: 'El jardín de 1889 resulta más ancho al ajustar los planos. En 1911 el espacio en blanco carece de borde propio. Su forma y el piso de tierra son aproximaciones. Los planos no permiten fechar la desaparición de la plaza.',
  },
  'plaza-altagracia': {
    textos: [
      [4, 'La plazuela al norte de la iglesia de Altagracia. El plano de Razetti de 1911 la cuenta entre las plazas de la ciudad como «V Altagracia», en la calle Norte 4, y la dibuja como una franja lisa entre la calle y el costado del templo. Lo que ves es un suelo de tierra con el cuadro del plano de 1936.'],
      [5, 'El plano DCN de 1936 pinta la franja de verde. Según Caracas en Retrospectiva, en la plazuela se levantó en 1921 el monumento a José Martí, que no se dibuja. El cuadro mide 56 por 23 metros.'],
      [6, 'El plano DCN de 1946 repite la franja verde.'],
    ],
    hoy: 'el lado norte de la iglesia de Altagracia, en la esquina del mismo nombre; no se cotejó qué queda hoy de la plazuela.',
    dudas: 'No se sabe cuándo se abrió la plazuela: el plano de 1889 no la dibuja, y la calle llega al costado del templo. El monumento a Martí no se levanta, porque ninguna fuente consultada da su forma ni sus medidas. No se sabe cuándo se ajardinó: el piso cambia a jardín en 1936 porque ese plano la pinta de verde.',
  },
  'plaza-santa-rosalia': {
    textos: [
      [4, 'El atrio delante de la fachada de Santa Rosalía, sobre la calle Sur 1. El plano de Razetti de 1911 lo cuenta entre las plazas de la ciudad como «W Santa Rosalía» y lo deja en blanco entre la calle y el templo. Lo que ves es un suelo de tierra de 18 por 41 metros, con el cuadro del plano de 1936.'],
      [5, 'El plano DCN de 1936 dibuja el atrio con tres canteros, sin color, y lo sigue al sur del templo.'],
      [6, 'El plano DCN de 1946 pinta de verde los canteros.'],
    ],
    hoy: 'la iglesia de Santa Rosalía; no se cotejó qué queda hoy del atrio.',
    dudas: 'El plano de 1889 deja un blanco delante del templo, pero no lo cuenta entre sus plazas: aquí no se dibuja hasta 1911. Los tres canteros no se dibujan.',
  },
})
