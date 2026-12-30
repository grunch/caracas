import { expect, test, vi } from 'vitest'
import { crearRecursosZona } from '../../src/graficos/recursos-zona.js'

const ficha = { id: 'banco', red: 256, memoria: 1024, fuente: 'modelo propio', sustituto: 'banco-base', nivel: 'medio', radio: 60 }
const manifiesto = { version: 1, piezas: [ficha, { ...ficha, id: 'copa', nivel: 'alto' }] }
const visita = { nivel: 'alto', epoca: 4 }
const pieza = () => ({ liberar: vi.fn() })
function preparar(opciones = {}) {
  const pendientes = []
  const cargar = vi.fn((f, signal) => new Promise((ok, fallo) => pendientes.push({ ok, fallo, signal, f })))
  const gestor = crearRecursosZona({ manifiesto, cargar, memoria: 4096, concurrencia: 1, ...opciones })
  gestor.visita(visita)
  return { gestor, pendientes, cargar }
}

test('la versión, tamaños y procedencia se comprueban antes de pedir', () => {
  for (const cambio of [{ red: -1 }, { fuente: '' }, { memoria: NaN }, { sustituto: '' }, { nivel: 'auto' }]) {
    expect(() => preparar({ manifiesto: { version: 1, piezas: [{ ...ficha, ...cambio }] } })).toThrow()
  }
  expect(() => preparar({ manifiesto: { ...manifiesto, version: 2 } })).toThrow()
  expect(() => preparar({ manifiesto: { version: 1, piezas: [ficha, ficha] } })).toThrow()
})

test('Bajo, ahorro automático, lejanía o exceso de presupuesto mantienen la base', () => {
  for (const ajustes of [{ nivel: 'bajo' }, { ahorrarDatos: true }, { nivel: 'medio' }]) {
    const { gestor, cargar } = preparar()
    gestor.visita({ ...visita, ...ajustes })
    expect(gestor.pedir('copa', 8)).toBeNull()
    expect(cargar).not.toHaveBeenCalled()
  }
  const { gestor } = preparar({ memoria: 1024 })
  expect(gestor.pedir('banco', 70)).toBeNull()
  gestor.visita({ ...visita, ahorrarDatos: true, explicito: true })
  expect(gestor.pedir('banco', 10)).not.toBeNull()
  expect(gestor.pedir('copa', 10)).toBeNull()
  gestor.liberar()
  const grande = { ...ficha, red: 2 ** 21 + 1 }
  const otro = preparar({ manifiesto: { version: 1, piezas: [grande] } }).gestor
  otro.visita({ ...visita, nivel: 'medio' })
  expect(otro.pedir('banco', 1)).toBeNull()
})

test('dos consumidores comparten la carga, la cola respeta el cupo y la última salida libera', async () => {
  const { gestor, pendientes, cargar } = preparar()
  const a = gestor.pedir('banco', 0), b = gestor.pedir('banco', 2), c = gestor.pedir('copa', 3)
  expect(cargar).toHaveBeenCalledTimes(1)
  expect(a.actual()).toBeNull()
  a.soltar()
  a.soltar()
  expect(pendientes[0].signal.aborted).toBe(false)
  const banco = pieza()
  pendientes[0].ok(banco)
  await b.listo
  expect(b.actual()).toBe(banco)
  expect(a.actual()).toBeNull()
  expect(cargar).toHaveBeenCalledTimes(2)
  expect(gestor.estado()).toMatchObject({ memoria: 2048, referencias: 2, red: 512 })
  b.soltar()
  expect(banco.liberar).toHaveBeenCalledOnce()
  c.soltar()
  expect(pendientes[1].signal.aborted).toBe(true)
})

test('si cambia el año se descarta la respuesta tardía y nunca se borra su reemplazo', async () => {
  const { gestor, pendientes } = preparar({ concurrencia: 2 })
  const viejo = gestor.pedir('banco', 1)
  gestor.visita({ ...visita, epoca: 5 })
  expect(pendientes[0].signal.aborted).toBe(true)
  const nuevo = gestor.pedir('banco', 1)
  const recurso = pieza(), tardio = pieza()
  pendientes[1].ok(recurso)
  await nuevo.listo
  pendientes[0].ok(tardio)
  await viejo.listo
  expect(tardio.liberar).toHaveBeenCalledOnce()
  expect(viejo.actual()).toBeNull()
  expect(nuevo.actual()).toBe(recurso)
  gestor.liberar()
  expect(recurso.liberar).toHaveBeenCalledOnce()
})

test('un 404 permite reintentar y diez vueltas terminan sin retenciones', async () => {
  const { gestor, pendientes } = preparar()
  const fallo = gestor.pedir('banco', 0)
  pendientes[0].fallo(new Error('404'))
  await fallo.listo
  expect(fallo.actual()).toBeNull()
  for (let vuelta = 1; vuelta <= 10; vuelta++) {
    const ref = gestor.pedir('banco', 0), recurso = pieza()
    pendientes[vuelta].ok(recurso)
    await ref.listo
    expect(ref.actual()).toBe(recurso)
    ref.soltar()
    expect(gestor.estado()).toMatchObject({ memoria: 0, referencias: 0, activos: 0, enCola: 0 })
    expect(recurso.liberar).toHaveBeenCalledOnce()
  }
})
