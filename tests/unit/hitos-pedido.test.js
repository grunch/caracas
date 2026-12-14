import { HITOS } from '../../src/hitos/datos/index.js'
import { describe, it, expect, vi } from 'vitest'
import { datosDeHitos, atenderHitos, pedirHitos } from '../../src/hitos-pedido.js'
import { METRO } from '../../src/hitos/datos/marco.js'

const plano = { ancho: 18600, alto: 14800, metro: METRO, plaza: [8968.2, 6839] }
const referencia = datosDeHitos(plano)

function trabajadorFalso(conducta) {
  const t = { terminado: false, terminate() { t.terminado = true }, postMessage(p) { t.pedido = p; queueMicrotask(() => conducta(t, p)) } }
  return t
}

// cada test construye los hitos enteros una o dos veces (segundos en una máquina lenta, como la del CI)
describe('los hitos fuera del hilo de la página', { timeout: 60_000 }, () => {
  it('datosDeHitos arma los arrays de todos los hitos, con sus rangos', () => {
    expect(referencia.posiciones.length).toBeGreaterThan(1000)
    expect(referencia.rangos.length).toBeGreaterThan(10)
  })
  it('el worker contesta los datos y transfiere los búferes de sus arrays', () => {
    const responder = vi.fn()
    atenderHitos({ plano }, responder)
    const [mensaje, transferir] = responder.mock.calls[0]
    expect(mensaje.datos.rangos).toEqual(referencia.rangos)
    expect(transferir.length).toBeGreaterThanOrEqual(8)
    for (const b of transferir) expect(b).toBeInstanceOf(ArrayBuffer)
    expect(new Set(transferir).size).toBe(transferir.length)
  })
  it('si el plano no es el de los hitos, el worker contesta el error', () => {
    const responder = vi.fn()
    atenderHitos({ plano: { ...plano, metro: 1 } }, responder)
    expect(responder).toHaveBeenCalledWith({ error: expect.stringMatching(/hitos/) })
  })
  it('pedirHitos usa el worker y lo termina', async () => {
    let creado
    const datos = await pedirHitos({ plano, crearTrabajador: () => (creado = trabajadorFalso((t, p) => atenderHitos(p, (m) => t.onmessage({ data: m })))) })
    expect(creado.pedido).toEqual({ plano })
    expect(creado.terminado).toBe(true)
    expect(datos.posiciones).toEqual(referencia.posiciones)
  })
  it('sin worker los construye acá, sin avisar', async () => {
    const avisar = vi.fn()
    expect((await pedirHitos({ plano, avisar })).indices).toEqual(referencia.indices)
    expect(avisar).not.toHaveBeenCalled()
  })
  it('si el worker no arranca o no se puede crear, los construye acá y avisa', async () => {
    const avisar = vi.fn()
    await pedirHitos({ plano, crearTrabajador: () => trabajadorFalso((t) => t.onerror({ preventDefault() {} })), avisar })
    await pedirHitos({ plano, crearTrabajador: () => { throw new Error('bloqueado') }, avisar })
    expect(avisar.mock.calls.map(([m]) => m)).toEqual([expect.stringContaining('el worker no arrancó'), expect.stringContaining('bloqueado')])
  })
  it('un error de los datos falla, con worker o sin él', async () => {
    await expect(pedirHitos({ plano, crearTrabajador: () => trabajadorFalso((t) => t.onmessage({ data: { error: 'roto' } })) })).rejects.toThrow('roto')
    await expect(pedirHitos({ plano: { ...plano, metro: 1 } })).rejects.toThrow(/hitos/)
    await expect(pedirHitos({ plano: { ...plano, metro: 1 }, crearTrabajador: () => { throw new Error('x') }, avisar() {} })).rejects.toThrow(/hitos/)
  })
  it('por omisión avisa en la consola', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await pedirHitos({ plano, crearTrabajador: () => { throw new Error('x') } })
    expect(aviso).toHaveBeenCalled()
    aviso.mockRestore()
  })
})

it('lo que nace en 1946 (El Silencio, Concordia, el Museo de Ciencias, la Maternidad, el Hotel Ávila, el Asilo de Cotiza, el Psiquiátrico, el Cuartel de Bomberos, el Liceo Fermín Toro, el Palacio de Educación, el Museo Boliviano de Pajaritos, el Santuario Expiatorio) se construye aparte del arranque histórico',()=>{
 expect(referencia.rangos.some(r=>r.id.startsWith('silencio-'))).toBe(false)
 const futuro=datosDeHitos(plano,true)
 expect(referencia.rangos.some(r=>r.id==='concordia')).toBe(false)
 // los diez de El Silencio, Concordia y el Museo de Ciencias (#261)
 expect(futuro.rangos.filter(r=>r.id.startsWith('silencio-'))).toHaveLength(10)
 expect(futuro.rangos.filter(r=>r.id==='museo-ciencias')).toHaveLength(1)
 expect(futuro.rangos.filter(r=>r.id==='maternidad')).toHaveLength(1) // #263
 expect(futuro.rangos.filter(r=>r.id==='hotel-avila')).toHaveLength(1) // #372
 expect(futuro.rangos.filter(r=>r.id==='asilo-mendigos-cotiza'||r.id==='hospital-psiquiatrico')).toHaveLength(2) // #355, #353
 expect(referencia.rangos.some(r=>r.id==='asilo-mendigos-cotiza'||r.id==='hospital-psiquiatrico')).toBe(false)
 expect(futuro.rangos.filter(r=>r.id==='bomberos-plaza-lopez')).toHaveLength(1) // #347
 expect(referencia.rangos.some(r=>r.id==='bomberos-plaza-lopez')).toBe(false)
 // #368: el Museo Boliviano de Pajaritos
 expect(futuro.rangos.filter(r=>r.id==='museo-pajaritos')).toHaveLength(1)
 expect(referencia.rangos.some(r=>r.id==='museo-pajaritos')).toBe(false)
 expect(futuro.rangos.filter(r=>r.id==='santuario-expiatorio')).toHaveLength(1) // #339
 expect(referencia.rangos.some(r=>r.id==='santuario-expiatorio')).toBe(false)
 // #360, #375, #683
 for(const id of ['liceo-fermin-toro','palacio-educacion','plaza-venezuela']){
  expect(futuro.rangos.filter(r=>r.id===id)).toHaveLength(1)
  expect(referencia.rangos.some(r=>r.id===id)).toBe(false)
 }
 expect(referencia.rangos.some(r=>r.id==='museo-ciencias')).toBe(false)
 expect(referencia.rangos.some(r=>r.id==='maternidad')).toBe(false)
 expect(referencia.rangos.some(r=>r.id==='hotel-avila')).toBe(false)
 expect(futuro.rangos.filter(r=>r.id==='concordia')).toHaveLength(1)
 const nuevas = HITOS.filter(h => h.nace === 6 && h.partes.some(p => p.tipo === 'sedeHistorica')).map(h => h.id)
 for(const id of nuevas) {
  expect(futuro.rangos.filter(r=>r.id===id)).toHaveLength(1)
  expect(referencia.rangos.some(r=>r.id===id)).toBe(false)
 }
 expect(futuro.rangos.every(r=>nuevas.includes(r.id)||r.id.startsWith('silencio-')||r.id==='plaza-venezuela'||r.id==='concordia'||r.id==='museo-ciencias'||r.id==='maternidad'||r.id==='hotel-avila'||r.id==='museo-pajaritos'||r.id==='bomberos-plaza-lopez'||r.id==='asilo-mendigos-cotiza'||r.id==='hospital-psiquiatrico'||r.id==='liceo-fermin-toro'||r.id==='palacio-educacion'||r.id==='santuario-expiatorio')).toBe(true)
 expect(futuro.indices.length/3).toBeLessThan(500_000)
},15000)
