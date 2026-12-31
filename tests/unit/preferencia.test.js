import { describe, expect, test } from 'vitest'
import { decidirDetalle, guardarPreferencia, leerPreferencia } from '../../src/graficos/preferencia.js'

const decidir = (cambios = {}, query = '') => decidirDetalle({
  params: new URLSearchParams(query), preferencia: 'alto', habilitado: 'alto',
  pantalla: { ancho: 1280, alto: 800 }, maxTextura: 16384, memoria: 8, ...cambios,
})

describe('la elección no cambia el perfil que protege al equipo', () => {
  test.each([
    [{}, 'completo', 'alto'],
    [{ memoria: undefined }, 'completo', 'alto'],
    [{ pantalla: { ancho: 390, alto: 844 } }, 'liviano', 'medio'],
    [{ maxTextura: 4096 }, 'liviano', 'medio'],
    [{ memoria: 2 }, 'minimo', 'bajo'],
    [{ perdidas: 1 }, 'liviano', 'medio'],
    [{ perdidas: 2 }, 'minimo', 'bajo'],
    [{ porSoftware: true }, 'completo', 'bajo'],
  ])('%j conserva el techo', (cambios, perfil, techo) => {
    const d = decidir(cambios)
    expect(d).toMatchObject({ perfil, techo, preferencia: 'alto', efectivo: techo })
    if (techo !== 'alto') expect(d.motivo).toBeTruthy()
    expect(decidir({ ...cambios, preferencia: 'bajo' })).toMatchObject({ perfil, techo, efectivo: 'bajo' })
  })
  test.each(['minimo', 'laboratorio=1', 'torre=1', 'graficos=clasico', 'detallecasas=0', 'capture', 'quieto', 'vitrina'])(
    'el control %s conserva la base', query => expect(decidir({}, query).efectivo).toBe('bajo'))
  test('un parámetro de pruebas no desactiva el límite de seguridad de los extras', () => {
    expect(decidir({ memoria: 2 }, 'pesado')).toMatchObject({ perfil: 'completo', techo: 'bajo', efectivo: 'bajo' })
    expect(decidir({}, 'liviano').techo).toBe('medio')
  })
  test('la activación es independiente del techo y de la elección', () => {
    expect(decidir({ habilitado: undefined })).toMatchObject({ efectivo: 'bajo', techo: 'alto' })
    expect(decidir({ habilitado: 'medio' }).efectivo).toBe('medio')
    expect(decidir({ preferencia: 'invalida' })).toMatchObject({ preferencia: 'auto', efectivo: 'alto' })
  })
  test('Automático usa Alto en un equipo completo', () => {
    expect(decidir({ preferencia: 'auto' })).toMatchObject({ efectivo: 'alto', motivo: '' })
    expect(decidir({ preferencia: 'auto', memoria: undefined }).efectivo).toBe('alto')
  })
  test.each([
    { pantalla: { ancho: 390, alto: 844 } }, { maxTextura: 4096 }, { memoria: 3 }, { memoria: 2 },
    { perdidas: 1 }, { perdidas: 2 }, { porSoftware: true }, { ahorrarDatos: true },
  ])('Automático conserva Bajo con %j y dice por qué', (cambios) => {
    const d = decidir({ preferencia: 'auto', ...cambios })
    expect(d.efectivo).toBe('bajo')
    expect(d.motivo).toBeTruthy()
  })
  test('una recomendación expresa manda sobre la del equipo y respeta el ahorro de datos', () => {
    const auto = { preferencia: 'auto' }
    expect(decidir({ ...auto, recomendado: 'bajo' }).efectivo).toBe('bajo')
    expect(decidir({ ...auto, recomendado: 'medio' }).efectivo).toBe('medio')
    expect(decidir({ ...auto, recomendado: 'alto', ahorrarDatos: true }).efectivo).toBe('bajo')
    expect(decidir({ ...auto, recomendado: 'alto', memoria: 3 }).efectivo).toBe('medio')
  })
})

test('solo persiste una elección explícita válida, sin contaminar el resto de la visita', () => {
  const datos = new Map([['año', 1911]])
  const almacen = () => ({ getItem: k => datos.get(k), setItem: (k, v) => datos.set(k, v) })
  for (const p of ['auto', 'bajo', 'medio', 'alto']) {
    expect(guardarPreferencia(almacen, p)).toBe(true)
    expect(leerPreferencia(almacen)).toBe(p)
  }
  expect(guardarPreferencia(almacen, 'ultra')).toBe(false)
  expect(datos.get('año')).toBe(1911)
  const clave = [...datos.keys()][1]
  for (const v of ['{', 'null', '{"version":2,"preferencia":"alto"}', '{"version":1,"preferencia":"ultra"}']) {
    datos.set(clave, v)
    expect(leerPreferencia(almacen)).toBe('auto')
  }
  const privado = () => { throw new Error('almacenamiento bloqueado') }
  expect(leerPreferencia(privado)).toBe('auto')
  expect(guardarPreferencia(privado, 'alto')).toBe(false)
})

test('al adaptar la cadencia se distinguen motivo y techo sin afectar al modo manual', () => {
  const ajuste = { recomendado: 'medio', motivoAutomatico: 'Ajuste por fluidez' }
  expect(decidir({ ...ajuste, preferencia: 'auto' })).toMatchObject({
    efectivo: 'medio', techo: 'alto', motivo: 'Ajuste por fluidez',
  })
  expect(decidir({ ...ajuste, preferencia: 'auto', ahorrarDatos: true }).motivo).toBe('Ahorro de datos activo')
  expect(decidir({ ...ajuste, preferencia: 'medio' }).motivo).toBe('')
})
