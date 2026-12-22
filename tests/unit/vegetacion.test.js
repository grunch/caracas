import { test, expect } from 'vitest'
import { ShaderLib, Group, Matrix4, PerspectiveCamera, InstancedMesh, InstancedBufferAttribute, BoxGeometry, ShaderMaterial } from 'three'
import { ampliarBosque, paisaje, ramaje } from '../../src/graficos/vegetacion.js'
import { crearMaterialCiudad } from '../../src/material.js'

test('ramas y grupos de hojas están dentro del radio autorizado',()=>{
  const g=ramaje(), p=g.attributes.position
  for(let i=0;i<p.count;i++) expect(Math.hypot(p.getX(i),p.getZ(i))).toBeLessThanOrEqual(1)
  expect(new Set(g.attributes.aParte.array).size).toBeGreaterThan(2)
  expect(g.attributes.uv.count).toBe(p.count)
})
test('solo se amplían los árboles cercanos y se respeta la vida corregida tras llegar 1946',()=>{
  const grupo=new Group(), cerca=new InstancedMesh(new BoxGeometry(),new ShaderMaterial(),2)
  const a=new InstancedBufferAttribute(Float32Array.of(1,6,3,0,2,6,8,1),4)
  cerca.geometry.setAttribute('aArbol',a)
  cerca.setMatrixAt(0,new Matrix4().makeTranslation(0,0,-8))
  cerca.setMatrixAt(1,new Matrix4().makeTranslation(0,0,-800))
  grupo.material=cerca.material
  grupo.userData.grupos=[{cerca,caja:{x0:-1,x1:1,z0:-801,z1:-7}}]
  grupo.actualizar=()=>42
  const camara=new PerspectiveCamera(), opciones={camara,altoPx:800,color:1}
  ampliarBosque(grupo,false)
  expect(grupo.actualizar(opciones)).toBe(42)
  const m=grupo.children.at(-1)
  cerca.setMatrixAt(1,new Matrix4().makeTranslation(0,0,6))
  grupo.actualizar(opciones)
  expect(m.count).toBe(1)
  expect(m.castShadow).toBe(false)
  a.setY(0,5)
  grupo.actualizar(opciones)
  expect(m.geometry.attributes.aArbol.getY(0)).toBe(5)
  grupo.actualizar({...opciones,color:0})
  expect(m.visible).toBe(false)
  cerca.visible=false
  grupo.actualizar(opciones)
  expect(m.visible).toBe(false)
})
test('el paisaje opera en valleColor antes de la orilla',()=>{
 const {material}=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
 paisaje(material)
 const s={...ShaderLib.lambert,uniforms:{}}
 material.onBeforeCompile(s)
 expect(s.fragmentShader).toContain('estrato')
})

import { capitolio } from '../../src/hitos/capitolio.js'
import { MAT } from '../../src/hitos/lienzo.js'
test('el fuste y las frondas de los chaguaramos conservan su identidad al agrupar el hito',()=>{
 const tipos=new Set()
 capitolio({geo(g,{mat}){tipos.add(mat);g.dispose()}},{anio:1911,componente:'palmas'})
 expect(tipos.has(MAT.FRONDAS)).toBe(true)
 expect(tipos.has(MAT.ESTIPITE)).toBe(true)
})
