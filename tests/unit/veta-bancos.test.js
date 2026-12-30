import { expect, test } from 'vitest'
import { plazaBolivarModelo } from '../../src/hitos/plaza-bolivar.js'
import { MAT } from '../../src/hitos/lienzo.js'
import { bancos } from '../../src/hitos/datos/plaza-bolivar.js'

test('cada tabla lleva la veta en su dirección y sus medidas, incluso con el banco girado', () => {
  const ids = new Set()
  const pintor = {
    en() { return this },
    siguiendo() { return this },
    geo(g, { mat }) {
      if (mat !== MAT.LISTON) return
      const { uv, position, normal } = g.attributes
      const id = Math.floor(uv.getX(0) / 4)
      const { x,z,giro } = bancos[Math.floor(id / 5)]
      ids.add(id)
      const c = Math.cos(giro), s = Math.sin(giro)
      let extremos=0
      for (let i=0; i<uv.count; i++) {
        const local = (position.getX(i)-x)*c - (position.getZ(i)-z)*s
        expect(uv.getX(i) - id*4 - 1.5).toBeCloseTo(local, 4)
        const corte = Math.abs(normal.getX(i)*c - normal.getZ(i)*s) > .9
        if (corte) extremos++
        expect(uv.getY(i) > .5).toBe(corte)
        expect(Math.abs(uv.getY(i)-Number(corte))).toBeLessThanOrEqual(.161)
      }
      expect(extremos).toBe(8)
    },
  }
  plazaBolivarModelo(pintor, { anio:1889, capa:'jardin' })
  expect(ids.size).toBe(40)
})
