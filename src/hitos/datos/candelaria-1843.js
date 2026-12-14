import { ANCHO_CAMINO_M, contornoDeEje } from './caminos-1889.js'
import { franjaDeEje } from './tranvias.js'
import { ALTO_SUELO_M, TIERRA } from './trazado-suelo.js'

// Centros de las dos líneas del facsímil de Jesurún calzado. Se detiene antes de la orilla.
export const EJE_CANDELARIA_1843 = [
  [11340, 7175], [11380, 7183], [11420, 7192], [11460, 7200], [11490, 7209], [11510, 7217], [11530, 7224],
]
// Calle norte-sur junto a la w (Alcabala del Valle), hasta el final de las dos fachadas rayadas.
export const EJE_VALLE_1843 = [
  [9742, 9119], [9737, 9160], [9731, 9200], [9726, 9245], [9716, 9318],
]

function acceso(id, nombre, puntos, letra) {
  const marco = { x: puntos[0][0], y: puntos[0][1], eje: [1, 0] }
  return {
    id, nombre, ...marco, nace: 2, muere: 3, transitable: true, planta: [],
    sinArboles: [contornoDeEje(puntos, ANCHO_CAMINO_M / 2)],
    partes: [{ tipo: 'suelo', alto: ALTO_SUELO_M, color: TIERRA,
      triangulos: franjaDeEje(marco, puntos, ANCHO_CAMINO_M) }],
    fuente: `Plano de Jesurún (1843), facsímil Müller & Stapler, NYPL. Letra ${letra}. https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas_(NYPL_b13925947-5382478).tiff`,
    verificar: ['El núcleo de 4 m es una convención gráfica. La letra identifica el puesto, pero no dibuja su edificio.'],
  }
}

export const accesos1843 = [
  acceso('salida-anauco-1843', 'Salida por la Alcabala de Candelaria', EJE_CANDELARIA_1843, 'x'),
  acceso('salida-valle-1843', 'Acceso a la Alcabala del Valle', EJE_VALLE_1843, 'w'),
]
