// node tools/rendimiento/paseo.mjs — diez minutos de trayectos a 30 Hz.
// Repetir cada encuentro lejos de la zona de cruce. Cada fila da posición
// lateral, posición longitudinal de inicio y velocidad en metros por segundo.
import assert from 'node:assert/strict'
import { evitarCruces } from '../../src/graficos/personas/vecinos.js'

const casos = {
  estrecho: [[0,-6,1], [0,6,-1]],
  opuesto: [[0,-7,1.2], [0,7,-1.15]],
  pareja: [[0,-7,1.5], [0,-4,1]],
  grupo: [[0,-7,1.1], [0,0,0], [0,1.3,0], [0,2.6,0]],
}
for (const [nombre, filas] of Object.entries(casos)) {
  const limite = nombre === 'estrecho' ? .34 : 1
  const libre = x => Math.abs(x) <= limite
  const crear = () => filas.map((f,k) => ({ tipo:'persona', largo:f[2] ? 16 : 0, k }))
  const a = crear(), b = crear()
  let solapes = 0, atascos = 0, minimo = Infinity, coste = 0
  const cuadros = 600 * 30
  for (let i = 0; i < cuadros; i++) {
    const t = i / 30
    const vistas = actores => filas.map(([x,z,v],k) => ({
      a:actores[k], x, z:z + v * (t % 12), giro:v < 0 ? Math.PI : 0, pose:{},
    }))
    const lista = vistas(a), otra = vistas(b).reverse()
    const inicio = performance.now()
    evitarCruces(lista,libre,t)
    coste += performance.now() - inicio
    evitarCruces(otra,libre,t)
    otra.reverse()
    for (const [j,v] of lista.entries()) {
      assert(libre(v.x) && v.x === otra[j].x && v.z === otra[j].z)
      const [,z,vel] = filas[j]
      if (vel && Math.abs(v.z - z - vel * (t % 12)) > .001) atascos++
      for (let k = 0; k < j; k++) {
        const d = Math.hypot(v.x - lista[k].x,v.z - lista[k].z)
        minimo = Math.min(minimo,d)
        if (d < .5) solapes++
      }
    }
  }
  console.log(nombre, 'mínimo', minimo.toFixed(3), 'm, solapes', solapes,
    'retrasos', atascos, 'µs/cuadro', (coste*1000/cuadros).toFixed(2))
  assert.equal(solapes + atascos,0)
}
