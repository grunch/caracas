import {test,expect} from 'vitest'
import { crearContactos } from '../../../src/graficos/personas/contacto.js'
import { poseHumana } from '../../../src/graficos/personas/ciclos.js'
import { Vector3 } from 'three'

test('la pendiente cambia la altura del contacto sin atenuar el pie apoyado',async()=>{
  const {Group,PerspectiveCamera}=await import('three')
  const {crearPaseantes}=await import('../../../src/graficos/personas/instancias.js')
  const modelo=crearPaseantes(new Group()),camara=new PerspectiveCamera(60,1,.1,300)
  const lista=crearContactos(),v=lista.uContactos.value
  for(const pendiente of [.2,-.2,0]){
    const piso=(x,z)=>pendiente*(z+3)
    const actor={a:{tipo:'persona',k:2},x:0,y:0,z:-3,giro:0,pose:{paso:1,fase:0}}
    modelo.actualizar([actor],camara,700,2,piso,lista)
    expect(lista.uCantidadContactos.value).toBe(2)
    for(const i of [0,4]){
      expect(v[i+2]).toBeCloseTo(piso(v[i],v[i+1]),5)
      expect(v[i+3]).toBeCloseTo(1,5)
    }
  }
  modelo.liberar()
})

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

test('en Alto el pase usa como máximo cuatro posturas y respeta la dirección del sol',async()=>{
  const {contacto}=await import('../../../src/graficos/personas/contacto.js')
  expect(contacto).toContain('i<8')
  expect(contacto).toMatch(/-\s*sol\.xz/)
  expect(contacto).toContain('nivel>1.5')
})

test('la sombra de alguien sentado sale de su cadera, no del punto medio entre sus zapatos',()=>{
  const lista=crearContactos()
  const actor={x:12,y:7,z:15,giro:0}
  lista.escribir(0,actor,poseHumana({asiento:1}),1)
  const datos=lista.uContactos.value
  expect(datos[97]).toBeCloseTo(15)
  expect(datos[1]-datos[97]).toBeGreaterThan(.4)
  expect(datos[98]).toBeCloseTo(7.54)
  expect(datos[99]).toBeCloseTo(.75)
})
