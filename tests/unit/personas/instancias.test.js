import { test,expect } from 'vitest'
import { Group, PerspectiveCamera } from 'three'
import { crearPaseantes } from '../../../src/graficos/personas/instancias.js'
import { caminar,reparto } from '../../../src/graficos/habitantes.js'

test('los dos niveles conservan la piel, ropa y sombrero de la persona simple de 1911',async()=>{
  const {Color}=await import('three')
  const grupo=new Group(), cam=new PerspectiveCamera(60,1,.1,300)
  const modelo=crearPaseantes(grupo)
  const actores=[0,1].map(k=>({a:{tipo:'persona',k},x:0,y:0,z:-3-k,giro:0,pose:{}}))
  for(const nivel of [1,2]){
    modelo.actualizar(actores,cam,600,nivel)
    const {data,width}=grupo.children[0].userData.detalleZona.textura.image
    for(const [i,paleta] of [
      [0,[0x8e5237,0x333748,0x29262b,0xeedebd,0x29262b]],
      [1,[0xb97750,0x476478,0x623f53,0x476478,0xe4c995]],
    ]){
      for(const [j,col] of [0,2,3,4,5].entries()){
        const inicio=(i*width+52+col)*4
        expect(data.slice(inicio,inicio+3)).toEqual(new Float32Array(new Color(paleta[j]).toArray()))
      }
    }
  }
  modelo.liberar()
})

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
    expect(width).toBe(58)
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

test('descartar la carga tardía en Bajo y mantener el reloj al volver a Alto',async()=>{
  const {crearHabitantes}=await import('../../../src/graficos/habitantes.js')
  const {crearCoords}=await import('../../../src/coords.js')
  const {vi}=await import('vitest')
  const coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
  const grupo=new Group(), cam=new PerspectiveCamera(60,1,.1,1000)
  const U={uOla:{value:9000},uAnchoOla:{value:30},uDetalleZona:{value:0}}
  const pedirCuadro=vi.fn()
  const h=crearHabitantes(grupo,{coords,U,pedirCuadro,params:new URLSearchParams('capture')})
  const suelo=()=>0
  const ver=nivel=>{
    U.uDetalleZona.value=nivel
    cam.updateMatrixWorld()
    h.actualizar(cam,4,suelo,{visible:true,reducido:false})
    return grupo.children.filter(m=>m.name.startsWith('Paseantes') && m.count)
  }
  cam.position.set(0,3,25)
  ver(0)
  const {x,y,z}=h.actores().find(a=>a.tipo==='persona')
  cam.position.set(x,y+1,z+3)
  ver(2)
  const antes=h.actores()
  expect(ver(0)).toHaveLength(0)
  await vi.dynamicImportSettled()
  expect(pedirCuadro).not.toHaveBeenCalled()
  ver(2)
  await vi.waitFor(()=>expect(pedirCuadro).toHaveBeenCalledTimes(1))
  expect(ver(2).length).toBeGreaterThan(0)
  expect(h.actores()).toEqual(antes)
  expect(ver(0)).toHaveLength(0)
  expect(h.actores()).toEqual(antes)
  h.liberar()
})

test('en Alto se mezclan a lo sumo cuatro apoyos y el quinto no hereda la corrección',()=>{
  const grupo=new Group(), cam=new PerspectiveCamera(60,1,.1,300)
  const modelo=crearPaseantes(grupo)
  const pose={paso:0,fase:0}
  const actores=[300,275,250,210,200,150].map(px=>({
    a:{tipo:'persona',k:0},x:0,y:-.85,z:-.93*1.77*300*cam.projectionMatrix.elements[5]/px,
    pose,giro:0,
  }))
  let consultas=0
  const piso=()=>{consultas++;return -.81}
  modelo.actualizar(actores,cam,600,1,piso)
  expect(consultas).toBe(0)
  modelo.actualizar(actores,cam,600,2,piso)
  expect(consultas).toBe(16)
  const {data,width}=grupo.children[0].userData.detalleZona.textura.image
  const pie=i=>data[i*width*4+5*16+13]
  expect(pie(0)).toBeCloseTo(.04/.93,5)
  expect(pie(3)).toBeCloseTo(.02/.93,5)
  expect(pie(4)).toBe(0)
  expect(pie(5)).toBe(0)
  expect(pose).toEqual({paso:0,fase:0})
  modelo.liberar()
})
test('la respuesta de la piel se limita a su zona y ocurre en luz lineal antes de la salida',async()=>{
  const {ShaderLib}=await import('three')
  const grupo=new Group(), cam=new PerspectiveCamera(60,1,.1,300)
  const modelo=crearPaseantes(grupo)
  const a=reparto(4).find(a=>a.tipo==='persona')
  modelo.actualizar([{a,x:0,y:0,z:-3,giro:0,pose:caminar(a,1)}],cam,700,2)
  const shader={...ShaderLib.standard,uniforms:{}}
  grupo.children[0].material.onBeforeCompile(shader)
  expect(shader.vertexShader).toContain('pielPaseoFrag=')
  expect(shader.fragmentShader.indexOf('pielPaseoFrag*')).toBeGreaterThan(shader.fragmentShader.indexOf('#include <lights_fragment_end>'))
  expect(shader.fragmentShader.indexOf('pielPaseoFrag*')).toBeLessThan(shader.fragmentShader.indexOf('#include <colorspace_fragment>'))
  modelo.liberar()
})

test('el pliegue de la ropa sigue las tablas por talla y se retira al dejar el banco', async () => {
  const { destinos } = await import('../../../src/graficos/personas/destinos.js')
  const { sentarse, prepararAsiento } = await import('../../../src/graficos/personas/asiento.js')
  const grupo = new Group(), cam = new PerspectiveCamera(60, 1, .1, 300)
  const modelo = crearPaseantes(grupo)
  for (const nivel of [1, 2]) for (const k of [1, 2, 4, 6, 9]) {
    const a = { ...destinos(4)[0], k, tipo:'persona' }
    const visita = prepararAsiento(a)
    a.ruta = { visita }
    const [x,,z] = a.plaza.asiento, talla = .93 + .025 * (k%5)
    const leer = t => {
      const pose = sentarse(a, t, caminar)
      modelo.actualizar([{ a, x:0, y:0, z:-3, giro:0, pose }], cam, 600, nivel)
      const {data, width} = grupo.children.find(m => m.visible).userData.detalleZona.textura.image
      expect(width).toBe(58)
      return { alto:data[54*4+3], borde:data[55*4+3], distancia:Math.hypot(pose.x-x,pose.z-z) }
    }
    for (const t of [visita.tramo-.4, visita.tramo, visita.tramo+.6, visita.tramo+2, visita.tramo+visita.pausa+.1]) {
      const { alto, borde, distancia } = leer(t)
      expect(alto*talla).toBeCloseTo(.45, 6)
      expect(borde*talla+distancia).toBeCloseTo(.31, 6)
    }
    expect(leer(visita.total-1).alto).toBe(0)
    expect(leer(1).alto).toBe(0)
  }
  modelo.liberar()
})

test('Alto conserva el detalle a media distancia sin adelantar la entrada en Medio',()=>{
  const grupo=new Group(), cam=new PerspectiveCamera(60,1,.1,300)
  const modelo=crearPaseantes(grupo)
  const a={tipo:'persona',k:0}
  const ver=(nivel,px)=>{
    const actor={a,x:0,y:-.85,z:-.93*1.77*300*cam.projectionMatrix.elements[5]/px,giro:0,pose:{}}
    return modelo.actualizar([actor],cam,600,nivel).has(a)
  }
  try {
    expect(ver(1,95)).toBe(false)
    expect(ver(2,59)).toBe(false)
    expect(ver(2,61)).toBe(true)
    expect(ver(2,49)).toBe(true)
    expect(ver(2,47)).toBe(false)
    expect(ver(2,55)).toBe(false)
    expect(ver(2,92)).toBe(true)
    expect(ver(1,92)).toBe(false)
    expect(ver(1,101)).toBe(true)
    expect(ver(1,81)).toBe(true)
    expect(ver(1,79)).toBe(false)
  } finally { modelo.liberar() }
})

test('figuras sencillas y articuladas reciben la misma sombra de la calle en Alto',async()=>{
  const {figuras}=await import('../../../src/graficos/figuras.js')
  const {uniformsDeLuz}=await import('../../../src/shader/sombra.js')
  const {ShaderLib}=await import('three')
  const U={...uniformsDeLuz(),uDetalleZona:{value:2},uColor:{value:1}}
  for(const simple of [true,false]){
    const grupo=new Group()
    const modelo=simple ? figuras(grupo,U) : crearPaseantes(grupo,U)
    if(!simple){
      const actor={a:{tipo:'persona',k:0},x:0,y:0,z:-3,giro:0,pose:{}}
      modelo.actualizar([actor],new PerspectiveCamera(60,1,.1,300),600,2)
    }
    const shader={...ShaderLib[simple?'lambert':'standard'],uniforms:{}}
    grupo.children[0].material.onBeforeCompile(shader)
    expect(shader.uniforms.tSombra).toBe(U.tSombra)
    expect(shader.uniforms.uDetalleZona).toBe(U.uDetalleZona)
    expect(shader.fragmentShader).toContain('uDetalleZona > 1.5 && uColor == 1.')
    expect(shader.fragmentShader).toContain('solEn(mundoActor')
    if(!simple){
      const piel=shader.fragmentShader.indexOf('reflectedLight.directDiffuse+=pielPaseoFrag*')
      expect(piel).toBeGreaterThan(shader.fragmentShader.indexOf('#include <lights_fragment_end>'))
      expect(piel).toBeLessThan(shader.fragmentShader.indexOf('reflectedLight.directDiffuse *= solActor'))
    }
    expect(shader.vertexShader).toContain('instanceMatrix * vec4(transformed')
    modelo.liberar()
  }
})
