import { expect,test } from 'vitest'
import { evitarCruces } from '../../../src/graficos/personas/vecinos.js'

function pareja(){
  return [0,1].map(i=>({a:{k:4+i,tipo:'persona',largo:10},x:0,z:i*.46,giro:i*Math.PI,pose:{paso:.2}}))
}
test('dos vecinos que se cruzan se separan por su derecha con velocidad acotada',()=>{
  const lista=pareja()
  for(let i=0;i<45;i++) {
    const anterior=lista.map(v=>v.x)
    lista.forEach(v=>{v.x=0})
    evitarCruces(lista,()=>true,i/60)
    for(let j=0;j<2;j++)expect(Math.abs(lista[j].x-anterior[j])).toBeLessThan(.012)
  }
  expect(lista[0].x-lista[1].x).toBeGreaterThan(.48)
})
test('con un obstáculo y sin ruta, no se cruza el borde',()=>{
  const lista=pareja()
  for(let i=0;i<10;i++)evitarCruces(lista,()=>false,i/30)
  expect(lista.map(v=>v.x)).toEqual([0,0])
})

test('redibujar la misma pose por una carga no acumula la separación',()=>{
  const lista=pareja()
  evitarCruces(lista,()=>true,1)
  evitarCruces(lista,()=>true,1.1)
  const antes=lista.map(v=>[v.x,v.z])
  expect(antes[0][0]).toBeGreaterThan(0)
  for(let i=0;i<4;i++)evitarCruces(lista,()=>true,1.1)
  expect(lista.map(v=>[v.x,v.z])).toEqual(antes)
})

test('un peatón quieto conserva el puesto y el caminante le cede espacio',()=>{
  const lista=pareja()
  lista[1].a.largo=0
  for(let i=0;i<90;i++) evitarCruces(lista,()=>true,i/60)
  expect(lista[1].x).toBe(0)
  expect(Math.abs(lista[0].x)).toBeGreaterThanOrEqual(.53)
})
test('el orden de llegada no altera el cruce ni entrega un desvío de otra época',()=>{
  const una=pareja(), otra=pareja().reverse()
  for(let i=0;i<90;i++) for(const grupo of [una,otra]) evitarCruces(grupo,()=>true,i/60)
  expect(una.map(v=>v.x)).toEqual(otra.reverse().map(v=>v.x))
  evitarCruces(una,()=>false,0)
  expect(una.map(v=>v.x)).toEqual([0,0])
})

test('las parejas y quienes comparten el paseo difieren en ritmo, talla o ropa desde la entrada',async()=>{
  const {atuendo}=await import('../../../src/graficos/figuras.js')
  const {tallaDe}=await import('../../../src/graficos/personas/proyeccion.js')
  const {caminar,reparto}=await import('../../../src/graficos/habitantes.js')
  const base=reparto(4)
  for(const [i,j] of [[1,7],[0,6],[4,5],[10,11],[2,8],[3,9]]){
    const [a,b]=[base[i],base[j]]
    expect(atuendo(a.k,4)).not.toEqual(atuendo(b.k,4))
    expect(tallaDe(a)).not.toEqual(tallaDe(b))
    if(a.largo)expect(caminar(a,1).paso).not.toBe(caminar(b,1).paso)
  }
})

test('el adelantamiento se reparte entre los dos sin cambiar su identidad',()=>{
  const lista=pareja()
  lista[1].giro=0
  evitarCruces(lista,()=>true,10,true)
  expect(lista[0].x-lista[1].x).toBeGreaterThan(.5)
  expect(lista.map(v=>v.a.k)).toEqual([4,5])
  lista[1].z=5
  lista[1]={...lista[1],origenZ:5}
  evitarCruces(lista,()=>true,11,true)
  expect(lista.map(v=>v.x)).toEqual([0,0])
})

test('un tercer vecino excluye la esquiva que invadiría su puesto',()=>{
  for(const captura of [false,true])for(const invertir of [false,true]){
    const lista=[0,-.6,.6].map((x,k)=>({x,z:0,giro:0,pose:{},a:{k,tipo:'persona',largo:k?0:4}}))
    const centro=lista[0]
    if(invertir)lista.reverse()
    for(let i=0;i<90;i++)evitarCruces(lista,()=>true,i/60,captura)
    expect(centro.x).toBe(0)
  }
})
