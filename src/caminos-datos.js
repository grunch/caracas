/**
 * Marcas de los caminos de salida que el plano de Mestre de 1889 dibuja fuera de la ciudad (#270). Mismo formato que
 * src/marcas-datos.js; la franja de cada camino es el hito de suelo `caminos-1889` (src/hitos/datos/caminos-1889.js)
 * y las fichas van en src/caminos-fichas.js. Son `obra-vial`: la marca nombra la vía y su punto va sobre ella, en un
 * vértice del eje de su franja (no se importa el hito: las marcas viajan sin los datos de los hitos;
 * tests/unit/caminos-1889.test.js comprueba que el punto es un vértice del eje).
 */
const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre)'

export const MARCAS_CAMINOS = Object.freeze([
  { id: 'camino-viejo-la-guaira', clase: 'obra-vial', x: 7720, y: 3700, nace: 3, muere: 4, nivel: 3,
    nombres: [[3, 'Camino viejo de La Guaira', 'El camino de recuas colonial, que el plano de 1889 dibuja bajando del norte a La Pastora.']],
    fuente: `${P89} (rótulo «Camino viejo de la Guaira» a lo largo del doble trazo); docs/caminos-avenidas-evidencia.md`,
    dudas: 'El eje lleva el error del calce de 1889 (p90 13 m), mayor al norte de La Pastora, donde el plano no tiene casas que lo amarren. El ancho no es una medida.' },
  { id: 'camino-de-petare', clase: 'obra-vial', x: 14410, y: 8043.3, nace: 3, muere: 4, nivel: 3,
    nombres: [[3, 'Camino de Petare', 'La salida al este de la ciudad, hacia Sabana Grande y Petare.']],
    fuente: `${P89} (rótulo «Camino de Petare» donde termina el doble trazo); docs/caminos-avenidas-evidencia.md`,
    dudas: 'Que sea el «Camino de Sabana Grande» de la leyenda de 1843 es una inferencia por el rumbo: ninguno de los dos planos se comparó tramo a tramo. El ancho no es una medida.' },
])

/**
 * Las marcas de los caminos de Catia y de Sabana Grande que el plano de Jesurún de 1843 dibuja fuera de la ciudad
 * (#270): obra vial, cada una sobre un vértice del eje de su franja (src/hitos/datos/caminos-1843.js; tests/unit/caminos-1843.test.js lo comprueba).
 */
export const MARCAS_CAMINOS_1843 = Object.freeze([
  { id: 'camino-de-catia-1843', clase: 'obra-vial', x: 6883.6, y: 5480.3, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Camino de Catia', 'El punteado que sale del signo ȝ̃ de la leyenda de 1843 y baja al sureste, hacia la ciudad.']],
    fuente: 'leyenda del plano de Jesurún de 1843 (ȝ̃ «id. de Catia»), signo de lectura dudosa (specs/auditoria-1843/leyenda.json); el signo y su punteado en el dibujo (fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler); docs/caminos-1843.md',
    dudas: 'La leyenda da el signo como de lectura dudosa. El eje lleva el error del calce de 1843 (p90 18 m), mayor fuera de la ciudad. El plano dibuja una sola línea punteada: el ancho no es una medida.' },
  { id: 'camino-de-la-vega-1843', clase: 'obra-vial', x: 6475.8, y: 8454, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Camino de La Vega', 'El camino que sale de San Juan al oeste-suroeste, hacia la + de la leyenda de 1843.']],
    fuente: 'leyenda del plano de Jesurún de 1843 (+ «id. de la Vega»); docs/caminos-1843.md',
    dudas: 'Solo el tramo dentro del recorte calzado. El ancho no es una medida.' },
  { id: 'camino-de-sabana-grande-1843', clase: 'obra-vial', x: 12058.2, y: 7338.5, nace: 2, muere: 3, nivel: 3,
    nombres: [[2, 'Camino de Sabana Grande', 'El camino que sale al este por el puente de Anauco, junto a la letra y de la leyenda de 1843.']],
    fuente: 'leyenda del plano de Jesurún de 1843 (y «Camino de Sabana Grande») (specs/auditoria-1843/leyenda.json); la y y el camino de dos líneas que sale del puente de Anauco (f) en el dibujo (fuentes/mapas/1843-nypl-jesurun-facsimil-muller-stapler); el mismo camino en el plano de Mestre de 1889 calzado; docs/caminos-1843.md',
    dudas: 'Fuera del recorte calzado del plano de 1843: el eje es una extrapolación del calce, que el plano de 1889 confirma a menos de 18 m. El ancho no es una medida.' },
])

// El rótulo designa un lugar. La x de Jesurún y la esquina posterior tienen posiciones distintas.
export const MARCAS_ALCABALAS = [
  ['candelaria-1843',11420,7160,2,3,[[2,'Alcabala de Candelaria']]],
  ['candelaria',11310,7151,3,0,[[3,'Alcabala']]],
  ['sur',9745,9120,3,0,[[3,'Alcabala Sur'],[4,'Alcabala'],[5,'Alcabala Vieja'],[6,'Alcabala']]],
  ['vega',5480,8980,4,0,[[4,'Alcabala Palo Grande'],[5,'Alcabala']]],
].map(([id,x,y,nace,muere,nombres])=>({
  id:'alcabala-'+id,x,y,nace,muere,clase:'sector',nivel:3,
  nombres:nombres.map(([e,n])=>[e,n,e===2?'Letra x en el camino de salida.':'Nombre de lugar.']),
  fuente:nace===2?'leyenda del plano de Jesurún de 1843 (x «Alcabala de Candelaria»)':'Mestre, Razetti y DCN. docs/caminos-avenidas-evidencia.md',
  dudas:'Posición aproximada. Los nombres no acreditan un edificio ni la continuidad del cobro.'
}))

// Las fechas apuntan al primer corte con ese rótulo. La travesía de 1911 no llevaba aún el nombre San Martín.
export const MARCAS_AVENIDAS = [
  ['sucre-catia',3200,4602,'Avenida Sucre (Catia)','Desde la plaza de Catia hacia Agua Salud. En el plano de 1936 mide 9 m junto a la plaza y 12 m al este.'],
  ['espana-catia',1887,5530,'Avenida España','Eje de Nueva Caracas entre las plazas de Catia y Pérez Bonalde. En 1946 el damero conserva las calles y gana casas.'],
  ['san-martin',5000,9182,'Avenida San Martín','Desde Alcabala hacia el suroeste. En 1911 por aquí pasa el tranvía. En 1936 la calle mide 13,5 m de Alcabala al Instituto Luis Razetti, 12 m frente a él y 11 m al oeste de la plazoleta.'],
].map(([id,x,y,nombre,nota])=>({
  id:'avenida-'+id,clase:'obra-vial',x,y,nombre,nota,nace:5,nivel:3,
  fuente:'DCN, hojas de 1936 y 1946. docs/caminos-avenidas-evidencia.md',
  dudas:'La sección es local y estimada. Los ensanches de los años cincuenta quedan fuera de estas épocas.',
}))
