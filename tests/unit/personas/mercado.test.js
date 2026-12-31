import { expect,test } from 'vitest'
import { ocuparPuestos } from '../../../src/graficos/personas/puestos.js'
import { puestos } from '../../../src/hitos/datos/plaza-bolivar.js'
import { reparto } from '../../../src/graficos/habitantes.js'

test('cada pareja del mercado corresponde a una mesa existente y deja libre el cruce de la carreta',()=>{
  const mesas=puestos.filter(p=>Math.abs(p.col)===1)
  for(const e of [1,2,3,4,5,6,2,1]){
    const actores=reparto(e,ocuparPuestos)
    const parejas=actores.filter(a=>a.puesto)
    expect(parejas.length).toBe(e<3?2*mesas.length:0)
    if(e>=3)continue
    for(const m of mesas){
      const par=parejas.filter(a=>a.puesto===m)
      expect(par.map(a=>a.ocupacion)).toEqual(['atender','comprar'])
      for(const a of par){
        expect(Math.abs(a.x)).toBeGreaterThan(5)
        expect(Math.abs(a.z-4)).toBeGreaterThan(2)
        expect(Math.abs(a.x-m.x)).toBeLessThan(1.1)
        expect((m.z-a.z)*Math.cos(a.giro)).toBeGreaterThan(1.15)
      }
    }
  }
})
