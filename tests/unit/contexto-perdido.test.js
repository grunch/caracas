import { describe, test, expect } from 'vitest'
import { CLAVE_PERDIDAS, leerPerdidas, bajarNivel, alPerder } from '../../src/contexto-perdido.js'
import { preferenciaDeEnergia } from '../../src/calidad.js'

/** Un sessionStorage de mentira; `roto`: lanza al leer y al escribir (modo privado, cookies bloqueadas). */
function almacenDe(inicial = {}, { roto = false } = {}) {
  const datos = { ...inicial }
  const caja = {
    getItem: (k) => { if (roto) throw new Error('bloqueado'); return datos[k] ?? null },
    setItem: (k, v) => { if (roto) throw new Error('bloqueado'); datos[k] = String(v) },
  }
  return { almacen: () => caja, datos }
}

describe('cuántas veces perdió el contexto WebGL esta pestaña (#614, fase 4.1)', () => {
  test('sin nada anotado, cero', () => {
    expect(leerPerdidas(almacenDe().almacen)).toBe(0)
  })

  test('lee lo anotado', () => {
    expect(leerPerdidas(almacenDe({ [CLAVE_PERDIDAS]: '2' }).almacen)).toBe(2)
  })

  test('un valor que no es un entero positivo, o un almacén que lanza, cuentan como cero', () => {
    for (const v of ['', 'x', '-1', '1.5', 'NaN']) expect(leerPerdidas(almacenDe({ [CLAVE_PERDIDAS]: v }).almacen), v).toBe(0)
    expect(leerPerdidas(almacenDe({}, { roto: true }).almacen)).toBe(0)
    expect(leerPerdidas(() => { throw new Error('sin almacén') })).toBe(0)
  })
})

describe('el nivel baja un escalón por cada contexto perdido', () => {
  const completo = { liviano: false, minimo: false }
  const liviano = { liviano: true, minimo: false }
  const minimo = { liviano: true, minimo: true }

  test('sin pérdidas, el nivel del equipo queda como estaba', () => {
    for (const n of [completo, liviano, minimo]) expect(bajarNivel(n, 0)).toEqual(n)
  })

  test('un equipo completo pasa a liviano con una pérdida y a mínimo con dos', () => {
    expect(bajarNivel(completo, 1)).toEqual(liviano)
    expect(bajarNivel(completo, 2)).toEqual(minimo)
    expect(bajarNivel(completo, 7)).toEqual(minimo)
  })

  test('un teléfono (liviano) pasa a mínimo con la primera: un iPhone no da su memoria y nunca llegaba solo', () => {
    expect(bajarNivel(liviano, 1)).toEqual(minimo)
  })

  test('no cambia el objeto que recibe', () => {
    const n = Object.freeze({ liviano: false, minimo: false })
    expect(bajarNivel(n, 1)).not.toBe(n)
  })
})

describe('qué hacer cuando se pierde el contexto', () => {
  test('recarga con un nivel menos, y lo deja anotado', () => {
    const { almacen, datos } = almacenDe()
    expect(alPerder({ minimo: false, almacen, perdidas: 0 })).toBe('recargar')
    expect(datos[CLAVE_PERDIDAS]).toBe('1')
    expect(alPerder({ minimo: false, almacen, perdidas: 1 })).toBe('recargar')
    expect(datos[CLAVE_PERDIDAS]).toBe('2')
  })

  test('la pérdida queda anotada al perderlo, no al volver: si no vuelve y se recarga a mano, también arranca más abajo', () => {
    const { almacen } = almacenDe()
    alPerder({ minimo: false, almacen, perdidas: 0 }) // el contexto nunca vuelve; la persona toca «Recargar»
    expect(bajarNivel({ liviano: false, minimo: false }, leerPerdidas(almacen))).toEqual({ liviano: true, minimo: false })
  })

  test('en el nivel mínimo ya no hay a dónde bajar: avisa en vez de recargar sin fin', () => {
    const { almacen, datos } = almacenDe({ [CLAVE_PERDIDAS]: '2' })
    expect(alPerder({ minimo: true, almacen, perdidas: 2 })).toBe('avisar')
    expect(datos[CLAVE_PERDIDAS]).toBe('2')
  })

  test('si no puede anotar la pérdida (almacén bloqueado) tampoco recarga: volvería al mismo nivel', () => {
    expect(alPerder({ minimo: false, almacen: almacenDe({}, { roto: true }).almacen, perdidas: 0 })).toBe('avisar')
  })

  test('de completo a avisar pasan como mucho dos recargas', () => {
    const { almacen } = almacenDe()
    let nivel = { liviano: false, minimo: false }, recargas = 0
    while (alPerder({ minimo: bajarNivel(nivel, leerPerdidas(almacen)).minimo, almacen, perdidas: leerPerdidas(almacen) }) === 'recargar') {
      if (++recargas > 5) break
    }
    expect(recargas).toBe(2)
  })
})

describe('la GPU dedicada solo se pide en calidad completa', () => {
  const equipo = (c = {}) => ({ params: new URLSearchParams(''), pantalla: { ancho: 1440, alto: 900 }, memoria: 8, ...c })

  test('una laptop en calidad completa pide la de alto rendimiento', () => {
    expect(preferenciaDeEnergia(equipo())).toBe('high-performance')
    expect(preferenciaDeEnergia(equipo({ memoria: undefined }))).toBe('high-performance')
  })

  test('un teléfono, poca memoria, ?liviano o ?minimo no la piden', () => {
    expect(preferenciaDeEnergia(equipo({ pantalla: { ancho: 390, alto: 844 } }))).toBe('default')
    expect(preferenciaDeEnergia(equipo({ memoria: 2 }))).toBe('default')
    expect(preferenciaDeEnergia(equipo({ params: new URLSearchParams('liviano') }))).toBe('default')
    expect(preferenciaDeEnergia(equipo({ params: new URLSearchParams('minimo') }))).toBe('default')
  })

  test('después de perder el contexto tampoco', () => {
    expect(preferenciaDeEnergia(equipo({ perdidas: 1 }))).toBe('default')
  })
})
