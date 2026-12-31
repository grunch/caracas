import { test, expect } from 'vitest'
import { crearVentanas } from '../../src/graficos/automatico.js'

const visita={estable:true,visible:true,movimiento:true,listo:true,nitida:true}
test.each([30,60,120])('ventana de 3 s a %i Hz',hz=>{
  const v=crearVentanas()
  let informe
  for(let i=0;i<=hz*3+1;i++) informe=v.cuadro(i*1000/hz,visita)??informe
  expect(informe.p90).toBeCloseTo(1000/hz)
  expect(informe.hz).toBe(hz)
  expect(informe.cantidad).toBeGreaterThanOrEqual(3*hz)
})
test('una ventana con resolución adaptable distingue las escalas y conserva los tiempos',()=>{
  const v=crearVentanas()
  for(let i=0;i<30;i++)v.cuadro(i*100,{...visita,escala:1})
  const mezcla=v.cuadro(3000,{...visita,escala:.75,nitida:false})
  expect(mezcla.escala).toBeNull()
  expect(mezcla.escalas).toEqual({'1':29,'0.75':1})
  expect(mezcla.nitida).toBe(false)
  expect(mezcla.p90).toBe(100)
  for(let i=31;i<=60;i++)v.cuadro(i*100,{...visita,escala:1})
  expect(v.estado().ultima).toMatchObject({escala:1,escalas:{'1':30}})
  expect(mezcla.escalas).toEqual({'1':29,'0.75':1})
  v.cuadro(6100,{...visita,escala:.75})
  v.cuadro(6200,{...visita,visible:false})
  for(let i=63;i<=93;i++)v.cuadro(i*100,{...visita,escala:1})
  expect(v.estado().ultima.escalas).toEqual({'1':30})
})
test('separar arranque, pestaña oculta, transición, reposo y pausa de la carga sostenida',()=>{
  const v=crearVentanas()
  for(const k of ['listo','visible','estable','movimiento']) v.cuadro(0,{...visita,[k]:false})
  v.cuadro(5,visita)
  v.cuadro(4000,visita)
  expect(v.estado().descartes).toEqual({carga:1,oculta:1,transicion:1,reposo:1,pausa:1})
  expect(v.estado().tirones).toBe(1)
  expect(v.estado().ultima).toBeNull()
})

import { crearAutomatico } from '../../src/graficos/automatico.js'
test('cinco ventanas rápidas, dos lentas y 30 segundos de espera sin rebote',()=>{
 const a=crearAutomatico()
 let t=0
 const medir=(p90,nitida=true,manual=false,techo='alto')=>a.medir({p90,p50:16.7,nitida},t+=3000,{manual,techo})
 for(let i=0;i<4;i++)expect(medir(17)).toBe('bajo')
 expect(medir(17)).toBe('medio')
 expect(medir(43)).toBe('medio')
 expect(medir(43)).toBe('bajo')
 for(let i=0;i<9;i++)expect(medir(17)).toBe('bajo')
 for(let i=0;i<10;i++)expect(medir(17,false)).toBe('bajo')
 for(let i=0;i<6;i++)expect(medir(17,true,true)).toBe('bajo')
 for(let i=0;i<12;i++)expect(medir(17,true,false,'bajo')).toBe('bajo')
})
test('30 fps estables no fuerzan la bajada y las pérdidas periódicas sí',()=>{
 const a=crearAutomatico()
 for(let i=1;i<=5;i++)a.medir({p90:16.7,p50:16.7,nitida:true},i*3000,{techo:'medio'})
 for(let i=6;i<=12;i++)expect(a.medir({p50:33.3,p90:33.8,nitida:true},i*3000,{techo:'medio'})).toBe('medio')
 for(let i=13;i<=14;i++)a.medir({p50:33.3,p90:59,nitida:true},i*3000,{techo:'medio'})
 expect(a.estado().nivel).toBe('bajo')
})

test('una interrupción del paseo descarta las ventanas rápidas previas',()=>{
  const auto=crearAutomatico()
  const v=crearVentanas(auto.limpiar)
  let t=0
  function tramo(n){
    for(let i=0;i<=n*180;i++){
      const m=v.cuadro(t+=1000/60,visita)
      if(m)auto.medir(m,t,{techo:'alto'})
    }
  }
  tramo(4)
  expect(auto.estado().buenas).toBe(4)
  v.cuadro(t+=1000/60,{...visita,estable:false})
  tramo(1)
  expect(auto.estado()).toMatchObject({nivel:'bajo',buenas:1})
})
test('redibujar la cámara inmóvil con el panel de medición sigue siendo reposo',async()=>{
  const { detectarMovimiento }=await import('../../src/graficos/automatico.js')
  const { PerspectiveCamera }=await import('three')
  const camara=new PerspectiveCamera()
  const cambia=detectarMovimiento()
  const v=crearVentanas()
  for(let i=0;i<300;i++)v.cuadro(i*16,{...visita,movimiento:cambia(camara)})
  expect(v.estado().ultima).toBeNull()
  expect(v.estado().descartes.reposo).toBe(300)
  camara.position.x+=.03
  expect(cambia(camara)).toBe(true)
  expect(cambia(camara)).toBe(false)
  camara.rotateY(.01)
  expect(cambia(camara)).toBe(true)
  camara.zoom+=.1
  expect(cambia(camara)).toBe(true)
})

test('Automático recupera el nivel permitido después del ahorro o una bajada temporal',async()=>{
  const { techoAutomatico }=await import('../../src/graficos/automatico.js')
  for(const memoria of [4,8,undefined]){
    const equipo={memoria,techo:'alto'}
    const a=crearAutomatico('alto')
    const techo=techoAutomatico(equipo,false)
    for(const t of [3000,6000])a.medir({p50:43,p90:50,nitida:true},t,{techo})
    expect(a.estado().nivel).toBe('medio')
    for(let t=9000;t<=60000;t+=3000)a.medir({p50:16,p90:17,nitida:true},t,{techo})
    expect(a.estado().nivel).toBe('alto')
    expect(techoAutomatico(equipo,true)).toBe('bajo')
  }
  expect(techoAutomatico({techo:'bajo'},false)).toBe('bajo')
  expect(techoAutomatico({techo:'medio'},false)).toBe('bajo')
})

test('la resolución rápida no oculta una sobrecarga sostenida ni provoca otra bajada al recuperarse', async()=>{
  const {crearResolucionAdaptable}=await import('../../src/resolucion.js')
  const r=crearResolucionAdaptable({maxima:2})
  const a=crearAutomatico('alto')
  const v=crearVentanas(a.limpiar)
  const cambios=[]
  let nivel='alto'
  for(let t=0;t<35000;){
    const ms=(nivel==='alto'?40:16)*(r.puesta/2)**2
    r.cuadro(ms)
    const m=v.cuadro(t+=ms,{...visita,nitida:r.enMovimiento===2,escala:r.puesta/2})
    if(m){
      const nuevo=a.medir(m,t,{techo:'alto'})
      if(nuevo!==nivel)cambios.push([nuevo,r.puesta])
      nivel=nuevo
    }
  }
  expect(cambios).toEqual([['medio',1.5]])
  expect(r.puesta).toBe(2)
})

test('una reducción aislada o 30 fps regulares a escala menor conservan el nivel',()=>{
  const a=crearAutomatico('alto')
  for(const [p50,p90,escalas] of [[23,24,{1:119,.75:1}],[33,34,{.75:90}]]){
    for(let i=1;i<=4;i++){
      expect(a.medir({p50,p90,nitida:false,escalas,cantidad:Object.values(escalas).reduce((a,b)=>a+b)},
        i*3000,{techo:'alto'})).toBe('alto')
    }
  }
})

test('solo una subida fallida prolonga la espera, no dos bajadas seguidas',()=>{
  const a=crearAutomatico('alto')
  const medir=(t,ms)=>a.medir({p50:ms,p90:ms,nitida:true},t,{techo:'alto'})
  for(let t=3000;t<=12000;t+=3000)medir(t,45)
  expect(a.estado()).toMatchObject({nivel:'bajo',espera:42000})
  for(let t=15000;t<=54000;t+=3000)medir(t,16)
  expect(a.estado().nivel).toBe('medio')
  medir(57000,45)
  medir(60000,45)
  expect(a.estado()).toMatchObject({nivel:'bajo',espera:120000})
})
test('la sobrecarga continua por encima de 250 ms produce ventanas, una pausa aislada se descarta',()=>{
  const a=crearAutomatico('alto')
  const v=crearVentanas(a.limpiar)
  let t=0
  const medir=(ms,estado=visita)=>{
    const m=v.cuadro(t+=ms,estado)
    if(m)a.medir(m,t,{techo:'alto'})
  }
  medir(16)
  for(let i=0;i<20;i++){medir(300);medir(16)}
  expect(v.estado().ultima).toBeNull()
  for(let i=0;i<30;i++){medir(260,{...visita,visible:false});medir(260)}
  expect(v.estado().ultima).toBeNull()
  for(let i=0;i<60;i++)medir(260)
  expect(v.estado().ultima).toMatchObject({p90:260})
  expect(a.estado().nivel).toBe('bajo')
})
