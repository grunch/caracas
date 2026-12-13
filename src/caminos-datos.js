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
