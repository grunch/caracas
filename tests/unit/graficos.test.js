import { describe, expect, it } from 'vitest'
import { elegirGraficos } from '../../src/graficos.js'

describe('selector de gráficos', () => {
  it.each(['', 'graficos', 'graficos=clasico', 'graficos=otro', 'graficos=EXPERIMENTAL'])(
    'conserva el clásico para "%s"', (query) => {
      expect(elegirGraficos(new URLSearchParams(query), false)).toEqual({ modo: 'clasico', detalleColonial: false })
    },
  )

  it('la selección experimental por sí sola no activa el piloto de balcones', () => {
    const params = new URLSearchParams('graficos=experimental&liviano&detallecasas=0')
    expect(elegirGraficos(params, false)).toEqual({ modo: 'experimental', detalleColonial: false })
  })

  it.each(['', 'graficos=clasico', 'graficos=experimental', 'graficos=desconocido'])(
    'respeta el piloto explícito y el mínimo efectivo con "%s"', (query) => {
      const params = new URLSearchParams('detallecasas=1&' + query)
      const modo = query === 'graficos=experimental' ? 'experimental' : 'clasico'
      expect(elegirGraficos(params, false)).toEqual({ modo, detalleColonial: true })
      expect(elegirGraficos(params, true)).toEqual({ modo, detalleColonial: false })
    },
  )
})
