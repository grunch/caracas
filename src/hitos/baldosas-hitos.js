/**
 * Los hitos, repartidos en baldosas como las casas (src/baldosas.js, specs/10-rendimiento.md). Antes iban todos en
 * una sola malla sin recorte: la GPU recorría el millón largo de triángulos dos veces por cuadro (la escena y el
 * mapa de sombras), aunque se mirara una calle de 1772 donde viven unos pocos (#422, B1).
 *
 * Cada triángulo va a la baldosa de su centro, y dentro de cada baldosa los triángulos van ordenados por su vida
 * (`ordenarPorVida`): así se dibujan solo los tramos que viven en la época que se mira, y three.js saltea las
 * baldosas que quedan fuera de la vista. Los vértices no se copian: todas las baldosas leen los mismos atributos
 * y cada una trae solo sus índices.
 * Lógica pura, sin three.js: corre en el worker de los hitos (src/hitos-pedido.js).
 */
import { LADO_BALDOSA_M, ordenarPorVida } from '../baldosas.js'

// lo que el vértice baja por debajo de su piso: los pies de los muros van medio metro bajo el suelo
// (MARGEN_PIE_M en src/hitos/material.js); el resto sube LEVANTE_M sobre el piso
const BAJO_EL_PISO_M = 0.5
const SOBRE_EL_PISO_M = 0.12

/**
 * La baldosa del centro de un triángulo. A diferencia de las de casas, la rejilla va corrida media baldosa: la
 * baldosa 0,0 tiene la Plaza Bolívar en el medio y no en una esquina. Partida entre cuatro baldosas, la plaza se
 * dibujaba en otro orden, y donde dos piezas suyas están en el mismo plano cambiaba cuál queda encima.
 */
function baldosaDe(posiciones, indices, t, lado) {
  let x = 0, z = 0
  for (let k = 0; k < 3; k++) {
    const v = indices[t * 3 + k]
    x += posiciones[v * 3]
    z += posiciones[v * 3 + 2]
  }
  return [Math.floor(x / 3 / lado + 0.5), Math.floor(z / 3 / lado + 0.5)]
}

/**
 * La esfera de los triángulos de una baldosa tal como están en el mundo con el terreno a 0 (la que después
 * `esferaSobreRelieve` sube al relieve): x y z de sus vértices; en y, de lo que el pie baja bajo el piso a lo
 * más alto. `anclas`: los puntos del terreno de los que toma su altura algún vértice (ancla y apoyo) que caen
 * fuera de esa caja, para medir ahí también el relieve: un hito largo toma la altura de su origen, que puede
 * quedar en otra baldosa. `distancias`: entre qué distancias a la plaza están sus hitos (aHito.x), para la ola.
 */
function esferaDe({ posiciones, anclas: anclasPorVertice, hitos }, indices) {
  let [x0, y0, z0, x1, y1, z1] = [Infinity, -BAJO_EL_PISO_M, Infinity, -Infinity, SOBRE_EL_PISO_M, -Infinity]
  let [distMin, distMax] = [Infinity, -Infinity]
  const vistos = new Set()
  for (const v of indices) {
    if (vistos.has(v)) continue
    vistos.add(v)
    const dist = hitos[v * 4]
    if (dist < distMin) distMin = dist
    if (dist > distMax) distMax = dist
    const [x, y, z] = [posiciones[v * 3], posiciones[v * 3 + 1], posiciones[v * 3 + 2]]
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (z < z0) z0 = z
    if (z > z1) z1 = z
    if (y - BAJO_EL_PISO_M < y0) y0 = y - BAJO_EL_PISO_M
    if (y + SOBRE_EL_PISO_M > y1) y1 = y + SOBRE_EL_PISO_M
  }
  const fuera = new Map()
  for (const v of vistos) {
    for (const k of [0, 2]) {
      const [x, z] = [anclasPorVertice[v * 4 + k], anclasPorVertice[v * 4 + k + 1]]
      if (x >= x0 && x <= x1 && z >= z0 && z <= z1) continue
      fuera.set(`${x},${z}`, [x, z])
    }
  }
  const centro = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]
  return { esfera: { centro, radio: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, anclas: [...fuera.values()], distancias: [distMin, distMax] }
}

/**
 * Reparte los triángulos de los hitos (los arrays de construirHitos) en baldosas de `lado` metros. Devuelve
 * `indices`: todos los índices de nuevo, baldosa tras baldosa y, dentro de cada una, por vida; y `baldosas`:
 * [{ id, desde, cuantos, tramos, esfera, anclas, distancias }], las más cercanas a la plaza primero, con `desde` y `cuantos`
 * en ese arreglo y los tramos de cada una (`rangosVivos`) contados desde su `desde`.
 */
export function repartirHitosEnBaldosas(datos, lado = LADO_BALDOSA_M) {
  const { posiciones, vidas, indices } = datos
  const porClave = new Map()
  for (let t = 0; t < indices.length / 3; t++) {
    const [i, j] = baldosaDe(posiciones, indices, t, lado)
    const clave = `${i},${j}`
    const b = porClave.get(clave)
    if (b) b.triangulos.push(t); else porClave.set(clave, { id: clave, i, j, triangulos: [t] })
  }
  const lejania = (b) => Math.hypot(b.i * lado, b.j * lado)
  const ordenadas = [...porClave.values()].sort((a, b) => lejania(a) - lejania(b) || a.i - b.i || a.j - b.j)
  const todos = new indices.constructor(indices.length)
  let desde = 0
  const baldosas = ordenadas.map(({ id, triangulos }) => {
    const propios = new indices.constructor(triangulos.length * 3)
    triangulos.forEach((t, k) => propios.set(indices.subarray(t * 3, t * 3 + 3), k * 3))
    const { indices: ordenados, tramos } = ordenarPorVida(propios, vidas)
    todos.set(ordenados, desde)
    const baldosa = { id, desde, cuantos: ordenados.length, tramos, ...esferaDe(datos, ordenados) }
    desde += ordenados.length
    return baldosa
  })
  return { indices: todos, baldosas }
}

/**
 * Entre qué épocas se mira una baldosa cuyos hitos están entre `distMin` y `distMax` metros de la plaza: espejo
 * de epocaAqui() del shader (src/shader/epocas.js). Mientras la ola de una época a otra pasa por la baldosa, las
 * dos; antes de que llegue, la de partida; ya pasada, la de llegada.
 */
export function epocasDeBaldosa({ de, a, ola, ancho }, distMin, distMax) {
  if (ola - distMax >= ancho) return [a, a]
  if (ola - distMin <= 0) return [de, de]
  return [de, a]
}
