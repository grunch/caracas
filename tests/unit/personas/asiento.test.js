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
    expect(p.recorridos(paso,t,0)).toContain(a)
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
