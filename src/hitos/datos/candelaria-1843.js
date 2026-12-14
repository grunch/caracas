import { ANCHO_CAMINO_M, contornoDeEje } from './caminos-1889.js'
import { franjaDeEje } from './tranvias.js'
import { ALTO_SUELO_M, TIERRA } from './trazado-suelo.js'

// Centros de las dos líneas del facsímil de Jesurún calzado. Se detiene antes de la orilla.
export const EJE_CANDELARIA_1843 = [
  [11340, 7175], [11380, 7183], [11420, 7192], [11460, 7200], [11490, 7209], [11510, 7217], [11530, 7224],
]
const marco = { x: 11420, y: 7192, eje: [1, 0] }

export const salidaAnauco1843 = {
  id: 'salida-anauco-1843', nombre: 'Salida por la Alcabala de Candelaria', ...marco,
  nace: 2, muere: 3, transitable: true, planta: [],
  sinArboles: [contornoDeEje(EJE_CANDELARIA_1843, ANCHO_CAMINO_M / 2)],
  partes: [{ tipo: 'suelo', alto: ALTO_SUELO_M, color: TIERRA,
    triangulos: franjaDeEje(marco, EJE_CANDELARIA_1843, ANCHO_CAMINO_M) }],
  fuente: 'Plano de Jesurún (1843), facsímil Müller & Stapler, NYPL. Letras x y f. https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas_(NYPL_b13925947-5382478).tiff',
  verificar: ['El núcleo de 4 m es una convención gráfica. La letra x identifica el puesto, pero no dibuja su edificio.'],
}
