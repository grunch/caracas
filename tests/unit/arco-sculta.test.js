import {test,expect} from 'vitest'
import {arcoFederacion,MEDIDAS_ARCO} from '../../src/hitos/datos/calvario.js'
import {construirHitos} from '../../src/hitos.js'
import {crearCoords} from '../../src/coords.js'
const coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
test('el arco incorpora las figuras y relieves sin duplicar el hito ni cerrar el paso',()=>{
 const d=construirHitos([arcoFederacion],coords)
 expect(d.rangos).toHaveLength(1)
 expect(Math.max(...d.posiciones.filter((_,i)=>i%3===1))).toBeGreaterThan(20)
 expect(d.indices.length/3).toBeGreaterThan(12000)
 expect([...d.posiciones].every(Number.isFinite)).toBe(true)
 for(let i=0;i<d.vidas.length;i+=2){expect(d.vidas[i]).toBe(4);expect(d.vidas[i+1]).toBe(0)}
 expect(arcoFederacion.planta).toHaveLength(2)
 expect(MEDIDAS_ARCO.luz).toBe(4.6)
})
