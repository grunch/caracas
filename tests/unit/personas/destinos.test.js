import { test,expect,vi } from 'vitest'
import { destinos, transitable } from '../../../src/graficos/personas/destinos.js'

test('ocho accesos exclusivos y estables frente a los bancos, fuera del jardín',()=>{
  const rutas=destinos(4)
  expect(rutas).toHaveLength(8)
  expect(new Set(rutas.map(r=>r.plaza.id)).size).toBe(8)
  expect(destinos(4)).toEqual(rutas)
  expect(destinos(2)).toEqual([])
  for(const a of rutas){
    const [x,,z]=a.plaza.acceso
    expect(Math.hypot(a.x+a.largo*Math.sin(a.giro)-x,a.z+a.largo*Math.cos(a.giro)-z)).toBeLessThan(.001)
    expect(Math.hypot(a.x,a.z)).toBeGreaterThan(16)
  }
})
test('validar todos los segmentos de la ruta una vez por rejilla, con altas tardías',()=>{
  const a=destinos(4)[0]
  const mundo=(x,z)=>[x,z]
  expect(transitable(a,null,mundo)).toBe(false)
  const paso={id:Symbol(),libre:vi.fn(()=>true)}
  expect(transitable(a,paso,mundo)).toBe(true)
  expect(paso.libre.mock.calls.length).toBeGreaterThanOrEqual(a.largo/.10)
  paso.libre.mockClear()
  expect(transitable(a,paso,mundo)).toBe(true)
  expect(paso.libre).not.toHaveBeenCalled()
  const [X,,Z]=a.plaza.acceso
  expect(transitable(a,{id:Symbol(),libre:(x,z)=>Math.hypot(X-x,Z-z)>.04},mundo)).toBe(false)
})

test('el reparto mantiene los mismos actores y la semilla elige un banco por paseo',async()=>{
  const {crearPaseo}=await import('../../../src/graficos/personas/destinos.js')
  const {reparto}=await import('../../../src/graficos/habitantes.js')
  const base=reparto(4)
  const mundo=(x,z)=>[x,z]
  const paso={id:Symbol(),libre:()=>true}
  const paseo=crearPaseo(4,base,mundo,1101)
  const lista=paseo.recorridos(paso)
  expect(lista.map(a=>a.k)).toEqual(base.map(a=>a.k))
  expect(paseo.recorridos(paso)).toBe(lista)
  expect(paseo.recorridos(null)).toBe(base)
  const ids=lista=>lista.filter(a=>a.plaza).map(a=>a.plaza.banco)
  expect(new Set(ids(lista)).size).toBe(4)
  expect(ids(crearPaseo(4,base,mundo,1101).recorridos(paso))).toEqual(ids(lista))
  expect(ids(crearPaseo(4,base,mundo,1102).recorridos(paso))).not.toEqual(ids(lista))
  expect(crearPaseo(2,base,mundo).recorridos(paso)).toBe(base)
  expect(base.every(a=>!a.plaza)).toBe(true)
  const obstaculo={id:Symbol(),libre:()=>false}
  expect(paseo.recorridos(obstaculo).every(a=>!a.plaza)).toBe(true)
})

test('una planta que llega tarde corta también el interior del segmento',()=>{
  const a=destinos(4)[2]
  const X=a.x+Math.sin(a.giro)*a.largo*.5
  const Z=a.z+Math.cos(a.giro)*a.largo*.5
  const libre=(x,z)=>Math.hypot(x-X,z-Z)>.045
  expect(transitable(a,{id:Symbol(),libre:()=>true},(x,z)=>[x,z])).toBe(true)
  expect(transitable(a,{id:Symbol(),libre},(x,z)=>[x,z])).toBe(false)
})

test('cada ramal llega desde una entrada con paso continuo al cambiar de dirección',async()=>{
  const {crearPaseo}=await import('../../../src/graficos/personas/destinos.js')
  const {caminar,reparto}=await import('../../../src/graficos/habitantes.js')
  const paseo=crearPaseo(4,reparto(4),(x,z)=>[x,z])
  for(const a of paseo.recorridos({id:1,libre:()=>true}).filter(a=>a.plaza)){
    let maxPaso=0, anterior, lejos=0, cerca=Infinity, maxGiro=0
    for(let i=0;i<=50*60;i++){
      const p=paseo.pose(a,i/60,caminar), [x,,z]=a.plaza.acceso
      lejos=Math.max(lejos,Math.hypot(p.x,p.z))
      cerca=Math.min(cerca,Math.hypot(p.x-x,p.z-z))
      if(anterior) {
        // Ahora se atraviesa el acceso sin detenerse. Medir también el
        // segmento barrido entre dos cuadros, conservando la cota de 1 mm.
        const dx=p.x-anterior.x, dz=p.z-anterior.z
        const u=((x-anterior.x)*dx+(z-anterior.z)*dz)/(dx*dx+dz*dz)
        if(u>0 && u<1)cerca=Math.min(cerca,Math.hypot(anterior.x+u*dx-x,anterior.z+u*dz-z))
        maxPaso=Math.max(maxPaso,Math.hypot(p.x-anterior.x,p.z-anterior.z))
        maxGiro=Math.max(maxGiro,Math.acos(Math.cos(p.giro-anterior.giro)))
      }
      anterior=p
    }
    expect(lejos).toBeGreaterThan(32)
    expect(cerca).toBeLessThan(.001)
    expect(maxPaso).toBeLessThan(.03)
    expect(maxGiro).toBeLessThan(.09)
  }
})

test('cada cuarto de vuelta levanta un pie por vez y mantiene el apoyo en el mundo',async()=>{
  const {crearPaseo}=await import('../../../src/graficos/personas/destinos.js')
  const {caminar,reparto}=await import('../../../src/graficos/habitantes.js')
  const paseo=crearPaseo(4,reparto(4),(x,z)=>[x,z])
  for(const a of paseo.recorridos({id:1,libre:()=>true}).filter(a=>a.plaza)){
    for(const tramo of a.ruta.tramos.filter(r=>Math.abs(r.viraje)<2)){
      const altos=[0,0]
      let anterior
      for(let i=0;i<95;i++){
        const p=caminar(tramo,0,tramo.segundos-.95+(i+.5)/100)
        expect(p.pies).toHaveLength(2)
        const c=Math.cos(p.giro),s=Math.sin(p.giro)
        const plantas=p.pies.map(({x,z,alza})=>({x:x*c+z*s,z:z*c-x*s,alza}))
        expect(Math.min(...plantas.map(p=>p.alza))).toBeLessThan(1e-6)
        for(const [j,pie] of plantas.entries()){
          altos[j]=Math.max(altos[j],pie.alza)
          const q=anterior?.[j]
          if(q && q.alza<1e-7 && pie.alza<1e-7)
            expect(Math.hypot(q.x-pie.x,q.z-pie.z)).toBeLessThan(1e-6)
        }
        anterior=plantas
      }
      expect(Math.min(...altos)).toBeGreaterThan(.05)
    }
  }
})

test('bajar el detalle en mitad de una visita mantiene la ruta y la posición',async()=>{
  const {crearHabitantes}=await import('../../../src/graficos/habitantes.js')
  const {Group,PerspectiveCamera}=await import('three')
  const {crearCoords}=await import('../../../src/coords.js')
  const coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
  const camara=new PerspectiveCamera(100,2,.1,1000)
  camara.position.set(0,6,40)
  camara.updateMatrixWorld()
  const U={uDetalleZona:{value:2},uOla:{value:9000},uAnchoOla:{value:30}}
  const h=crearHabitantes(new Group(),{coords,U,pedirCuadro:()=>{},params:new URLSearchParams('capture')})
  const paso={id:1,libre:()=>true}
  h.fijarTiempo(8)
  const ver=nivel=>{
    U.uDetalleZona.value=nivel
    h.actualizar(camara,4,()=>0,{t:8,visible:true,reducido:false,paso})
    return h.actores()
  }
  ver(2)
  await vi.dynamicImportSettled()
  const despues=ver(2)
  expect(despues.some(a=>a.destino)).toBe(true)
  expect(ver(0)).toEqual(despues)
  expect(ver(1)).toEqual(despues)
  h.liberar()
})

test('la primera carga espera a que el caminante visible salga del encuadre',async()=>{
  const {crearPaseo}=await import('../../../src/graficos/personas/destinos.js')
  const {reparto}=await import('../../../src/graficos/habitantes.js')
  const base=reparto(4), visibles=[{a:base[6]}]
  const paseo=crearPaseo(4,base,(x,z)=>[x,z],1101,visibles)
  const paso={id:1,libre:()=>true}
  expect(paseo.recorridos(paso)[6]).toBe(base[6])
  visibles.length=0
  expect(paseo.recorridos(paso)[6].plaza).toBeTruthy()
})
