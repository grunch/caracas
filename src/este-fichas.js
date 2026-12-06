/**
 * Las fichas de el este. Formato y criterio de las fuentes en src/fichas-datos.js, que las reúne; el sitio
 * pide este archivo como un bloque aparte, en reposo (src/fichas-partes.js), así que no cuenta en el JS de entrada.
 * Si pasa del tope por bloque (`fichasParteKB`, tools/rendimiento/presupuesto.json), se parte en dos archivos.
 */

export const FICHAS_ESTE = Object.freeze({
  candelaria: {
    textos: [
      [1, 'El 17 de mayo de 1772, el obispo Mariano Martí visitó la iglesia, fundada en 1708 y parroquia independiente desde 1750. Describió tres naves, tres puertas hacia el oeste, una torre de tres cuerpos junto a la fachada, del lado de la Epístola, y un cementerio cercado al otro lado. La plaza se delimitó al comenzar el templo; a mediados del siglo XVIII tenía pilastras de ladrillo en sus cuatro costados.'],
      [2, 'La leyenda del plano de 1843 nombra la iglesia de La Candelaria (J). El terremoto de 1812 había derribado parte del templo, su fachada y el tercer cuerpo de la torre; después de la guerra de Independencia se empezó a reedificar «sobre el mismo plan». La fachada nueva no se comenzó hasta 1860: aquí va sin fachada, con un muro de cierre, y con la torre de dos cuerpos; no se sabe cuánto estaba reedificado ese año.'],
      [3, 'Templo VI y plaza D del plano de 1889. La fachada se levantó entre 1860 y 1872 bajo la dirección de Juan Hurtado Manrique: Landaeta Rosales la cuenta entre las más altas de Caracas. En 1880 se le pusieron las tres puertas y el balcón central. La plaza se llamó Carabobo desde 1877 y tuvo la estatua de José Gregorio Monagas desde 1881.'],
      [4, 'El terremoto del 29 de octubre de 1900 dañó la iglesia. Desde 1901 se reconstruyó empezando por el presbiterio, con los techos más altos «para que tengan luz y concuerden con la fachada» (ingeniero Jesús Muñoz Tébar). Entre 1889 y 1900 se había subido y techado de nuevo el campanario. En noviembre de 1908 la obra seguía: estaba casi terminado el techo de la nave central. Aquí se muestra terminada desde 1911: es una interpretación, porque no se sabe cuándo terminó la obra.'],
    ],
    dudas: 'Ninguna altura está medida: salen de la proporción con la planta, que es el contorno del plano de 1936. No se sabe cuánto de la reedificación estaba hecho en 1843 ni cuándo terminó la obra empezada en 1901; el cementerio y la sacristía no se dibujan.',
  },
  // #601: la estación de 1889 tiene su propia marca, sobre el edificio de Mestre; desde 1911 sigue la de fc-central
  'estacion-central-1889': {
    textos: [
      [3, 'El plano de 1889 rotula aquí «Estacion» y «Ferrocarril Central», al este de la ciudad: la línea abrió en 1886 hasta Petare. La vía que ves es la que el plano dibuja saliendo al este de la estación. El edificio es el que dibuja el plano, de unos 80 m con un resalto al sur, donde lo pone su calce: según Hannia Gómez se construyó en 1887, «con sus cinco columnas toscanas y su gran terraza sur». Su alzado no está documentado para esta época: lo que ves repite el de la postal de 1915, con pórtico, piso alto y techo de chapa, estimado.'],
    ],
    dudas: 'Lo documentado de 1889 es la planta del plano de Mestre, leída a ojo: unos 79,5 × 28 m con un resalto de unos 37 × 9,3 m, unos 125 m al este y 25 m al norte del edificio de 1911 y 1936. No se sabe si es el mismo edificio dibujado de otro modo, otro edificio o el error del calce en el borde de la hoja. El alzado es estimado: pisos, alturas, el pórtico y el techo de chapa se copian de la postal de 1915, que es del edificio posterior. Según el issue #601, el informe de Tomás D. Weir al Ministerio de Obras Públicas (14-8-1891, Estadística del Estado Miranda, pp. 282–283) describe un edificio principal de dos pisos, de mampostería, con torre y tejas, y una vista catalogada en 1888 (tesis de Carmen Adams, vol. II, p. 174) lo muestra con torre; ninguna de las dos se pudo cotejar en el original, así que ni la torre ni la teja se dibujan.',
  },
  'fc-central': {
    textos: [
      [4, 'El plano de 1911 dibuja los dos edificios de la «Estación del F.C.» y, al este de ellos, la vía que sigue por la calle hasta donde el plano la deja de dibujar: es la que ves. Las vías del patio no se leyeron. Desde 1907 la línea llevaba tranvías eléctricos hasta Petare. El edificio que ves es el del oeste, el que tiene un resalto al sur, con la planta del plano de 1936: abajo, el pórtico de cinco columnas, y arriba un piso de madera, como en una postal de 1915. La Fundación Arquitectura y Ciudad la llama estación Santa Rosa, «también llamada Caracas»; se demolió en 1959.'],
      [5, 'El plano de 1936 rotula «Estación del F.C. Central» un abanico de cuatro vías que se juntan en una hacia el este, y esa sigue derecho por Sabana Grande hasta el borde del plano: son las que ves, también en 1946. Cuándo dejó de funcionar está sin resolver: la Fundación Arquitectura y Ciudad (2018) lo hace circular hasta 1953 entre la estación Santa Rosa y Ocumare del Tuy, y Cilento (2021) dice que dejó de operar en 1953; otra entrada de la misma Fundación (2020) dice que dejó de funcionar en 1947, y Morrison fecha en 1953 el levantamiento de los rieles. En enero de 1949, el informe de J. A. Stiles todavía cuenta la línea Caracas–Ocumare del Tuy. Por eso en 1946 el tren del Central corre como reconstrucción probable.'],
    ],
    dudas: 'Las vías van leídas a ojo sobre cada plano. Ninguna fuente de 1946 atestigua el servicio ni da su horario: el tren de ese año es una reconstrucción probable, y su movimiento, ilustrativo. La planta de la estación sale de los planos de 1911 y 1936, leída a ojo; la de 1889, más grande y unos 125 m al este, tiene su propia marca (estacion-central-1889), porque no se sabe si es el mismo edificio dibujado de otro modo o el error del calce. Los pisos y las alturas se estiman sobre la postal de 1915; la terraza sur, la linterna y el segundo edificio no se dibujan.',
  },
  'corazon-de-jesus': {
    textos: [
      [3, 'El plano de Mestre de 1889 ya dibuja aquí el templo XIV, «Corazon de Jesus», en el ángulo noreste de la esquina del mismo nombre. La guía CCS fecha la capilla en 1892, tres años después: lo que ves es la envolvente del solar, todavía sin fachada, porque ninguna fuente dice hasta dónde habían llegado las obras.'],
      [4, 'La capilla que el padre Gregorio Rodríguez Obregón inauguró en 1892, conocida como «capilla del Catire». En 1903 pasó a los dominicos, que empezaron a reedificarla «de sencillo estilo neogótico». El plano de Razetti de 1911 la marca en rojo con el número 13.'],
      [5, 'Los dominicos decidieron ampliarla en 1916 para hacerla basílica: conservaron la vieja fachada sobre la avenida Universidad y levantaron la nave derecha en 1918, la central en 1922 y la izquierda, consagrada a la Virgen del Rosario, en 1923. Las pilastras verticales le dan carácter a una pieza unitaria, sin los contrafuertes ni los arbotantes de las catedrales góticas europeas, y un rosetón central ilumina el altar mayor al atardecer.'],
    ],
    hoy: 'Sigue en pie y regentada por los dominicos, con la fachada que se reconstruyó en 1963 después de que en 1956 se demolieran ocho metros de la principal para abrir la avenida Fuerzas Armadas.',
    dudas: 'Las plantas salen de leer a ojo el recuadro rojo de Razetti (1911) y el contorno del plano de 1936: no son mensura, y el recuadro de Razetti puede incluir los anexos. Ninguna altura está publicada; las del mapa son proporción del ancho leído. Las tres naves van dentro de una sola envolvente. Del alzado de la capilla de 1892 no se conoce ninguna imagen fechada, y la fachada de hoy es posterior al corte de 1956, así que no se copia. Las fuentes discrepan en el nombre del ingeniero («Guillermo Muñoz Tébar» en la guía CCS, «Luís Muñoz Tébar» en IAM Venezuela, que no se pudo abrir desde esta máquina) y en el año de la fachada nueva (1962 o 1963).',
  },
})
