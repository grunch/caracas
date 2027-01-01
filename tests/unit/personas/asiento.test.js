import { test,expect } from 'vitest'
import { destinos, crearPaseo } from '../../../src/graficos/personas/destinos.js'
import { sentarse, reservar } from '../../../src/graficos/personas/asiento.js'
import { caminar, reparto } from '../../../src/graficos/habitantes.js'

test('ocho orientaciones con aproximación, giro, reposo y salida continuos',()=>{
  for(const ruta of destinos(4))for(const k of [0,4]){
    const actor={...ruta,k}
    let anterior, error=0
    const fases=new Set()
    for(let i=0;i<30*60;i++){
      const p=sentarse(actor,i/60,caminar)
      fases.add(p.accion)
      if(anterior)error=Math.max(error,Math.hypot(p.x-anterior.x,p.z-anterior.z))
      if(p.accion==='sentado'){
        const [x,,z]=actor.plaza.asiento
        if(Math.hypot(p.x-x,p.z-z)>.001||Math.cos(p.giro-actor.plaza.giro)<.999)throw Error('Fuera del asiento')
      }
      anterior=p
    }
    expect(error).toBeLessThan(.04)
    expect([...fases].sort()).toEqual(['acercarse','girar','levantarse','regresar','sentado','sentarse'].sort())
  }
})

test('una sola reserva por puesto en llegadas simultáneas y liberación al retirarse',()=>{
  const plaza=destinos(4)[0].plaza
  const uno={k:1,plaza}, dos={k:2,plaza}
  const reservas=new Map()
  for(const orden of [[dos,uno],[uno,dos]]){
    reservas.clear()
    reservar(reservas,orden)
    expect([...reservas.values()]).toEqual([uno])
    reservar(reservas,[dos])
    expect([...reservas.values()]).toEqual([dos])
    reservar(reservas,[])
    expect(reservas.size).toBe(0)
  }
})

test('conservar cada fase aunque baje el perfil, cancelar al retirar la rejilla o el banco',()=>{
  const paso={id:1,libre:()=>true}, base=reparto(4)
  const fases=new Set()
  for(let t=0;t<52;t+=.15){
    const p=crearPaseo(4,base,(x,z)=>[x,z])
    const a=p.recorridos(paso,t).find(a=>a.k===6)
    const estado=p.pose(a,t,caminar)
    if(!estado.accion)continue
    fases.add(estado.accion)
    expect(p.reservas.get(a.plaza.id)).toBe(a)
    expect(p.recorridos(paso,t)).toContain(a)
    expect(p.pose(a,t,caminar)).toEqual(estado)
    p.recorridos({id:2,libre:()=>false},t)
    expect(p.reservas.size).toBe(0)
    p.recorridos(paso,t)
    p.recorridos(null,t)
    expect(p.reservas.size).toBe(0)
    p.recorridos(paso,t)
    p.liberar()
    expect(p.reservas.size).toBe(0)
    expect(crearPaseo(2,reparto(2),(x,z)=>[x,z]).recorridos(paso,t).some(a=>a.plaza)).toBe(false)
  }
  expect(fases.size).toBe(6)
})

test('las plantas conservan su ancla y el apoyo del banco se adapta a la talla',()=>{
  for(const ruta of destinos(4))for(const k of [0,4]){
    const talla=.93+.025*(k%5)
    const [x,y,z]=ruta.plaza.asiento
    for(let i=0;i<20*30;i++){
      const p=sentarse({...ruta,k},i/30,caminar)
      if(!p.asiento)continue
      const d=.43*talla*p.asiento
      const error=Math.hypot(p.x+d*Math.sin(p.giro)-x-.43*talla*Math.sin(p.giro),
        p.z+d*Math.cos(p.giro)-z-.43*talla*Math.cos(p.giro))
      if(error>1e-6||Math.abs(p.alturaAsiento*talla-y)>1e-6)throw Error('Apoyo inestable')
    }
  }
})

test('la reserva se suelta al despejar el ramal y no vuelve durante la salida',()=>{
  const p=crearPaseo(4,reparto(4),(x,z)=>[x,z])
  const paso={id:1,libre:()=>true}
  const a=p.recorridos(paso,13).find(a=>a.k===6)
  expect(p.reservas.get(a.plaza.id)).toBe(a)
  for(let t=13;t<30;t+=.1){
    p.recorridos(paso,t)
    const pose=p.pose(a,t,caminar)
    expect(p.reservas.has(a.plaza.id)).toBe(Boolean(pose.accion))
  }
  expect(p.reservas.has(a.plaza.id)).toBe(false)
})

test('la escena se puede pausar, simplificar y volver a 1843 en cada estado',async()=>{
  const {vi}=await import('vitest')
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
  const ver=(nivel,epoca=4)=>{
    U.uDetalleZona.value=nivel
    h.actualizar(camara,epoca,()=>0,{t:0,visible:true,reducido:false,paso})
    return h.actores().find(a=>a.id===6)
  }
  const acciones=new Set()
  for(const t of [7,9,11,13,21,23]){
    h.fijarTiempo(t)
    ver(2)
    await vi.dynamicImportSettled()
    const actor=ver(2)
    acciones.add(actor.accion)
    expect(ver(0)).toEqual(actor)
    expect(ver(1)).toEqual(actor)
    ver(1,2)
    expect(h.actores().every(a=>!a.destino&&!a.asiento)).toBe(true)
  }
  expect(acciones.size).toBe(6)
  h.liberar()
})

test('al dar la media vuelta la ropa y las rodillas quedan fuera del borde de las tablas', async () => {
  const { Vector3 } = await import('three')
  const { poseHumana } = await import('../../../src/graficos/personas/ciclos.js')
  const { silueta, ZONA } = await import('../../../src/graficos/personas/siluetas.js')
  const { bancoPlaza, bancos } = await import('../../../src/hitos/datos/plaza-bolivar.js')
  const { prepararAsiento } = await import('../../../src/graficos/personas/asiento.js')
  const ruta = destinos(4)[0]
  const banco = bancos[ruta.plaza.banco]
  const c = Math.cos(banco.giro), s = Math.sin(banco.giro)
  const borde = -bancoPlaza.fondoTabla / 2
  for (const k of [6, 9, 2, 1, 4]) for (const alto of [false, true]) {
    const a = { ...ruta, k }
    const visita = prepararAsiento(a)
    a.ruta = { visita }
    const talla = .93 + .025 * (k % 5)
    const g = silueta(k % 3 === 1, alto)
    const { position, peso, hueso, zona } = g.attributes
    const v = new Vector3(), w = new Vector3()
    const aristas = []
    const ropa = []
    for (let j = 0; j < position.count; j++) {
      if (zona.getX(j) === ZONA.pantalon) ropa.push(j)
    }
    const indices = g.index.array
    for (let i = 0; i < indices.length; i += 3) {
      if (zona.getX(indices[i]) !== ZONA.pantalon) continue
      for (let j = 0; j < 3; j++) aristas.push([indices[i+j], indices[i+(j+1)%3]])
    }
    const ys = new Float64Array(position.count), zs = new Float64Array(position.count)
    const alturas = [bancoPlaza.alto - bancoPlaza.espesor, bancoPlaza.alto]
    let libre = Infinity
    for (let i = 0; i < 120; i++) {
      const p = sentarse(a, visita.tramo - (i + 1) / 60, caminar)
      if (Math.cos(p.giro - banco.giro) < -.999999) continue
      const matrices = poseHumana({ ...p, ajuste: alto ? 1 : 0 })
      const z = (p.x - banco.x) * s + (p.z - banco.z) * c
      const angulo = p.giro - banco.giro
      for (const j of ropa) {
        v.fromBufferAttribute(position, j)
        w.copy(v).applyMatrix4(matrices[hueso.getY(j)])
        v.applyMatrix4(matrices[hueso.getX(j)]).multiplyScalar(peso.getX(j)).addScaledVector(w, peso.getY(j))
        ys[j] = v.y * talla
        zs[j] = z + talla * (v.z * Math.cos(angulo) - v.x * Math.sin(angulo))
        if (ys[j] >= alturas[0] && ys[j] <= alturas[1]) libre = Math.min(libre, borde - zs[j])
      }
      // Una cara larga puede atravesar la madera sin dejar ningún vértice dentro.
      for (const [j, l] of aristas) for (const y of alturas) {
        if ((ys[j] < y) === (ys[l] < y)) continue
        const f = (y - ys[j]) / (ys[l] - ys[j])
        libre = Math.min(libre, borde - (zs[j] + (zs[l] - zs[j]) * f))
      }
    }
    g.dispose()
    expect(Number.isFinite(libre)).toBe(true)
    expect(libre, 'separación en metros, visitante ' + k).toBeGreaterThan(0)
  }
})

test('en los dos pasos hacia atrás queda un apoyo fijo y se verifica el camino hasta el asiento', async () => {
  const { prepararAsiento } = await import('../../../src/graficos/personas/asiento.js')
  for (const k of [1, 2, 4, 6, 9]) {
    const a = { ...destinos(4)[0], k }
    const visita = prepararAsiento(a)
    a.ruta = { visita }
    const talla = .93 + .025 * (k % 5)
    const [x,,z] = a.plaza.asiento
    expect(visita.ida.largo).toBeCloseTo(Math.hypot(a.x-x, a.z-z) - .43*talla)
    let anterior
    const altos = [0,0]
    for (let i = 0; i <= 54; i++) {
      const p = sentarse(a, visita.tramo - i/60, caminar)
      const distancia = Math.hypot(p.x-x, p.z-z)
      const pies = (p.pies ?? [{},{}]).map(({ z = .055, alza = 0 }) => ({ d: distancia+z*talla, alza }))
      expect(Math.min(...pies.map(q => q.alza))).toBeLessThan(1e-7)
      for (const [j,pie] of pies.entries()) {
        altos[j] = Math.max(altos[j], pie.alza)
        if (anterior && pie.alza < 1e-7 && anterior[j].alza < 1e-7) {
          expect(pie.d).toBeCloseTo(anterior[j].d, 6)
        }
      }
      anterior = pies
    }
    expect(Math.min(...altos)).toBeGreaterThan(.05)
  }
})
