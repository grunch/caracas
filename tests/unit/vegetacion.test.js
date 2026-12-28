import { test, expect } from 'vitest'
import { ShaderLib, Group, Matrix4, PerspectiveCamera, InstancedMesh, InstancedBufferAttribute, BoxGeometry, ShaderMaterial } from 'three'
import { ampliarBosque, paisaje, ramaje } from '../../src/graficos/vegetacion.js'
import { crearMaterialCiudad } from '../../src/material.js'

test('ramas y grupos de hojas están dentro del radio autorizado',()=>{
  const g=ramaje(), p=g.attributes.position
  for(let i=0;i<p.count;i++) expect(Math.hypot(p.getX(i),p.getZ(i))).toBeLessThanOrEqual(1)
  expect(new Set(g.attributes.aParte.array).size).toBeGreaterThan(2)
  expect(g.attributes.normal.count).toBe(p.count)
})
test('el detalle añade copas con volumen, ramas y hojas inclinadas sin otra malla por árbol', () => {
  const g = ramaje()
  const { position, normal, aParte } = g.attributes
  expect(new Set(aParte.array)).toEqual(new Set([0, 1, 2, 3]))
  expect(g.index.count / 3).toBeLessThanOrEqual(800)
  const alturas = new Set()
  for (let i = 0; i < position.count; i++) {
    expect(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i))).toBeCloseTo(1)
    if (aParte.getX(i) === 2) alturas.add(position.getY(i).toFixed(1))
  }
  expect(alturas.size).toBeGreaterThan(10)
  expect(ramaje().attributes.position.array).toEqual(position.array)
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

test('los árboles retirados liberan el cupo de ramaje al llegar la ola a su pie',()=>{
  const grupo=new Group(), cerca=new InstancedMesh(new BoxGeometry(),new ShaderMaterial(),41)
  const a=new InstancedBufferAttribute(new Float32Array(41*4),4)
  cerca.geometry.setAttribute('aArbol',a)
  for(let i=0;i<41;i++){
    cerca.setMatrixAt(i,new Matrix4().makeTranslation(0,0,-8-i*.2))
    a.setXYZW(i,1,i===0?6:0,i,1)
  }
  grupo.material=cerca.material
  const ola={value:0}
  grupo.material.uniforms={uEpocaDe:{value:5},uEpocaA:{value:6},uAnchoOla:{value:4},uOlaEpoca:ola}
  grupo.userData.grupos=[{cerca,caja:{x0:-1,x1:1,z0:-17,z1:-7}}]
  grupo.actualizar=()=>41
  ampliarBosque(grupo,true)
  const m=grupo.children.at(-1)
  const opciones={camara:new PerspectiveCamera(),altoPx:800,color:1,epocas:[5,6]}
  for(const frente of [7,11,13]) {
    ola.value=frente
    grupo.actualizar(opciones)
    expect(m.count).toBe(m.instanceMatrix.count)
    const primerVivo=frente<12?0:1
    expect(m.geometry.attributes.aArbol.getZ(0)).toBe(primerVivo)
    expect(m.geometry.attributes.aArbol.getZ(m.count-1)).toBe(m.count-1+primerVivo)
  }
})

import { crearMaterialHitos } from '../../src/hitos/material.js'
import { instalarPavimentos } from '../../src/graficos/pavimentos.js'
test('los anillos se atenúan por la derivada de la fase continua del fuste',()=>{
  const ciudad=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  const hitos=crearMaterialHitos({U:ciudad.U})
  instalarPavimentos(ciudad).hitos(hitos)
  expect(hitos.fragmentShader).toContain('smoothstep(.18, .5, fwidth(faseAnillos))')
  expect(hitos.fragmentShader).toContain('fract(faseAnillos)')
})
