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

// Referencias calculadas aparte con la fórmula sRGB: color en RGB lineal (no el de la paleta) y rugosidad.
// Las zonas de la persona van en blanco, porque su tono se multiplica por instancia.
const material={
  piel:[[1,1,1],.63], pelo:[[1,1,1],.72], saco:[[1,1,1],.92], pantalon:[[1,1,1],.95],
  zapato:[[.09531,.04667,.02843],.43], camisa:[[.88792,.79910,.65141],.91],
  cinta:[[.06663,.02519,.01938],.81], sombrero:[[.70110,.48515,.25016],.82],
  boca:[[.18782,.04971,.03560],.6], ojo:[[.01681,.00972,.00700],.42],
  boton:[[.33245,.21953,.08866],.36], suela:[[.01850,.01298,.01161],.72],
}
// El pelo y la tela modulan el color; el ala del sombrero se oscurece por debajo.
const sombra={ pelo:[.78,1.04], saco:[.92,1], pantalon:[.92,1], sombrero:[.75,1] }
test.each([false,true])('color lineal y rugosidad de cada zona (resolución alta: %s)',alto=>{
  const g=silueta(true,alto)
  vestir(g)
  const {color,acabado,zona}=g.attributes
  const vistas=new Set()
  for(let i=0;i<zona.count;i++){
    const nombre=Object.keys(ZONA)[zona.getX(i)]
    const [rgb,rugosidad]=material[nombre], [minimo,maximo]=sombra[nombre]??[1,1]
    vistas.add(nombre)
    expect(acabado.getX(i)).toBeCloseTo(rugosidad,5)
    const factor=color.getX(i)/rgb[0]
    expect(factor).toBeGreaterThan(minimo-.002)
    expect(factor).toBeLessThan(maximo+.002)
    expect(color.getY(i)).toBeCloseTo(rgb[1]*factor,3)
    expect(color.getZ(i)).toBeCloseTo(rgb[2]*factor,3)
  }
  // Los botones solo se modelan en la resolución alta.
  expect([...vistas].sort()).toEqual(Object.keys(ZONA).filter(z=>alto || z!=='boton').sort())
})
