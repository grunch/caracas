import { test,expect } from 'vitest'
import { Group, PerspectiveCamera } from 'three'
import { crearPaseantes } from '../../../src/graficos/personas/instancias.js'
import { caminar,reparto } from '../../../src/graficos/habitantes.js'

test('reemplazo exclusivo con cupos de 6 y 12, histéresis y liberación',()=>{
  const grupo=new Group(), cam=new PerspectiveCamera(60,1,.1,300)
  const modelo=crearPaseantes(grupo)
  const actores=reparto(4).filter(a=>a.tipo==='persona').map((a,i)=>({a,x:0,y:0,z:-4-i*.02,giro:0,pose:caminar(a,1)}))
  const total=()=>grupo.children.filter(m=>m.visible).reduce((s,m)=>s+m.count,0)
  for(const nivel of [1,2,1,2]) {
    expect(modelo.actualizar(actores,cam,700,nivel).size).toBe(nivel*6)
    expect(total()).toBe(nivel*6)
  }
  cam.position.z=8
  expect(modelo.actualizar(actores,cam,700,2).size).toBeGreaterThan(0)
  cam.position.z=22
  expect(modelo.actualizar(actores,cam,700,2).size).toBe(0)
  expect(total()).toBe(0)
  modelo.liberar()
  expect(grupo.children).toEqual([])
})

test('comparte la tabla de marcha y retira las mallas del nivel anterior',()=>{
  const grupo=new Group(), cam=new PerspectiveCamera(60,1,.1,300)
  const modelo=crearPaseantes(grupo)
  const actores=[0,1].map(k=>({
    a:{tipo:'persona',k,largo:.58*(.93+.025*k)*5},x:0,y:0,z:-3,giro:0,
    pose:{paso:0,fase:1,caderas:0,peso:-.035,hombros:0},
  }))
  modelo.actualizar(actores,cam,610,2)
  expect(grupo.children).toHaveLength(2)
  const [uno,dos]=grupo.children.map(m=>m.userData.detalleZona)
  expect(uno.textura).toBe(dos.textura)
  expect(uno.marcha).toBe(dos.marcha)
  expect(uno.marcha.bytes()).toBe(27648)
  const viejos=grupo.children.slice()
  modelo.actualizar(actores,cam,610,1)
  expect(grupo.children).toHaveLength(2)
  expect(viejos.every(m=>m.parent===null)).toBe(true)
  modelo.liberar()
  expect(uno.marcha.bytes()).toBe(0)
})

test('la textura de poses conserva la transformación de cada actor al reordenar el lote',async()=>{
  const {poseHumana}=await import('../../../src/graficos/personas/ciclos.js')
  const grupo=new Group(), cam=new PerspectiveCamera(60,1,.1,300)
  const modelo=crearPaseantes(grupo)
  const actores=[0,3].map((k,i)=>({a:{tipo:'persona',k},x:i*.1,y:0,z:-3-i,giro:0,
    pose:{fase:i?.3:-.3,paso:i?.5:-.5}}))
  for(const orden of [actores,actores.slice().reverse()]){
    modelo.actualizar(orden,cam,610,2)
    const [m]=grupo.children
    expect(m.count).toBe(2)
    const {data,width}=m.userData.detalleZona.textura.image
    expect(width).toBe(56)
    for(let i=0;i<2;i++){
      const fila=m.geometry.attributes.filaPaseo.getX(i)
      const z=m.instanceMatrix.array[i*16+14]
      const {pose}=actores.find(v=>v.z===z)
      const directo=poseHumana(pose)
      const inicio=fila*width*4
      expect(data.slice(inicio,inicio+13*16)).toEqual(new Float32Array(directo.flatMap(m=>m.elements)))
    }
    actores[0].z=actores[0].z===-3?-6:-3
  }
  modelo.liberar()
})
