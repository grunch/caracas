/**
 * Las fichas de la Academia Militar (#345), el Seminario de Sabana del Blanco (#344) y el Cuartel Central de
 * Bomberos (#347). Mismo formato que src/fichas-datos.js, que las importa: viajan en su bloque, no en el JS de
 * entrada. Las marcas están en src/conjuntos-datos.js.
 */
export const FICHAS_CONJUNTOS = Object.freeze({
  'academia-militar': {
    textos: [
      [4, 'La Academia Militar, en la meseta de La Planicie, al oeste de la ciudad. La proyectaron el ingeniero Alejandro Chataing y el arquitecto Jesús María Rosales, que ganaron el concurso de 1903; la obra empezó el 4 de enero de 1904 y la obra gruesa se terminó el 4 de abril de 1906. Las crujías rodean un gran patio de desfiles, y al este, en el frente, un bloque con un patio chico y dos torres redondas. El plano de Razetti de 1911 la marca en rojo con el número 27, sobre la «Planicie Cajigal». Lo que ves es la envolvente de la planta del plano de 1936, con techo plano: las alturas son proporción.'],
      [5, 'El plano de 1936 la rotula «Academia Militar» y dibuja sus dos patios y las dos torres del frente: esa es la planta que ves. Según la Fundación Arquitectura y Ciudad, la escuela se había cerrado el 19 de abril de 1928, por orden de Juan Vicente Gómez.'],
      [6, 'En 1945 la escuela volvió a La Planicie, donde funcionó hasta 1949. El plano de 1946 dibuja el mismo edificio.'],
    ],
    hoy: 'Fue sede del Ministerio de la Defensa de 1950 a 1981 y luego Museo Histórico Militar; hoy es el Cuartel de la Montaña.',
    dudas: 'La planta sale de leer a ojo el plano de 1936, enderezado; ninguna fuente da pisos ni alturas. En 1911 va la misma planta: el bloque de Razetti cae unos 37 m al oeste-suroeste, más que el error del calce, y se toma como error del calce lejos del centro. La inauguración tiene cuatro fechas en las fuentes (1906, 1907, 1908 y 1910). No se modelan el almohadillado, el pórtico ni las almenas.',
  },
  'seminario-sabana-blanco': {
    textos: [
      [5, 'El seminario de Caracas, en Sabana del Blanco, al norte de La Pastora. Según la cronología de la Universidad Católica Santa Rosa, se mudó a este edificio nuevo en 1921, por gestión del arzobispo Felipe Rincón González; no es el viejo Seminario de Santa Rosa de la Plaza Bolívar. El plano de 1936 lo rotula «Seminario»: un bloque de unos 64 × 75 m con dos patios, el de arriba abierto al norte. Esa es la planta que ves, con techo plano; las alturas son proporción, porque ninguna fuente las da.'],
      [6, 'El plano de 1946 dibuja el mismo bloque, con el símbolo de cruz, y lo sigue rotulando «Seminario». El edificio contiguo se inauguró en 1955.'],
    ],
    hoy: 'Es la sede de la Universidad Católica Santa Rosa.',
    dudas: 'La planta sale de leer a ojo el plano de 1936; el de 1946 lo dibuja unos 10 m más al norte y con otro interior, a una escala que no deja leer las crujías. Solo la mudanza de 1921 está cotejada: la obra de 1918 a 1920 que circula no se pudo verificar. No se conoce la fachada.',
  },
  'bomberos-plaza-lopez': {
    textos: [
      [6, 'El Cuartel Central de Bomberos, en la esquina de la plaza López (hoy plaza España). Lo inauguró el presidente Eleazar López Contreras el 5 de julio de 1937, en el lugar donde estaba la estatua de Colón, que se llevaron a Los Caobos. El plano de 1936 ya lo dibuja rayado, cuando era una obra; el de 1946, como un bloque. Lo que ves es la envolvente de la planta de 1936, un trapecio con su patio, con techo plano: la altura es un estimado.'],
    ],
    hoy: 'Ya no existe: la estación se quedó allí hasta 1952 y el edificio fue uno de los que se demolieron para abrir la avenida Urdaneta.',
    dudas: 'La planta sale de leer a ojo el plano de 1936; ninguna fuente da pisos ni alturas, ni el nombre de quien lo proyectó. No se dibuja en 1936 porque en marzo de ese año no estaba inaugurado, y no se encontró cuándo empezó la obra.',
  },
})
