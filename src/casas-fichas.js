/**
 * Las fichas de la Villa Santa Inés (#371), la Casona Anauco Arriba (#385), el Colegio Chaves (#378) y la Casa del
 * Vínculo (#384, #1055). Mismo formato que src/fichas-datos.js, que las importa: viajan en su bloque, no en el JS de
 * entrada. Las marcas están en src/casas-datos.js; las fuentes de cada frase, en docs/casas-integracion.md.
 */
export const FICHAS_CASAS = Object.freeze({
  'villa-santa-ines': {
    textos: [
      [3, 'La casa de campo del general Joaquín Crespo en Caño Amarillo, junto a la estación del ferrocarril de La Guaira. La Fundación Arquitectura y Ciudad cuenta que fue «construida por el General Joaquín Crespo en 1884 y habitada al año siguiente»; la Guía de Arquitectura y Paisaje de Caracas la atribuye al arquitecto Juan Hurtado Manrique y la describe de «planta rectangular de dos niveles», con un «patio interno con techo de forma elíptica» y un «porche semicircular definido por columnas». El plano de Mestre de 1889 rotula «Santa Inez» junto a la «Estacion». Lo que ves es la envolvente de la planta del plano de 1936: un cuerpo de dos niveles, con techo plano, y al norte el frente partido por el porche, que queda abierto. Las alturas son estimadas.'],
      [4, 'Crespo murió en 1898 y su familia la habitó hasta 1907, cuando la viuda la vendió a la Compañía del Gran Ferrocarril de Venezuela (Fundación Arquitectura y Ciudad). Razetti la pinta en rojo, con la misma forma y la muesca del porche, y la rotula «STA. INES». Del arco de Santa Inés, que el maestro catalán Juan Bautista Sales y Ferrer empezó a levantar en 1896, «solo se levantaron los dos pilares»: no se dibuja.'],
      [5, 'El plano de 1936 dibuja la casa al sur de la «Plaza Sta. Inez», con el óvalo del patio y el porche semicircular, entre jardines y una cerca: es la planta que ves.'],
      [6, 'En 1943 se decidió destinarla a sede de Cartografía Nacional, «emprendiéndose una remodelación de la edificación» (Fundación Arquitectura y Ciudad). El plano de 1946 dibuja el mismo bloque, con su óvalo.'],
    ],
    hoy: 'sede del Instituto del Patrimonio Cultural, en Caño Amarillo; Monumento Histórico Nacional desde 1970 (Guía de Arquitectura y Paisaje de Caracas).',
    dudas: 'La planta es la del plano de 1936, leída a ojo, y se lleva a 1889 y 1911. En 1911 el bloque rojo de Razetti cae unos 13 m al este, dentro del error del calce. En 1889 el cuadrado de Mestre tiene el tamaño del edificio pero cae unos 55 m al oeste-noroeste, como la vía férrea de ese plano: se toma como error del calce en el borde del plano; además la remodelación y ampliación que la Fundación fecha en 1890 es posterior, así que en 1889 la casa pudo ser más chica. Ninguna altura está publicada: la envolvente de 10 m sale de los «dos niveles». La fecha de la obra discrepa: 1884 o 1885. Ninguna de las páginas consultadas declara licencia: se citan frases breves y no se usa ninguna imagen.',
  },
  'anauco-arriba': {
    textos: [
      [2, 'Una casa de hacienda en las afueras, en el camino que sube al Ávila: según la Guía de Arquitectura y Paisaje de Caracas, «perteneció en 1792 a Luis García Espinoza», es «una de las valiosas y escasas muestras de arquitectura civil domestica colonial» y tiene «una sola planta», unos 746 m², «corredores abiertos sobre tres de sus fachadas», «muros portantes en tapia y adobe» y una estructura de pares y nudillos, «originalmente elaborado a base de caña amarga con teja de barro». No es la Quinta de Anauco, que está más abajo, junto al río. Ningún plano de esta época llega hasta aquí: lo que ves es la planta del plano de 1936 llevada hacia atrás, un piso con tejados de teja alrededor de un patio, con tres alas hacia el norte.'],
      [5, 'El plano de 1936 dibuja aquí, entre cultivos y arboledas, un bloque sin rótulo con un patio y tres alas hacia el norte, en el ángulo noreste del cruce de las avenidas Arístides Rojas y Fernando Peñalver de hoy, la dirección que da la Guía: es la planta que ves.'],
      [6, 'El plano de 1946 dibuja el mismo bloque, ya junto a una calle nueva.'],
    ],
    hoy: 'la casona sigue en pie en la avenida Arístides Rojas con avenida Fernando Peñalver, en San Bernardino.',
    dudas: 'El plano de 1936 no rotula el bloque: que sea la casona es lectura nuestra, por la dirección que da la Guía y porque es el único edificio de ese ángulo del cruce. La planta es la de 1936, leída a ojo (unos 860 m² de crujías contra los 746 m² aproximados de la Guía), y se lleva hacia atrás hasta 1843 sin prueba de que la casa no cambió. Ninguna altura está publicada: el piso de 4,5 m es una estimación. La Guía titula la entrada con el año 1632 sin explicarlo y solo documenta al dueño de 1792: por eso no está en 1772. Es fuente única.',
  },
  'colegio-chaves': {
    textos: [
      [2, 'El Colegio Chaves, que según Gerónimo Yerena funcionó «desde su inauguración el 5 de julio de 1842 y hasta 1953, entre las esquinas de Carmelitas y Llaguno en el lado norte de la Oeste 1», en la casa de don Juan de Vegas. Al lado, en la esquina de Llaguno, estaba la de don Felipe de Llaguno: dos casas coloniales contiguas. Citando a Guillermo Meneses, Yerena la describe: «Era enorme casa de bellísimo patio rodeados de corredores»; el corredor delantero tenía «las famosas columnas barrigonas». Aquí no ves la casa, solo su nombre: ningún plano del repo dibuja su huella, así que no se modela nada que no tenga fuente.'],
      [4, 'El plano de Razetti marca el colegio con el número 33 de su leyenda, «Colegio Chaves.—O. 1.—Carmelitas á Llaguno», con un símbolo rojo junto a la esquina de Llaguno.'],
      [5, 'La Fundación Arquitectura y Ciudad cuenta que la casa del colegio tuvo «una remodelación importante en 1932» y que la de Llaguno fue restaurada en 1942 «para luego albergar el Museo de Arte Colonial de Caracas». El plano de 1936 deja la manzana en blanco.'],
    ],
    hoy: 'las dos casas ya no están: su demolición empezó en mayo de 1953, para la avenida Urdaneta.',
    dudas: 'Sin huella: el símbolo rojo de Razetti mide unos 20 × 22 m y no es la planta de una casa que las fuentes llaman «enorme»; el plano DCN de 1936 deja la manzana en blanco, el de 1946 también y el de Jesurún de 1843 la raya entera. El punto es el del símbolo, metido unos 12 m en la manzana. La fecha de la casa discrepa: hacia 1716 (Fundación Arquitectura y Ciudad) o 1783 (Yerena); por eso no está en 1772. Que el colegio ocupara esta casa desde 1842 solo lo dice Yerena. El libro de Carlos F. Duarte (2012) publica un plano y cortes de las dos casas: con él, y con su licencia, se podrían modelar.',
  },
  'casa-vinculo': {
    textos: [
      [2, 'La Casa del Vínculo, en el ángulo sureste de la esquina de Las Gradillas. En 1784 Juan Félix Jerez de Aristeguieta fundó un vínculo con «estas casas de mi morada situadas en esta ciudad en la esquina que llaman de Las Gradillas» (documento que cita Martín de Ugalde), y en 1788 pasó al futuro Libertador (recopilación de Carmelo Paiva). Fue la casa de Bolívar y María Teresa del Toro hasta la muerte de ella, en 1803 (Wikipedia). Aquí solo ves su nombre: no hay imagen ni plano que diga cómo era entonces.'],
      [3, 'En 1858 Anacleto Clemente, sobrino de Bolívar, la vendió, y el nuevo dueño la destinó al comercio «subdividiéndola en ocho locales» (Roldán Esteva-Grillet, Papel Literario, 2022). De esta época no se halló ninguna vista, así que sigue solo el nombre.'],
      [4, 'La fachada que ves sale de la postal de A. Müller, de hacia 1910: una casa de un piso con la esquina ochavada, una portada de arco rebajado con molduras, toldos y, arriba, «una cornisa abalaustrada corrida». En la esquina estaba la «Confitería Pastelería Botillería La Unión», de Mendozza, que compró la casa en 1910 según Esteva-Grillet, o en 1916 según Fundapatrimonio.'],
      [5, 'Las fotos de hacia 1920 y 1930 muestran la misma cornisa y las mismas molduras sobre los toldos. Al lado, hacia San Jacinto, la Joyería París levantó un piso alto en 1927 (Esteva-Grillet, 2026).'],
      [6, 'Vicente Lecuna la midió en 1942, convertida en «doce locales de comercio»: 31,10 m de frente por 47,65 m de fondo. Una foto de hacia 1950 la muestra todavía en pie. La derribaron para levantar un edificio de varios pisos.'],
    ],
    hoy: 'la Casa del Vínculo y del Retorno, en la esquina de Gradillas. Fundapatrimonio la presenta como parte de la casona; para Esteva-Grillet lo que queda es el local que ocupó la joyería, con su piso alto de 1927.',
    dudas: 'Alturas, ochava, colores, número de vanos, techo y patio son estimados: ninguna fuente los mide. En 1911 la casa va corrida unos 6 m al este y 13 m al sur, a la línea que su manzana tiene en el mapa de esa época. En 1946 va igual que en 1936, por continuidad entre la medida de 1942 y la foto de hacia 1950; Esteva-Grillet pone el derribo a finales de los años cuarenta, sin año. Las casas vecinas son volúmenes sin detalle. No está en 1772 porque la primera noticia segura es de 1784.',
  },
})
