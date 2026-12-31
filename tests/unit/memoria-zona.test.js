import { expect, test } from 'vitest'
import { Group, PerspectiveCamera, Scene } from 'three'
import { crearCopas } from '../../src/graficos/copa-plaza.js'
import { crearPaseantes } from '../../src/graficos/personas/instancias.js'
import { memoriaZona } from '../../src/graficos/memoria-zona.js'

test('cuenta atributos, índices, instancias y una sola tabla de poses al compartir material',()=>{
  const grupo=new Group(), camara=new PerspectiveCamera(60,1,.1,300)
  const arboles=crearCopas(grupo,{x:0,z:0},0)
  const vecinos=crearPaseantes(grupo)
  expect(memoriaZona(grupo).bytes).toBe(0)
  arboles.actualizar(4,2,()=>0)
  const hojas=memoriaZona(grupo)
  // 40 rombos. Posición, normales y color, índices de 16 bits. Matriz y color por ramilla.
  expect(hojas.geometria).toBe(40*4*9*4+40*6*2+grupo.children[0].count*19*4)
  const actores=[0,1].map(k=>({a:{tipo:'persona',k},x:0,y:0,z:-3,giro:0,pose:{}}))
  vecinos.actualizar(actores,camara,610,2)
  const alto=memoriaZona(grupo)
  expect(alto.texturas).toBe(12*58*4*4)
  expect(alto.geometria).toBeGreaterThan(hojas.geometria)
  expect(alto.bytes).toBe(alto.geometria+alto.texturas+alto.tablas)
  expect(alto.bytes).toBeLessThan(6*2**20)
  vecinos.actualizar([],camara,610,2)
  expect(memoriaZona(grupo)).toEqual(alto)
  vecinos.liberar()
  arboles.liberar()
  expect(memoriaZona(grupo).bytes).toBe(0)
  expect(memoriaZona(new Scene()).bytes).toBe(0)
})

test('dos siluetas comparten la tabla de marcha y la sueltan al pasar a Bajo',()=>{
  const grupo=new Group(), camara=new PerspectiveCamera(60,1,.1,300)
  const vecinos=crearPaseantes(grupo)
  const actores=[0,1].map(k=>({
    a:{tipo:'persona',k,largo:.58*(.93+.025*k)*5},x:0,y:0,z:-3,giro:0,
    pose:{paso:0,fase:1,caderas:0,peso:-.035,hombros:0},
  }))
  vecinos.actualizar(actores,camara,610,1)
  const m=memoriaZona(grupo)
  expect(m.tablas).toBe(3*24*6*16*4)
  expect(m.bytes).toBe(m.geometria+m.texturas+m.tablas)
  vecinos.actualizar([],camara,610,0)
  expect(memoriaZona(grupo).bytes).toBe(0)
  vecinos.liberar()
})

test('retirar el último lote libera la textura y el material y permite volver a entrar',()=>{
  const grupo=new Group(), camara=new PerspectiveCamera(60,1,.1,300)
  const vecinos=crearPaseantes(grupo)
  const actores=[{a:{tipo:'persona',k:0},x:0,y:0,z:-3,giro:0,pose:{}}]
  vecinos.actualizar(actores,camara,610,2)
  const m=grupo.children[0], anterior=m.userData.detalleZona.textura
  let liberados=0
  for(const recurso of [anterior,m.material]) recurso.addEventListener('dispose',()=>liberados++)
  vecinos.actualizar([],camara,610,0)
  expect(liberados).toBe(2)
  vecinos.actualizar(actores,camara,610,2)
  expect(grupo.children[0].userData.detalleZona.textura).not.toBe(anterior)
  vecinos.liberar()
  expect(liberados).toBe(2)
})
