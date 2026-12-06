// Generado por tools/geo/estanque_calvario.py: no editar a mano. El estanque del acueducto en El Calvario en
// los planos de 1889, 1911, 1936 y 1946 (#596), en píxeles del mosaico de 1936: cada polígono como
// [contorno, ...huecos], cada anillo plano [x0, y0, x1, y1…]. En el archivo, cada vértice va como diferencia
// con el anterior; ESTANQUE_<año> los trae ya en píxeles. Método y cifras en docs/estanque-calvario-georreferencia.json.
const absolutos = (anillo) => {
  const s = [...anillo]
  for (let i = 2; i < s.length; i++) s[i] += s[i - 2]
  return s
}
const capa = (poligonos) => Object.freeze(poligonos.map((p) => Object.freeze(p.map(absolutos))))
export const ESTANQUE_1889 = capa([[[6763,7272,77,5,13,15,-22,28,-143,99,7,7,171,-119,51,-31,39,-20,-23,-21,-24,11,-47,11,-94,-30,-20,5,-6,11,3,14]]])
export const ESTANQUE_1911 = capa([[[6537,7304,84,5,88,-48,173,8,6,20,-46,45,-56,42,3,17,64,-42,102,-100,4,-13,-16,-11,-51,20,-184,-8,-93,49,-79,-8,-60,21,1,31]]])
export const ESTANQUE_1936 = capa([[[6881,7310,7,-2,72,-44,2,-6,-4,-18,-85,10,-46,-20,-60,-34,-13,0,-24,6,-24,9,-2,8,-14,-1,-25,14,-29,24,-9,2,-18,-6,-32,-16,-19,-2,-32,8,-42,20,4,14,6,2,70,-28,9,2,46,26,11,0,85,-50,44,-12,104,52,21,13,0,4,-4,7,-75,40,-51,38,-4,4,8,12]]])
export const ESTANQUE_1946 = capa([[[6572,7216,-72,18,5,18,70,-22,65,25,114,-59,26,-1,20,5,102,58,-148,100,8,12,218,-128,-5,-22,-77,25,-98,-55,-25,-9,-69,30,-2,8,-13,-1,-51,22]]])
