import { expect, it } from 'vitest'
import { ALA, planDeAlas } from '../../src/alas.js'
import { CUBIERTA, etapasDe } from '../../src/techos.js'
import { vidaColonial } from '../../src/detalle-colonial-plan.js'
import { empacarHistoria } from '../../src/ciudad.js'

it('el pretil sustituye al alero colonial aunque se reutilice la geometría', () => {
  const [x,y] = empacarHistoria([16,16,16,17,17,18])
  expect(vidaColonial([1,7], [x,y,18])).toEqual([1,3])
  expect(vidaColonial([3,7], [x,y,18])).toBeNull()
  expect(vidaColonial([1,7], [...empacarHistoria(Array(6).fill(16)),17])).toEqual([1,6])
})

it('la azotea sobre un solar con patio conserva el hueco y queda plana', () => {
  const alas = [
    { tipo: ALA.FRENTE, u0:0, v0:0, u1:12, v1:5 },
    { tipo: ALA.PATIO, u0:3, v0:5, u1:12, v1:12 },
    { tipo: ALA.LATERAL_IZQ, u0:0, v0:5, u1:3, v1:12 },
  ]
  const { faldones } = planDeAlas({ ancho:12, fondo:12, alas, estilo:4, pisos:2, semilla:81 })
  expect(faldones.some(f => f.hueco && f.piso === CUBIERTA.PATIO)).toBe(true)
  for (const f of faldones.filter(f => !f.hueco)) {
    expect(f.cubierta).toBe(CUBIERTA.AZOTEA)
    expect(f.tan).toBe(0)
  }
})

it('reformar solo la fachada conserva la estructura y el alto de piso anterior', () => {
  const historia = [16,16,17,18,18,18,18]
  const etapas = etapasDe({ nace:1, estilo:2, pisos:1, semilla:490 }, historia)
  expect(etapas).toHaveLength(1)
  expect(etapas[0]).toMatchObject({ estilo:0, pisos:1, conAlero:true, conPretil:true })
})
