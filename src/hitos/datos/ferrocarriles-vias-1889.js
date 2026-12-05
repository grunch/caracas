/**
 * Las vías de ferrocarril que el plano de Mestre de 1889 dibuja fuera de los patios (#273), en píxeles del mosaico de
 * 1936: «la-guaira» (al noroeste, hacia La Guaira), «gran-ferrocarril» (del patio de Caño Amarillo al túnel de El
 * Calvario y, desde su boca sur, por El Guarataro hacia Antímano: dos vías, una a cada lado del túnel), «central» (al
 * este, hacia Petare) y «el-valle» (de la estación del Ferrocarril del Valle, junto al Puente de Hierro). Las escribe
 * tools/geo/ferrocarriles_1889.py, que sigue el trazo ajedrezado del plano calzado entre guías leídas a mano (método y
 * guías: docs/ferrocarriles-georreferencia.json, «lineas1889»). No le agregues comentarios dentro del bloque: el script
 * lo reescribe y tools/geo/ferrocarriles_manzanas.py lo lee como JSON.
 */
const LECTURAS = {
  "la-guaira": [
    [[6948,5900],[6919,5894],[6894,5880],[6874,5874],[6849,5861],[6764,5841],[6739,5832],[6575,5790],[6514,5772],[6485,5765],[6478,5767]]
  ],
  "gran-ferrocarril": [
    [[6780,6760],[6780,6773],[6783,6785],[6788,6795],[6808,6818],[6813,6826],[6815,6834],[6819,6860],[6831,6891],[6854,6928],[6888,6970],[6890,6975]],
    [[7135,7276],[7144,7286],[7150,7296],[7158,7330],[7161,7367],[7157,7405],[7153,7416],[7142,7437],[7134,7469],[7130,7478],[7107,7513],[7094,7526],[7079,7546],[7066,7555],[7053,7559],[7042,7566],[7021,7583],[7004,7591],[6986,7603],[6961,7610],[6933,7629],[6910,7636],[6892,7645],[6872,7651],[6858,7658],[6836,7666],[6818,7675],[6798,7681],[6781,7690],[6762,7697],[6746,7708],[6727,7718],[6702,7739],[6695,7747],[6679,7769],[6669,7788],[6658,7802],[6648,7819],[6636,7833],[6603,7881],[6579,7898],[6563,7916],[6529,7941],[6512,7948],[6492,7954],[6479,7956],[6455,7956],[6435,7954],[6308,7933],[6273,7929],[6224,7927],[6185,7932],[6151,7943],[6125,7958],[6047,8016],[6017,8040],[6001,8050],[5983,8056],[5959,8067],[5946,8070],[5911,8075],[5862,8073],[5855,8075]]
  ],
  "central": [
    [[13950,7678],[13956,7681],[13978,7678],[14001,7681],[14317,7742]]
  ],
  "el-valle": [
    [[9295,9662],[9284,9716],[9278,9758],[9272,9778],[9266,9810],[9248,9922],[9243,9934],[9232,9954],[9223,9977],[9198,10002],[9187,10008],[9169,10012],[9118,10018],[9000,10026],[8938,10033],[8797,10044],[8784,10044],[8778,10042]]
  ]
} // fin de las lecturas

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/** Por línea, la lista de vías: cada una [[x, y], …] en píxeles del mosaico. */
export const VIAS_1889 = congelar(LECTURAS)
