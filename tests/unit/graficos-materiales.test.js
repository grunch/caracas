// Comprueba docs/graficos-materiales.md, la fuente de cada ficha (el CI de un PR de solo Markdown lo elige por este nombre).
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { materialPara, semillaPieza } from '../../src/graficos/materiales.js'
import { observaciones } from '../../docs/evidencias/referencias-visuales.json'

describe('biblioteca de acabados', () => {
  it.each(['friso', 'teja', 'madera', 'pavimento', 'follaje', 'base'])('conserva escala y procedencia de %s', id => {
    const m = materialPara(id)
    expect(m.id).toBe(id)
    expect(m.escalaM).toBeGreaterThan(0)
    expect(m.paleta).toContain(m.color)
    expect(Object.isFrozen(m.paleta)).toBe(true)
    for (const color of m.paleta) {
      expect(Number.isInteger(color)).toBe(true)
      expect(color).toBeGreaterThanOrEqual(0)
      expect(color).toBeLessThanOrEqual(0xffffff)
    }
    for (const valor of [m.desgaste, m.rugosidad, m.metalicidad]) {
      expect(valor).toBeGreaterThanOrEqual(0)
      expect(valor).toBeLessThanOrEqual(1)
    }
    const [ruta, registro] = m.procedencia.split('#')
    expect(readFileSync(ruta, 'utf8')).toBeTruthy()
    if (registro) expect(observaciones.some(o => o.id === registro)).toBe(true)
  })

  it.each([undefined, null, '', 'inexistente', '__proto__', 'constructor', [['teja']]])('usa la reserva ante %j', id => {
    expect(materialPara(id, null)).toEqual(materialPara('base'))
  })

  it('normaliza identificadores inválidos sin perder el tipo de los válidos', () => {
    expect(semillaPieza(null, {}, NaN)).toBe(semillaPieza())
    expect(semillaPieza(0, 1)).not.toBe(semillaPieza('0', 1))
    expect(semillaPieza('a|b', 'c')).not.toBe(semillaPieza('a', 'b|c'))
  })

  it('el orden de llegada del centro y del resto no altera la variación', () => {
    const consultar = casa => materialPara('teja', { casa, pieza: 'frente', semilla: 42 })
    const casas = ['U1772-0095-A', 'U1772-0080-A', 'U1772-0205-A']
    const inicial = casas.map(consultar)
    expect(casas.toReversed().map(consultar).reverse()).toEqual(inicial)
    const semillas = inicial.map(m => m.semilla)
    expect(new Set(semillas).size).toBe(casas.length)
    expect(semillas[0]).toBe(4005846450) // Cambiar el algoritmo alteraría las comparaciones entre versiones.
    expect(semillas[0]).toBe(semillaPieza(casas[0], 'frente', 42))
    expect(semillas[0]).not.toBe(semillaPieza(casas[0], 'fondo', 42))
    expect(semillas[0]).not.toBe(semillaPieza(casas[0], 'frente', 41))
    for (const s of semillas) expect(s >>> 0).toBe(s)
  })
})
