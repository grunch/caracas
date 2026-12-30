import { test,expect } from 'vitest'
import { tonos, vestir } from '../../../src/graficos/personas/vestuario.js'
import { silueta, ZONA } from '../../../src/graficos/personas/siluetas.js'

test('independencia entre prendas, canas y piel con semilla reproducible',()=>{
  const trajes=new Map()
  for(let k=0;k<500;k++){
    const t=tonos(k)
    expect(t).toEqual(tonos(k))
    if(!trajes.has(t.piel)) trajes.set(t.piel,new Set())
    trajes.get(t.piel).add(t.saco)
  }
  expect(trajes.size).toBeGreaterThanOrEqual(5)
  for(const colores of trajes.values()) expect(colores.size).toBeGreaterThanOrEqual(4)
})
test('terminación y colores disponibles en las dos resoluciones',()=>{
  for(const alto of [false,true]){
    const g=silueta(true,alto)
    vestir(g)
    const {color,position,acabado,zona}=g.attributes
    expect(color.count).toBe(position.count)
    expect(acabado.count).toBe(position.count)
    const rugosidad=z=>acabado.getX(zona.array.indexOf(z))
    expect(rugosidad(ZONA.piel)).toBeLessThan(rugosidad(ZONA.camisa))
    expect(rugosidad(ZONA.zapato)).toBeLessThan(rugosidad(ZONA.pantalon))
  }
})
