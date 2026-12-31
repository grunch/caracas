import {test,expect} from 'vitest'
import {Group} from 'three'
import { crearCopas } from '../../src/graficos/copa-plaza.js'

test('un lote de ramillas para los dieciséis árboles sin cargar el mercado ni el nivel Bajo',()=>{
  const grupo=new Group()
  const copa=crearCopas(grupo,{x:0,z:0},0)
  for(const [e,n] of [[1,2],[2,2],[4,0],[4,1],[4,2],[6,2],[1,1]]){
    copa.actualizar(e,n,()=>0)
    const seVe=e>=3 && n===2
    expect(grupo.children.filter(m=>m.visible)).toHaveLength(seVe?1:0)
    if(seVe){
      const m=grupo.children[0]
      expect(m.count%16).toBe(0)
      expect(m.count*m.geometry.index.count/3).toBeLessThan(200000)
      expect(m.instanceMatrix.array.every(Number.isFinite)).toBe(true)
    }
  }
  copa.liberar()
  expect(grupo.children).toHaveLength(0)
})

test('el reverso recibe una parte de la luz solar filtrada por la hoja',async()=>{
  const {ShaderLib}=await import('three')
  const grupo=new Group()
  const copas=crearCopas(grupo,{x:0,z:0},0)
  copas.actualizar(4,2,()=>0)
  const shader={...ShaderLib.lambert}
  grupo.children[0].material.onBeforeCompile(shader)
  expect(shader.fragmentShader).toContain('directionalLights[0].direction')
  expect(shader.fragmentShader).toContain('diffuseColor.rgb')
  copas.liberar()
})

test('las ramillas siguen los cinco lóbulos, con inclinación propia y sin formar un anillo horizontal',async()=>{
  const {Matrix4}=await import('three')
  const grupo=new Group()
  const copas=crearCopas(grupo,{x:0,z:0},0)
  copas.actualizar(4,2,()=>0)
  const m=grupo.children[0], matriz=new Matrix4()
  const alzas=[], inclinaciones=[]
  for(let i=0;i<m.count/16;i++){
    m.getMatrixAt(i,matriz)
    alzas.push(matriz.elements[13])
    inclinaciones.push(matriz.elements[9])
  }
  expect(Math.min(...inclinaciones)).toBeLessThan(-.14)
  expect(Math.max(...inclinaciones)).toBeGreaterThan(.14)
  expect(Math.max(...alzas)-Math.min(...alzas)).toBeGreaterThan(5)
  expect(Math.min(...alzas)).toBeGreaterThan(3.5)
  copas.liberar()
})

test('el ensayo urbano descarta el jardín lejano y solo conserva ramillas próximas',()=>{
  const grupo=new Group(), copa=crearCopas(grupo,{x:0,z:0},0)
  const observar=(nivel,x,z)=>copa.actualizar(4,nivel,()=>0,{x,z})
  observar(2,1100,0)
  expect(grupo.children).toHaveLength(0)
  observar(2,32,28)
  const m=grupo.children[0]
  expect(m.count).toBeGreaterThan(0)
  expect(m.count).toBeLessThan(1760)
  const alto=m.count
  observar(1,32,28)
  expect(grupo.children[0].count).toBeLessThan(alto)
  expect(grupo.children[0].count).toBeGreaterThan(0)
  observar(2,32,28)
  expect(grupo.children).toHaveLength(1)
  expect(grupo.children[0].count).toBe(alto)
  observar(2,-990,-140)
  expect(grupo.children).toHaveLength(0)
})

test('el núcleo se abre solo en la copa propia y mantiene el color a distancia',async()=>{
  const { claros }=await import('../../src/graficos/superficies/claros.js')
  expect(claros).toContain('smoothstep(24.,70.')
  expect(claros).toContain('discard')
  expect(claros).toContain('fwidth')
})
test('las caras iluminadas coinciden con las normales de cada hoja',async()=>{
  const {Vector3}=await import('three')
  const grupo=new Group()
  const copa=crearCopas(grupo,{x:0,z:0},0)
  copa.actualizar(4,2,()=>0)
  const {attributes,index}=grupo.children[0].geometry
  const vertice=i=>new Vector3().fromBufferAttribute(attributes.position,index.getX(i))
  for(let i=0;i<index.count;i+=3){
    const a=vertice(i)
    const frente=vertice(i+1).sub(a).cross(vertice(i+2).sub(a))
    const normal=new Vector3().fromBufferAttribute(attributes.normal,index.getX(i))
    expect(frente.dot(normal)).toBeGreaterThan(0)
  }
  copa.liberar()
})

test('las ramillas esperan al tronco y desaparecen al acostar la ciudad',()=>{
  const grupo=new Group(), U={uOla:{value:0},uAnchoOla:{value:120}}
  const copas=crearCopas(grupo,{x:0,z:0},0,U)
  for(const [ola,n] of [[0,0],[110,0],[250,1],[80,0],[250,1]]){
    U.uOla.value=ola
    copas.actualizar(4,2,()=>0)
    expect(grupo.children).toHaveLength(n)
  }
  copas.liberar()
})

test('el sol directo y el trasluz de la copa comparten la sombra de la ciudad',async()=>{
  const {ShaderLib}=await import('three')
  const {uniformsDeLuz}=await import('../../src/shader/sombra.js')
  const grupo=new Group(), U=uniformsDeLuz()
  const copas=crearCopas(grupo,{x:0,z:0},0,U)
  copas.actualizar(4,2,()=>0)
  const shader={...ShaderLib.lambert,uniforms:{}}
  grupo.children[0].material.onBeforeCompile(shader)
  expect(shader.uniforms.tSombra).toBe(U.tSombra)
  expect(shader.uniforms.uSombraMat).toBe(U.uSombraMat)
  expect(shader.vertexShader).toContain('modelMatrix * instanceMatrix')
  expect(shader.fragmentShader).toContain('solEn(vHoja')
  expect(shader.fragmentShader).toContain('directDiffuse *= solHoja')
  expect(shader.fragmentShader).toContain('incidencia * solHoja')
  copas.liberar()
})
