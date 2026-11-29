import {describe,expect,test} from 'vitest'
import {HITOS,construirHitos,suprimirTechos,validarHitos,zonasDeSupresion} from '../../src/hitos.js'
import {hitosConPlanta} from '../../src/hitos/plantas.js'
import {rejillaDeCasas,choca} from '../../src/a-pie.js'
import {glslSuelosPropios} from '../../src/hitos/suelos-propios.js'
import {cementerioSur,CAMPOS_NORTE_1946,CONTORNO_SUR_1936,CONTORNO_SUR_1946} from '../../src/hitos/datos/cementerio-sur.js'
import {parteDe} from '../../src/hitos/partes.js'
import {crearCoords} from '../../src/coords.js'
import {recortarTramo,cementerioSur as cementerioSurParte} from '../../src/hitos/cementerio-sur.js'
import {puntoEnPoligono} from '../../src/hitos/suprimir.js'

const plano={ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]}
const coords=crearCoords(plano)

const mismoPunto=(a,b)=>a[0]===b[0]&&a[1]===b[1]
const esVertice=(p,poly)=>poly.some(q=>mismoPunto(p,q))
const area=poly=>Math.abs(poly.reduce((s,[x,z],i)=>{const [u,v]=poly[(i+1)%poly.length];return s+x*v-u*z},0))/2
const giro=([ax,az],[bx,bz],[cx,cz])=>(bx-ax)*(cz-bz)-(bz-az)*(cx-bx)
const seCruzan=(a,b,c,d)=>{
 const g=([px,pz],[qx,qz],[rx,rz])=>(qx-px)*(rz-pz)-(qz-pz)*(rx-px)
 return g(a,b,c)*g(a,b,d)<0&&g(c,d,a)*g(c,d,b)<0
}
/** Cuántos pares de lados no contiguos se cruzan: 0 en un polígono simple. */
const autocruces=poly=>{
 let n=0
 for(let i=0;i<poly.length;i++)for(let j=i+2;j<poly.length;j++){
  if(i===0&&j===poly.length-1)continue
  if(seCruzan(poly[i],poly[(i+1)%poly.length],poly[j],poly[(j+1)%poly.length]))n++
 }
 return n
}
/** Cuántos vértices están en línea recta entre sus vecinos y por tanto no aportan nada. */
const colineales=poly=>poly.filter((b,i)=>Math.abs(giro(poly[(i+poly.length-1)%poly.length],b,poly[(i+1)%poly.length]))<1e-9).length

describe('Cementerio General del Sur',()=>{
 test('recorta las vías en el perímetro irregular del recinto',()=>{
  const poligono=[[0,0],[10,0],[10,10],[6,10],[6,4],[4,4],[4,10],[0,10]]
  const tramos=recortarTramo([-2,5],[12,5],poligono)
  expect(tramos).toHaveLength(2)
  expect(tramos).toEqual([[[0,5],[4,5]],[[6,5],[10,5]]])
 })

 test('presenta tres fases con distinto nivel de certeza y conserva su cronología',()=>{
  expect(cementerioSur.nace).toBe(3)
  // el recinto de 1936 sigue en pie en 1946; la tercera parte solo dibuja los campos del norte
  expect(cementerioSur.partes.map(({fase,nace,muere})=>[fase,nace,muere])).toEqual([['inicial',3,5],['ampliado',5,0],['norte-1946',6,0]])
  expect(validarHitos([cementerioSur],plano)).toEqual([])
  expect(parteDe('cementerio-sur')).toBeTypeOf('function')
 })

 test('el contorno de 1946 envuelve al de 1936 y suma los campos del norte que dibuja ese plano',()=>{
  // Arrange: un punto de los campos nuevos (plano de 1946, y ≈ 11900), uno del núcleo y dos que no entran:
  // la ladera del oeste (px 6500, 12000: fuera del borde oeste de la franja) y el monte del norte (px 6900, 11800,
  // 105 m más al norte que el borde del campo en esa x). Se usa el predicado de producción, no una copia.
  const campoNorte=[7400,11900],nucleo=[7100,12500],laderaOeste=[6500,12000],monteNorte=[6900,11800]
  // Act / Assert
  expect(puntoEnPoligono(campoNorte,CONTORNO_SUR_1946)).toBe(true)
  expect(puntoEnPoligono(campoNorte,CONTORNO_SUR_1936)).toBe(false)
  expect(puntoEnPoligono(nucleo,CONTORNO_SUR_1946)).toBe(true)
  expect(puntoEnPoligono(laderaOeste,CONTORNO_SUR_1946)).toBe(false)
  expect(puntoEnPoligono(monteNorte,CONTORNO_SUR_1946)).toBe(false)
  for(const p of CONTORNO_SUR_1936)expect(puntoEnPoligono(p,CONTORNO_SUR_1946) || esVertice(p,CONTORNO_SUR_1946)).toBe(true)
  // la franja nueva es exactamente lo que 1946 suma a 1936: sus áreas cierran y ningún vértice suyo cae dentro de 1936.
  // Ojo: que las áreas cierren NO prueba el empalme (el teorema del zapatero lo da para cualquier par de índices):
  // eso lo fija el test siguiente.
  expect(area(CAMPOS_NORTE_1946)+area(CONTORNO_SUR_1936)).toBeCloseTo(area(CONTORNO_SUR_1946),-2)
  expect(area(CAMPOS_NORTE_1946)).toBeGreaterThan(area(CONTORNO_SUR_1936)*0.2)
  for(const p of CAMPOS_NORTE_1946)expect(puntoEnPoligono(p,CONTORNO_SUR_1936)&&!esVertice(p,CONTORNO_SUR_1936),`${p}`).toBe(false)
 })

 test('la franja empalma con el contorno de 1936 en el vértice del noroeste y en el del noreste, sin cruzarse',()=>{
  // Arrange: los dos vértices de 1936 por donde el contorno de 1946 deja el viejo y vuelve a él, en píxeles del
  // mosaico. Están escritos acá a propósito: un empalme corrido un vértice deja pasar las áreas y la pertenencia,
  // así que lo que fija el contorno es esta cadena compartida y que ninguno de los dos polígonos se autointersecte.
  const NOROESTE=[6678,12090],NORESTE=[7820,12294]
  const i0=CONTORNO_SUR_1936.findIndex(v=>mismoPunto(v,NOROESTE)),i1=CONTORNO_SUR_1936.findIndex(v=>mismoPunto(v,NORESTE))
  // Act
  const nuevos=CAMPOS_NORTE_1946.filter(v=>!esVertice(v,CONTORNO_SUR_1936))
  // Assert: 1946 es el contorno de 1936 con la cadena [i0, i1] sustituida por los vértices nuevos, y la franja
  // recorre esos vértices nuevos y vuelve por la misma cadena, al revés
  expect([i0,i1]).toEqual([3,10])
  expect(nuevos).toHaveLength(14)
  expect(CONTORNO_SUR_1946).toEqual([...CONTORNO_SUR_1936.slice(0,i0+1),...nuevos,...CONTORNO_SUR_1936.slice(i1)])
  expect(CAMPOS_NORTE_1946).toEqual([...nuevos,...CONTORNO_SUR_1936.slice(i0,i1+1).reverse()])
  for(const poly of [CONTORNO_SUR_1936,CONTORNO_SUR_1946,CAMPOS_NORTE_1946])expect(autocruces(poly)).toBe(0)
  // y ningún vértice redundante: tres seguidos colineales serían ruido que el shader de suelos propios paga por píxel
  for(const poly of [CONTORNO_SUR_1946,CAMPOS_NORTE_1946])expect(colineales(poly)).toBe(0)
 })

 test('la franja de 1946 no dibuja ningún camino',()=>{
  // Arrange: un lienzo mínimo que anota lo que la parte emite
  const piezas=[]
  const p={sobreTerreno(){return p},geo(g,o){piezas.push({g,o});return p}}
  // Act
  const r=cementerioSurParte(p,{fase:'norte-1946'})
  // Assert: suelo + sepulturas/placas + troncos/copas, sin planos de camino (color camino 0xc7b99a).
  // Que las piezas no pisen la frontera con 1936 lo prueba el test siguiente, midiendo la geometría.
  expect(r.fase).toMatch(/1946/)
  expect(piezas.some(x=>x.o?.color===0xc7b99a)).toBe(false)
  expect(piezas.length).toBeGreaterThan(20)
 })

 test('en la franja de 1946 ninguna pieza entra en los 2 m del borde, medidos desde su huella',()=>{
  // Arrange: el lienzo anota las geometrías ya trasladadas, y el contorno de la franja en el marco local del hito
  const piezas=[]
  const p={sobreTerreno(){return p},geo(g,o){piezas.push({g,o});return p}}
  const poly=CAMPOS_NORTE_1946.map(([x,z])=>[(x-7100)/2,(z-12500)/2])
  const aSegmento=([x,z],[ax,az],[bx,bz])=>{
   const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l))
   return Math.hypot(x-(ax+f*dx),z-(az+f*dz))
  }
  const alBorde=q=>Math.min(...poly.map((a,i)=>aSegmento(q,a,poly[(i+1)%poly.length])))
  // Act
  cementerioSurParte(p,{fase:'norte-1946'})
  // Assert: el suelo es el borde mismo (va con su material de jardín); las demás piezas, vértice a vértice
  const sueltas=piezas.filter(x=>!x.o?.mat)
  expect(sueltas.length).toBeGreaterThan(20)
  let masCerca=Infinity
  for(const {g} of sueltas){
   const pos=g.getAttribute('position')
   for(let i=0;i<pos.count;i++)masCerca=Math.min(masCerca,alBorde([pos.getX(i),pos.getZ(i)]))
  }
  expect(masCerca).toBeGreaterThanOrEqual(2)
 })

 test('las reservas y el suelo cambian en 1936 y en 1946, no antes',()=>{
  const zonas=zonasDeSupresion([cementerioSur])
  expect(zonas.map(z=>[z.desde,z.hasta])).toEqual([[3,5],[5,6],[6,0]])
  const vertices=new Float32Array([6300,12500,6308,12500,6308,12508,6300,12508])
  const techos=new Uint32Array([0,4,0,0])
  expect(suprimirTechos({vertices,techos,vida:new Uint32Array([5])},zonas)[0]).toBe(63)
  // una casa en los campos del norte solo se suprime desde 1946
  const norte=new Float32Array([7400,11900,7408,11900,7408,11908,7400,11908])
  expect(suprimirTechos({vertices:norte,techos:new Uint32Array([0,4,0,0]),vida:new Uint32Array([5])},zonas)[0]).toBe(6*8+5)
  const shader=glslSuelosPropios(plano,.5)
  expect(shader).toContain('vivoEn(vec2(3.00000,5.00000)')
  expect(shader).toContain('vivoEn(vec2(5.00000,6.00000)')
  expect(shader).toContain('vivoEn(vec2(6.00000,0.00000)')
 })

 test('las colisiones usan el perímetro de su fase',()=>{
  const plantas=hitosConPlanta().filter(h=>h.id==='cementerio-sur')
  expect(plantas.map(h=>[h.nace,h.muere,h.planta.length])).toEqual([[3,5,1],[5,6,1],[6,0,1]])
  const r=rejillaDeCasas({vertices:new Float32Array(),techos:new Uint32Array()},4,(x,y)=>({x,z:y}),plantas)
  expect(choca(r,7100+2*300,12500+2*100)).toBe(false)
  const s=rejillaDeCasas({vertices:new Float32Array(),techos:new Uint32Array()},5,(x,y)=>({x,z:y}),plantas)
  expect(choca(s,7100+2*300,12500+2*100)).toBe(true)
  expect(choca(s,7400,11900)).toBe(false)
  const t=rejillaDeCasas({vertices:new Float32Array(),techos:new Uint32Array()},6,(x,y)=>({x,z:y}),plantas)
  expect(choca(t,7400,11900)).toBe(true)
 })

 test('construye malla finita y conserva fases de los vértices',()=>{
  const resultado=construirHitos([cementerioSur],coords),r=resultado.rangos.find(x=>x.id==='cementerio-sur')
  expect(r.hasta-r.desde).toBeGreaterThan(5000)
  const anclas=new Set()
  for(let i=r.desde;i<r.hasta;i++)anclas.add(`${resultado.anclas[4*i]},${resultado.anclas[4*i+1]}`)
  expect(anclas.size).toBeGreaterThan(100)
  for(const v of resultado.posiciones)expect(Number.isFinite(v)).toBe(true)
  const vidas=new Set()
  for(let i=r.desde;i<r.hasta;i++){const nace=resultado.vidas[2*i],muere=resultado.vidas[2*i+1];vidas.add(`${nace}/${muere}`)}
  expect(vidas).toEqual(new Set(['3/5','5/0','6/0']))
 })
})
