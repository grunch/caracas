import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const doc = resolve(import.meta.dirname, '../../docs')
const leer = ruta => readFileSync(resolve(doc, ruta), 'utf8')
const { observaciones, vacios } = JSON.parse(leer('evidencias/referencias-visuales.json'))
const matriz = leer('referencias-visuales.md')
const epocas = [1772, 1843, 1889, 1911, 1936, 1946]

describe('la evidencia que admite el piloto de La Torre', () => {
  it('permite seguir cada observación hasta su fuente y distingue inferencias y dudas', () => {
    expect(new Set(observaciones.map(o => o.id)).size).toBe(observaciones.length)
    for (const o of observaciones) {
      for (const campo of ['id','lugar','fecha','autor','licencia','observacion','inferencia','incognita']) {
        expect(o[campo]?.trim().length, o.id + ' ' + campo).toBeGreaterThan(0)
      }
      expect(['alta','media','baja']).toContain(o.confianza)
      expect(o.epocas.every(e => epocas.includes(e))).toBe(true)
      expect(matriz).toContain('| ' + o.id + ' |')
      expect(o.enlace).toMatch(/^https:\/\//)
      expect(typeof o.redistribuible).toBe('boolean')
      if (o.ficha) {
        const ficha = JSON.parse(leer(o.ficha))
        if (o.redistribuible) expect(ficha.dominio_publico).toBe(true)
      } else expect(o.redistribuible).toBe(false)
    }
  })
  it('cubre los seis cortes y conserva la distinción entre inmueble, plaza y analogía', () => {
    for (const año of epocas) {
      const delAño = observaciones.filter(o => o.epocas.includes(año))
      expect(delAño.some(o => o.tipo === 'plano')).toBe(true)
      expect(delAño.some(o => o.tipo !== 'plano')).toBe(true)
    }
    const porId = id => observaciones.find(o => o.id === id)
    expect(porId('escofet').epocas).toEqual([1911])
    expect(porId('hotel').epocas).toEqual([1936, 1946])
    expect(porId('detroit').epocas).toEqual([])
    expect(Object.keys(vacios)).toEqual(['G03','G04','G05','G06','G07','G08','G09','G10','G11'])
  })
})
