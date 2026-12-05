/**
 * Las vías de ferrocarril que el plano de Razetti de 1911 dibuja fuera de los patios (#273), en píxeles del mosaico de
 * 1936: «la-guaira» (al noroeste y al oeste, por debajo de Agua Salud, hacia Catia y La Guaira), «gran-ferrocarril» (tres
 * vías: del patio de la Estación Caracas a la boca norte del túnel de El Calvario; de la boca sur por Luzón y Pueblo Nuevo
 * hasta el patio de Palo Grande; y de Palo Grande al suroeste, hacia Antímano) y «central» (del este de la estación hacia
 * Petare). Las escribe tools/geo/ferrocarriles_1911.py, que sigue el signo «Ferrocarriles» del plano calzado entre guías
 * leídas a mano (método y guías: docs/ferrocarriles-georreferencia.json, «lineas1911»). No le agregues comentarios dentro
 * del bloque: el script lo reescribe y tools/geo/ferrocarriles_manzanas.py lo lee como JSON.
 */
const LECTURAS = {
  "la-guaira": [
    [[7085,5900],[7079,5899],[7074,5892],[7062,5868],[7053,5855],[7011,5813],[6988,5795],[6961,5779],[6937,5768],[6890,5748],[6768,5727],[6715,5716],[6603,5698],[6565,5687],[6550,5679],[6524,5660],[6468,5612],[6414,5580],[6297,5530],[6220,5491],[6040,5411],[5975,5390],[5858,5363],[5696,5332],[5645,5318],[5582,5311],[5516,5299],[5495,5297],[5472,5292],[5439,5291],[5414,5284],[5400,5282],[5328,5274],[5295,5274],[5251,5277],[5175,5295],[5138,5300],[5087,5299],[5023,5290],[4967,5291],[4915,5299],[4853,5313],[4814,5323],[4790,5332],[4785,5330]]
  ],
  "gran-ferrocarril": [
    [[6887,6750],[6884,6750],[6881,6754],[6878,6764],[6876,6777],[6876,6820],[6880,6850]],
    [[7045,7378],[7046,7414],[7043,7450],[7030,7493],[7010,7527],[6977,7562],[6960,7577],[6923,7601],[6879,7624],[6848,7647],[6800,7693],[6790,7705],[6781,7719],[6765,7750],[6757,7771],[6713,7898],[6671,8028],[6656,8061],[6638,8091],[6621,8109],[6609,8120],[6593,8130],[6574,8140],[6544,8146],[6437,8154],[6372,8165],[6359,8170],[6338,8182],[6304,8203],[6291,8213],[6267,8237],[6254,8254],[6235,8289],[6214,8335],[6198,8383],[6184,8453],[6174,8484],[6166,8503],[6147,8534],[6134,8551],[6092,8587],[6052,8604],[6030,8610],[6007,8613],[5969,8613],[5950,8611],[5661,8553],[5627,8547],[5564,8533],[5523,8526],[5471,8525],[5444,8527],[5392,8527],[5316,8532],[5303,8532],[5300,8530]],
    [[4300,8845],[4297,8843],[4293,8843],[4278,8848],[4147,8918],[4065,8958],[4017,8987],[3735,9187],[3603,9278],[3571,9296],[3541,9320],[3352,9447],[3005,9689],[2959,9721],[2955,9722]]
  ],
  "central": [
    [[13690,7766],[13803,7779],[13877,7790],[13895,7789],[13902,7789],[13925,7798],[14069,7835],[14205,7873],[14234,7879],[14276,7891],[14286,7893],[14290,7892]]
  ]
} // fin de las lecturas

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/** Por línea, la lista de vías: cada una [[x, y], …] en píxeles del mosaico. */
export const VIAS_1911 = congelar(LECTURAS)
