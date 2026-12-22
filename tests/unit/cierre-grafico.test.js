import { test, expect } from 'vitest'
import { geometria } from '../../src/graficos/torre-fachadas.js'
import { crearTeselasFinas } from '../../src/teselas.js'
import { detalleDe } from '../../src/calidad.js'

const f={ancla:[10,10],origen:[0,0],eje:[1,0],normal:[0,-1],largo:20,semilla:123,vida:[1,7]}
const c={tipo:'dintel',x:2,y:3,z:.05,w:1,h:.1,d:.14,color:0xfeeec1}
test('las piezas adosadas comparten color y conservan las cinco caras exteriores',()=>{
  const g=geometria([{f,c}],true)
  expect(g.attributes.aAcabado).toBe(g.attributes.aColor)
  expect(g.drawRange.count).toBe(30)
  for(let j=0;j<30;j++) expect(g.attributes.normal.getZ(g.index.getX(j))).not.toBe(-1)
  const libre=geometria([{f,c},{f,c:{...c,z:.22}}],true)
  expect(Math.min(libre.drawRange.count,libre.index.count)).toBe(36)
})
test('al alejarse tanto la cámara como el destino se liberan las texturas finas',async()=>{
  let liberadas=0
  const U={uFino:{value:[]},uFinoOn:{value:[]},uFinoRect:{value:Array.from({length:4},()=>({fromArray(){}}))}}
  const t=crearTeselasFinas({laminas:{ancho:10000,alto:8000,tesela:3072,cols:4,rows:3},U,
    cargar:async()=>({dispose(){liberadas++}}),pedirCuadro(){},respaldo:()=>null})
  t.update(2000,2000,true)
  await new Promise(ok=>setTimeout(ok,0))
  t.update(2000,2000,true,{px:3000,py:3000,activo:false})
  expect(liberadas).toBe(0)
  t.update(2000,2000,false)
  expect(t.cargadas).toEqual([])
  expect(U.uFino.value).toEqual([null,null,null,null])
  expect(liberadas).toBe(4)
})
test('el perfil de teléfono acorta la sombra lejana y reserva follaje para primer plano',()=>{
  const d=detalleDe({liviano:true})
  expect(d.sombraConstruidoM).toBeLessThan(2500)
  expect(d.sombraArbolesM).toBeGreaterThanOrEqual(1200)
  expect(d.pixelesDeArbol).toBeGreaterThan(40)
  expect(detalleDe({minimo:true}).paresContacto).toBe(0)
})
