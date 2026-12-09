/** Estudio Sculta de grunch/miraflores adaptado al marco histórico del arco.
 * Conserva centro, eje y luz del modelo anterior. El ático termina en su cota
 * anterior; las esculturas recuperadas sobresalen por encima de ella.
 */
import {crearArcoFederacion} from './arco-federacion-modelo.js'
import {MAT} from './lienzo.js'

export function ajustarArco(x,y,z,{ancho,fondo,luz,altoArco,altoCornisa,altoAtico}) {
 const ax=Math.abs(x),r=luz/2,arranque=altoArco-r;
 const xx=Math.sign(x)*(ax<=4.1?ax*r/4.1:r+(ax-4.1)*(ancho/2-r)/3.9);
 const cotas=[[0,0],[8.5,arranque],[12.6,altoArco],[15.65,altoCornisa],[18.89,altoCornisa+altoAtico+.4]];
 let yy;
 for(let i=1;i<cotas.length;i++)if(y<=cotas[i][0]){const [a,b]=cotas[i-1],[c,d]=cotas[i];yy=b+(y-a)*(d-b)/(c-a);break}
 yy??=cotas.at(-1)[1]+y-18.89;
 // Bajo el frente, los pedestales caben dentro de la reserva existente de 6,9 m.
 const az=Math.abs(z),zz=Math.sign(z)*(az<=2?az*fondo/4:fondo/2+(az-2)*.6);
 return [xx,yy,zz];
}
export function arcoFederacionSculta(p,medidas) {
 const {arco}=crearArcoFederacion({nivelDetalle:'ciudad'});const materiales=new Set();
 try{
  arco.traverse(o=>{
   if(!o.isMesh)return;materiales.add(o.material);
   const pos=o.geometry.attributes.position;
   for(let i=0;i<pos.count;i++)pos.setXYZ(i,...ajustarArco(pos.getX(i),pos.getY(i),pos.getZ(i),medidas));
   o.geometry.computeVertexNormals();
   // Las figuras del pie necesitan su propio apoyo en la cuesta: el ancla
   // central del arco queda más abajo y enterraría los pedestales del frente.
   let soporte=p;
   const figura=o.name.match(/^(?:pedestal|mensula|ropaje|torso|cabeza|brazo)_(izq|der)$/);
   const pliegue=o.name.match(/^pliegue_(0|2)_\d+$/);
   const lado=figura?.[1]??(pliegue?(pliegue[1]==='0'?'izq':'der'):null);
   if(lado){
    const [a,,b]=ajustarArco(lado==='izq'?-6.05:6.05,0,2.55,medidas);
    soporte=p.en(a,0,b).apoyado().en(-a,0,-b);
   }
   soporte.geo(o.geometry,{color:o.material.color.toArray(),mat:MAT.LISO});
  });
 }finally{arco.traverse(o=>o.geometry?.dispose());materiales.forEach(m=>m.dispose())}
}
