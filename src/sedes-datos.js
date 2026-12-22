// Posiciones en el mosaico DCN. Las cotas y el solar propuesto se explican en docs/sedes-691-706.md.
export const sedesHistoricas = [
  [691,"liceo-mexico",11382,7864,0,12,[[6,"Liceo Andrés Bello"]]],
  [692,"experimental-venezuela",12348,7850,0,8,[[6,"Escuela Experimental Venezuela"]]],
  [693,"hospital-pirineos",9887,4642,0,13,[[5,"Hospital de Pirineos"],[6,"Hospital J. M. de los Ríos"]]],
  [694,"policlinica-caracas",9125,8255,1,8,[[5,"Policlínica Caracas"]]],
  [695,"sinagoga-el-conde",11496,8138,1,14,[[6,"Sinagoga de El Conde"]]],
  [696,"pasaje-linares",9396,7218,0,12,[[4,"Pasaje Linares"]]],
  [697,"pasaje-capitolio",8682,6783,0,9,[[5,"Pasaje Capitolio"]]],
  [698,"banco-caracas",8958,7620,1,10,[[4,"Banco Caracas"]]],
  [699,"club-venezuela",9020,6236,1,7,[[3,"Casa del Marqués de Mijares"],[4,"Club Venezuela"]]],
  [700,"edificio-phelps",9257,6467,0,30,[[6,"Edificio Phelps"]]],
  [701,"teatro-avila",8465,7247,-1,16,[[6,"Teatro Ávila"]]],
  [702,"cine-hollywood",10109,6882,0,14,[[6,"Cine Hollywood"]]],
  [703,"cine-rialto",8825,6862,-1,14,[[5,"Teatro Rialto (Princesa)"],[6,"Cine Rialto"]]],
  [704,"teatro-pimentel",9607,7596,0,12,[[5,"Teatro Pimentel"],[6,"Teatro Coliseo"]]],
  [705,"cine-dorado",10072,8890,0,10,[[5,"Cine El Dorado"]]],
  [706,"teatro-boyaca",10549,8458,2,15,[[6,"Teatro Boyacá"]]],
].map(([numero,id,x,y,cuartos,alto,etapas]) => ({
  numero,id,x,y,cuartos,alto,nace: etapas[0][0], nombre: etapas[0][1],
  nombres: etapas.map(([e,n]) => [e,n,'Reconstrucción aproximada. Consulta la ficha para conocer sus límites.']),
  fuente: 'Planos DCN y fuentes históricas en https://github.com/grunch/caracas/issues/'+numero,
}))

export const MARCAS_SEDES = sedesHistoricas.map(({id,alto,nombres,fuente}) => ({
  id, hito:id, nivel:3, alto, nombres, fuente, dudas:'Posición y volumen aproximados.',
}))

// El acto de marzo no anticipa la vida ni la planta del templo construido.
const templo = sedesHistoricas.find(h => h.numero === 695)
MARCAS_SEDES.push({
  id: 'primera-piedra-el-conde', x: templo.x, y: templo.y, nace: 5, muere: 6, nivel: 3,
  nombre: 'Primera piedra de la sinagoga de El Conde',
  nota: 'La Asociación Israelita de Venezuela colocó la primera piedra el 8 de marzo de 1936. El templo abrió en 1939.',
  fuente: templo.fuente, dudas: 'Solar aproximado de Sur 17.',
})

MARCAS_SEDES.push({
  id: 'templo-vega', hito: 'templo-vega', alto: 8, nivel: 3, nace: 1,
  nombres: [[1, 'Iglesia del pueblo de La Vega', 'Templo colonial de tres naves. Solar aproximado en el margen del plano.'],
    [2, 'Templo parroquial de La Vega', 'Reconstrucciones posteriores a 1812. Volumen esquemático.']],
  fuente: 'https://guiaccs.com/obras/plaza-bolivar-de-la-vega/',
})

MARCAS_SEDES.push({
  id: 'gran-hotel-caracas', hito: 'gran-hotel-caracas', nivel: 3, alto: 9, nace: 3, muere: 6,
  nombres: [[3, 'Gran Hotel', 'En el antiguo local del León de Oro.'], [4, 'Gran Hotel', 'Reconstruido por Juan Rodríguez Cordero en 1909.'], [5, 'Gran Hotel Caracas', 'Nombre adoptado en la reforma de 1921.']],
  fuente: 'https://fundaayc.com/2026/06/17/1909-gran-hotel-caracas/',
})

MARCAS_SEDES.push({
  id: 'waldorf', hito: 'waldorf', nombre: "Hotel Waldorf", nivel: 3, alto: 15, nace: 6,
  fuente: "https://arquitecturapanamericana.com/rehabilitacion-hotel-waldorf/", dudas: "La fachada inicial ocupa el tramo norte del conjunto. La medianera y el fondo son aproximados. La torre y el estacionamiento de la ampliación son posteriores.",
})

MARCAS_SEDES.push({
  id: 'edificio-anauco-residencial', hito: 'edificio-anauco-residencial', nombre: "Edificio Puente Anauco", nivel: 3, alto: 13, nace: 6,
  fuente: "https://arquitecturapanamericana.com/rehabilitacion-hotel-waldorf/", dudas: "Las fuentes sitúan el edificio entre 1940 y 1944. Se estima la profundidad de la parcela en la lámina de conjunto; el local intermedio sigue separado del Waldorf.",
})

MARCAS_SEDES.push({
  id: 'granja-amparito', hito: 'granja-amparito', nombre: 'Granja Amparito (White Hall)', alto: 12, nivel: 3, nace: 5,
  nota: 'Residencia de la familia Phelps. Ubicación probable.', fuente: 'https://fundaayc.com/2018/01/31/1912-granja-amparito/', dudas: 'Solar probable de la avenida Páez. El recorrido La Caracas que conocí sitúa White Hall detrás del museo, y el DCN dibuja una villa en la falda al sur de la intersección con Santander. El edificio de la ladera carece de rótulo. Cotas y orientación del frente interpretativas.',
})

MARCAS_SEDES.push({
  id: 'edificio-veroes', hito: 'edificio-veroes', nombre: "Edificio Veroes", nivel: 3, alto: 21, nace: 6,
  fuente: "https://fundaayc.com/2017/04/17/1940-edificio-veroes/", dudas: "La posición en el ángulo nordeste es interpretativa a partir de la foto, del damero y del plano DCN. La fotografía sustenta los niveles y la curva; el fondo y las alturas se estiman. ICOMOS propone hacia 1935 para el hotel. Aquí se adopta la terminación del edificio publicada por FAC.",
})

MARCAS_SEDES.push({
  // el origen del hito es la línea de fachada: el punto va 2,5 m adentro, sobre la crujía del frente (#979)
  id: 'casas-primeras-letras', hito: 'casas-primeras-letras', x: 9143.1, y: 6362, alto: 5.5, nivel: 3, nace: 1,
  nombres: [[1, 'Casa de los Tovar (n.º 29)', 'Una de las casas del actual conjunto de las Primeras Letras.'],
    [5, 'Casa García Dávila (n.º 29)', 'Reforma de 1919 y ampliación de 1930.']],
  fuente: 'Orlando Marín Castañeda, 2011, capítulo 2.3: https://www.academia.edu/12565798/',
})

MARCAS_SEDES.push(
  { id: 'casa-escofet', hito: 'casa-escofet', x: 9110, y: 6735, nombre: 'Casa de Jaime Escofet', nivel: 3, alto: 9, nace: 4, muere: 5,
    fuente: 'https://mariafsigillo.blogspot.com/2010/09/nuevo-edificio-de-jaime-escofet.html' },
  { id: 'hotel-madrid', hito: 'hotel-madrid', x: 9110, y: 6735, nombre: 'Hotel Madrid', nivel: 3, alto: 15, nace: 5,
    fuente: 'https://mariafsigillo.blogspot.com/2011/07/la-torre.html' },
)
