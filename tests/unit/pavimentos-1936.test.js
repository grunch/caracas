import { GLSL_MANZANAS_MODERNAS as GLSL_1936 } from '../../src/suelo-manzanas-modernas.js'
import { GLSL_SUELO as SUELO_1936 } from '../../src/shader/suelo.js'
import { expect, test } from 'vitest'
import { OBRAS_1919 } from '../../src/graficos/pavimentos.js'
import esquinas from '../../tools/geo/esquinas/1936-esquinas.json'

test('solo se infieren materiales a partir de pares de esquinas identificados', () => {
  expect(OBRAS_1919.map(t => t.esquinas)).toEqual([
    ['El Coliseo', 'Corazón de Jesús'], ['Corazón de Jesús', 'Perico'],
    ['Perico', 'San Lázaro'], ['San Roque', 'El Rosario'],
    ['Maderero', 'Puente Nuevo'], ['Aserradero', 'El Silencio'],
  ])
  for (const t of OBRAS_1919) {
    for (const nombre of t.esquinas) expect(esquinas.some(x=>x.nombre===nombre && x.verificado)).toBe(true)
    expect(t.fuente).toMatch(/^https:/)
    expect(t.tramos.length).toBeGreaterThan(0)
    for (const tramo of t.tramos) {
      expect([tramo.desde,tramo.hasta]).toEqual([5,t.esquinas[0] === 'Aserradero' ? 6 : 7])
      expect(tramo.piedra).toBe(t.esquinas[0] === 'Aserradero')
      expect(tramo.confianza).toBe('interpretación')
    }
  }
})

test('El Paraíso ilustra el asfalto solo en el tramo medido y después de 1926', async () => {
  const { ASFALTO_PARAISO } = await import('../../src/graficos/pavimentos.js')
  expect(ASFALTO_PARAISO.map(t => t.a)).toEqual([[7230,10203],[7420,10182]])
  expect(ASFALTO_PARAISO.at(-1).b).toEqual([7720,10150])
  for (const tramo of ASFALTO_PARAISO) {
    expect(tramo).toMatchObject({ ancho: 4, desde: 5, hasta: 7, confianza: 'interpretación', asfalto: true })
    expect(tramo.fuente).toContain('CILENTO.pdf')
  }
})

test('el macadam conserva el ancho y la vida de San Martín sin aplicarlo a las demás vías', async () => {
  const { corredores } = await import('../../src/hitos/datos/corredores.js')
  const { MAT } = await import('../../src/hitos/lienzo.js')
  const salidas = corredores.filter(c => c.id.startsWith('salida-'))
  expect(MAT.MACADAM).toBeGreaterThan(MAT.VANO)
  const macadam = salidas.filter(c => c.partes[0].mat === MAT.MACADAM)
  expect(macadam.map(c => c.id)).toEqual(['salida-san-martin', 'salida-san-martin-razetti', 'salida-san-martin-suroeste'])
  for (const c of macadam) {
    expect([c.nace, c.muere]).toEqual([5, 0])
    expect(c.fuente).toContain('obras-publicas')
    expect(c.verificar.join(' ')).toContain('inferido')
  }
})

test('en 1936 y 1946 sigue el cemento del casco, y el canto solo en lo que ya era calle en 1911', () => {
  expect(GLSL_1936).toContain('calleDespues.x = dot(canales.yz, libre.yz)')
  expect(GLSL_1936).toContain('calleDespues.y = calleDespues.x * libre.x * uManzanasModernasCanales.x')
  expect(SUELO_1936).toContain('empedrado = calzada.y * (1.0 - casco)')
  expect(SUELO_1936).toContain('cemento = calzada.x * casco')
})
