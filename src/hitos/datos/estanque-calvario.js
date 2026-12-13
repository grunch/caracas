/**
 * El estanque del acueducto en El Calvario (#596): el depósito de distribución del acueducto de Macarao en la ladera
 * oeste del cerro, con la huella que dibuja cada plano, primero abierto y después cubierto (#635).
 * La losa de suelo sigue el terreno. Su espesor gráfico evita que el relieve la tape y no mide la obra real.
 *
 * Cada época lleva el contorno de su plano (tools/geo/estanque_calvario.py, src/hitos/datos/estanque-calvario-trazado.js):
 * 1889 (Mestre, «Estanque») y 1911 (Razetti, «ESTANQUE», letra B) leídos a ojo y llevados al mosaico con el calce
 * local del cerro que usa el paseo; 1936 (DCN) por su azul; 1946 (DCN) leído a ojo. Los cuatro contornos no son el
 * mismo: no se copia uno a otra época. Las cifras y los residuos, en docs/estanque-calvario-georreferencia.json.
 */
import { ALTO_SUELO_M, sueloDeCapa } from './trazado-suelo.js'
import { ESTANQUE_1889, ESTANQUE_1911, ESTANQUE_1936, ESTANQUE_1946 } from './estanque-calvario-trazado.js'
import { MARCO_PASEO } from './calvario-paseo.js'

const P89 = 'plano de Mestre de 1889 (fuentes/mapas/1889-bnf-mestre, https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P11 = 'plano de Razetti de 1911 (fuentes/mapas/1911-princeton-plano-de-caracas-razetti, https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P36 = 'plano DCN de 1936 (el escaneo base, https://archive.org/details/WCWdb_18053)'
const P46 = 'plano DCN de 1946 (fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn, https://archive.org/details/WCWdb_18051)'
const MOLINA = 'Luis Enrique Molina, «Arqueología de un suburbio de Caracas, Venezuela», Anales del Museo de América 18 (2010), pp. 124-147: https://dialnet.unirioja.es/descarga/articulo/3792929.pdf'

/** El agua del estanque: AGUA_CLARA del valle (src/shader/valle.js, 120, 142, 136), el agua que pinta el sitio. */
export const AGUA_ESTANQUE = 0x788e88
// Tono neutro provisional. Las fuentes identifican el material, pero no su acabado.
export const CONCRETO_ESTANQUE = 0xc4bfb3

/** Los vértices de un anillo plano [x0, y0, x1, y1…] como pares [x, y]. */
const pares = (anillo) => Array.from({ length: anillo.length / 2 }, (_, i) => [anillo[2 * i], anillo[2 * i + 1]])

/** Cada época con su contorno: [nace, muere, polígonos] (muere 0: sigue hasta la última época). */
export const ETAPAS_ESTANQUE = Object.freeze([
  [3, 4, ESTANQUE_1889], [4, 5, ESTANQUE_1911], [5, 6, ESTANQUE_1936], [6, 0, ESTANQUE_1946],
])

export const estanqueCalvario = Object.freeze({
  // nace con el plano de 1889: el acueducto de Macarao funciona desde 1876 (Molina), pero ningún plano anterior al de
  // 1889 lo dibuja, y el de 1843 es anterior a la obra
  id: 'estanque-calvario', nombre: 'Estanque del acueducto en El Calvario', ...MARCO_PASEO, nace: 3, muere: 0,
  // La cubierta tampoco habilita un paso público ni retira manzanas (el contorno ya viene sin las de cada época ni el paseo)
  planta: [],
  // ningún árbol con el tronco en el depósito, solo en las épocas de cada contorno
  sinArbolesPorEpoca: ETAPAS_ESTANQUE.flatMap(([nace, muere, capa]) => capa.map(([contorno]) => ({ nace, muere, poligono: pares(contorno) }))),
  partes: ETAPAS_ESTANQUE.map(([nace, muere, contorno]) => {
    const cubierto = nace >= 5 // 1936 es el primer corte posterior a la obra de 1919–1921
    const color = cubierto ? CONCRETO_ESTANQUE : AGUA_ESTANQUE
    // Margen gráfico para que la pendiente no atraviese la losa en el codo de la V.
    const alto = cubierto ? 0.8 : ALTO_SUELO_M
    return { capa: cubierto ? 'cubierta' : 'agua', ...sueloDeCapa(MARCO_PASEO, contorno, { nace, muere, alto, color }) }
  }),
  fuente: `${P89} (rótulo «Estanque»: un depósito en V con el agua en líneas azules, en la ladera oeste, y un canal que sigue al suroeste); ${P11} (rótulo «ESTANQUE» y letra B: el mismo depósito en V, más largo hacia el oeste); ${P36} (el depósito en V en líneas azules, sin rótulo); ${P46} (el mismo, con borde gris); ${MOLINA} (p. 134: «en 1873 se inicia y en 1876 se pone en funcionamiento el Acueducto de Macarao, cuyo estanque de distribución se emplaza en el cerro El Calvario»; p. 143, fig. 9: foto de hacia 1878 con el estanque ya construido); Memoria del Ministerio de Obras Públicas de 1876, citada por https://www.rioguaire.org/lt-1812-1875 (en 1875 las aguas del acueducto Guzmán Blanco sirvieron al riego del paseo y «para los trabajos de mampostería del gran Estanque»). Cubierta de concreto armado de 1919–1921 según Hernández Mantellini, p. 102, y Figueroa, Élite (1935). Enlaces en docs/abastecimiento-agua.md`,
  verificar: [
    'La cubierta está documentada en 1935 y se supone que seguía en 1946. Su altura, perímetro exacto y acabado se desconocen. Los contornos son los del depósito en los planos.',
    'Los contornos de 1889, 1911 y 1946 son lecturas a ojo con una rejilla de 10 m; el de 1936 sale del azul del plano. Los de 1889 y 1911 se llevan al mosaico con el calce local del cerro (el del paseo): la punta este del estanque es uno de sus cuatro puntos, con residuo de 3,3 m en 1889 y 0,7 m en 1911, pero dejando ese punto fuera el calce yerra 15 m en 1889 y 108 m en 1911.',
    'El de 1946 cae unos 10 m al norte del de 1936 en el brazo oeste: el plano de 1946 se calza sin calce local (RMS 2,1 m en toda la ciudad) y no se sabe si es el dibujo o el calce.',
    'Los cuatro planos dibujan formas distintas: en 1889, un brazo oeste corto en gancho y uno suroeste largo; desde 1911, un brazo oeste largo. No se sabe si el estanque se amplió entre 1889 y 1911 o si es el dibujo.',
    'No se modelan la profundidad, el nivel del agua, los muros de mampostería ni las conducciones: ninguna fuente leída los mide. La superficie sigue el terreno actual.',
  ],
})

export const estanques = Object.freeze([estanqueCalvario])
