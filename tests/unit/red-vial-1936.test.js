import { expect, test } from 'vitest'
import { fuentesDePlanos, registroDelProyecto } from '../../tools/red-vial.mjs'
import { redDeEpoca } from '../../tools/red-vial-lib.mjs'
import { importarEjes, auditarExtremos } from '../../tools/red-vial-1936.mjs'

const ejes = [[[10, 20], [16, 20]], [[16, 20], [16, 25], [20, 30]]]
const datos = { año: 1936, m_por_px: .5, tramos: 2, puntos: 5, tramos_sha256: 'a'.repeat(64), nucleo_m: 4, ejes }

test('los núcleos aportan candidatos exclusivamente en 1936, sin inventar anchos ni nombres', async () => {
  const red = await registroDelProyecto({ nucleos: datos })
  const propios = salida => salida.inferidos.filter(t => t.tramo.startsWith('eje36:'))
  for (const año of [1772, 1843, 1889, 1911, 1946]) expect(propios(redDeEpoca(red, año))).toEqual([])
  const salida = redDeEpoca(red, 1936)
  expect(propios(salida)).toHaveLength(2)
  expect(propios(salida)[0]).toMatchObject({ puntos: ejes[0], ancho_m: null, nombre: null, certeza: 'inferida',
    procedencia: { eje: 'C1936-0', tramos_sha256: datos.tramos_sha256 } })
  expect(salida.tramos.some(t => t.tramo.startsWith('eje36:'))).toBe(false)
})

test('la identidad resiste renumerar y recorrer al revés, conservando el orden original de los puntos', async () => {
  const fuentes = await fuentesDePlanos()
  const a = importarEjes(datos, fuentes)
  const b = importarEjes({ ...datos, ejes: [ejes[1], [...ejes[0]].reverse()] }, fuentes)
  expect(a.tramos[0].id).toBe(b.tramos[1].id)
  expect(a.tramos[0].etapas[0].puntos).toEqual(ejes[0])
  expect(b.tramos[1].etapas[0].puntos).toEqual([...ejes[0]].reverse())
})

test('rechaza calles modernas, ejes duplicados y datos incompletos', async () => {
  const fuentes = await fuentesDePlanos()
  for (const cambio of [{ año: 2026 }, { m_por_px: 1 }, { puntos: 6 }, { tramos: 1 },
    { tramos_sha256: '' }, { ejes: [ejes[0], [...ejes[0]].reverse()], puntos: 4 }])
    expect(() => importarEjes({ ...datos, ...cambio }, fuentes)).toThrow()
})

test('separa empalmes en T, nudos compartidos y extremos libres sin cerrar huecos', () => {
  const ejes = [
    [[0, 0], [20, 0]], [[5, 0], [5, 5]], [[20, 0], [20, 10]],
    [[12, 1], [12, 2]], [[30, 30], [35, 30], [35, 35], [30, 30]],
  ]
  const inicial = structuredClone(ejes)
  const r = auditarExtremos({ ...datos, ejes })
  expect(r.nudosCompartidos).toBe(1)
  expect(r.anillos).toEqual(['C1936-4'])
  expect(r.contactos).toEqual([{ eje: 'C1936-1', punto: [5, 0], vecino: 'C1936-0' }])
  expect(r.libres).toHaveLength(5)
  expect(r.libres[0]).toEqual({ eje: 'C1936-3', punto: [12, 1], vecino: 'C1936-0', distancia_m: .5 })
  expect(ejes).toEqual(inicial)
})

test('un eje aislado no tiene vecino ni una distancia medible', () => {
  const r = auditarExtremos({ ...datos, ejes: [ejes[1]] })
  expect(r.libres.map(p => [p.vecino, p.distancia_m])).toEqual([[null, null], [null, null]])
})
