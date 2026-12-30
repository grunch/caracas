import { afterEach, expect, test, vi } from 'vitest'
import { esperarDetalle } from '../e2e/capturas-referencia-pagina.mjs'

afterEach(() => vi.unstubAllGlobals())

// Como en el visor, `pendientes` solo se pone al día al dibujar: tras mover la cámara conserva
// el valor de la vista anterior hasta el cuadro siguiente.
function paginaConCola(cuadrosDeTrabajo) {
  const cuenta = { pendientes: false }
  let restantes = cuadrosDeTrabajo
  let cuadros = 0
  const pedidos = []
  const dibujar = () => {
    cuadros++
    cuenta.pendientes = --restantes > 0
    for (const f of pedidos.splice(0)) f()
  }
  vi.stubGlobal('window', { lab: { detalleColonial: { cuenta } } })
  vi.stubGlobal('requestAnimationFrame', (f) => { pedidos.push(f); setTimeout(dibujar, 0) })
  return {
    cuenta, cuadros: () => cuadros,
    evaluate: async (f) => f(),
    waitForFunction: async (f) => { while (!f()) await new Promise((r) => requestAnimationFrame(r)) },
  }
}

test('no da por terminado el detalle con el estado de la vista anterior', async () => {
  const pagina = paginaConCola(6)
  await esperarDetalle(pagina)
  expect(pagina.cuadros()).toBeGreaterThanOrEqual(6)
  expect(pagina.cuenta.pendientes).toBe(false)
})
