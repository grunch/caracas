import { it, expect } from 'vitest'
import { plazaBolivarModelo } from '../../../src/hitos/plaza-bolivar.js'
import { MAT } from '../../../src/hitos/lienzo.js'
import { plazaBolivar } from '../../../src/hitos/datos/plaza-bolivar.js'

it('las losas conservan los ejes de la plaza y cada cuadro oscuro cae en la casilla esperada', () => {
  const etapas = plazaBolivar.partes.filter(p => p.capa === 'suelo')
  for (const parte of etapas) {
    const oscuros = new Set()
    let lisos = 0
    plazaBolivarModelo({
      en() { return this }, siguiendo() { return this },
      geo(g,{ mat }) {
        if (mat !== MAT.LOSA) return
        const { position:p, uv } = g.attributes
        for (let i=0; i<p.count; i++) {
          expect(uv.getX(i)).toBeCloseTo(p.getX(i))
          expect(uv.getY(i)).toBeCloseTo(p.getZ(i))
        }
        if (p.count !== 4) { lisos++; return }
        const x = Math.floor(uv.getX(0)/2), z = Math.floor(uv.getY(0)/2)
        expect((x+z+41)%2).toBe(0)
        expect(p.getY(0)).toBeCloseTo(.018)
        oscuros.add([x,z].join(','))
      },
    },parte)
    expect(lisos).toBe(Number(parte.anio >= 1889))
    expect(oscuros.size).toBe(parte.anio === 1911 ? 840 : 0)
  }
})
