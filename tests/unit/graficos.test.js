import { describe, expect, it } from 'vitest'
import { elegirGraficos } from '../../src/graficos.js'

describe('selector de gráficos', () => {
  it.each(['', 'liviano', 'pesado', 'graficos=experimental'])('activa las mejoras al entrar con "%s"', query => {
    const p = new URLSearchParams(query)
    expect(elegirGraficos(p, false)).toEqual({ modo: 'experimental', detalleColonial: true })
    expect(elegirGraficos(p, true).detalleColonial).toBe(false)
  })

  it.each(['torre=1', 'laboratorio=1', 'graficos', 'graficos=clasico', 'graficos=otro', 'graficos=EXPERIMENTAL'])(
    'conserva el clásico para "%s"', (query) => {
      expect(elegirGraficos(new URLSearchParams(query), false)).toEqual({ modo: 'clasico', detalleColonial: false })
    },
  )

  it('permite desactivar los balcones sin quitar otras mejoras', () => {
    const params = new URLSearchParams('graficos=experimental&liviano&detallecasas=0')
    expect(elegirGraficos(params, false)).toEqual({ modo: 'experimental', detalleColonial: false })
  })

  it.each(['', 'graficos=clasico', 'graficos=experimental', 'graficos=desconocido'])(
    'respeta el piloto explícito y el mínimo efectivo con "%s"', (query) => {
      const params = new URLSearchParams('detallecasas=1&' + query)
      const modo = !query || query === 'graficos=experimental' ? 'experimental' : 'clasico'
      expect(elegirGraficos(params, false)).toEqual({ modo, detalleColonial: true })
      expect(elegirGraficos(params, true)).toEqual({ modo, detalleColonial: false })
    },
  )
})
