import {test,expect} from 'vitest'
import { crearContactos } from '../../../src/graficos/personas/contacto.js'
import { poseHumana } from '../../../src/graficos/personas/ciclos.js'
import { Vector3 } from 'three'

test('dos sombras siguen los pies dibujados al girar y se retiran sin dar un cuadro extra',()=>{
  const lista=crearContactos()
  const pose={paso:.8,fase:.9}
  const matrices=poseHumana(pose)
  const actor={x:2,y:3,z:4,giro:Math.PI/2}
  lista.escribir(0,actor,matrices,1)
  const pie=new Vector3(-.09,0,.055).applyMatrix4(matrices[5])
  const valores=lista.uContactos.value
  expect(valores[0]).toBeCloseTo(2+pie.z)
  expect(valores[1]).toBeCloseTo(4-pie.x)
  expect(valores[3]).toBeGreaterThan(valores[7])
  lista.iniciar()
  expect(lista.uCantidadContactos.value).toBe(0)
})
