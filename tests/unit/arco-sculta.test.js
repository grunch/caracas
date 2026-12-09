import {test,expect} from 'vitest'
import {arcoFederacion,MEDIDAS_ARCO} from '../../src/hitos/datos/calvario.js'
import {construirHitos} from '../../src/hitos.js'
import {crearCoords} from '../../src/coords.js'
const coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
test('el arco incorpora las figuras y relieves sin duplicar el hito ni cerrar el paso',()=>{
 const d=construirHitos([arcoFederacion],coords)
 expect(d.rangos).toHaveLength(1)
 expect(Math.max(...d.posiciones.filter((_,i)=>i%3===1))).toBeGreaterThan(20)
 expect(d.indices.length/3).toBeGreaterThan(7000)
 expect([...d.posiciones].every(Number.isFinite)).toBe(true)
 for(let i=0;i<d.vidas.length;i+=2){expect(d.vidas[i]).toBe(4);expect(d.vidas[i+1]).toBe(0)}
 expect(arcoFederacion.planta).toHaveLength(2)
 expect(MEDIDAS_ARCO.luz).toBe(4.6)
})

test('el calce mantiene luz y contorno e incluye la base de cada pedestal',async()=>{
 const {ajustarArco}=await import('../../src/hitos/arco-federacion-sculta.js');
 const {puntoEnPoligono}=await import('../../src/hitos/suprimir.js');
 expect(ajustarArco(4.1,0,2,MEDIDAS_ARCO)).toEqual([2.3,0,2.25]);
 for(const lado of [-1,1]){
  const [ux,uy]=arcoFederacion.eje.map(v=>v/Math.hypot(...arcoFederacion.eje));
  const [a,b]=[lado*4.4,2.8];const px=[arcoFederacion.x+2*(a*ux-b*uy),arcoFederacion.y+2*(a*uy+b*ux)];
  expect(arcoFederacion.planta.some(p=>puntoEnPoligono(px,p))).toBe(true);
 }
});

test('los dos grupos del pie apoyan en su suelo local y el cuerpo conserva el ancla central',()=>{
 const d=construirHitos([arcoFederacion],coords);
 const apoyos=new Set();
 for(let i=0;i<d.anclas.length;i+=4)apoyos.add(`${d.anclas[i+2].toFixed(3)},${d.anclas[i+3].toFixed(3)}`);
 expect(apoyos.size).toBe(3);
});

test('cada pliegue de la túnica comparte el apoyo de su figura en la ladera',async()=>{
 const {crearArcoFederacion}=await import('../../src/hitos/arco-federacion-modelo.js');
 const {arco}=crearArcoFederacion({nivelDetalle:'ciudad'});
 const rangos=new Map();let cursor=0;const materiales=new Set();
 arco.traverse(o=>{if(o.isMesh){rangos.set(o.name,[cursor,cursor+o.geometry.attributes.position.count]);cursor+=o.geometry.attributes.position.count;o.geometry.dispose();materiales.add(o.material)}});
 materiales.forEach(m=>m.dispose());
 const d=construirHitos([arcoFederacion],coords);
 expect(cursor).toBe(d.posiciones.length/3);
 for(const [n,lado] of [[0,'izq'],[2,'der']]){
  const inicio=rangos.get(`ropaje_${lado}`)[0];const apoyo=Array.from(d.anclas.slice(inicio*4+2,inicio*4+4));
  for(let k=0;k<4;k++){
   const [desde,hasta]=rangos.get(`pliegue_${n}_${k}`);
   for(let v=desde;v<hasta;v++)expect(Array.from(d.anclas.slice(v*4+2,v*4+4))).toEqual(apoyo);
  }
 }
});
