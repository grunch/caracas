import assert from 'node:assert/strict'

export function verificarCiclo(inicio, vuelta, valle) {
  for (const m of [inicio, vuelta, valle]) {
    assert.deepEqual([...m.filas].sort((a, b) => a - b), m.filas.map((_, i) => i), 'filas de pose')
    assert(m.filas.length <= m.nivel * 6)
    assert(m.bytes >= 0 && m.bytes <= [0, 2, 6][m.nivel] * 2 ** 20)
  }
  assert(inicio.aPie && vuelta.aPie, 'modo a pie durante el cambio de época')
  assert.equal(valle.aPie, false, 'salida al mapa')
  assert.deepEqual(valle.posicion, [0, 0, 2500, 0, 1], 'cámara del mapa al volver al valle')
  assert.deepEqual(vuelta.posicion, inicio.posicion, 'posición y rumbo durante el cambio de época')
  assert.equal(valle.nivel, 0)
}

const recursos = ['geometrias', 'texturas']

// Los modelos diferidos pueden terminar de cargar varias vueltas después
// de abrir el visor. Solo comparar salidas con la misma cámara del valle.
export function referenciaEstable(salidas) {
  return salidas.length >= 3 && salidas.slice(-3).every(m => m.pendientes === 0) && recursos.every(clave => {
    const ultimo = salidas.at(-1)[clave]
    return Number.isFinite(ultimo) && salidas.slice(-3).every(m => m[clave] === ultimo)
  })
}

export function comprobarSerie(salidas, referencia) {
  assert.equal(salidas.length, 10)
  assert(salidas.every(m => m.pendientes === 0), 'baldosas pendientes en el valle')
  for (const clave of recursos) {
    for (const m of salidas) {
      assert(Number.isFinite(m[clave]) && m[clave] <= referencia[clave], clave + ' en el valle')
    }
  }
}
