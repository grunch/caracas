import { describe, test, expect } from 'vitest'
import { LINEAS_SERVICIO, AÑOS, servicio, tablaDeServicio, rutasConTranvia, traccionDe } from '../../src/tranvias-mov/servicio.js'
import { RUTAS } from '../../src/tranvias-mov/rutas.js'
import { AÑOS_DE_EPOCA } from '../../src/fichas.js'

const lineasEn = (epoca) => rutasConTranvia(epoca).map((r) => r.linea)

describe('aparición y desaparición por época (#735)', () => {
  test('en 1772 y 1843 no corre ningún tranvía', () => {
    expect(lineasEn(1)).toEqual([])
    expect(lineasEn(2)).toEqual([])
  })

  test('en 1889 corren solo las líneas de caballos', () => {
    const ids = lineasEn(3)
    expect(ids.length).toBe(RUTAS.filter((r) => r.epoca === 3).length)
    expect(ids.every((id) => id.startsWith('caballos-'))).toBe(true)
    expect(ids.every((id) => servicio(id, 3).traccion === 'animal')).toBe(true)
  })

  test('en 1911 corren solo las líneas eléctricas', () => {
    const ids = lineasEn(4)
    expect(ids.length).toBe(RUTAS.filter((r) => r.epoca === 4).length)
    expect(ids.every((id) => id.startsWith('electrico-'))).toBe(true)
    expect(ids.every((id) => servicio(id, 4).traccion === 'electrico')).toBe(true)
  })

  test('en 1936, 1946 y Hoy no hay coches (sin rieles verificados del plano)', () => {
    expect(lineasEn(5)).toEqual([])
    expect(lineasEn(6)).toEqual([])
  })

  test('toda ruta con coche cuadra con servicio.corre', () => {
    for (const r of RUTAS) expect(servicio(r.linea, r.epoca).corre, r.id).toBe(true)
    for (const f of tablaDeServicio().filter((x) => x.corre)) {
      expect(RUTAS.some((r) => r.linea === f.linea && r.epoca === f.epoca), `${f.linea} ${f.epoca}`).toBe(true)
    }
  })
})

describe('tracción y fechas', () => {
  test('los años de las épocas son los de la línea de tiempo', () => {
    expect(AÑOS).toEqual(AÑOS_DE_EPOCA)
  })

  test('traccionDe: animal antes de 1907, eléctrico después', () => {
    expect(traccionDe(1889)).toBe('animal')
    expect(traccionDe(1911)).toBe('electrico')
  })

  test('cada línea tiene apertura y cierre con fuentes', () => {
    expect(LINEAS_SERVICIO.length).toBe(RUTAS.length)
    for (const l of LINEAS_SERVICIO) {
      expect(l.nace.fuentes.length).toBeGreaterThan(0)
      expect(l.muere.fuentes.length).toBeGreaterThan(0)
      expect(l.nace.dice.length).toBeGreaterThan(10)
    }
  })
})
